import React, { useState } from 'react';

export const UserProfile = ({ user, onUpdateProfile }) => {
    const [formData, setFormData] = useState({
        name: user.name || '',
        email: user.email || '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        if (formData.password && formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        
        const { password, confirmPassword, ...updateData } = formData;
        onUpdateProfile(updateData);
    };

    return (
        <div className="container">
            <div className="page-header">
                <h1>My Profile</h1>
            </div>
            <div className="card" style={{ maxWidth: '600px' }}>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input id="name" name="name" type="text" className="form-control" value={formData.name} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input id="email" name="email" type="email" className="form-control" value={formData.email} onChange={handleChange} required />
                    </div>
                    <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '1.5rem 0' }} />
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Update your password. Leave blank to keep it unchanged.</p>
                    <div className="form-group">
                        <label htmlFor="password">New Password</label>
                        <input id="password" name="password" type="password" className="form-control" value={formData.password} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                        <label htmlFor="confirmPassword">Confirm New Password</label>
                        <input id="confirmPassword" name="confirmPassword" type="password" className="form-control" value={formData.confirmPassword} onChange={handleChange} />
                    </div>
                    {error && <p style={{ color: 'var(--danger-color)', marginBottom: '1rem' }}>{error}</p>}
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button type="submit" className="btn btn-primary">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};