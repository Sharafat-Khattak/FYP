import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import './MeetingCounter.css';

const MeetingCounter = () => {
    const user = authService.getUser();
    const projectId = user?.studentInfo?.projectId || 1; // Default to 1 for now
    const [count, setCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`http://localhost:5128/api/logbook/project/${projectId}/meeting-count`)
            .then(res => res.json())
            .then(data => { setCount(data.meetingCount || 0); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, [projectId]);

    if (loading) return <div>Loading...</div>;

    const midProgress = Math.min((count / 18) * 100, 100);
    const finalProgress = Math.min((count / 24) * 100, 100);

    return (
        <div style={{ background: 'var(--card-bg)', padding: '1.5rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '1.25rem' }}>Meeting Progress</h3>

            <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Mid Defense (18 required)</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{count}/18</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${midProgress}%`, background: count >= 18 ? '#22c55e' : '#fbbf24', borderRadius: '4px', transition: 'width 0.5s ease' }}></div>
                </div>
            </div>

            <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Final Defense (24 required)</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 700 }}>{count}/24</span>
                </div>
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${finalProgress}%`, background: count >= 24 ? '#22c55e' : '#3b82f6', borderRadius: '4px', transition: 'width 0.5s ease' }}></div>
                </div>
            </div>

            <div style={{ marginTop: '1rem', padding: '1rem', background: count >= 24 ? 'rgba(34,197,94,0.1)' : count >= 18 ? 'rgba(59,130,246,0.1)' : 'rgba(251,191,36,0.1)', borderRadius: '8px', textAlign: 'center' }}>
                <span style={{ color: count >= 24 ? '#22c55e' : count >= 18 ? '#3b82f6' : '#fbbf24', fontWeight: 600 }}>
                    {count >= 24 ? '✅ Final Defense Ready' : count >= 18 ? '✅ Mid Defense Ready' : '⏳ Keep Going!'}
                </span>
            </div>
        </div>
    );
};

export default MeetingCounter;
