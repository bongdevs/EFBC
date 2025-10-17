import React, { useState } from 'react';
import { Modal } from './Modal';

export const EventFormModal = ({ event, onClose, onSave }) => {
    const [name, setName] = useState(event?.name || "");
    const [date, setDate] = useState(event?.date || "");

    const handleSubmit = (e) => {
        e.preventDefault();
        const year = new Date(date).getFullYear();
        onSave({ ...event, name, date, year });
    };

    return (
        <Modal
            title={event ? "Edit Event" : "Create Event"}
            onClose={onClose}
            footer={
                <>
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    {/* FIX: Property 'children' is missing. Also improve form submission. */}
                    <button className="btn btn-primary" type="submit" form="event-form">Save Event</button>
                </>
            }
            children={
              <form id="event-form" onSubmit={handleSubmit}>
                  <div className="form-group">
                      <label htmlFor="name">Event Name</label>
                      <input id="name" type="text" className="form-control" value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div className="form-group">
                      <label htmlFor="date">Event Date</label>
                      <input id="date" type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} required />
                  </div>
              </form>
            }
        />
    );
};