import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import api from '../../services/api';
import './WorkflowStatus.css';

const WorkflowStatus = () => {
    const user = authService.getUser();
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [groupId, setGroupId] = useState(null);

    useEffect(() => {
        fetchGroupAndStatus();
    }, []);

    const fetchGroupAndStatus = async () => {
        try {
            // First, get the student's group
            const groupResponse = await api.get('/group/my-group');
            const group = groupResponse.data;

            if (!group || !group.groupId) {
                console.log('Student is not in a group');
                setLoading(false);
                return;
            }

            setGroupId(group.groupId);

            // Fetch workflow status by GroupId
            const response = await fetch(`http://localhost:5128/api/workflow/group/${group.groupId}/status`);
            if (!response.ok) throw new Error('Failed to fetch status');
            const data = await response.json();
            setStatus(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="workflow-loading">Loading status...</div>;
    }

    if (!status) return null;

    const getPhaseInfo = () => {
        const { meetingCount, midDefenseEligible, finalDefenseEligible } = status;

        if (finalDefenseEligible) {
            return {
                phase: 'Phase 4',
                title: 'Final Defense Ready',
                description: 'Your project is eligible for final defense',
                progress: 100,
                color: '#22c55e'
            };
        } else if (midDefenseEligible) {
            return {
                phase: 'Phase 3',
                title: 'Mid Defense Ready',
                description: `${meetingCount}/24 meetings for final defense`,
                progress: (meetingCount / 24) * 100,
                color: '#3b82f6'
            };
        } else {
            return {
                phase: 'Phase 2',
                title: 'In Progress',
                description: `${meetingCount}/18 meetings for mid defense`,
                progress: (meetingCount / 18) * 100,
                color: '#fbbf24'
            };
        }
    };

    const phaseInfo = getPhaseInfo();

    return (
        <div className="workflow-status-card">
            <div className="status-header">
                <div className="phase-badge" style={{ backgroundColor: phaseInfo.color }}>
                    {phaseInfo.phase}
                </div>
                <h3 className="status-title">{phaseInfo.title}</h3>
            </div>

            <p className="status-description">{phaseInfo.description}</p>

            <div className="progress-container">
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${phaseInfo.progress}%`,
                            backgroundColor: phaseInfo.color
                        }}
                    />
                </div>
                <span className="progress-text">{Math.round(phaseInfo.progress)}%</span>
            </div>

            <div className="status-details">
                <div className="detail-item">
                    <span className="detail-label">Meeting Count:</span>
                    <span className="detail-value">{status.meetingCount}</span>
                </div>
                <div className="detail-item">
                    <span className="detail-label">Mid Defense:</span>
                    <span className={`detail-badge ${status.midDefenseEligible ? 'eligible' : 'not-eligible'}`}>
                        {status.midDefenseEligible ? '✅ Eligible' : '⏳ Pending'}
                    </span>
                </div>
                <div className="detail-item">
                    <span className="detail-label">Final Defense:</span>
                    <span className={`detail-badge ${status.finalDefenseEligible ? 'eligible' : 'not-eligible'}`}>
                        {status.finalDefenseEligible ? '✅ Eligible' : '⏳ Pending'}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default WorkflowStatus;
