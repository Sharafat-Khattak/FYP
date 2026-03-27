import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { authService } from '../../services/authService';
import './Sidebar.css';

export default function Sidebar() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const location = useLocation();
    const user = authService.getUser();
    const userRole = user?.roles?.[0]?.toLowerCase();

    // Role-specific menu items
    const menuItems = {
        student: [
            { icon: '🏠', label: 'Dashboard', path: '/dashboard/student' },
            { icon: '👥', label: 'My Group', path: '/student/group' },
            { icon: '📝', label: 'My Proposals', path: '/student/proposals' },
            { icon: '➕', label: 'New Proposal', path: '/student/proposal/new' },
            { icon: '📖', label: 'Logbook', path: '/student/logbook' },
            { icon: '📚', label: 'Logbook History', path: '/student/logbook/history' },
            { icon: '📊', label: 'Monthly Reports', path: '/student/monthly-reports' },
            { icon: '🎯', label: 'Workflow Status', path: '/student/workflow-status' },
            { icon: '📈', label: 'Meeting Progress', path: '/student/meeting-counter' },
            { icon: '🎓', label: 'My Defenses', path: '/student/my-defenses' },
            { icon: '💬', label: 'Feedback', path: '/student/feedback' },
            { icon: '👤', label: 'My Profile', path: '/profile' },
        ],
        supervisor: [
            { icon: '🏠', label: 'Dashboard', path: '/dashboard/supervisor' },
            { icon: '📝', label: 'Review Proposals', path: '/supervisor/proposals' },
            { icon: '✅', label: 'Approve Logbook', path: '/supervisor/logbook' },
            { icon: '👥', label: 'My Students', path: '/dashboard/supervisor/students' },
            { icon: '📊', label: 'Projects', path: '/dashboard/supervisor/projects' },
            { icon: '📅', label: 'Meetings', path: '/dashboard/supervisor' },
            { icon: '👤', label: 'My Profile', path: '/profile' },
        ],
        admin: [
            { icon: '🏠', label: 'Dashboard', path: '/dashboard/admin' },
            { icon: '👥', label: 'User Management', path: '/dashboard/admin/users' },
            { icon: '🔑', label: 'Roles & Permissions', path: '/dashboard/admin/roles' },
            { icon: '📊', label: 'Analytics', path: '/dashboard/admin/analytics' },
            { icon: '📋', label: 'Activity Logs', path: '/dashboard/admin/logs' },
            { icon: '⚙️', label: 'Settings', path: '/dashboard/admin/settings' },
            { icon: '👤', label: 'My Profile', path: '/profile' },
        ],
        'fyp coordinator': [
            { icon: '🏠', label: 'Dashboard', path: '/dashboard/coordinator' },
            { icon: '📝', label: 'Proposal Review', path: '/coordinator/proposals' },
            { icon: '📚', label: 'Logbook Monitor', path: '/coordinator/logbook-monitor' },
            { icon: '🎓', label: 'Schedule Defense', path: '/coordinator/defense-scheduler' },
            { icon: '📊', label: 'Defense Results', path: '/coordinator/defense-results' },
            { icon: '👥', label: 'Register Groups', path: '/coordinator/group-registration' },
            { icon: '📈', label: 'All Projects', path: '/dashboard/coordinator/projects' },
            { icon: '👨‍🏫', label: 'Supervisors', path: '/dashboard/coordinator/supervisors' },
            { icon: '📉', label: 'Analytics', path: '/dashboard/coordinator/projects' },
            { icon: '📅', label: 'Deadlines', path: '/coordinator/defense-scheduler' },
            { icon: '👤', label: 'My Profile', path: '/profile' },
        ],
        'evaluation committee': [
            { icon: '🏠', label: 'Dashboard', path: '/evaluation/dashboard' },
            { icon: '⭐', label: 'My Defenses', path: '/evaluation/dashboard' },
            { icon: '👤', label: 'My Profile', path: '/profile' },
        ],
    };

    const currentMenuItems = menuItems[userRole] || menuItems.student;

    const toggleSidebar = () => {
        setIsCollapsed(!isCollapsed);
    };

    const toggleMobileSidebar = () => {
        setIsMobileOpen(!isMobileOpen);
    };

    const isActive = (path) => {
        return location.pathname === path;
    };

    return (
        <>
            {/* Mobile Toggle Button */}
            <button
                className="mobile-sidebar-toggle"
                onClick={toggleMobileSidebar}
                aria-label="Toggle sidebar"
            >
                <span className="hamburger-icon">☰</span>
            </button>

            {/* Mobile Overlay */}
            {isMobileOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={toggleMobileSidebar}
                />
            )}

            {/* Sidebar */}
            <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}>
                {/* Sidebar Header */}
                <div className="sidebar-header">
                    <div className="sidebar-logo">
                        {!isCollapsed && <span className="logo-text">FYP System</span>}
                        {isCollapsed && <span className="logo-icon">📚</span>}
                    </div>
                    <button
                        className="sidebar-toggle"
                        onClick={toggleSidebar}
                        aria-label="Toggle sidebar"
                    >
                        <span className="toggle-icon">{isCollapsed ? '→' : '←'}</span>
                    </button>
                </div>

                {/* User Info */}
                <div className="sidebar-user">
                    <div className="user-avatar">
                        {user?.firstName?.charAt(0) || 'U'}
                    </div>
                    {!isCollapsed && (
                        <div className="user-info">
                            <div className="user-name">{user?.firstName} {user?.lastName}</div>
                            <div className="user-role">{user?.roles?.[0]}</div>
                        </div>
                    )}
                </div>

                {/* Navigation Menu */}
                <nav className="sidebar-nav">
                    <ul className="nav-list">
                        {currentMenuItems.map((item, index) => (
                            <li key={index} className="nav-item">
                                <Link
                                    to={item.path}
                                    className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                                    onClick={() => setIsMobileOpen(false)}
                                    title={isCollapsed ? item.label : ''}
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    {!isCollapsed && <span className="nav-label">{item.label}</span>}
                                    {isActive(item.path) && <span className="active-indicator" />}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Sidebar Footer */}
                <div className="sidebar-footer">
                    <button
                        className="logout-button"
                        onClick={() => {
                            authService.logout();
                            window.location.href = '/';
                        }}
                        title={isCollapsed ? 'Logout' : ''}
                    >
                        <span className="nav-icon">🚪</span>
                        {!isCollapsed && <span className="nav-label">Logout</span>}
                    </button>
                </div>
            </aside>
        </>
    );
}
