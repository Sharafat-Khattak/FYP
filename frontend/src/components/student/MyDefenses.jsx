import { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../shared/LoadingSpinner';
import './MyDefenses.css';
import './MyDefensesModal.css';

const MyDefenses = () => {
    const [defenses, setDefenses] = useState([]);
    const [results, setResults] = useState([]);
    const [selectedResult, setSelectedResult] = useState(null);
    const [showResultsModal, setShowResultsModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchMyDefenses();
        fetchDefenseResults();
    }, []);

    const fetchMyDefenses = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const studentId = user?.id;

            if (!studentId) {
                setError('Student ID not found');
                setLoading(false);
                return;
            }

            const response = await api.get(`/projectdefense/student/${studentId}`);
            setDefenses(response.data);
        } catch (err) {
            console.error('Error fetching defenses:', err);
            setError('Failed to load defenses');
        } finally {
            setLoading(false);
        }
    };

    const fetchDefenseResults = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const studentId = user?.id;

            if (!studentId) return;

            const response = await api.get(`/projectdefense/student/${studentId}/results`);
            setResults(response.data);
        } catch (err) {
            console.error('Error fetching defense results:', err);
        }
    };

    const viewResults = (defenseId) => {
        const result = results.find(r => r.projectDefenseId === defenseId);
        if (result) {
            setSelectedResult(result);
            setShowResultsModal(true);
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

    if (loading) {
        return <LoadingSpinner fullScreen size="large" text="Loading your defenses..." />;
    }

    return (
        <div className="my-defenses">
            <h1>📋 My Defenses</h1>
            <p className="subtitle">View your scheduled and completed defense sessions</p>

            {error && <div className="error-message">{error}</div>}

            {defenses.length === 0 ? (
                <div className="no-defenses">
                    <p>No defenses scheduled yet</p>
                    <small>Your coordinator will schedule defenses when your group reaches the required milestones</small>
                </div>
            ) : (
                <div className="defenses-grid">
                    {defenses.map((defense) => (
                        <div key={defense.projectDefenseId} className="defense-card">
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

                                {defense.evaluators && defense.evaluators.length > 0 && (
                                    <div className="evaluators-section">
                                        <span className="label">Evaluators:</span>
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

                                <div className="info-row">
                                    <span className="label">Logbook Entries:</span>
                                    <span className="value">{defense.approvedEntriesAtScheduling} approved</span>
                                </div>

                                {(defense.status === 'Completed' || results.some(r => r.projectDefenseId === defense.projectDefenseId)) && (
                                    <button
                                        className="btn-view-results"
                                        onClick={() => viewResults(defense.projectDefenseId)}
                                    >
                                        📊 View Results
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Results Modal */}
            {showResultsModal && selectedResult && (
                <div className="modal-overlay" onClick={() => setShowResultsModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setShowResultsModal(false)}>×</button>

                        <h2>Defense Results</h2>
                        <h3>{selectedResult.projectTitle}</h3>

                        <div className="overall-results">
                            <div className="grade-display">
                                <div className="grade-badge">{selectedResult.finalGrade}</div>
                                <div className="score-text">{selectedResult.overallWeightedScore.toFixed(2)}/100</div>
                            </div>
                        </div>

                        <div className="score-breakdown">
                            <h4>Score Breakdown</h4>
                            <div className="score-item">
                                <label>Presentation (30%)</label>
                                <div className="score-bar">
                                    <div className="score-fill" style={{ width: `${selectedResult.averagePresentationScore}%` }}></div>
                                </div>
                                <span>{selectedResult.averagePresentationScore.toFixed(2)}/100</span>
                            </div>
                            <div className="score-item">
                                <label>Technical Implementation (40%)</label>
                                <div className="score-bar">
                                    <div className="score-fill" style={{ width: `${selectedResult.averageTechnicalScore}%` }}></div>
                                </div>
                                <span>{selectedResult.averageTechnicalScore.toFixed(2)}/100</span>
                            </div>
                            <div className="score-item">
                                <label>Q&A Performance (30%)</label>
                                <div className="score-bar">
                                    <div className="score-fill" style={{ width: `${selectedResult.averageQaScore}%` }}></div>
                                </div>
                                <span>{selectedResult.averageQaScore.toFixed(2)}/100</span>
                            </div>
                        </div>

                        <div className="evaluator-scores">
                            <h4>Individual Evaluator Scores</h4>
                            {selectedResult.evaluatorScores.map((evaluator, index) => (
                                <div key={index} className="evaluator-score-card">
                                    <h5>{evaluator.evaluatorName} - Grade: {evaluator.grade}</h5>
                                    <div className="evaluator-details">
                                        <p>Presentation: {evaluator.presentationScore}/100</p>
                                        <p>Technical: {evaluator.technicalScore}/100</p>
                                        <p>Q&A: {evaluator.qaScore}/100</p>
                                        <p>Weighted Score: {evaluator.weightedScore.toFixed(2)}/100</p>
                                    </div>
                                    {evaluator.comments && (
                                        <div className="evaluator-comments">
                                            <strong>Comments:</strong>
                                            <p>{evaluator.comments}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyDefenses;
