import React, { useState } from 'react';
import { EventFormModal } from '../../components/EventFormModal';
import { isEventExpired } from '../../lib/data';

export const AdminEvents = ({ events, setEvents, handleDeleteEvent, onViewEvent }) => {
    const [showEventModal, setShowEventModal] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);

    const handleSaveEvent = (eventData) => {
        const existingEventForYear = events.find(e => e.year === eventData.year && e.id !== eventData.id);
        if (existingEventForYear) {
            alert(`An event for ${eventData.year} already exists.`);
            return;
        }
        if (eventData.id) {
            setEvents(evs => evs.map(e => e.id === eventData.id ? eventData : e));
        } else {
            setEvents(evs => [...evs, { ...eventData, id: Date.now() }]);
        }
        setShowEventModal(false);
        setEditingEvent(null);
    };

    return (
        <div className="container">
            {showEventModal && (
                <EventFormModal
                    event={editingEvent}
                    onClose={() => { setShowEventModal(false); setEditingEvent(null); }}
                    onSave={handleSaveEvent}
                />
            )}
            <div className="page-header">
                <h1>Event Management</h1>
                <button className="btn btn-primary" onClick={() => { setEditingEvent(null); setShowEventModal(true); }}>
                    Create New Event
                </button>
            </div>
            {events.length > 0 ? (
                <div className="event-grid">
                    {[...events].sort((a,b) => b.year - a.year).map(event => (
                        <div className="card event-card-new" key={event.id}>
                            <div className="card event-card-header">
                                <div className="event-card-header-text">
                                    <h2>{event.name}</h2>
                                    <p>{new Date(event.date).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                </div>
                                <span className={`event-status ${isEventExpired(event.date) ? 'status-expired' : 'status-active'}`}>
                                    {isEventExpired(event.date) ? 'Expired' : 'Active'}
                                </span>
                            </div>
                            <div className="event-card-footer">
                                <button className="btn btn-secondary btn-sm" onClick={() => onViewEvent(event.id)}>Details</button>
                                <button className="btn btn-secondary btn-sm" onClick={() => { setEditingEvent(event); setShowEventModal(true); }}>Edit</button>
                                <button className="btn btn-danger btn-sm" onClick={() => handleDeleteEvent(event.id)}>Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                 <div className="no-content">
                    <h2>No Events Found</h2>
                    <p>Click "Create New Event" to get started.</p>
                </div>
            )}
        </div>
    );
};