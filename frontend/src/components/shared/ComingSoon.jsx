export default function ComingSoon({ title }) {
    return (
        <div className="dashboard-container">
            <div className="card" style={{ textAlign: 'center', padding: '60px 20px' }}>
                <div style={{ fontSize: '64px', marginBottom: '20px' }}>🚧</div>
                <h1 style={{ marginBottom: '16px' }}>{title || 'Coming Soon'}</h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>
                    This feature is currently under development and will be available soon.
                </p>
            </div>
        </div>
    );
}
