import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import api from '../../services/api';
import './LogbookApproval.css';

const LogbookApproval = () => {
    const [supervisorId, setSupervisorId] = useState(null);
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectionComments, setRejectionComments] = useState('');
    const [editFormData, setEditFormData] = useState({
        meetingDate: '',
        description: '',
        workDone: '',
        nextSteps: '',
        attendanceRecords: []
    });

    useEffect(() => {
        fetchSupervisorInfo();
    }, []);

    const fetchSupervisorInfo = async () => {
        try {
            const user = authService.getUser();

            // Try to get supervisor ID from user object first
            if (user?.supervisorInfo?.id) {
                setSupervisorId(user.supervisorInfo.id);
                fetchEntries(user.supervisorInfo.id);
                return;
            }

            // If not in user object, fetch from API using user ID
            const response = await api.get(`/supervisors/by-user/${user.id}`);
            const supId = response.data.id;

            setSupervisorId(supId);
            fetchEntries(supId);
        } catch (err) {
            console.error('Error fetching supervisor info:', err);
            setError('Failed to load supervisor information. Please try logging in again.');
            setLoading(false);
        }
    };

    const fetchEntries = async (supId) => {
        try {
            const response = await api.get(`/logbook/supervisor/${supId}/pending`);
            setEntries(response.data);
        } catch (err) {
            console.error('Error fetching entries:', err);
            setError(err.response?.data?.message || 'Failed to fetch logbook entries');
        } finally {
            setLoading(false);
        }
    };

    const handleApproval = async (logbookId, approved, comments = '') => {
        try {
            await api.put(`/logbook/${logbookId}/approve`, {
                approved,
                comments
            });

            // Refresh entries
            if (supervisorId) {
                setLoading(true);
                fetchEntries(supervisorId);
            }

            // Close modals if open
            setShowDetailsModal(false);
            setSelectedEntry(null);
        } catch (err) {
            console.error('Error approving entry:', err);
            alert(err.response?.data?.message || 'Failed to approve entry');
        }
    };

    const handleViewDetails = async (entry) => {
        try {
            // Fetch full entry details including attendance
            const response = await api.get(`/logbook/${entry.logbookId}`);
            console.log('Full entry details:', response.data);
            console.log('Attendance records:', response.data.attendanceRecords);
            console.log('Work done:', response.data.workDone);
            console.log('Next steps:', response.data.nextSteps);
            setSelectedEntry(response.data);
            setShowDetailsModal(true);
        } catch (err) {
            console.error('Error fetching entry details:', err);
            alert('Failed to load entry details');
        }
    };

    const handleEditClick = async (entry) => {
        try {
            // Fetch full entry details including attendance
            const response = await api.get(`/logbook/${entry.logbookId}`);
            const fullEntry = response.data;

            setSelectedEntry(fullEntry);
            setEditFormData({
                meetingDate: fullEntry.meetingDate.split('T')[0],
                description: fullEntry.description,
                workDone: fullEntry.workDone || '',
                nextSteps: fullEntry.nextSteps || '',
                attendanceRecords: fullEntry.attendanceRecords || []
            });
            setShowEditModal(true);
        } catch (err) {
            console.error('Error fetching entry for edit:', err);
            alert('Failed to load entry details for editing');
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/logbook/${selectedEntry.logbookId}`, editFormData);

            // Refresh entries
            if (supervisorId) {
                setLoading(true);
                fetchEntries(supervisorId);
            }

            setShowEditModal(false);
            setSelectedEntry(null);
            alert('Logbook entry updated successfully!');
        } catch (err) {
            console.error('Error updating entry:', err);
            alert(err.response?.data?.message || 'Failed to update entry');
        }
    };

    const handleAttendanceChange = (studentId, isPresent) => {
        setEditFormData(prev => ({
            ...prev,
            attendanceRecords: prev.attendanceRecords.map(record =>
                record.studentId === studentId
                    ? { ...record, isPresent }
                    : record
            )
        }));
    };

    const handleRejectClick = (entry) => {
        setSelectedEntry(entry);
        setRejectionComments('');
        setShowRejectModal(true);
    };

    const handleRejectSubmit = async () => {
        if (!rejectionComments.trim()) {
            alert('Please provide a reason for rejection');
            return;
        }

        try {
            await handleApproval(selectedEntry.logbookId, false, rejectionComments);
            setShowRejectModal(false);
            setRejectionComments('');
            setSelectedEntry(null);
        } catch (err) {
            console.error('Error rejecting entry:', err);
        }
    };

    if (loading) {
        return (
            <div className="approval-loading">
                <div className="spinner-large"></div>
                <p>Loading entries...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="logbook-approval-container">
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="logbook-approval-container">
            <h2>Logbook Entries for Approval</h2>
            <p className="subtitle">{entries.length} pending approval(s)</p>

            {entries.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">✅</div>
                    <p>All caught up! No pending approvals.</p>
                </div>
            ) : (
                <div className="entries-grid">
                    {entries.map((entry) => (
                        <div key={entry.logbookId} className="logbook-entry-card">
                            <div className="entry-header">
                                <div>
                                    <h3>{entry.projectTitle}</h3>
                                    <p className="student-info">by {entry.studentName}</p>
                                </div>
                                <div className="meeting-date">
                                    {new Date(entry.meetingDate).toLocaleDateString()}
                                </div>
                            </div>

                            <div className="entry-content">
                                <div className="content-block">
                                    <strong>Description:</strong>
                                    <p>{entry.description}</p>
                                </div>
                                {entry.workDone && (
                                    <div className="content-block">
                                        <strong>Work Done:</strong>
                                        <p>{entry.workDone}</p>
                                    </div>
                                )}
                                {entry.nextSteps && (
                                    <div className="content-block">
                                        <strong>Next Steps:</strong>
                                        <p>{entry.nextSteps}</p>
                                    </div>
                                )}
                            </div>

                            <div className="approval-actions">
                                <button
                                    onClick={() => handleViewDetails(entry)}
                                    className="btn-details"
                                >
                                    👁️ View Details
                                </button>
                                <button
                                    onClick={() => handleEditClick(entry)}
                                    className="btn-edit"
                                >
                                    ✏️ Edit
                                </button>
                                <button
                                    onClick={() => handleApproval(entry.logbookId, true)}
                                    className="btn-approve"
                                >
                                    ✅ Approve
                                </button>
                                <button
                                    onClick={() => handleRejectClick(entry)}
                                    className="btn-reject"
                                >
                                    ❌ Reject
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Details Modal */}
            {showDetailsModal && selectedEntry && (
                <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Logbook Entry Details</h2>
                            <button className="modal-close" onClick={() => setShowDetailsModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="entry-info">
                                <div className="info-row">
                                    <strong>Project:</strong>
                                    <span>{selectedEntry.projectTitle}</span>
                                </div>
                                <div className="info-row">
                                    <strong>Student:</strong>
                                    <span>{selectedEntry.studentName}</span>
                                </div>
                                {selectedEntry.groupName && (
                                    <div className="info-row">
                                        <strong>Group:</strong>
                                        <span>{selectedEntry.groupName}</span>
                                    </div>
                                )}
                                <div className="info-row">
                                    <strong>Entry Date:</strong>
                                    <span>{new Date(selectedEntry.entryDate).toLocaleString()}</span>
                                </div>
                                <div className="info-row">
                                    <strong>Meeting Date:</strong>
                                    <span>{new Date(selectedEntry.meetingDate).toLocaleDateString()}</span>
                                </div>
                            </div>

                            <div className="detail-section">
                                <h3>Meeting Details</h3>
                                <p><strong>Description:</strong></p>
                                <p className="detail-text">{selectedEntry.description}</p>

                                {selectedEntry.workDone && (
                                    <>
                                        <p><strong>Work Done:</strong></p>
                                        <p className="detail-text">{selectedEntry.workDone}</p>
                                    </>
                                )}

                                {selectedEntry.nextSteps && (
                                    <>
                                        <p><strong>Next Steps:</strong></p>
                                        <p className="detail-text">{selectedEntry.nextSteps}</p>
                                    </>
                                )}
                            </div>

                            {selectedEntry.attendanceRecords && selectedEntry.attendanceRecords.length > 0 && (
                                <div className="detail-section">
                                    <h3>Attendance Records</h3>
                                    <table className="attendance-table">
                                        <thead>
                                            <tr>
                                                <th>Student Name</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedEntry.attendanceRecords.map((record) => (
                                                <tr key={record.studentId}>
                                                    <td>{record.studentName}</td>
                                                    <td>
                                                        <span className={`attendance-badge ${record.isPresent ? 'present' : 'absent'}`}>
                                                            {record.isPresent ? '✓ Present' : '✗ Absent'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {selectedEntry.lastEditedBy && (
                                <div className="detail-section">
                                    <h3>Edit History</h3>
                                    <p><strong>Last Edited By:</strong> Supervisor ID {selectedEntry.lastEditedBy}</p>
                                    <p><strong>Last Edited At:</strong> {new Date(selectedEntry.lastEditedAt).toLocaleString()}</p>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button
                                onClick={() => {
                                    setShowDetailsModal(false);
                                    handleEditClick(selectedEntry);
                                }}
                                className="btn-edit"
                            >
                                ✏️ Edit Entry
                            </button>
                            <button
                                onClick={() => handleApproval(selectedEntry.logbookId, true)}
                                className="btn-approve"
                            >
                                ✅ Approve
                            </button>
                            <button
                                onClick={() => {
                                    setShowDetailsModal(false);
                                    handleRejectClick(selectedEntry);
                                }}
                                className="btn-reject"
                            >
                                ❌ Reject
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && selectedEntry && (
                <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Edit Logbook Entry</h2>
                            <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleEditSubmit}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Meeting Date</label>
                                    <input
                                        type="date"
                                        value={editFormData.meetingDate}
                                        onChange={(e) => setEditFormData({ ...editFormData, meetingDate: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Description</label>
                                    <textarea
                                        value={editFormData.description}
                                        onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                                        rows={4}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Work Done</label>
                                    <textarea
                                        value={editFormData.workDone}
                                        onChange={(e) => setEditFormData({ ...editFormData, workDone: e.target.value })}
                                        rows={3}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Next Steps</label>
                                    <textarea
                                        value={editFormData.nextSteps}
                                        onChange={(e) => setEditFormData({ ...editFormData, nextSteps: e.target.value })}
                                        rows={3}
                                    />
                                </div>

                                {editFormData.attendanceRecords && editFormData.attendanceRecords.length > 0 && (
                                    <div className="form-group">
                                        <label>Attendance Records</label>
                                        <div className="attendance-edit-list">
                                            {editFormData.attendanceRecords.map((record) => (
                                                <div key={record.studentId} className="attendance-edit-item">
                                                    <span>{record.studentName}</span>
                                                    <label className="checkbox-label">
                                                        <input
                                                            type="checkbox"
                                                            checked={record.isPresent}
                                                            onChange={(e) => handleAttendanceChange(record.studentId, e.target.checked)}
                                                        />
                                                        Present
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer">
                                <button type="button" onClick={() => setShowEditModal(false)} className="btn-cancel">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Rejection Modal */}
            {showRejectModal && selectedEntry && (
                <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Reject Logbook Entry</h2>
                            <button className="modal-close" onClick={() => setShowRejectModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="rejection-info">
                                <p><strong>Project:</strong> {selectedEntry.projectTitle}</p>
                                <p><strong>Student:</strong> {selectedEntry.studentName}</p>
                                <p><strong>Meeting Date:</strong> {new Date(selectedEntry.meetingDate).toLocaleDateString()}</p>
                            </div>

                            <div className="form-group">
                                <label htmlFor="rejectionComments">Rejection Reason *</label>
                                <textarea
                                    id="rejectionComments"
                                    value={rejectionComments}
                                    onChange={(e) => setRejectionComments(e.target.value)}
                                    rows={5}
                                    placeholder="Please provide a detailed reason for rejecting this logbook entry..."
                                    required
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                onClick={() => setShowRejectModal(false)}
                                className="btn-cancel"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleRejectSubmit}
                                className="btn-reject"
                            >
                                ❌ Reject Entry
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LogbookApproval;
