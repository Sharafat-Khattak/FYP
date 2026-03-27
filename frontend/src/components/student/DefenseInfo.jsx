import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';

const DefenseInfo = () => {
    const user = authService.getUser();
    const projectId = user?.studentInfo?.projectId || 1; // Default to 1 for now
    const [defenses, setDefenses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:5128/api/defense/project/${projectId}`)
            .then(res => res.json())
            .then(data => { setDefenses(data); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, [projectId]);

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;

    return (
        <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Defense Schedule</h2>
            {defenses.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No defenses scheduled yet</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {defenses.map(d => (
                        <div key={d.defenseId} style={{ background: 'var(--card-bg)', padding: '1.5rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)' }}>
                            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{d.defenseType} Defense</h3>
                            <p style={{ color: 'var(--text-secondary)' }}>📅 {new Date(d.scheduledDate).toLocaleString()}</p>
                            <p style={{ color: 'var(--text-secondary)' }}>📍 {d.location || 'TBA'}</p>
                            <span style={{ display: 'inline-block', padding: '0.5rem 1rem', borderRadius: '20px', background: d.status === 'Completed' ? 'rgba(34,197,94,0.2)' : 'rgba(59,130,246,0.2)', color: d.status === 'Completed' ? '#22c55e' : '#3b82f6', marginTop: '0.5rem' }}>{d.status}</span>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DefenseInfo;
