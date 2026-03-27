import { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../shared/LoadingSpinner';
import './DefenseScheduler.css';

const DefenseScheduler = () => {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        defenseType: '',
        scheduledDate: '',
        scheduledTime: '',
        meetingType: 'Physical',
        physicalLocation: '',
        onlineMeetingLink: '',
        evaluatorIds: []
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [evaluators, setEvaluators] = useState([]);

    useEffect(() => {
        fetchGroupStatus();
        fetchEvaluators();
    }, []);

    const fetchEvaluators = async () => {
        try {
            const response = await api.get('/projectdefense/evaluators');
            console.log('Evaluators response:', response.data);
            setEvaluators(response.data);
        } catch (err) {
            console.error('Error fetching evaluators:', err);
        }
    };

    const fetchGroupStatus = async () => {
        try {
            const response = await api.get('/defense/group-status');
            setGroups(response.data);
        } catch (err) {
            console.error('Error fetching group status:', err);
        } finally {
            setLoading(false);
        }
    };

    const getProgressPercentage = (approved, target) => {
        return Math.min((approved / target) * 100, 100);
    };

    const openScheduleModal = (group, defenseType) => {
        setSelectedGroup(group);
        setFormData({
            defenseType: defenseType,
            scheduledDate: '',
            scheduledTime: '',
            meetingType: 'Physical',
            physicalLocation: '',
            onlineMeetingLink: '',
            evaluatorIds: []
        });
        setShowModal(true);
        setError('');
        setSuccess('');
    };

    const closeModal = () => {
        setShowModal(false);
        setSelectedGroup(null);
        setError('');
        setSuccess('');
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleEvaluatorChange = (e) => {
        const selectedOptions = Array.from(e.target.selectedOptions, option => parseInt(option.value));
        setFormData(prev => ({
            ...prev,
            evaluatorIds: selectedOptions
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        try {
            await api.post(`/projectdefense/schedule/${selectedGroup.groupId}`, formData);
            setSuccess('Defense scheduled successfully!');
            setTimeout(() => {
                closeModal();
                fetchGroupStatus(); // Refresh the list
            }, 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Error scheduling defense');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen size="large" text="Loading groups..." />;
    }

    return (
        <div className="defense-scheduler">
            <h1>🎓 Defense Scheduler</h1>
            <p className="subtitle">Schedule defenses based on logbook entry milestones</p>

            <div className="milestone-legend">
                <div className="legend-item">
                    <span className="dot initial"></span> Initial Defense (12 entries)
                </div>
                <div className="legend-item">
                    <span className="dot mid"></span> Mid Defense (18 entries)
                </div>
                <div className="legend-item">
                    <span className="dot final"></span> Final Defense (24 entries)
                </div>
            </div>

            <div className="groups-grid">
                {groups.map((group) => (
                    <div key={group.groupId} className="group-card">
                        <div className="group-header">
                            <h3>{group.groupName}</h3>
                            <span className="project-title">{group.projectTitle}</span>
                        </div>

                        <div className="entries-count">
                            <span className="count">{group.approvedEntries}</span>
                            <span className="label">Approved Entries</span>
                        </div>

                        <div className="milestones">
                            <div className="milestone">
                                <div className="milestone-header">
                                    <span>Initial (12)</span>
                                    <span className={group.eligibility.canScheduleInitial ? 'ready' : 'pending'}>
                                        {group.completedDefenses.some(d => d.toLowerCase() === 'initial') ? '✓ Done' :
                                            group.eligibility.canScheduleInitial ? '✓ Ready' :
                                                `${Math.max(0, 12 - group.approvedEntries)} more`}
                                    </span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill initial"
                                        style={{ width: `${getProgressPercentage(group.approvedEntries, 12)}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="milestone">
                                <div className="milestone-header">
                                    <span>Mid (18)</span>
                                    <span className={group.eligibility.canScheduleMid ? 'ready' : 'pending'}>
                                        {group.completedDefenses.some(d => d.toLowerCase() === 'mid') ? '✓ Done' :
                                            group.eligibility.canScheduleMid ? '✓ Ready' :
                                                `${Math.max(0, 18 - group.approvedEntries)} more`}
                                    </span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill mid"
                                        style={{ width: `${getProgressPercentage(group.approvedEntries, 18)}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="milestone">
                                <div className="milestone-header">
                                    <span>Final (24)</span>
                                    <span className={group.eligibility.canScheduleFinal ? 'ready' : 'pending'}>
                                        {group.completedDefenses.some(d => d.toLowerCase() === 'final') ? '✓ Done' :
                                            group.eligibility.canScheduleFinal ? '✓ Ready' :
                                                `${Math.max(0, 24 - group.approvedEntries)} more`}
                                    </span>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill final"
                                        style={{ width: `${getProgressPercentage(group.approvedEntries, 24)}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        <div className="next-milestone">
                            <strong>Next:</strong> {group.eligibility.nextMilestone}
                            {group.eligibility.entriesNeeded > 0 &&
                                ` (${group.eligibility.entriesNeeded} entries needed)`}
                        </div>

                        <div className="defense-actions">
                            {group.eligibility.canScheduleInitial && (
                                <button
                                    className="btn-schedule"
                                    onClick={() => openScheduleModal(group, 'Initial')}
                                >
                                    Schedule Initial
                                </button>
                            )}
                            {group.eligibility.canScheduleMid && (
                                <button
                                    className="btn-schedule"
                                    onClick={() => openScheduleModal(group, 'Mid')}
                                >
                                    Schedule Mid
                                </button>
                            )}
                            {group.eligibility.canScheduleFinal && (
                                <button
                                    className="btn-schedule"
                                    onClick={() => openScheduleModal(group, 'Final')}
                                >
                                    Schedule Final
                                </button>
                            )}
                            {!group.eligibility.canScheduleInitial &&
                                !group.eligibility.canScheduleMid &&
                                !group.eligibility.canScheduleFinal && (
                                    <button className="btn-schedule" disabled>
                                        Not Eligible
                                    </button>
                                )}
                        </div>
                    </div>
                ))}
            </div>

            {groups.length === 0 && (
                <div className="no-groups">No groups found</div>
            )}

            {/* Scheduling Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Schedule {formData.defenseType} Defense</h2>
                            <button className="close-btn" onClick={closeModal}>×</button>
                        </div>

                        <div className="modal-body">
                            <div className="group-info">
                                <p><strong>Group:</strong> {selectedGroup?.groupName}</p>
                                <p><strong>Project:</strong> {selectedGroup?.projectTitle}</p>
                                <p><strong>Approved Entries:</strong> {selectedGroup?.approvedEntries}</p>
                            </div>

                            {error && <div className="error-message">{error}</div>}
                            {success && <div className="success-message">{success}</div>}

                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label>Defense Type</label>
                                    <input
                                        type="text"
                                        value={formData.defenseType}
                                        disabled
                                        className="form-control"
                                    />
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Scheduled Date *</label>
                                        <input
                                            type="date"
                                            name="scheduledDate"
                                            value={formData.scheduledDate}
                                            onChange={handleInputChange}
                                            required
                                            className="form-control"
                                            min={new Date().toISOString().split('T')[0]}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Scheduled Time *</label>
                                        <input
                                            type="time"
                                            name="scheduledTime"
                                            value={formData.scheduledTime}
                                            onChange={handleInputChange}
                                            required
                                            className="form-control"
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Meeting Type *</label>
                                    <div className="radio-group">
                                        <label className="radio-label">
                                            <input
                                                type="radio"
                                                name="meetingType"
                                                value="Physical"
                                                checked={formData.meetingType === 'Physical'}
                                                onChange={handleInputChange}
                                            />
                                            Physical
                                        </label>
                                        <label className="radio-label">
                                            <input
                                                type="radio"
                                                name="meetingType"
                                                value="Online"
                                                checked={formData.meetingType === 'Online'}
                                                onChange={handleInputChange}
                                            />
                                            Online
                                        </label>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Assign Evaluators</label>
                                    <select
                                        multiple
                                        value={formData.evaluatorIds}
                                        onChange={handleEvaluatorChange}
                                        className="form-control evaluator-select"
                                        size="5"
                                    >
                                        {evaluators.map(evaluator => (
                                            <option key={evaluator.id} value={evaluator.id}>
                                                {evaluator.name}
                                            </option>
                                        ))}
                                    </select>
                                    <small className="form-hint">Hold Ctrl/Cmd to select multiple evaluators</small>
                                </div>

                                {formData.meetingType === 'Physical' && (
                                    <div className="form-group">
                                        <label>Physical Location *</label>
                                        <input
                                            type="text"
                                            name="physicalLocation"
                                            value={formData.physicalLocation}
                                            onChange={handleInputChange}
                                            required
                                            className="form-control"
                                            placeholder="e.g., Room 301, Building A"
                                        />
                                    </div>
                                )}

                                {formData.meetingType === 'Online' && (
                                    <div className="form-group">
                                        <label>Online Meeting Link *</label>
                                        <input
                                            type="url"
                                            name="onlineMeetingLink"
                                            value={formData.onlineMeetingLink}
                                            onChange={handleInputChange}
                                            required
                                            className="form-control"
                                            placeholder="https://meet.google.com/..."
                                        />
                                    </div>
                                )}

                                <div className="modal-actions">
                                    <button
                                        type="button"
                                        className="btn-cancel"
                                        onClick={closeModal}
                                        disabled={submitting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-submit"
                                        disabled={submitting}
                                    >
                                        {submitting ? 'Scheduling...' : 'Schedule Defense'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DefenseScheduler;
