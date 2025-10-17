import React, { useState, useMemo } from 'react';
import { Modal } from './Modal';

export const EventDetailsModal = ({ event, registrations, groups, onClose }) => {
    const [searchQuery, setSearchQuery] = useState("");

    const eventRegistrations = useMemo(() => {
        let results = registrations.filter(r => r.eventId === event.id);

        if (searchQuery.trim() !== "") {
            const lowercasedQuery = searchQuery.toLowerCase();
            results = results.filter(r => 
                r.name.toLowerCase().includes(lowercasedQuery) || 
                r.email.toLowerCase().includes(lowercasedQuery)
            );
        }
        return results;
    }, [registrations, event, searchQuery]);

    const findGroupName = (regId) => {
        const group = groups.find(g => g.members.includes(regId));
        return group ? group.name : <span className="unassigned-text">Unassigned</span>;
    };

    return (
        <Modal
            title={`Details for ${event.name}`}
            onClose={onClose}
            footer={
                <button className="btn btn-secondary" onClick={onClose}>
                    Close
                </button>
            }
            // FIX: Property 'children' is missing.
            children={
                <div className="modal-content event-details-modal-content">
                    <div className="search-bar">
                         <input
                            type="search"
                            placeholder="Search attendees..."
                            className="form-control"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="table-wrapper">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Category</th>
                                    <th>Group</th>
                                </tr>
                            </thead>
                            <tbody>
                                {eventRegistrations.length > 0 ? eventRegistrations.map(reg => (
                                    <tr key={reg.id}>
                                        <td>{reg.name}</td>
                                        <td>{reg.email}</td>
                                        <td>{reg.category}</td>
                                        <td>{findGroupName(reg.id)}</td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan={4} style={{ textAlign: 'center' }}>No attendees registered for this event.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            }
        />
    );
};