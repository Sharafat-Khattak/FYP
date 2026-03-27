import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './DefenseEvaluation.css';

const DefenseEvaluation = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [defense, setDefense] = useState(null);
    const [scores, setScores] = useState({
        presentationScore: '',
        technicalScore: '',
        qaScore: '',
        comments: ''
    });
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const fetchDefenseDetails = async () => {
            try {
                const response = await api.get(`/projectdefense/${id}`);
                setDefense(response.data);
            } catch (err) {
                setError('Error loading defense details');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDefenseDetails();
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setScores(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const calculateWeightedScore = () => {
        const pres = parseFloat(scores.presentationScore) || 0;
        const tech = parseFloat(scores.technicalScore) || 0;
        const qa = parseFloat(scores.qaScore) || 0;
        return (pres * 0.30 + tech * 0.40 + qa * 0.30).toFixed(2);
    };

    const getGrade = (weightedScore) => {
        const score = parseFloat(weightedScore);
        if (score >= 90) return 'A+';
        if (score >= 85) return 'A';
        if (score >= 80) return 'A-';
        if (score >= 75) return 'B+';
        if (score >= 70) return 'B';
        if (score >= 65) return 'B-';
        if (score >= 60) return 'C+';
        if (score >= 55) return 'C';
        if (score >= 50) return 'C-';
        return 'F';
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validation
        if (!scores.presentationScore || !scores.technicalScore || !scores.qaScore) {
            setError('Please enter all scores');
            return;
        }

        const pres = parseFloat(scores.presentationScore);
        const tech = parseFloat(scores.technicalScore);
        const qa = parseFloat(scores.qaScore);

        if (pres < 0 || pres > 100 || tech < 0 || tech > 100 || qa < 0 || qa > 100) {
            setError('Scores must be between 0 and 100');
            return;
        }

        try {
            setSubmitting(true);
            await api.post(`/projectdefense/${id}/evaluate`, {
                presentationScore: pres,
                technicalScore: tech,
                qaScore: qa,
                comments: scores.comments
            });
            setSuccess('Evaluation submitted successfully!');
            setTimeout(() => navigate('/evaluation/dashboard'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Error submitting evaluation');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="loading">Loading defense details...</div>;
    }

    if (!defense) {
        return <div className="error">Defense not found</div>;
    }

    const weightedScore = calculateWeightedScore();
    const grade = getGrade(weightedScore);

    return (
        <div className="defense-evaluation">
            <button className="btn-back" onClick={() => navigate('/evaluation/defenses')}>
                ← Back to Defenses
            </button>

            <h1>Defense Evaluation</h1>

            <div className="defense-info">
                <h2>{defense.projectTitle}</h2>
                <div className="info-grid">
                    <div className="info-item">
                        <span className="label">Defense Type:</span>
                        <span className="value">{defense.defenseType}</span>
                    </div>
                    <div className="info-item">
                        <span className="label">Scheduled Date:</span>
                        <span className="value">{new Date(defense.scheduledDate).toLocaleDateString()} at {defense.scheduledTime}</span>
                    </div>
                    <div className="info-item">
                        <span className="label">Location:</span>
                        <span className="value">{defense.meetingType === 'Physical' ? defense.physicalLocation : 'Online Meeting'}</span>
                    </div>
                    <div className="info-item">
                        <span className="label">Group:</span>
                        <span className="value">{defense.groupName}</span>
                    </div>
                    <div className="info-item">
                        <span className="label">Status:</span>
                        <span className={`status-badge ${typeof defense.status === 'string' ? defense.status.toLowerCase() : 'scheduled'}`}>
                            {defense.status || 'Scheduled'}
                        </span>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="evaluation-form">
                <h3>Evaluation Scores</h3>

                <div className="score-section">
                    <label>
                        Presentation Quality (30% weight)
                        <input
                            type="number"
                            name="presentationScore"
                            value={scores.presentationScore}
                            onChange={handleInputChange}
                            min="0"
                            max="100"
                            step="0.01"
                            required
                        />
                        <span className="score-hint">Score out of 100</span>
                    </label>
                </div>

                <div className="score-section">
                    <label>
                        Technical Implementation (40% weight)
                        <input
                            type="number"
                            name="technicalScore"
                            value={scores.technicalScore}
                            onChange={handleInputChange}
                            min="0"
                            max="100"
                            step="0.01"
                            required
                        />
                        <span className="score-hint">Score out of 100</span>
                    </label>
                </div>

                <div className="score-section">
                    <label>
                        Q&A Performance (30% weight)
                        <input
                            type="number"
                            name="qaScore"
                            value={scores.qaScore}
                            onChange={handleInputChange}
                            min="0"
                            max="100"
                            step="0.01"
                            required
                        />
                        <span className="score-hint">Score out of 100</span>
                    </label>
                </div>

                <div className="calculated-scores">
                    <div className="score-display">
                        <span className="label">Weighted Score:</span>
                        <span className="value">{weightedScore}/100</span>
                    </div>
                    <div className="score-display">
                        <span className="label">Final Grade:</span>
                        <span className={`grade-badge grade-${grade.replace('+', 'plus').replace('-', 'minus')}`}>
                            {grade}
                        </span>
                    </div>
                </div>

                <div className="comments-section">
                    <label>
                        Comments & Feedback
                        <textarea
                            name="comments"
                            value={scores.comments}
                            onChange={handleInputChange}
                            rows="6"
                            placeholder="Provide detailed feedback on the defense..."
                        />
                    </label>
                </div>

                {error && <div className="error-message">{error}</div>}
                {success && <div className="success-message">{success}</div>}

                <button type="submit" className="btn-submit" disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Submit Evaluation'}
                </button>
            </form>
        </div>
    );
};

export default DefenseEvaluation;
