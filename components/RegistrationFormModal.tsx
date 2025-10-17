import React, { useState } from 'react';
import { Modal } from './Modal';
import { CATEGORIES } from '../lib';

export const RegistrationFormModal = ({ event, registration, onClose, onSave, user }) => {
    const [formData, setFormData] = useState({
        name: registration?.name || user?.name || "",
        email: registration?.email || user?.email || "",
        category: registration?.category || CATEGORIES[0],
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...registration, ...formData, eventId: event.id });
    };

    return (
        <Modal
            title={registration ? "Edit Registration" : `Register for ${event.name}`}
            onClose={onClose}
            footer={
                <>
                    <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
                    <button className="btn btn-primary" type="submit" form="reg-form">Save</button>
                </>
            }
            // FIX: Property 'children' is missing.
            children={
                <form id="reg-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input id="name" name="name" type="text" className="form-control" value={formData.name} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input id="email" name="email" type="email" className="form-control" value={formData.email} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="category">Category</label>
                        <select id="category" name="category" className="form-control" value={formData.category} onChange={handleChange}>
                            {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                        </select>
                    </div>
                </form>
            }
        />
    );
};