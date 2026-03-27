import '../../styles/Dashboard.css';

export default function ProgressBar({ label, value, max = 100, color = 'var(--primary)' }) {
    const percentage = (value / max) * 100;

    return (
        <div className="progress-container">
            <div className="progress-header">
                <span className="progress-label">{label}</span>
                <span className="progress-value">{value}/{max}</span>
            </div>
            <div className="progress-bar">
                <div
                    className="progress-fill"
                    style={{
                        width: `${percentage}%`,
                        background: `linear-gradient(90deg, ${color} 0%, var(--secondary) 100%)`
                    }}
                />
            </div>
        </div>
    );
}
