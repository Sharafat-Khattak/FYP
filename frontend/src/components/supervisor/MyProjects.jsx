import { useState, useEffect } from 'react';
import api from '../../services/api';
import { authService } from '../../services/authService';
import './MyProjects.css';

const MyProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const user = authService.getUser();
            const userId = user?.id;

            if (!userId) {
                setError('User ID not found');
                setLoading(false);
                return;
            }

            // First get supervisor ID from user ID
            const supervisorResponse = await api.get(`/supervisors/by-user/${userId}`);
            const supervisorId = supervisorResponse.data.id;

            // Then get projects for this supervisor
            const response = await api.get(`/projects/supervisor/${supervisorId}`);
            setProjects(response.data);
        } catch (err) {
            console.error('Error fetching projects:', err);
            setError('Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeClass = (status) => {
        switch (status?.toLowerCase()) {
            case 'active':
                return 'status-active';
            case 'completed':
                return 'status-completed';
            case 'pending':
                return 'status-pending';
            default:
                return 'status-default';
        }
    };

    if (loading) {
        return <div className="loading">Loading projects...</div>;
    }

    return (
        <div className="my-projects">
            <h1>📊 My Projects</h1>
            <p className="subtitle">Projects you are supervising</p>

            {error && <div className="error-message">{error}</div>}

            {projects.length === 0 ? (
                <div className="no-projects">
                    <p>No projects found</p>
                    <small>You don't have any assigned projects yet</small>
                </div>
            ) : (
                <div className="projects-grid">
                    {projects.map((project) => (
                        <div key={project.id} className="project-card">
                            <div className="project-header">
                                <h3>{project.title}</h3>
                                <span className={`status-badge ${getStatusBadgeClass(project.status)}`}>
                                    {project.status}
                                </span>
                            </div>
                            <div className="project-body">
                                {project.description && (
                                    <p className="project-description">{project.description}</p>
                                )}
                                <div className="project-details">
                                    <div className="detail-row">
                                        <span className="label">Group:</span>
                                        <span className="value">{project.groupName || 'Not assigned'}</span>
                                    </div>
                                    {project.startDate && (
                                        <div className="detail-row">
                                            <span className="label">Start Date:</span>
                                            <span className="value">
                                                {new Date(project.startDate).toLocaleDateString()}
                                            </span>
                                        </div>
                                    )}
                                    {project.endDate && (
                                        <div className="detail-row">
                                            <span className="label">End Date:</span>
                                            <span className="value">
                                                {new Date(project.endDate).toLocaleDateString()}
                                            </span>
                                        </div>
                                    )}
                                    {project.grade && (
                                        <div className="detail-row">
                                            <span className="label">Grade:</span>
                                            <span className="value grade">{project.grade}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyProjects;
