import { useState, useEffect } from 'react';
import api from '../../services/api';
import './AssignedDefenses.css';

const AssignedDefenses = () => {
    const [defenses, setDefenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchAssignedDefenses();
    }, []);

    const fetchAssignedDefenses = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const evaluatorId = user?.id;

            if (!evaluatorId) {
                setError('Evaluator ID not found');
                setLoading(false);
                return;
            }

            const response = await api.get(`/projectdefense/evaluator/${evaluatorId}`);
            setDefenses(response.data);
        } catch (err) {
            console.error('Error fetching assigned defenses:', err);
            setError('Failed to load assigned defenses');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeClass = (status) => {
        switch (status.toLowerCase()) {
            case 'scheduled':
                return 'status-scheduled';
            case 'completed':
                return 'status-completed';
            case 'cancelled':
                return 'status-cancelled';
            default:
                return 'status-default';
        }
    };

    const getDefenseTypeColor = (type) => {
        switch (type.toLowerCase()) {
            case 'initial':
                return 'type-initial';
            case 'mid':
                return 'type-mid';
            case 'final':
                return 'type-final';
            default:
                return '';
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const upcomingDefenses = defenses.filter(d => d.status.toLowerCase() === 'scheduled');
    const completedDefenses = defenses.filter(d => d.status.toLowerCase() === 'completed');

    if (loading) {
        return <div className="loading">Loading assigned defenses...</div>;
    }

    return (
        <div className="assigned-defenses">
            <h1>🎯 Assigned Defenses</h1>
            <p className="subtitle">Defenses you are assigned to evaluate</p>

            {error && <div className="error-message">{error}</div>}

            {defenses.length === 0 ? (
                <div className="no-defenses">
                    <p>No defenses assigned yet</p>
                    <small>You will be notified when defenses are assigned to you</small>
                </div>
            ) : (
                <>
                    {upcomingDefenses.length > 0 && (
                        <div className="defenses-section">
                            <h2 className="section-title">Upcoming Defenses ({upcomingDefenses.length})</h2>
                            <div className="defenses-grid">
                                {upcomingDefenses.map((defense) => (
                                    <DefenseCard key={defense.projectDefenseId} defense={defense}
                                        getDefenseTypeColor={getDefenseTypeColor}
                                        getStatusBadgeClass={getStatusBadgeClass}
                                        formatDate={formatDate}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {completedDefenses.length > 0 && (
                        <div className="defenses-section">
                            <h2 className="section-title">Completed Defenses ({completedDefenses.length})</h2>
                            <div className="defenses-grid">
                                {completedDefenses.map((defense) => (
                                    <DefenseCard key={defense.projectDefenseId} defense={defense}
                                        getDefenseTypeColor={getDefenseTypeColor}
                                        getStatusBadgeClass={getStatusBadgeClass}
                                        formatDate={formatDate}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

const DefenseCard = ({ defense, getDefenseTypeColor, getStatusBadgeClass, formatDate }) => (
    <div className="defense-card">
        <div className="defense-header">
            <span className={`defense-type ${getDefenseTypeColor(defense.defenseType)}`}>
                {defense.defenseType} Defense
            </span>
            <span className={`status-badge ${getStatusBadgeClass(defense.status)}`}>
                {defense.status}
            </span>
        </div>

        <div className="defense-body">
            <div className="info-row">
                <span className="label">Group:</span>
                <span className="value">{defense.groupName}</span>
            </div>

            <div className="info-row">
                <span className="label">Project:</span>
                <span className="value">{defense.projectTitle}</span>
            </div>

            <div className="info-row">
                <span className="label">Date:</span>
                <span className="value">{formatDate(defense.scheduledDate)}</span>
            </div>

            <div className="info-row">
                <span className="label">Time:</span>
                <span className="value">{defense.scheduledTime}</span>
            </div>

            <div className="info-row">
                <span className="label">Type:</span>
                <span className="value">{defense.meetingType}</span>
            </div>

            {defense.meetingType === 'Physical' && defense.physicalLocation && (
                <div className="info-row">
                    <span className="label">Location:</span>
                    <span className="value">{defense.physicalLocation}</span>
                </div>
            )}

            {defense.meetingType === 'Online' && defense.onlineMeetingLink && (
                <div className="info-row">
                    <span className="label">Meeting Link:</span>
                    <a
                        href={defense.onlineMeetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="meeting-link"
                    >
                        Join Meeting
                    </a>
                </div>
            )}

            {defense.evaluators && defense.evaluators.length > 1 && (
                <div className="evaluators-section">
                    <span className="label">Co-Evaluators:</span>
                    <div className="evaluators-list">
                        {defense.evaluators.map((evaluator, index) => (
                            <div key={index} className="evaluator-item">
                                <span className="evaluator-name">{evaluator.evaluatorName}</span>
                                {evaluator.role && (
                                    <span className="evaluator-role">({evaluator.role})</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    </div>
);

export default AssignedDefenses;
