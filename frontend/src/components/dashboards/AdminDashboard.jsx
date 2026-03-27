import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import { adminService } from '../../services/adminService';
import StatCard from '../shared/StatCard';
import UserModal from '../admin/UserModal';
import ConfirmModal from '../shared/ConfirmModal';
import '../../styles/Dashboard.css';

export default function AdminDashboard() {
    const [user, setUser] = useState(null);
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState(null);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Modal states
    const [isUserModalOpen, setIsUserModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [userToDelete, setUserToDelete] = useState(null);

    useEffect(() => {
        const userData = authService.getUser();
        setUser(userData);
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        setError(null);
        try {
            const [usersData, statsData, rolesData] = await Promise.all([
                adminService.getAllUsers(),
                adminService.getSystemStats(),
                adminService.getAllRoles()
            ]);
            setUsers(usersData);
            setStats(statsData);
            setRoles(rolesData);
        } catch (err) {
            console.error('Error loading admin data:', err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = () => {
        setSelectedUser(null);
        setIsUserModalOpen(true);
    };

    const handleEditUser = async (userId) => {
        try {
            const userData = await adminService.getUser(userId);
            setSelectedUser(userData);
            setIsUserModalOpen(true);
        } catch (err) {
            console.error('Error fetching user:', err);
            setError(err.message);
        }
    };

    const handleDeleteUser = (user) => {
        setUserToDelete(user);
        setIsDeleteModalOpen(true);
    };

    const confirmDeleteUser = async () => {
        if (!userToDelete) return;

        try {
            await adminService.deleteUser(userToDelete.id);
            await loadData(); // Reload data
        } catch (err) {
            console.error('Error deleting user:', err);
            setError(err.message);
        }
    };

    const handleUserSubmit = async (userData) => {
        try {
            if (selectedUser) {
                // Update existing user
                await adminService.updateUser(selectedUser.id, userData);
            } else {
                // Create new user
                await adminService.createUser(userData);
            }
            await loadData(); // Reload data
            setIsUserModalOpen(false);
        } catch (err) {
            console.error('Error saving user:', err);
            throw err; // Re-throw to be handled by the modal
        }
    };

    if (loading) {
        return (
            <div className="dashboard-container">
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                    <div className="loading-spinner"></div>
                    <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading admin dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-container">
                <div className="error-banner" style={{ margin: '2rem' }}>
                    <strong>Error:</strong> {error}
                    <button onClick={loadData} className="btn-primary" style={{ marginLeft: '1rem' }}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            {/* Header */}
            <div className="dashboard-header">
                <h1 className="dashboard-welcome">
                    Admin Dashboard ⚙️
                </h1>
                <p className="dashboard-subtitle">
                    System Administration & Management
                </p>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <StatCard
                    icon="👥"
                    label="Total Users"
                    value={stats?.totalUsers || 0}
                    color="var(--accent)"
                />
                <StatCard
                    icon="📊"
                    label="Active Projects"
                    value={stats?.activeProjects || 0}
                    color="var(--primary)"
                />
                <StatCard
                    icon="🎓"
                    label="Students"
                    value={stats?.totalStudents || 0}
                    color="var(--success)"
                />
                <StatCard
                    icon="👨‍🏫"
                    label="Supervisors"
                    value={stats?.totalSupervisors || 0}
                    color="var(--secondary)"
                />
            </div>

            {/* Main Grid */}
            <div className="dashboard-grid">
                {/* User Management */}
                <div className="grid-col-8">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">User Management</h2>
                            <button
                                className="btn-primary"
                                style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}
                                onClick={handleCreateUser}
                            >
                                + Add User
                            </button>
                        </div>
                        <div className="card-body">
                            {users.length === 0 ? (
                                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                                    No users found
                                </p>
                            ) : (
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Roles</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(user => (
                                            <tr key={user.id}>
                                                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                                    {user.fullName}
                                                </td>
                                                <td>{user.email}</td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                                                        {user.roles.map((role, idx) => (
                                                            <span key={idx} style={{
                                                                padding: '0.25rem 0.75rem',
                                                                borderRadius: '999px',
                                                                background: 'rgba(99, 102, 241, 0.2)',
                                                                color: 'var(--primary-light)',
                                                                fontSize: '0.85rem'
                                                            }}>
                                                                {role}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span style={{
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '999px',
                                                        background: user.isActive
                                                            ? 'rgba(16, 185, 129, 0.2)'
                                                            : 'rgba(239, 68, 68, 0.2)',
                                                        color: user.isActive ? 'var(--success)' : 'var(--danger)',
                                                        fontSize: '0.85rem'
                                                    }}>
                                                        {user.isActive ? 'Active' : 'Inactive'}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                        <button
                                                            className="btn-edit"
                                                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                                                            onClick={() => handleEditUser(user.id)}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            className="btn-delete"
                                                            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                                                            onClick={() => handleDeleteUser(user)}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid-col-4">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">Quick Actions</h2>
                        </div>
                        <div className="card-body">
                            <div className="quick-actions">
                                <button className="action-button" onClick={handleCreateUser}>
                                    <span className="action-icon">👤</span>
                                    <span className="action-label">Add User</span>
                                </button>
                                <button className="action-button" onClick={loadData}>
                                    <span className="action-icon">🔄</span>
                                    <span className="action-label">Refresh Data</span>
                                </button>
                                <button className="action-button">
                                    <span className="action-icon">📊</span>
                                    <span className="action-label">View Reports</span>
                                </button>
                                <button className="action-button">
                                    <span className="action-icon">⚙️</span>
                                    <span className="action-label">Settings</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* System Health */}
                    <div className="dashboard-card" style={{ marginTop: 'var(--spacing-md)' }}>
                        <div className="card-header">
                            <h2 className="card-title">System Health</h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Active Users</span>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--success)' }}>
                                            {stats?.activeUsers || 0}/{stats?.totalUsers || 0}
                                        </span>
                                    </div>
                                    <div className="progress-bar">
                                        <div className="progress-fill" style={{
                                            width: `${stats?.totalUsers ? (stats.activeUsers / stats.totalUsers * 100) : 0}%`,
                                            background: 'var(--success)'
                                        }} />
                                    </div>
                                </div>
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Projects</span>
                                        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--primary)' }}>
                                            {stats?.totalProjects || 0}
                                        </span>
                                    </div>
                                    <div className="progress-bar">
                                        <div className="progress-fill" style={{ width: '85%', background: 'var(--primary)' }} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="grid-col-12">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">Recent Activity</h2>
                        </div>
                        <div className="card-body">
                            {stats?.recentActivities && stats.recentActivities.length > 0 ? (
                                <div className="timeline">
                                    {stats.recentActivities.map(activity => (
                                        <div key={activity.id} className="timeline-item">
                                            <div className="timeline-date">{activity.timeAgo}</div>
                                            <div className="timeline-title">{activity.action}</div>
                                            <div className="timeline-description">by {activity.userName}</div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
                                    No recent activity
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <UserModal
                isOpen={isUserModalOpen}
                onClose={() => setIsUserModalOpen(false)}
                onSubmit={handleUserSubmit}
                user={selectedUser}
                roles={roles}
            />

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDeleteUser}
                title="Delete User"
                message={`Are you sure you want to delete ${userToDelete?.fullName}? This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                isDestructive={true}
            />
        </div>
    );
}
