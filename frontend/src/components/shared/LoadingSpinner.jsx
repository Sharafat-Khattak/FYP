import './LoadingSpinner.css';

export default function LoadingSpinner({ size = 'medium', color = 'primary', fullScreen = false, text = '' }) {
    const sizeClass = `spinner-${size}`;
    const colorClass = `spinner-${color}`;

    if (fullScreen) {
        return (
            <div className="loading-fullscreen">
                <div className="loading-content">
                    <div className={`spinner ${sizeClass} ${colorClass}`}>
                        <div className="spinner-ring"></div>
                        <div className="spinner-ring"></div>
                        <div className="spinner-ring"></div>
                        <div className="spinner-core"></div>
                    </div>
                    {text && <p className="loading-text">{text}</p>}
                </div>
            </div>
        );
    }

    return (
        <div className="loading-inline">
            <div className={`spinner ${sizeClass} ${colorClass}`}>
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
                <div className="spinner-ring"></div>
                <div className="spinner-core"></div>
            </div>
            {text && <span className="loading-text-inline">{text}</span>}
        </div>
    );
}
