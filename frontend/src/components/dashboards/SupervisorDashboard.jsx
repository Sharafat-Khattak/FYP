import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import api from '../../services/api';
import StatCard from '../shared/StatCard';
import ProgressBar from '../shared/ProgressBar';
import '../../styles/Dashboard.css';

export default function SupervisorDashboard() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const userData = authService.getUser();
        setUser(userData);
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await api.get('/dashboard/supervisor');
            setDashboardData(response.data);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Loading dashboard...</div>;
    }

    if (error) {
        return <div className="error-message">{error}</div>;
    }

    const projects = dashboardData?.recentProjects || [];
    const pendingReviews = dashboardData?.pendingReviews || [];

    return (
        <div className="dashboard-container">
            {/* Header */}
            <div className="dashboard-header">
                <h1 className="dashboard-welcome">
                    Welcome, {user?.firstName || 'Supervisor'}! 👨‍🏫
                </h1>
                <p className="dashboard-subtitle">
                    {user?.supervisorInfo?.department} Department
                </p>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <StatCard
                    icon="👥"
                    label="Total Students"
                    value={dashboardData?.totalStudents || 0}
                    color="var(--secondary)"
                />
                <StatCard
                    icon="📊"
                    label="Active Projects"
                    value={dashboardData?.totalProjects || 0}
                    color="var(--primary)"
                />
                <StatCard
                    icon="⏳"
                    label="Pending Reviews"
                    value={(dashboardData?.pendingLogbookApprovals || 0) + (dashboardData?.pendingProposalReviews || 0)}
                    color="var(--warning)"
                />
                <StatCard
                    icon="⭐"
                    label="Average Progress"
                    value={`${dashboardData?.averageProgress || 0}%`}
                    color="var(--success)"
                />
            </div>

            {/* Main Grid */}
            <div className="dashboard-grid">
                {/* Supervised Projects */}
                <div className="grid-col-8">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">Supervised Projects</h2>
                            <Link to="/dashboard/supervisor/projects" className="card-action">View All →</Link>
                        </div>
                        <div className="card-body">
                            {projects.length > 0 ? (
                                projects.map(project => (
                                    <div key={project.projectId} className="project-card">
                                        <div className="project-header">
                                            <div>
                                                <div className="project-title">{project.title}</div>
                                                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                    {project.studentName} {project.groupName && `• ${project.groupName}`}
                                                </div>
                                            </div>
                                            <span className={`project-status ${project.status.toLowerCase().replace(' ', '-')}`}>
                                                {project.status}
                                            </span>
                                        </div>
                                        <ProgressBar
                                            label="Progress"
                                            value={project.progress}
                                            max={100}
                                            color="var(--secondary)"
                                        />
                                    </div>
                                ))
                            ) : (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                                    No projects found
                                </p>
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
                                <button className="action-button" onClick={() => navigate('/supervisor/proposals')}>
                                    <span className="action-icon">📝</span>
                                    <span className="action-label">Review Submission</span>
                                </button>
                                <button className="action-button" onClick={() => navigate('/dashboard/supervisor/students')}>
                                    <span className="action-icon">💬</span>
                                    <span className="action-label">Message Students</span>
                                </button>
                                <button className="action-button" onClick={() => navigate('/dashboard/supervisor')}>
                                    <span className="action-icon">📅</span>
                                    <span className="action-label">Schedule Meeting</span>
                                </button>
                                <button className="action-button" onClick={() => navigate('/dashboard/supervisor/projects')}>
                                    <span className="action-icon">📊</span>
                                    <span className="action-label">Generate Report</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pending Reviews */}
                <div className="grid-col-12">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">Pending Reviews</h2>
                            <Link to="/supervisor/proposals" className="card-action">View All →</Link>
                        </div>
                        <div className="card-body">
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Submission Title</th>
                                        <th>Type</th>
                                        <th>Submitted</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {pendingReviews.length > 0 ? (
                                        pendingReviews.map(review => (
                                            <tr key={`${review.type}-${review.id}`}>
                                                <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{review.studentName}</td>
                                                <td>{review.title}</td>
                                                <td>
                                                    <span style={{
                                                        padding: '0.25rem 0.75rem',
                                                        borderRadius: '999px',
                                                        background: review.type === 'Logbook' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(99, 102, 241, 0.2)',
                                                        color: review.type === 'Logbook' ? 'var(--success)' : 'var(--primary-light)',
                                                        fontSize: '0.85rem'
                                                    }}>
                                                        {review.type}
                                                    </span>
                                                </td>
                                                <td>{new Date(review.submittedDate).toLocaleDateString()}</td>
                                                <td>
                                                    <button
                                                        className="btn-primary"
                                                        style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                                                        onClick={() => navigate(review.type === 'Logbook' ? '/supervisor/logbook' : '/supervisor/proposals')}
                                                    >
                                                        Review Now
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                                                No pending reviews
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
