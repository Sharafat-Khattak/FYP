import { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import '../../styles/Dashboard.css';

export default function RolesPermissions() {
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadRoles();
    }, []);

    const loadRoles = async () => {
        try {
            setLoading(true);
            const rolesData = await adminService.getAllRoles();
            setRoles(rolesData);
            setError(null);
        } catch (err) {
            console.error('Error loading roles:', err);
            setError('Failed to load roles');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Loading roles...</div>;
    }

    if (error) {
        return (
            <div className="error-container">
                <p className="error-message">{error}</p>
                <button onClick={loadRoles} className="btn btn-primary">Retry</button>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>Roles & Permissions</h1>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">System Roles</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                        Manage user roles and their permissions
                    </p>
                </div>
                <div className="card-body">
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Role Name</th>
                                    <th>Description</th>
                                    <th>Permissions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {roles.map(role => (
                                    <tr key={role.id}>
                                        <td>
                                            <span className="badge badge-primary" style={{ fontSize: '14px' }}>
                                                {role.name}
                                            </span>
                                        </td>
                                        <td>{role.description || 'No description available'}</td>
                                        <td>
                                            {role.name === 'Admin' && (
                                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                    <span className="badge badge-success">Full Access</span>
                                                    <span className="badge badge-success">User Management</span>
                                                    <span className="badge badge-success">System Settings</span>
                                                </div>
                                            )}
                                            {role.name === 'Student' && (
                                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                    <span className="badge badge-info">Submit Proposals</span>
                                                    <span className="badge badge-info">View Projects</span>
                                                    <span className="badge badge-info">Submit Reports</span>
                                                </div>
                                            )}
                                            {role.name === 'Supervisor' && (
                                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                    <span className="badge badge-warning">Review Proposals</span>
                                                    <span className="badge badge-warning">Approve Logbooks</span>
                                                    <span className="badge badge-warning">Manage Students</span>
                                                </div>
                                            )}
                                            {role.name === 'FYP Coordinator' && (
                                                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                                                    <span className="badge badge-secondary">Schedule Defense</span>
                                                    <span className="badge badge-secondary">Register Groups</span>
                                                    <span className="badge badge-secondary">View All Projects</span>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header">
                    <h2 className="card-title">Permission Matrix</h2>
                </div>
                <div className="card-body">
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                        Overview of permissions across different roles
                    </p>
                    <div className="table-responsive">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Permission</th>
                                    <th>Admin</th>
                                    <th>Coordinator</th>
                                    <th>Supervisor</th>
                                    <th>Student</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>Manage Users</td>
                                    <td><span className="badge badge-success">✓</span></td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                </tr>
                                <tr>
                                    <td>View All Projects</td>
                                    <td><span className="badge badge-success">✓</span></td>
                                    <td><span className="badge badge-success">✓</span></td>
                                    <td><span className="badge badge-warning">Limited</span></td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                </tr>
                                <tr>
                                    <td>Schedule Defense</td>
                                    <td><span className="badge badge-success">✓</span></td>
                                    <td><span className="badge badge-success">✓</span></td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                </tr>
                                <tr>
                                    <td>Review Proposals</td>
                                    <td><span className="badge badge-success">✓</span></td>
                                    <td><span className="badge badge-success">✓</span></td>
                                    <td><span className="badge badge-success">✓</span></td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                </tr>
                                <tr>
                                    <td>Submit Proposals</td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                    <td><span className="badge badge-danger">✗</span></td>
                                    <td><span className="badge badge-success">✓</span></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
