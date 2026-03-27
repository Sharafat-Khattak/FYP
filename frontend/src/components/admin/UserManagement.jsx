import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import UserModal from '../admin/UserModal';
import ConfirmModal from '../shared/ConfirmModal';
import '../../styles/Dashboard.css';
import '../../styles/Modal.css';

export default function UserManagement() {
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showUserModal, setShowUserModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isEditMode, setIsEditMode] = useState(false);

    useEffect(() => {
        loadUsers();
        loadRoles();
    }, []);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const usersData = await adminService.getAllUsers();
            setUsers(usersData);
            setError(null);
        } catch (err) {
            console.error('Error loading users:', err);
            setError('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const loadRoles = async () => {
        try {
            const rolesData = await adminService.getAllRoles();
            setRoles(rolesData);
        } catch (err) {
            console.error('Error loading roles:', err);
        }
    };

    const handleCreateUser = () => {
        setSelectedUser(null);
        setIsEditMode(false);
        setShowUserModal(true);
    };

    const handleEditUser = (user) => {
        setSelectedUser(user);
        setIsEditMode(true);
        setShowUserModal(true);
    };

    const handleDeleteUser = (user) => {
        setSelectedUser(user);
        setShowDeleteModal(true);
    };

    const handleUserSubmit = async (userData) => {
        try {
            if (isEditMode && selectedUser) {
                await adminService.updateUser(selectedUser.id, userData);
            } else {
                await adminService.createUser(userData);
            }
            setShowUserModal(false);
            loadUsers();
        } catch (err) {
            console.error('Error saving user:', err);
            throw err;
        }
    };

    const confirmDelete = async () => {
        try {
            await adminService.deleteUser(selectedUser.id);
            setShowDeleteModal(false);
            loadUsers();
        } catch (err) {
            console.error('Error deleting user:', err);
            alert('Failed to delete user');
        }
    };

    if (loading) {
        return <div className="loading">Loading users...</div>;
    }

    if (error) {
        return (
            <div className="error-container">
                <p className="error-message">{error}</p>
                <button onClick={loadUsers} className="btn btn-primary">Retry</button>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>User Management</h1>
                <button onClick={handleCreateUser} className="btn btn-primary">
                    + Add User
                </button>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">All Users</h2>
                    <button onClick={loadUsers} className="btn btn-secondary">
                        🔄 Refresh
                    </button>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role(s)</th>
                                    <th>Status</th>
                                    <th>Created At</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.id}>
                                        <td>{user.firstName} {user.lastName}</td>
                                        <td>{user.email}</td>
                                        <td>
                                            {user.roles.map((role, idx) => (
                                                <span key={idx} className="badge badge-primary">
                                                    {role}
                                                </span>
                                            ))}
                                        </td>
                                        <td>
                                            <span className={`badge ${user.isActive ? 'badge-success' : 'badge-danger'}`}>
                                                {user.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </td>
                                        <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <button
                                                onClick={() => handleEditUser(user)}
                                                className="btn btn-sm btn-secondary"
                                                style={{ marginRight: '8px' }}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDeleteUser(user)}
                                                className="btn btn-sm btn-danger"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {showUserModal && (
                <UserModal
                    user={selectedUser}
                    roles={roles}
                    isEdit={isEditMode}
                    onClose={() => setShowUserModal(false)}
                    onSubmit={handleUserSubmit}
                />
            )}

            {showDeleteModal && (
                <ConfirmModal
                    title="Delete User"
                    message={`Are you sure you want to delete ${selectedUser?.firstName} ${selectedUser?.lastName}? This action cannot be undone.`}
                    onConfirm={confirmDelete}
                    onCancel={() => setShowDeleteModal(false)}
                    confirmText="Delete"
                    isDestructive={true}
                />
            )}
        </div>
    );
}
