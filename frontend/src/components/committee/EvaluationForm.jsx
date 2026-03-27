import { useState } from 'react';

const EvaluationForm = ({ defenseId, projectId, onSubmit }) => {
    const [formData, setFormData] = useState({
        defenseId, projectId,
        score: '', maxScore: 15,
        technicalScore: '', presentationScore: '', documentationScore: '', innovationScore: '',
        comments: '', evaluatorType: 'Internal'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5128/api/evaluations', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (!response.ok) throw new Error('Failed to submit evaluation');
            const result = await response.json();
            onSubmit?.(result);
            alert('Evaluation submitted successfully!');
        } catch (err) {
            alert(err.message);
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '2rem', background: 'var(--card-bg)', borderRadius: '16px' }}>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Submit Evaluation</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Overall Score *</label>
                        <input type="number" step="0.01" value={formData.score} onChange={(e) => setFormData({ ...formData, score: e.target.value })} required style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Max Score</label>
                        <input type="number" value={formData.maxScore} onChange={(e) => setFormData({ ...formData, maxScore: e.target.value })} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} />
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Technical Score</label>
                        <input type="number" step="0.01" value={formData.technicalScore} onChange={(e) => setFormData({ ...formData, technicalScore: e.target.value })} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Presentation Score</label>
                        <input type="number" step="0.01" value={formData.presentationScore} onChange={(e) => setFormData({ ...formData, presentationScore: e.target.value })} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} />
                    </div>
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Comments</label>
                    <textarea value={formData.comments} onChange={(e) => setFormData({ ...formData, comments: e.target.value })} rows="4" style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} />
                </div>

                <button type="submit" style={{ padding: '1rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' }}>Submit Evaluation</button>
            </form>
        </div>
    );
};

export default EvaluationForm;
