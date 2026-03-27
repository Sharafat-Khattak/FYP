import { useState, useEffect } from 'react';
import api from '../../services/api';
import './SupervisorsList.css';

const SupervisorsList = () => {
    const [supervisors, setSupervisors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchSupervisors();
    }, []);

    const fetchSupervisors = async () => {
        try {
            const response = await api.get('/admin/supervisors');
            setSupervisors(response.data);
        } catch (err) {
            console.error('Error fetching supervisors:', err);
            setError(err.response?.data?.message || 'Failed to fetch supervisors');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="supervisors-loading">
                <div className="spinner-large"></div>
                <p>Loading supervisors...</p>
            </div>
        );
    }

    return (
        <div className="supervisors-container">
            <div className="supervisors-header">
                <h2>Supervisors Directory</h2>
                <p className="supervisors-count">{supervisors.length} supervisor(s)</p>
            </div>

            {error && (
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    {error}
                </div>
            )}

            {supervisors.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">👨‍🏫</div>
                    <h3>No Supervisors Found</h3>
                    <p>No supervisors have been registered yet</p>
                </div>
            ) : (
                <div className="supervisors-grid">
                    {supervisors.map((supervisor) => (
                        <div key={supervisor.id} className="supervisor-card">
                            <div className="supervisor-avatar">
                                {supervisor.firstName.charAt(0)}{supervisor.lastName.charAt(0)}
                            </div>
                            <div className="supervisor-info">
                                <h3>{supervisor.firstName} {supervisor.lastName}</h3>
                                <p className="supervisor-email">📧 {supervisor.email}</p>
                                {supervisor.department && (
                                    <p className="supervisor-department">🏢 {supervisor.department}</p>
                                )}
                                {supervisor.phoneNumber && (
                                    <p className="supervisor-phone">📱 {supervisor.phoneNumber}</p>
                                )}
                                {supervisor.specialization && (
                                    <div className="supervisor-specialization">
                                        <strong>Specialization:</strong>
                                        <p>{supervisor.specialization}</p>
                                    </div>
                                )}
                                <div className="supervisor-stats">
                                    <div className="stat">
                                        <span className="stat-value">{supervisor.currentStudents || 0}</span>
                                        <span className="stat-label">Current Students</span>
                                    </div>
                                    <div className="stat">
                                        <span className="stat-value">{supervisor.maxStudents || 5}</span>
                                        <span className="stat-label">Max Capacity</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SupervisorsList;
