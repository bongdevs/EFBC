import React, { useState, useMemo } from 'react';
import { RegistrationFormModal } from '../../components/RegistrationFormModal';
import { isEventExpired } from '../../lib/data';

export const UserEvents = ({ events, registrations, handleSaveRegistration, handleCancelRegistration, user }) => {
    const [showRegModal, setShowRegModal] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [editingReg, setEditingReg] = useState(null);

    const registrationsByEvent = useMemo(() => {
        return registrations.reduce((acc, reg) => {
            if (reg.userId === user.id) {
                acc[reg.eventId] = reg;
            }
            return acc;
        }, {});
    }, [registrations, user.id]);

    const handleRegisterClick = (event) => {
        setSelectedEvent(event);
        setEditingReg(null); // Ensure it's a new registration
        setShowRegModal(true);
    };
    
    const handleEditClick = (event, registration) => {
        setSelectedEvent(event);
        setEditingReg(registration);
        setShowRegModal(true);
    };

    const onSave = (regData) => {
        handleSaveRegistration(regData);
        setShowRegModal(false);
        setSelectedEvent(null);
        setEditingReg(null);
    };

    return (
        <div className="container">
            {showRegModal && selectedEvent && (
                <RegistrationFormModal
                    event={selectedEvent}
                    registration={editingReg}
                    onClose={() => { setShowRegModal(false); setSelectedEvent(null); setEditingReg(null); }}
                    onSave={onSave}
                    user={user}
                />
            )}
            <div className="page-header">
                <h1>All Events</h1>
            </div>
            {events.length > 0 ? (
                <div className="event-grid">
                    {[...events].sort((a,b) => b.year - a.year).map(event => {
                        const userRegistration = registrationsByEvent[event.id];
                        const expired = isEventExpired(event.date);

                        return (
                            <div className="card event-card-new" key={event.id}>
                                <div className="card event-card-header">
                                    <div className="event-card-header-text">
                                        <h2>{event.name}</h2>
                                        <p>{new Date(event.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    </div>
                                    <span className={`event-status ${expired ? 'status-expired' : 'status-active'}`}>
                                        {expired ? 'Expired' : 'Active'}
                                    </span>
                                </div>
                                <div className="event-card-footer">
                                    {expired ? (
                                        <p style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>This event has ended.</p>
                                    ) : userRegistration ? (
                                        <>
                                            <button className="btn btn-primary btn-sm" onClick={() => handleEditClick(event, userRegistration)}>Edit Registration</button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleCancelRegistration(userRegistration.id)}>Cancel Registration</button>
                                        </>
                                    ) : (
                                        <button className="btn btn-primary btn-sm" onClick={() => handleRegisterClick(event)}>Register Now</button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            ) : (
                 <div className="no-content">
                    <h2>No Events Found</h2>
                    <p>Please check back later.</p>
                </div>
            )}
        </div>
    );
};