import '../../styles/Dashboard.css';

export default function StatCard({ icon, label, value, trend, color = 'var(--primary)' }) {
    return (
        <div className="stat-card" style={{ '--stat-color': color }}>
            <div className="stat-header">
                <span className="stat-icon">{icon}</span>
                {trend && (
                    <span className={`stat-trend ${trend > 0 ? 'up' : 'down'}`}>
                        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                    </span>
                )}
            </div>
            <div className="stat-content">
                <div className="stat-label">{label}</div>
                <div className="stat-value">{value}</div>
            </div>
        </div>
    );
}
