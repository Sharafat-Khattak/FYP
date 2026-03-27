import { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import '../../styles/Dashboard.css';

export default function ActivityLogs() {
    const [activities, setActivities] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadActivities();
    }, []);

    const loadActivities = async () => {
        try {
            setLoading(true);
            const stats = await adminService.getSystemStats();
            setActivities(stats.recentActivities || []);
        } catch (err) {
            console.error('Error loading activities:', err);
        } finally {
            setLoading(false);
        }
    };

    const getActivityIcon = (action) => {
        if (action.includes('logged in')) return '🔐';
        if (action.includes('created')) return '➕';
        if (action.includes('updated')) return '✏️';
        if (action.includes('deleted')) return '🗑️';
        return '📝';
    };

    const getActivityColor = (action) => {
        if (action.includes('logged in')) return 'var(--success-color)';
        if (action.includes('created')) return 'var(--primary-color)';
        if (action.includes('updated')) return 'var(--warning-color)';
        if (action.includes('deleted')) return 'var(--danger-color)';
        return 'var(--text-secondary)';
    };

    if (loading) {
        return <div className="loading">Loading activity logs...</div>;
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>Activity Logs</h1>
                <button onClick={loadActivities} className="btn btn-secondary">
                    🔄 Refresh
                </button>
            </div>

            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">Recent System Activity</h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                        Track all user actions and system events
                    </p>
                </div>
                <div className="card-body">
                    {activities.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                            <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
                            <p>No recent activity to display</p>
                        </div>
                    ) : (
                        <div className="activity-timeline">
                            {activities.map((activity, index) => (
                                <div key={activity.id || index} className="activity-item" style={{
                                    display: 'flex',
                                    gap: '16px',
                                    padding: '16px',
                                    borderBottom: index < activities.length - 1 ? '1px solid var(--border-color)' : 'none'
                                }}>
                                    <div style={{
                                        fontSize: '24px',
                                        width: '40px',
                                        height: '40px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        backgroundColor: 'var(--card-bg)',
                                        borderRadius: '50%',
                                        flexShrink: 0
                                    }}>
                                        {getActivityIcon(activity.action)}
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                            <div>
                                                <div style={{ fontWeight: '500', marginBottom: '4px' }}>
                                                    <span style={{ color: getActivityColor(activity.action) }}>
                                                        {activity.action}
                                                    </span>
                                                </div>
                                                <div style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                                                    by <strong>{activity.userName}</strong>
                                                </div>
                                            </div>
                                            <div style={{ color: 'var(--text-secondary)', fontSize: '12px', whiteSpace: 'nowrap' }}>
                                                {activity.timeAgo}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Activity Summary */}
            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header">
                    <h2 className="card-title">Activity Summary</h2>
                </div>
                <div className="card-body">
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon">🔐</div>
                            <div className="stat-details">
                                <div className="stat-value">{activities.filter(a => a.action.includes('logged in')).length}</div>
                                <div className="stat-label">Login Events</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">➕</div>
                            <div className="stat-details">
                                <div className="stat-value">{activities.filter(a => a.action.includes('created')).length}</div>
                                <div className="stat-label">Created</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">✏️</div>
                            <div className="stat-details">
                                <div className="stat-value">{activities.filter(a => a.action.includes('updated')).length}</div>
                                <div className="stat-label">Updated</div>
                            </div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">🗑️</div>
                            <div className="stat-details">
                                <div className="stat-value">{activities.filter(a => a.action.includes('deleted')).length}</div>
                                <div className="stat-label">Deleted</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
