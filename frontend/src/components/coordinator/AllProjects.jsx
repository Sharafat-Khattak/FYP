import { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../shared/LoadingSpinner';
import './AllProjects.css';

const AllProjects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const response = await api.get('/projects/all');
            setProjects(response.data);
        } catch (err) {
            console.error('Error fetching projects:', err);
            setError(err.response?.data?.message || 'Failed to fetch projects');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'Pending': { class: 'status-pending', icon: '⏳' },
            'InProgress': { class: 'status-in-progress', icon: '🚀' },
            'Completed': { class: 'status-completed', icon: '✅' },
            'Cancelled': { class: 'status-cancelled', icon: '❌' }
        };
        const config = statusConfig[status] || statusConfig['Pending'];
        return (
            <span className={`status-badge ${config.class}`}>
                {config.icon} {status}
            </span>
        );
    };

    if (loading) {
        return <LoadingSpinner fullScreen size="large" text="Loading projects..." />;
    }

    return (
        <div className="all-projects-container">
            <div className="projects-header">
                <h2>All FYP Projects</h2>
                <p className="projects-count">{projects.length} project(s)</p>
            </div>

            {error && (
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    {error}
                </div>
            )}

            {projects.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📁</div>
                    <h3>No Projects Yet</h3>
                    <p>Projects will appear here once proposals are approved</p>
                </div>
            ) : (
                <div className="projects-table-container">
                    <table className="projects-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Student</th>
                                <th>Group</th>
                                <th>Supervisor</th>
                                <th>Status</th>
                                <th>Start Date</th>
                                <th>Grade</th>
                            </tr>
                        </thead>
                        <tbody>
                            {projects.map((project) => (
                                <tr key={project.id}>
                                    <td>
                                        <div className="project-title-cell">
                                            <strong>{project.title}</strong>
                                            <small>{project.description.substring(0, 60)}...</small>
                                        </div>
                                    </td>
                                    <td>{project.studentName}</td>
                                    <td>{project.groupName || 'Individual'}</td>
                                    <td>{project.supervisorName}</td>
                                    <td>{getStatusBadge(project.status)}</td>
                                    <td>{new Date(project.startDate).toLocaleDateString()}</td>
                                    <td>{project.grade ? `${project.grade}%` : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AllProjects;
