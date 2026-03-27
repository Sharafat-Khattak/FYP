import { useState, useEffect } from 'react';
import api from '../../services/api';
import './CoordinatorReview.css';

const CoordinatorReview = () => {
    const [proposals, setProposals] = useState([]);
    const [scheduledMeetings, setScheduledMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedProposal, setSelectedProposal] = useState(null);
    const [showScheduleModal, setShowScheduleModal] = useState(false);
    const [showCompleteModal, setShowCompleteModal] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // Defense scheduling form
    const [defenseForm, setDefenseForm] = useState({
        scheduledDate: '',
        scheduledTime: '',
        meetingType: 'Physical',
        physicalLocation: '',
        onlineMeetingLink: ''
    });

    // Complete defense form
    const [completeForm, setCompleteForm] = useState({
        attendanceNotes: '',
        defenseScore: ''
    });

    // Review form (for after defense completion)
    const [reviewComments, setReviewComments] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [proposalsRes, meetingsRes] = await Promise.all([
                api.get('/proposals/coordinator/pending'),
                api.get('/defensemeetings/coordinator/scheduled')
            ]);
            setProposals(proposalsRes.data);
            setScheduledMeetings(meetingsRes.data);
        } catch (err) {
            console.error('Error fetching data:', err);
            setError(err.response?.data?.message || err.message || 'Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    const handleScheduleDefense = async () => {
        if (!selectedProposal) return;

        if (!defenseForm.scheduledDate || !defenseForm.scheduledTime) {
            alert('Please select date and time');
            return;
        }

        if (defenseForm.meetingType === 'Physical' && !defenseForm.physicalLocation) {
            alert('Please enter physical location');
            return;
        }

        if (defenseForm.meetingType === 'Online' && !defenseForm.onlineMeetingLink) {
            alert('Please enter online meeting link');
            return;
        }

        setSubmitting(true);
        try {
            await api.post(`/defensemeetings/schedule/${selectedProposal.proposalId}`, defenseForm);
            alert('Defense meeting scheduled successfully!');
            setShowScheduleModal(false);
            setSelectedProposal(null);
            resetDefenseForm();
            fetchData();
        } catch (err) {
            console.error('Error scheduling defense:', err);
            alert(err.response?.data?.message || err.message || 'Failed to schedule defense');
        } finally {
            setSubmitting(false);
        }
    };

    const handleCompleteDefense = async (meetingId) => {
        if (!completeForm.attendanceNotes.trim()) {
            alert('Please add attendance notes');
            return;
        }

        setSubmitting(true);
        try {
            await api.put(`/defensemeetings/${meetingId}/complete`, completeForm);
            alert('Defense marked as completed! You can now approve or reject the proposal.');
            setShowCompleteModal(null);
            resetCompleteForm();
            fetchData();
        } catch (err) {
            console.error('Error completing defense:', err);
            alert(err.response?.data?.message || err.message || 'Failed to complete defense');
        } finally {
            setSubmitting(false);
        }
    };

    const handleApprove = async (proposalId) => {
        setSubmitting(true);
        try {
            await api.put(`/proposals/${proposalId}/coordinator-approve`, {
                comments: reviewComments
            });
            alert('Proposal approved successfully!');
            setReviewComments('');
            fetchData();
        } catch (err) {
            console.error('Error approving proposal:', err);
            alert(err.response?.data?.message || err.message || 'Failed to approve proposal');
        } finally {
            setSubmitting(false);
        }
    };

    const handleReject = async (proposalId) => {
        if (!reviewComments.trim()) {
            alert('Please provide comments for rejection');
            return;
        }

        setSubmitting(true);
        try {
            await api.put(`/proposals/${proposalId}/coordinator-reject`, {
                comments: reviewComments
            });
            alert('Proposal rejected. Student will be notified to make revisions.');
            setReviewComments('');
            fetchData();
        } catch (err) {
            console.error('Error rejecting proposal:', err);
            alert(err.response?.data?.message || err.message || 'Failed to reject proposal');
        } finally {
            setSubmitting(false);
        }
    };

    const resetDefenseForm = () => {
        setDefenseForm({
            scheduledDate: '',
            scheduledTime: '',
            meetingType: 'Physical',
            physicalLocation: '',
            onlineMeetingLink: ''
        });
    };

    const resetCompleteForm = () => {
        setCompleteForm({
            attendanceNotes: '',
            defenseScore: ''
        });
    };

    if (loading) {
        return (
            <div className="coordinator-loading">
                <div className="spinner-large"></div>
                <p>Loading...</p>
            </div>
        );
    }

    const completedDefenses = scheduledMeetings.filter(m => m.status === 'Completed');

    return (
        <div className="coordinator-container">
            <div className="coordinator-header">
                <h2>Coordinator Review - Proposal Defense</h2>
                <p className="proposals-count">
                    {proposals.length} awaiting defense | {scheduledMeetings.filter(m => m.status === 'Scheduled').length} scheduled | {completedDefenses.length} completed
                </p>
            </div>

            {error && (
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    {error}
                </div>
            )}

            {/* Proposals Awaiting Defense Scheduling */}
            {proposals.length > 0 && (
                <div className="section">
                    <h3>📋 Proposals Awaiting Defense Scheduling</h3>
                    <div className="proposals-grid">
                        {proposals.map((proposal) => (
                            <div key={proposal.proposalId} className="proposal-card">
                                <div className="proposal-header">
                                    <h4>{proposal.title}</h4>
                                    <span className="status-badge status-coordinator-pending">
                                        Pending Defense
                                    </span>
                                </div>
                                <p className="proposal-description">{proposal.description}</p>
                                <div className="proposal-meta">
                                    <div><strong>Student:</strong> {proposal.studentName}</div>
                                    <div><strong>Supervisor:</strong> {proposal.supervisorName}</div>
                                </div>
                                <button
                                    onClick={() => {
                                        setSelectedProposal(proposal);
                                        setShowScheduleModal(true);
                                    }}
                                    className="btn-schedule"
                                >
                                    📅 Schedule Defense
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Scheduled Defenses */}
            {scheduledMeetings.filter(m => m.status === 'Scheduled').length > 0 && (
                <div className="section">
                    <h3>🎯 Scheduled Defenses</h3>
                    <div className="meetings-list">
                        {scheduledMeetings.filter(m => m.status === 'Scheduled').map((meeting) => (
                            <div key={meeting.meetingId} className="meeting-card">
                                <h4>{meeting.proposalTitle}</h4>
                                <div className="meeting-details">
                                    <div><strong>Student:</strong> {meeting.studentName}</div>
                                    <div><strong>Date:</strong> {new Date(meeting.scheduledDate).toLocaleDateString()}</div>
                                    <div><strong>Time:</strong> {meeting.scheduledTime}</div>
                                    <div><strong>Type:</strong> {meeting.meetingType}</div>
                                    {meeting.physicalLocation && <div><strong>Location:</strong> {meeting.physicalLocation}</div>}
                                    {meeting.onlineMeetingLink && <div><strong>Link:</strong> <a href={meeting.onlineMeetingLink} target="_blank" rel="noopener noreferrer">{meeting.onlineMeetingLink}</a></div>}
                                </div>
                                <button
                                    onClick={() => setShowCompleteModal(meeting)}
                                    className="btn-complete"
                                >
                                    ✅ Mark as Completed
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Completed Defenses - Awaiting Decision */}
            {completedDefenses.length > 0 && (
                <div className="section">
                    <h3>✅ Completed Defenses - Awaiting Final Decision</h3>
                    <div className="meetings-list">
                        {completedDefenses.map((meeting) => (
                            <div key={meeting.meetingId} className="meeting-card completed">
                                <h4>{meeting.proposalTitle}</h4>
                                <div className="meeting-details">
                                    <div><strong>Student:</strong> {meeting.studentName}</div>
                                    <div><strong>Defense Date:</strong> {new Date(meeting.scheduledDate).toLocaleDateString()}</div>
                                    <div><strong>Score:</strong> {meeting.defenseScore || 'N/A'}</div>
                                    {meeting.attendanceNotes && <div><strong>Notes:</strong> {meeting.attendanceNotes}</div>}
                                </div>
                                <div className="decision-section">
                                    <textarea
                                        placeholder="Final comments (optional for approval, required for rejection)..."
                                        value={reviewComments}
                                        onChange={(e) => setReviewComments(e.target.value)}
                                        rows="3"
                                    />
                                    <div className="decision-buttons">
                                        <button
                                            onClick={() => handleApprove(meeting.proposalId)}
                                            disabled={submitting}
                                            className="btn-approve"
                                        >
                                            ✅ Approve (Final)
                                        </button>
                                        <button
                                            onClick={() => handleReject(meeting.proposalId)}
                                            disabled={submitting}
                                            className="btn-reject"
                                        >
                                            ❌ Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Schedule Defense Modal */}
            {showScheduleModal && selectedProposal && (
                <div className="modal-overlay" onClick={() => setShowScheduleModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Schedule Defense - {selectedProposal.title}</h2>
                            <button className="modal-close" onClick={() => setShowScheduleModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Date *</label>
                                <input
                                    type="date"
                                    value={defenseForm.scheduledDate}
                                    onChange={(e) => setDefenseForm({ ...defenseForm, scheduledDate: e.target.value })}
                                    min={new Date().toISOString().split('T')[0]}
                                />
                            </div>
                            <div className="form-group">
                                <label>Time *</label>
                                <input
                                    type="time"
                                    value={defenseForm.scheduledTime}
                                    onChange={(e) => setDefenseForm({ ...defenseForm, scheduledTime: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Meeting Type *</label>
                                <select
                                    value={defenseForm.meetingType}
                                    onChange={(e) => setDefenseForm({ ...defenseForm, meetingType: e.target.value })}
                                >
                                    <option value="Physical">Physical</option>
                                    <option value="Online">Online</option>
                                </select>
                            </div>
                            {defenseForm.meetingType === 'Physical' && (
                                <div className="form-group">
                                    <label>Physical Location *</label>
                                    <input
                                        type="text"
                                        placeholder="e.g., Room 301, Building A"
                                        value={defenseForm.physicalLocation}
                                        onChange={(e) => setDefenseForm({ ...defenseForm, physicalLocation: e.target.value })}
                                    />
                                </div>
                            )}
                            {defenseForm.meetingType === 'Online' && (
                                <div className="form-group">
                                    <label>Online Meeting Link *</label>
                                    <input
                                        type="url"
                                        placeholder="e.g., https://zoom.us/j/..."
                                        value={defenseForm.onlineMeetingLink}
                                        onChange={(e) => setDefenseForm({ ...defenseForm, onlineMeetingLink: e.target.value })}
                                    />
                                </div>
                            )}
                            <div className="modal-actions">
                                <button onClick={handleScheduleDefense} disabled={submitting} className="btn-primary">
                                    Schedule Defense
                                </button>
                                <button onClick={() => setShowScheduleModal(false)} disabled={submitting} className="btn-secondary">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Complete Defense Modal */}
            {showCompleteModal && (
                <div className="modal-overlay" onClick={() => setShowCompleteModal(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Complete Defense - {showCompleteModal.proposalTitle}</h2>
                            <button className="modal-close" onClick={() => setShowCompleteModal(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Attendance Notes *</label>
                                <textarea
                                    rows="4"
                                    placeholder="Notes about the defense presentation, attendance, etc..."
                                    value={completeForm.attendanceNotes}
                                    onChange={(e) => setCompleteForm({ ...completeForm, attendanceNotes: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Defense Score (Optional, 0-100)</label>
                                <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    placeholder="e.g., 85"
                                    value={completeForm.defenseScore}
                                    onChange={(e) => setCompleteForm({ ...completeForm, defenseScore: e.target.value })}
                                />
                            </div>
                            <div className="modal-actions">
                                <button onClick={() => handleCompleteDefense(showCompleteModal.meetingId)} disabled={submitting} className="btn-primary">
                                    Mark as Completed
                                </button>
                                <button onClick={() => setShowCompleteModal(null)} disabled={submitting} className="btn-secondary">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CoordinatorReview;
