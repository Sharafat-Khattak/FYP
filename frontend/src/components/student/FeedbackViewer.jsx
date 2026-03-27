import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';

const FeedbackViewer = () => {
    const user = authService.getUser();
    const projectId = user?.studentInfo?.projectId || 1; // Default to 1 for now
    const [evaluations, setEvaluations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:5128/api/evaluations/project/${projectId}`)
            .then(res => res.json())
            .then(data => { setEvaluations(data); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, [projectId]);

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading feedback...</div>;

    return (
        <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Evaluation Feedback</h2>
            {evaluations.map(evaluation => (
                <div key={evaluation.evaluationId} style={{ background: 'var(--card-bg)', padding: '2rem', borderRadius: '16px', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ marginBottom: '1rem' }}>
                        <h3 style={{ color: 'var(--text-primary)' }}>{evaluation.defenseType} Defense</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>Score: {evaluation.score}/{evaluation.maxScore} | Evaluator: {evaluation.evaluatorName}</p>
                    </div>
                    {evaluation.feedbackItems && evaluation.feedbackItems.length > 0 && (
                        <div>
                            <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>Feedback Items:</h4>
                            {evaluation.feedbackItems.map(item => (
                                <div key={item.feedbackId} style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: '8px', marginBottom: '0.75rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                        <strong style={{ color: 'var(--text-primary)' }}>{item.category}</strong>
                                        <span style={{ padding: '0.25rem 0.75rem', borderRadius: '12px', fontSize: '0.85rem', background: item.priority === 'High' ? 'rgba(239,68,68,0.2)' : 'rgba(251,191,36,0.2)', color: item.priority === 'High' ? '#ef4444' : '#fbbf24' }}>{item.priority}</span>
                                    </div>
                                    <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{item.description}</p>
                                    <span style={{ fontSize: '0.85rem', color: item.status === 'Addressed' ? '#22c55e' : '#fbbf24' }}>Status: {item.status}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};

export default FeedbackViewer;
