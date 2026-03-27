import { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../shared/LoadingSpinner';
import './MyProject.css';

const MyProject = () => {
    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProject();
    }, []);

    const fetchProject = async () => {
        try {
            const response = await api.get('/projects/my-project');
            setProject(response.data);
        } catch (err) {
            console.error('Error fetching project:', err);
            if (err.response?.status === 404) {
                setError('No project found. Your proposal needs to be approved by the coordinator first.');
            } else {
                setError(err.response?.data?.message || 'Failed to fetch project');
            }
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'Pending': { class: 'status-pending', icon: '⏳', text: 'Pending' },
            'InProgress': { class: 'status-in-progress', icon: '🚀', text: 'In Progress' },
            'Completed': { class: 'status-completed', icon: '✅', text: 'Completed' },
            'Cancelled': { class: 'status-cancelled', icon: '❌', text: 'Cancelled' }
        };
        const config = statusConfig[status] || statusConfig['Pending'];
        return (
            <span className={`status-badge ${config.class}`}>
                {config.icon} {config.text}
            </span>
        );
    };

    if (loading) {
        return <LoadingSpinner fullScreen size="large" text="Loading your project..." />;
    }

    if (error) {
        return (
            <div className="my-project-container">
                <div className="error-state">
                    <div className="error-icon">📋</div>
                    <h3>No Project Yet</h3>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="my-project-container">
            <div className="project-header">
                <div>
                    <h2>{project.title}</h2>
                    {getStatusBadge(project.status)}
                </div>
            </div>

            <div className="project-content">
                <div className="project-card">
                    <h3>📝 Project Description</h3>
                    <p>{project.description}</p>
                </div>

                <div className="project-info-grid">
                    <div className="info-card">
                        <div className="info-icon">👨‍🏫</div>
                        <div className="info-content">
                            <label>Supervisor</label>
                            <p>{project.supervisorName}</p>
                        </div>
                    </div>

                    {project.groupName && (
                        <div className="info-card">
                            <div className="info-icon">👥</div>
                            <div className="info-content">
                                <label>Group</label>
                                <p>{project.groupName}</p>
                            </div>
                        </div>
                    )}

                    <div className="info-card">
                        <div className="info-icon">📅</div>
                        <div className="info-content">
                            <label>Start Date</label>
                            <p>{new Date(project.startDate).toLocaleDateString()}</p>
                        </div>
                    </div>

                    {project.endDate && (
                        <div className="info-card">
                            <div className="info-icon">🏁</div>
                            <div className="info-content">
                                <label>End Date</label>
                                <p>{new Date(project.endDate).toLocaleDateString()}</p>
                            </div>
                        </div>
                    )}

                    {project.grade && (
                        <div className="info-card">
                            <div className="info-icon">📊</div>
                            <div className="info-content">
                                <label>Grade</label>
                                <p className="grade">{project.grade}%</p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="project-actions">
                    <button className="btn-primary">📖 View Logbook</button>
                    <button className="btn-primary">📄 Monthly Reports</button>
                    <button className="btn-primary">📊 View Progress</button>
                </div>
            </div>
        </div>
    );
};

export default MyProject;
