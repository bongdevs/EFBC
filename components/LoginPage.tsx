import React from 'react';

export const LoginPage = ({ onLogin }) => (
    <div className="login-container">
        <div className="login-card">
            <h1>EFBC Conference Portal</h1>
            <p>Please select your role to proceed.</p>
            <div className="login-actions">
                <button className="btn btn-primary" onClick={() => onLogin("admin")}>Login as Admin</button>
                <button className="btn btn-secondary" onClick={() => onLogin("user")}>Login as User</button>
            </div>
        </div>
    </div>
);
