import './SkeletonLoader.css';

export default function SkeletonLoader({ type = 'text', count = 1, width, height, className = '' }) {
    const skeletons = Array.from({ length: count }, (_, i) => i);

    const renderSkeleton = () => {
        switch (type) {
            case 'text':
                return <div className="skeleton skeleton-text" style={{ width, height }} />;

            case 'title':
                return <div className="skeleton skeleton-title" style={{ width, height }} />;

            case 'avatar':
                return <div className="skeleton skeleton-avatar" style={{ width, height }} />;

            case 'card':
                return (
                    <div className="skeleton-card">
                        <div className="skeleton skeleton-card-image" />
                        <div className="skeleton-card-content">
                            <div className="skeleton skeleton-title" />
                            <div className="skeleton skeleton-text" />
                            <div className="skeleton skeleton-text" style={{ width: '80%' }} />
                        </div>
                    </div>
                );

            case 'stat-card':
                return (
                    <div className="skeleton-stat-card">
                        <div className="skeleton skeleton-circle" />
                        <div className="skeleton skeleton-title" style={{ width: '60%' }} />
                        <div className="skeleton skeleton-text" style={{ width: '40%' }} />
                    </div>
                );

            case 'table-row':
                return (
                    <div className="skeleton-table-row">
                        <div className="skeleton skeleton-text" style={{ width: '20%' }} />
                        <div className="skeleton skeleton-text" style={{ width: '30%' }} />
                        <div className="skeleton skeleton-text" style={{ width: '25%' }} />
                        <div className="skeleton skeleton-text" style={{ width: '15%' }} />
                    </div>
                );

            default:
                return <div className="skeleton" style={{ width, height }} />;
        }
    };

    return (
        <div className={`skeleton-container ${className}`}>
            {skeletons.map((_, index) => (
                <div key={index} className="skeleton-item">
                    {renderSkeleton()}
                </div>
            ))}
        </div>
    );
}
