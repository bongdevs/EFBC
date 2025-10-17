import React, { useState, useMemo } from 'react';
import { CATEGORIES } from '../lib';
import { RegistrationFormModal } from './RegistrationFormModal';

export const AdminAttendees = ({ registrations, events, groups, handleSaveRegistration, handleDeleteRegistrations, handleBulkAssignGroup }) => {
    const [filter, setFilter] = useState("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [editingReg, setEditingReg] = useState(null);
    const [selectedRegIds, setSelectedRegIds] = useState([]);

    const filteredRegistrations = useMemo(() => {
        let results = registrations;
        
        if (filter !== "All") {
            results = results.filter(r => r.category === filter);
        }

        if (searchQuery.trim() !== "") {
            const lowercasedQuery = searchQuery.toLowerCase();
            results = results.filter(r => 
                r.name.toLowerCase().includes(lowercasedQuery) || 
                r.email.toLowerCase().includes(lowercasedQuery)
            );
        }
        return results;
    }, [filter, registrations, searchQuery]);

    const onSave = (regData) => {
        handleSaveRegistration(regData);
        setEditingReg(null);
    };

    const handleSelectOne = (regId, isChecked) => {
        if (isChecked) {
            setSelectedRegIds(prev => [...prev, regId]);
        } else {
            setSelectedRegIds(prev => prev.filter(id => id !== regId));
        }
    };

    const handleSelectAll = (isChecked) => {
        if (isChecked) {
            setSelectedRegIds(filteredRegistrations.map(r => r.id));
        } else {
            setSelectedRegIds([]);
        }
    };
    
    const handleDeleteSelected = () => {
        if (window.confirm(`Are you sure you want to delete ${selectedRegIds.length} selected attendee(s)?`)) {
            handleDeleteRegistrations(selectedRegIds);
            setSelectedRegIds([]);
        }
    };

    const handleBulkAssign = (e) => {
        const targetGroupId = Number(e.target.value);
        if (!targetGroupId) return;
        
        handleBulkAssignGroup(selectedRegIds, targetGroupId);
        setSelectedRegIds([]);
        e.target.value = ""; // Reset dropdown
    };

    const groupsByCategory = useMemo(() => {
        // FIX: When the `groups` prop is not strongly typed, `reduce` can return `any`,
        // leading to `unknown` values from `Object.entries`. Explicitly typing the
        // accumulator with a generic on `reduce` ensures `groupsByCategory` is correctly typed.
        type Group = { id: number; eventId: number; category: string; name: string; members: number[]; };
        return (groups as Group[]).reduce<Record<string, Group[]>>((acc, group) => {
            if (!acc[group.category]) {
                acc[group.category] = [];
            }
            acc[group.category].push(group);
            return acc;
        }, {});
    }, [groups]);

    const handleExportCSV = () => {
        const headers = ["Name", "Email", "Category"];
        const rows = filteredRegistrations.map(reg =>
            [
                `"${reg.name.replace(/"/g, '""')}"`,
                `"${reg.email.replace(/"/g, '""')}"`,
                `"${reg.category.replace(/"/g, '""')}"`
            ].join(',')
        );

        const csvContent = [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute("href", url);
            link.setAttribute("download", "attendees.csv");
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const isAllSelected = filteredRegistrations.length > 0 && selectedRegIds.length === filteredRegistrations.length;

    return (
        <div className="container">
             {editingReg && (
                <RegistrationFormModal
                    event={events.find(e => e.id === editingReg.eventId)}
                    registration={editingReg}
                    onClose={() => setEditingReg(null)}
                    onSave={onSave}
                    // FIX: Property 'user' is missing.
                    user={null}
                />
            )}
            <div className="page-header">
                <h1>Attendees</h1>
                <div className="page-actions">
                    <button className="btn btn-secondary" onClick={handleExportCSV}>Export CSV</button>
                    <button className="btn btn-secondary" onClick={handlePrint}>Print / PDF</button>
                </div>
            </div>
            <div className="filter-controls">
                <div className="filter-pills">
                    {["All", ...CATEGORIES].map(cat => (
                        <button key={cat} className={`pill ${filter === cat ? 'pill-active' : ''}`} onClick={() => { setFilter(cat); setSelectedRegIds([]); }}>
                            {cat}
                        </button>
                    ))}
                </div>
                <div className="search-bar">
                    <input
                        type="search"
                        placeholder="Search attendees..."
                        className="form-control"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {selectedRegIds.length > 0 && (
                <div className="bulk-actions-bar">
                    <span>{selectedRegIds.length} selected</span>
                    <select className="form-control" onChange={handleBulkAssign} value="">
                        <option value="" disabled>Assign to Group...</option>
                        {/* FIX: Property 'map' does not exist on type 'unknown'. */}
                        {Object.keys(groupsByCategory).map((category) => (
                            <optgroup label={category} key={category}>
                                {groupsByCategory[category].map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                            </optgroup>
                        ))}
                    </select>
                    <button className="btn btn-danger btn-sm" onClick={handleDeleteSelected}>Delete Selected</button>
                </div>
            )}
            
            {filteredRegistrations.length > 0 ? (
                <div className="table-wrapper printable-area">
                  <table className="table">
                    <thead>
                        <tr>
                            <th className="th-checkbox no-print">
                                <input 
                                    type="checkbox" 
                                    checked={isAllSelected}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                    aria-label="Select all attendees"
                                />
                            </th>
                            <th>Name</th><th>Email</th><th>Category</th><th className="no-print">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRegistrations.map(reg => (
                            <tr key={reg.id}>
                                <td className="td-checkbox no-print">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedRegIds.includes(reg.id)}
                                        onChange={(e) => handleSelectOne(reg.id, e.target.checked)}
                                        aria-label={`Select ${reg.name}`}
                                    />
                                </td>
                                <td>{reg.name}</td>
                                <td>{reg.email}</td>
                                <td>{reg.category}</td>
                                <td className="no-print">
                                    <button 
                                        className="btn btn-secondary btn-sm" 
                                        onClick={() => setEditingReg(reg)}
                                    >
                                        Edit
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
              </div>
            ) : (
                <p>No attendees found for this filter.</p>
            )}
        </div>
    );
};