import React, { useState } from 'react';
import { CATEGORIES } from '../../lib/data';

export const AdminGroups = ({ registrations, groups, setGroups, handleDeleteGroup, handleCreateGroup }) => {
    const [activeTab, setActiveTab] = useState(CATEGORIES[0]);
    const [newGroupName, setNewGroupName] = useState("");
    const [isCreatingGroup, setIsCreatingGroup] = useState(false);
    const [draggedItem, setDraggedItem] = useState<{ groupId: number, index: number } | null>(null);
    const [editingGroup, setEditingGroup] = useState({ id: null, name: "" });
    const [draggedUnassignedId, setDraggedUnassignedId] = useState<number | null>(null);

    const handleAddGroup = () => {
        const name = newGroupName.trim();
        if (!name) return;
        const activeEvent = registrations.length > 0 ? registrations[0].eventId : null; // A bit of a hack to get an event ID
        handleCreateGroup({ eventId: activeEvent, category: activeTab, name });
        setNewGroupName("");
        setIsCreatingGroup(false);
    };

    const handleStartRename = (group) => {
        setEditingGroup({ id: group.id, name: group.name });
    };

    const handleSaveRename = () => {
        if (!editingGroup.id || !editingGroup.name.trim()) {
            setEditingGroup({ id: null, name: "" }); // Cancel if name is empty
            return;
        }
        setGroups(g => g.map(group =>
            group.id === editingGroup.id ? { ...group, name: editingGroup.name.trim() } : group
        ));
        setEditingGroup({ id: null, name: "" });
    };

    const handleAssignMember = (groupId, regId) => {
        if (!groupId) return;
        setGroups(g => g.map(group => {
            // Add member to the target group
            if (group.id === groupId) {
                if (group.members.includes(regId)) return group; // Already a member
                return { ...group, members: [...group.members, regId] };
            }
            // Ensure member is removed from any other group in the same category
            if (group.category === activeTab) {
                return { ...group, members: group.members.filter(m => m !== regId) };
            }
            return group;
        }));
    };
    
    const handleRemoveMember = (groupId, memberId) => {
        setGroups(g => g.map(group => {
            if (group.id === groupId) {
                return { ...group, members: group.members.filter(m => m !== memberId) };
            }
            return group;
        }));
    };
    
    const handleMoveMember = (memberId, sourceGroupId, targetGroupId) => {
        if (!targetGroupId || sourceGroupId === targetGroupId) return;
        setGroups(g => g.map(group => {
            if (group.id === sourceGroupId) {
                return { ...group, members: group.members.filter(m => m !== memberId) };
            }
            if (group.id === targetGroupId) {
                return { ...group, members: [...group.members, memberId] };
            }
            return group;
        }));
    };

    // Drag and Drop Handlers for reordering members
    const handleDragStart = (e: React.DragEvent, groupId: number, index: number) => {
        setDraggedItem({ groupId, index });
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDrop = (targetGroupId: number, targetIndex: number) => {
        if (!draggedItem || draggedItem.groupId !== targetGroupId) return;

        const sourceIndex = draggedItem.index;
        if (sourceIndex === targetIndex) return;

        setGroups(currentGroups => currentGroups.map(group => {
            if (group.id === targetGroupId) {
                const membersCopy = [...group.members];
                const [removedItem] = membersCopy.splice(sourceIndex, 1);
                membersCopy.splice(targetIndex, 0, removedItem);
                return { ...group, members: membersCopy };
            }
            return group;
        }));
    };

    const handleDragEnd = () => {
        setDraggedItem(null);
    };

    // Drag and Drop Handlers for assigning unassigned members
    const handleUnassignedDragStart = (e: React.DragEvent, regId: number) => {
        setDraggedUnassignedId(regId);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleUnassignedDrop = (e: React.DragEvent, targetGroupId: number) => {
        e.preventDefault();
        if (draggedUnassignedId !== null) {
            handleAssignMember(targetGroupId, draggedUnassignedId);
        }
        setDraggedUnassignedId(null);
        // Remove hover effect from all cards
        document.querySelectorAll('.drop-target').forEach(el => el.classList.remove('drop-target'));
    };
    
    const handleDragOver = (e: React.DragEvent, isTarget: boolean) => {
        e.preventDefault();
        if (isTarget && draggedUnassignedId !== null) {
            e.currentTarget.classList.add('drop-target');
        }
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.currentTarget.classList.remove('drop-target');
    };

    const handleUnassignedDragEnd = () => {
        setDraggedUnassignedId(null);
    };

    const categoryRegistrations = registrations.filter(r => r.category === activeTab);
    const categoryGroups = groups.filter(g => g.category === activeTab);
    const unassigned = categoryRegistrations.filter(r => !categoryGroups.some(g => g.members.includes(r.id)));

    return (
        <div className="container">
            <div className="page-header"><h1>Group Management</h1></div>
            
            <div className="category-tabs">
                {CATEGORIES.map(cat => (
                    <button 
                        key={cat} 
                        className={`tab-btn ${activeTab === cat ? 'tab-btn-active' : ''}`}
                        onClick={() => setActiveTab(cat)}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div className="group-management-layout">
                <div className="card group-column">
                    <h4>{activeTab} Groups</h4>
                    <div className="group-list">
                        {categoryGroups.map(group => (
                            <div 
                                key={group.id} 
                                className="card"
                                onDragOver={(e) => handleDragOver(e, true)}
                                onDragLeave={handleDragLeave}
                                onDrop={(e) => handleUnassignedDrop(e, group.id)}
                            >
                                {editingGroup.id === group.id ? (
                                    <div className="group-header-editing">
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={editingGroup.name}
                                            onChange={e => setEditingGroup({ ...editingGroup, name: e.target.value })}
                                            onBlur={handleSaveRename}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') handleSaveRename();
                                                if (e.key === 'Escape') setEditingGroup({ id: null, name: "" });
                                            }}
                                            autoFocus
                                        />
                                    </div>
                                ) : (
                                    <div className="group-header">
                                        <h5>
                                            <span>{group.name}</span>
                                            <span className="member-count">{group.members.length}</span>
                                        </h5>
                                        <div className="group-actions">
                                            <button className="icon-btn" aria-label={`Rename ${group.name}`} onClick={() => handleStartRename(group)}>✏️</button>
                                            <button className="icon-btn" aria-label={`Delete ${group.name}`} onClick={() => handleDeleteGroup(group.id)}>🗑️</button>
                                        </div>
                                    </div>
                                )}
                                <ul className="group-member-list">
                                    {group.members.map((memberId, index) => {
                                        const reg = registrations.find(r => r.id === memberId);
                                        const isDragging = draggedItem?.groupId === group.id && draggedItem?.index === index;
                                        const otherGroups = categoryGroups.filter(g => g.id !== group.id);
                                        
                                        return (
                                            <li 
                                                key={memberId}
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, group.id, index)}
                                                onDragOver={(e) => e.preventDefault()}
                                                onDrop={() => handleDrop(group.id, index)}
                                                onDragEnd={handleDragEnd}
                                                className={isDragging ? 'dragging' : ''}
                                            >
                                                <span>{reg?.name || 'Unknown'}</span>
                                                <div className="member-actions">
                                                    {otherGroups.length > 0 && (
                                                         <select
                                                            className="form-control move-member-select"
                                                            onChange={(e) => handleMoveMember(memberId, group.id, Number(e.target.value))}
                                                            value=""
                                                            aria-label={`Move ${reg?.name} to another group`}
                                                            onClick={e => e.stopPropagation()}
                                                        >
                                                            <option value="" disabled>Move to...</option>
                                                            {otherGroups.map(g => (
                                                                <option key={g.id} value={g.id}>{g.name}</option>
                                                            ))}
                                                        </select>
                                                    )}
                                                    <button 
                                                        className="icon-btn remove-member-btn" 
                                                        aria-label={`Remove ${reg?.name} from ${group.name}`}
                                                        onClick={() => handleRemoveMember(group.id, memberId)}
                                                    >&times;</button>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                                {group.members.length === 0 && <p className="empty-group-text">This group is empty.</p>}
                            </div>
                        ))}
                    </div>
                    {isCreatingGroup ? (
                        <div className="form-group create-group-form">
                            <input
                                type="text"
                                className="form-control"
                                placeholder={`New ${activeTab} Group Name`}
                                value={newGroupName}
                                onChange={e => setNewGroupName(e.target.value)}
                                autoFocus
                            />
                            <button className="btn btn-primary btn-sm" onClick={handleAddGroup}>Save</button>
                            <button className="btn btn-secondary btn-sm" onClick={() => setIsCreatingGroup(false)}>Cancel</button>
                        </div>
                    ) : (
                        <button className="btn btn-secondary add-group-btn" onClick={() => setIsCreatingGroup(true)}>+ Add Group</button>
                    )}
                </div>

                <div className="card attendees-column">
                    <h4>Unassigned Attendees</h4>
                    <span className="drag-hint">Drag a member to a group on the left.</span>
                    {unassigned.length > 0 ? (
                        <ul className="unassigned-list">
                            {unassigned.map(reg => (
                                <li 
                                    key={reg.id} 
                                    className="unassigned-item"
                                    draggable
                                    onDragStart={(e) => handleUnassignedDragStart(e, reg.id)}
                                    onDragEnd={handleUnassignedDragEnd}
                                >
                                    {reg.name}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p>No unassigned members in this category.</p>
                    )}
                </div>
            </div>
        </div>
    );
}