import React from 'react';

export const Sidebar = ({ role, onLogout, theme, toggleTheme, activeView, setActiveView, isMobileOpen, onClose }) => {
    const adminNav = [
        { key: 'events', label: 'Events' },
        { key: 'attendees', label: 'Attendees' },
        { key: 'groups', label: 'Groups' },
    ];
    const userNav = [
        { key: 'dashboard', label: 'Dashboard' },
        { key: 'events', label: 'All Events' },
        { key: 'profile', label: 'My Profile' },
    ];
    
    const navItems = role === 'admin' ? adminNav : userNav;

    return (
        <>
            {isMobileOpen && <div className="sidebar-overlay" onClick={onClose}></div>}
            <aside className={`sidebar ${isMobileOpen ? 'is-mobile-open' : ''}`}>
                <div>
                    <div className="sidebar-header">
                       <div className="logo">EFBC</div>
                       <button className="icon-btn close-sidebar-btn" onClick={onClose} aria-label="Close menu">&times;</button>
                    </div>
                    <nav className="sidebar-nav">
                        {navItems.map(item => (
                            <button 
                                key={item.key} 
                                className={`nav-item ${activeView === item.key ? 'nav-item-active' : ''}`}
                                onClick={() => setActiveView(item.key)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </div>
                <div className="sidebar-footer">
                    <div className="user-info">
                        Logged in as <strong>{role}</strong>
                    </div>
                    <div className="sidebar-actions">
                        <button className="icon-btn" onClick={toggleTheme} aria-label="Toggle theme">
                            {theme === 'light' ? '🌙' : '☀️'}
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={onLogout}>Logout</button>
                    </div>
                </div>
            </aside>
        </>
    );
};