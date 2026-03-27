import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import api from '../../services/api';
import StatCard from '../shared/StatCard';
import ProgressBar from '../shared/ProgressBar';
import LoadingSpinner from '../shared/LoadingSpinner';
import '../../styles/Dashboard.css';

export default function CoordinatorDashboard() {
    const [user, setUser] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const userData = authService.getUser();
        setUser(userData);
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await api.get('/dashboard/coordinator');
            setDashboardData(response.data);
        } catch (err) {
            console.error('Error fetching coordinator dashboard:', err);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <LoadingSpinner
                fullScreen
                size="large"
                text="Loading coordinator dashboard..."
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
                    <p style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-primary)' }}>{error}</p>
                    <button
                        onClick={fetchDashboardData}
                        className="btn-primary"
                        style={{ marginTop: 'var(--spacing-md)' }}
                    >
                        🔄 Retry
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
                    FYP Coordinator Dashboard 📋
                </h1>
                <p className="dashboard-subtitle">
                    Oversee all Final Year Projects
                </p>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid">
                <StatCard
                    icon="📊"
                    label="Total Projects"
                    value={dashboardData.totalProjects}
                    color="var(--success)"
                />
                <StatCard
                    icon="⏳"
                    label="In Progress"
                    value={dashboardData.inProgressProjects}
                    color="var(--primary)"
                />
                <StatCard
                    icon="✅"
                    label="Completed"
                    value={dashboardData.completedProjects}
                    color="var(--success)"
                />
                <StatCard
                    icon="📈"
                    label="Average Progress"
                    value={`${dashboardData.averageProgress}%`}
                    color="var(--secondary)"
                />
            </div>

            {/* Main Grid */}
            <div className="dashboard-grid">
                {/* All Projects Overview */}
                <div className="grid-col-8">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">All Projects</h2>
                            <span className="card-action">{dashboardData.allProjects.length} total</span>
                        </div>
                        <div className="card-body">
                            {dashboardData.allProjects.length === 0 ? (
                                <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>
                                    No projects found
                                </p>
                            ) : (
                                dashboardData.allProjects.map(project => (
                                    <div key={project.id} className="project-card">
                                        <div className="project-header">
                                            <div>
                                                <div className="project-title">{project.title}</div>
                                                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                                    Student: {project.studentName} • Supervisor: {project.supervisorName}
                                                    {project.groupName && ` • Group: ${project.groupName}`}
                                                </div>
                                            </div>
                                            <span className={`project-status ${project.status.toLowerCase().replace(' ', '-')}`}>
                                                {project.status.replace(/([A-Z])/g, ' $1').trim()}
                                            </span>
                                        </div>
                                        <ProgressBar
                                            label="Progress"
                                            value={project.progress}
                                            max={100}
                                            color="var(--success)"
                                        />
                                    </div>
                                ))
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
                                    <span className="action-icon">📊</span>
                                    <span className="action-label">Generate Report</span>
                                </button>
                                <button className="action-button">
                                    <span className="action-icon">👨‍🏫</span>
                                    <span className="action-label">Assign Supervisor</span>
                                </button>
                                <button className="action-button">
                                    <span className="action-icon">📅</span>
                                    <span className="action-label">Set Deadlines</span>
                                </button>
                                <button className="action-button">
                                    <span className="action-icon">📈</span>
                                    <span className="action-label">View Analytics</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Supervisor Workload */}
                <div className="grid-col-6">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">Supervisor Workload</h2>
                        </div>
                        <div className="card-body">
                            {dashboardData.supervisorWorkload.length === 0 ? (
                                <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                                    No supervisors found
                                </p>
                            ) : (
                                dashboardData.supervisorWorkload.map(supervisor => (
                                    <div key={supervisor.id} style={{ marginBottom: 'var(--spacing-md)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                            <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                                {supervisor.name}
                                            </span>
                                            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                                {supervisor.currentStudents}/{supervisor.maxCapacity} students
                                            </span>
                                        </div>
                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width: `${(supervisor.currentStudents / supervisor.maxCapacity) * 100}%`,
                                                    background: supervisor.currentStudents >= supervisor.maxCapacity ? 'var(--danger)' : 'var(--success)'
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Project Distribution */}
                <div className="grid-col-6">
                    <div className="dashboard-card">
                        <div className="card-header">
                            <h2 className="card-title">Project Status Distribution</h2>
                        </div>
                        <div className="card-body">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>In Progress</span>
                                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                            {dashboardData.statusDistribution.inProgress}
                                            {dashboardData.totalProjects > 0 &&
                                                ` (${Math.round((dashboardData.statusDistribution.inProgress / dashboardData.totalProjects) * 100)}%)`
                                            }
                                        </span>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: dashboardData.totalProjects > 0
                                                    ? `${(dashboardData.statusDistribution.inProgress / dashboardData.totalProjects) * 100}%`
                                                    : '0%',
                                                background: 'var(--primary)'
                                            }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>Completed</span>
                                        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                                            {dashboardData.statusDistribution.completed}
                                            {dashboardData.totalProjects > 0 &&
                                                ` (${Math.round((dashboardData.statusDistribution.completed / dashboardData.totalProjects) * 100)}%)`
                                            }
                                        </span>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{
                                                width: dashboardData.totalProjects > 0
                                                    ? `${(dashboardData.statusDistribution.completed / dashboardData.totalProjects) * 100}%`
                                                    : '0%',
                                                background: 'var(--success)'
                                            }}
                                        />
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
