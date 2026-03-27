import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import api from '../../services/api';
import StatCard from '../shared/StatCard';
import ProgressBar from '../shared/ProgressBar';
import LoadingSpinner from '../shared/LoadingSpinner';
import '../../styles/Dashboard.css';

export default function StudentDashboard() {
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
            const response = await api.get('/dashboard/student');
            setDashboardData(response.data);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <LoadingSpinner
                fullScreen
                size="large"
                text="Loading your dashboard..."
            />
        );
    }

    if (error) {
        return (
            <div className="dashboard-container">
                <div className="error-message" style={{
                    textAlign: 'center',
                    padding: '3rem',
                    background: 'rgba(239, 68, 68, 0.1)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid rgba(239, 68, 68, 0.3)'
                }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
                    <p style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{error}</p>
                </div>
            </div>
        );
    }

    const project = dashboardData?.project;
    const logbook = dashboardData?.logbook || { totalEntries: 0, approvedEntries: 0, pendingEntries: 0 };
    const proposal = dashboardData?.proposal || { totalProposals: 0 };
    const defense = dashboardData?.defense || { scheduledDefenses: 0, completedDefenses: 0 };

    return (
        <div className="dashboard-container">
            {/* Header */}
            <div className="dashboard-header">
                <h1 className="dashboard-welcome">
                    Welcome back, {user?.firstName || 'Student'}! 🎓
                </h1>
                <p className="dashboard-subtitle">
                    {user?.studentInfo?.program} • Year {user?.studentInfo?.year}
                </p>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <StatCard
                    icon="📊"
                    label="Project Progress"
                    value={project ? `${project.progress}%` : 'N/A'}
                    color="var(--primary)"
                />
                <StatCard
                    icon="✅"
                    label="Approved Logbook"
                    value={logbook.approvedEntries}
                    color="var(--success)"
                />
                <StatCard
                    icon="⏰"
                    label="Pending Logbook"
                    value={logbook.pendingEntries}
                    color="var(--warning)"
                />
                <StatCard
                    icon="📝"
                    label="Total Submissions"
                    value={dashboardData?.totalSubmissions || 0}
                    color="var(--secondary)"
                />
            </div>

            {/* Main Grid */}
            <div className="dashboard-grid">
                {/* Active Project */}
                <div className="grid-col-8">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">Active Project</h2>
                            {project && (
                                <span className={`project-status ${project.status.toLowerCase().replace(' ', '-')}`}>
                                    {project.status}
                                </span>
                            )}
                        </div>
                        <div className="card-body">
                            {project ? (
                                <>
                                    <h3 style={{ color: 'var(--text-primary)', marginBottom: 'var(--spacing-sm)' }}>
                                        {project.title}
                                    </h3>
                                    <p style={{ marginBottom: 'var(--spacing-md)' }}>
                                        {project.description}
                                    </p>

                                    <ProgressBar
                                        label="Overall Progress"
                                        value={project.progress}
                                        max={100}
                                        color="var(--primary)"
                                    />

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--spacing-md)', marginTop: 'var(--spacing-md)' }}>
                                        <div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                                                Supervisor
                                            </div>
                                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                                {project.supervisorName}
                                            </div>
                                        </div>
                                        <div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                                                Group
                                            </div>
                                            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                                {project.groupName || 'Individual'}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>
                                    No active project found. Please contact your coordinator.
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
                                <button className="action-button">
                                    <span className="action-icon">📤</span>
                                    <span className="action-label">Submit Work</span>
                                </button>
                                <button className="action-button">
                                    <span className="action-icon">💬</span>
                                    <span className="action-label">Message Supervisor</span>
                                </button>
                                <button className="action-button">
                                    <span className="action-icon">📅</span>
                                    <span className="action-label">Schedule Meeting</span>
                                </button>
                                <button className="action-button">
                                    <span className="action-icon">📊</span>
                                    <span className="action-label">View Reports</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Summary */}
                <div className="grid-col-12">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">Overview</h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
                                <div style={{ textAlign: 'center', padding: '1rem' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
                                        {proposal.totalProposals}
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                        Total Proposals
                                    </div>
                                </div>
                                <div style={{ textAlign: 'center', padding: '1rem' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--success)' }}>
                                        {logbook.approvedEntries}
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                        Approved Logbook
                                    </div>
                                </div>
                                <div style={{ textAlign: 'center', padding: '1rem' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--warning)' }}>
                                        {defense.scheduledDefenses}
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                        Scheduled Defenses
                                    </div>
                                </div>
                                <div style={{ textAlign: 'center', padding: '1rem' }}>
                                    <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--success)' }}>
                                        {defense.completedDefenses}
                                    </div>
                                    <div style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                                        Completed Defenses
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
