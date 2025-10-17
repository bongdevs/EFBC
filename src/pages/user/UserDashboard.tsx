import React, { useState, useMemo } from 'react';
import { RegistrationFormModal } from '../../components/RegistrationFormModal';
import { isEventExpired } from '../../lib/data';

export const UserDashboard = ({ events, registrations, handleSaveRegistration, handleCancelRegistration, user }) => {
    const [showRegModal, setShowRegModal] = useState(false);
    const [editingReg, setEditingReg] = useState(null);

    const activeEvent = useMemo(() => events.find(e => !isEventExpired(e.date)), [events]);
    const userRegistration = useMemo(() => registrations.find(r => r.userId === user.id && r.eventId === activeEvent?.id), [registrations, user, activeEvent]);

    const onSave = (regData) => {
        handleSaveRegistration(regData);
        setShowRegModal(false);
        setEditingReg(null);
    };

    return (
        <div className="container">
            {showRegModal && (
                <RegistrationFormModal
                    event={activeEvent}
                    registration={editingReg}
                    onClose={() => { setShowRegModal(false); setEditingReg(null); }}
                    onSave={onSave}
                    user={user}
                />
            )}
            <div className="page-header">
                <h1>Dashboard</h1>
            </div>
            {activeEvent ? (
                <div className="card event-card">
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <h2>{activeEvent.name}</h2>
                        <span className="event-status status-active">Active</span>
                    </div>
                    <ul className="event-details">
                        <li>Date: {new Date(activeEvent.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</li>
                    </ul>
                    {userRegistration ? (
                        <div>
                            <h3>Your Registration:</h3>
                            <p><strong>Name:</strong> {userRegistration.name}</p>
                            <p><strong>Category:</strong> {userRegistration.category}</p>
                            <div className="event-actions">
                                <button
                                    className="btn btn-primary"
                                    onClick={() => { setEditingReg(userRegistration); setShowRegModal(true); }}
                                >
                                    Edit Registration
                                </button>
                                <button
                                    className="btn btn-danger"
                                    onClick={() => handleCancelRegistration(userRegistration.id)}
                                >
                                    Cancel Registration
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button className="btn btn-primary" onClick={() => setShowRegModal(true)}>
                            Register Now
                        </button>
                    )}
                </div>
            ) : (
                <div className="no-content">
                    <h2>No Active Events</h2>
                    <p>Please check back later for future events.</p>
                </div>
            )}
        </div>
    );
};