import { useState } from 'react';

const GroupRegistration = () => {
    const [formData, setFormData] = useState({
        projectId: '',
        groupName: '',
        studentIds: ['', '']
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        alert('Group registration functionality - API endpoint to be implemented');
        // TODO: Implement group registration API call
    };

    return (
        <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '2rem', background: 'var(--card-bg)', borderRadius: '16px' }}>
            <h2 style={{ color: 'var(--text-primary)', marginBottom: '1.5rem' }}>Register FYP Group</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Project ID *</label>
                    <input type="number" value={formData.projectId} onChange={(e) => setFormData({ ...formData, projectId: e.target.value })} required style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Group Name *</label>
                    <input type="text" value={formData.groupName} onChange={(e) => setFormData({ ...formData, groupName: e.target.value })} required placeholder="e.g., Team Alpha" style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)' }} />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: 'var(--text-primary)' }}>Student IDs</label>
                    {formData.studentIds.map((id, idx) => (
                        <input key={idx} type="number" value={id} onChange={(e) => { const newIds = [...formData.studentIds]; newIds[idx] = e.target.value; setFormData({ ...formData, studentIds: newIds }) }} placeholder={`Student ${idx + 1} ID`} style={{ width: '100%', padding: '0.875rem', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', marginBottom: '0.5rem' }} />
                    ))}
                    <button type="button" onClick={() => setFormData({ ...formData, studentIds: [...formData.studentIds, ''] })} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.1)', color: 'var(--text-primary)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', cursor: 'pointer' }}>+ Add Student</button>
                </div>

                <button type="submit" style={{ padding: '1rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', marginTop: '1rem' }}>Register Group</button>
            </form>
        </div>
    );
};

export default GroupRegistration;
