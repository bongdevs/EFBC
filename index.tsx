import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { MOCK_EVENTS, MOCK_REGISTRATIONS, MOCK_GROUPS } from './lib';
import { LoginPage } from './components/LoginPage';
import { Sidebar } from './components/Sidebar';
import { UserDashboard } from './components/UserDashboard';
import { UserEvents } from './components/UserEvents';
import { UserProfile } from './components/UserProfile';
import { AdminEvents } from './components/AdminEvents';
import { AdminAttendees } from './components/AdminAttendees';
import { AdminGroups } from './components/AdminGroups';
import { EventDetailsPage } from './components/EventDetailsPage';

const App = () => {
    const [theme, setTheme] = useState('dark');
    const [role, setRole] = useState(null); // null, 'user', 'admin'
    const [view, setView] = useState(''); // dashboard, events, attendees, etc.
    const [events, setEvents] = useState(MOCK_EVENTS);
    const [registrations, setRegistrations] = useState(MOCK_REGISTRATIONS);
    const [groups, setGroups] = useState(MOCK_GROUPS);
    const [viewingEventId, setViewingEventId] = useState(null);
    const [user, setUser] = useState({ id: 999, name: "Current User", email: "current.user@example.com" });
    const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);


    useEffect(() => {
        document.body.className = `${theme}-theme`;
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
    };

    const handleLogin = (selectedRole) => {
        setRole(selectedRole);
        setView(selectedRole === 'admin' ? 'events' : 'dashboard');
    };
    const handleLogout = () => {
        setRole(null);
        setView('');
    };
    
    const handleSaveRegistration = (regData, currentUserId = null) => {
        if (regData.id) { // Edit existing registration
            setRegistrations(regs => regs.map(r => r.id === regData.id ? regData : r));
        } else if (currentUserId) { // Create new registration for a specific user
            setRegistrations(regs => [...regs, { ...regData, id: Date.now(), userId: currentUserId }]);
        }
    };

    const handleCancelRegistration = (regId) => {
        if (window.confirm("Are you sure you want to cancel your registration for this event?")) {
            setRegistrations(regs => regs.filter(r => r.id !== regId));
            setGroups(grps => grps.map(g => ({
                ...g,
                members: g.members.filter(m => m !== regId)
            })));
        }
    };

    const handleUpdateProfile = (updatedData) => {
        setUser(prev => ({ ...prev, ...updatedData }));
        // Also update any existing registrations with the new name/email
        setRegistrations(regs => regs.map(r => {
            if (r.userId === user.id) {
                return { ...r, name: updatedData.name, email: updatedData.email };
            }
            return r;
        }));
        alert("Profile updated successfully!");
    };


    const handleDeleteEvent = (eventId) => {
        if (window.confirm("Are you sure you want to delete this event? This will also remove all associated registrations and groups.")) {
            setEvents(prev => prev.filter(e => e.id !== eventId));
            setRegistrations(prev => prev.filter(r => r.eventId !== eventId));
            setGroups(prev => prev.filter(g => g.eventId !== eventId));
        }
    };

    const handleDeleteGroup = (groupId) => {
        if (window.confirm("Are you sure you want to delete this group? All members will become unassigned.")) {
            setGroups(prev => prev.filter(g => g.id !== groupId));
        }
    };

    const handleCreateGroup = (groupData) => {
        setGroups(prev => [...prev, { ...groupData, id: Date.now(), members: [] }]);
    };
    
    const handleDeleteRegistrations = (regIds) => {
        setRegistrations(regs => regs.filter(r => !regIds.includes(r.id)));
        setGroups(grps => grps.map(g => ({
            ...g,
            members: g.members.filter(m => !regIds.includes(m))
        })));
    };

    const handleBulkAssignGroup = (regIds, targetGroupId) => {
        const targetGroup = groups.find(g => g.id === targetGroupId);
        if (!targetGroup) return;

        const validRegsToMove = registrations
            .filter(r => regIds.includes(r.id) && r.category === targetGroup.category)
            .map(r => r.id);

        if (validRegsToMove.length === 0) {
            alert(`None of the selected attendees are in the "${targetGroup.category}" category.`);
            return;
        }

        setGroups(currentGroups => {
            const cleanedGroups = currentGroups.map(g => {
                if (g.id === targetGroupId) return g;
                return { ...g, members: g.members.filter(m => !validRegsToMove.includes(m)) };
            });

            return cleanedGroups.map(g => {
                if (g.id === targetGroupId) {
                    const newMembers = [...g.members];
                    validRegsToMove.forEach(memberId => {
                        if (!newMembers.includes(memberId)) newMembers.push(memberId);
                    });
                    return { ...g, members: newMembers };
                }
                return g;
            });
        });
        
        alert(`Successfully assigned ${validRegsToMove.length} attendee(s) to "${targetGroup.name}".`);
    };
    
    const handleSetActiveView = (newView) => {
        setViewingEventId(null);
        setView(newView);
        setMobileSidebarOpen(false);
    };

    const renderView = () => {
        if (role === 'user') {
            switch(view) {
                case 'events':
                    return <UserEvents
                                events={events}
                                registrations={registrations}
                                handleSaveRegistration={(regData) => handleSaveRegistration(regData, user.id)}
                                handleCancelRegistration={handleCancelRegistration}
                                user={user}
                            />;
                case 'profile':
                    return <UserProfile user={user} onUpdateProfile={handleUpdateProfile} />;
                case 'dashboard':
                default:
                    return <UserDashboard 
                                events={events} 
                                registrations={registrations} 
                                handleSaveRegistration={(regData) => handleSaveRegistration(regData, user.id)}
                                handleCancelRegistration={handleCancelRegistration}
                                user={user} 
                            />;
            }
        }
        if (role === 'admin') {
            if (view === 'events' && viewingEventId) {
                const event = events.find(e => e.id === viewingEventId);
                if (!event) {
                    setViewingEventId(null);
                    return null;
                }
                return <EventDetailsPage 
                            event={event} 
                            registrations={registrations}
                            groups={groups}
                            onBack={() => setViewingEventId(null)}
                        />;
            }

            switch(view) {
                case 'events':
                    return <AdminEvents 
                                events={events} 
                                setEvents={setEvents} 
                                handleDeleteEvent={handleDeleteEvent} 
                                onViewEvent={setViewingEventId}
                            />;
                case 'attendees':
                    return <AdminAttendees 
                                registrations={registrations}
                                events={events}
                                groups={groups}
                                handleSaveRegistration={handleSaveRegistration}
                                handleDeleteRegistrations={handleDeleteRegistrations}
                                handleBulkAssignGroup={handleBulkAssignGroup}
                            />;
                case 'groups':
                    return <AdminGroups 
                                registrations={registrations} 
                                groups={groups} 
                                setGroups={setGroups} 
                                handleDeleteGroup={handleDeleteGroup}
                                handleCreateGroup={handleCreateGroup}
                            />;
                default:
                    return <AdminEvents 
                                events={events} 
                                setEvents={setEvents} 
                                handleDeleteEvent={handleDeleteEvent}
                                onViewEvent={setViewingEventId}
                            />;
            }
        }
        return null;
    };

    if (!role) {
        return <LoginPage onLogin={handleLogin} />;
    }

    return (
        <div className="app-layout">
            <Sidebar 
                role={role} 
                onLogout={handleLogout} 
                theme={theme} 
                toggleTheme={toggleTheme} 
                activeView={view}
                setActiveView={handleSetActiveView}
                isMobileOpen={isMobileSidebarOpen}
                onClose={() => setMobileSidebarOpen(false)}
            />
            <main className="main-content">
                 <header className="mobile-header no-print">
                    <div className="logo">EFBC</div>
                    <button className="icon-btn menu-toggle" onClick={() => setMobileSidebarOpen(true)} aria-label="Open menu">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
                    </button>
                </header>
                {renderView()}
            </main>
        </div>
    );
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);