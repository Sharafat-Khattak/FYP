import { useState, useEffect } from 'react';
import api from '../../services/api';
import { authService } from '../../services/authService';
import LoadingSpinner from '../shared/LoadingSpinner';
import './LogbookHistory.css';

const LogbookHistory = () => {
    const [entries, setEntries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);

    useEffect(() => {
        fetchLogbookHistory();
    }, []);

    const fetchLogbookHistory = async () => {
        try {
            const user = authService.getUser();
            console.log('DEBUG - User object:', user);
            console.log('DEBUG - User studentInfo:', user?.studentInfo);

            if (!user) {
                console.error('User not found');
                setLoading(false);
                return;
            }

            // First, get the student's group
            const groupResponse = await api.get('/group/my-group');
            const group = groupResponse.data;

            console.log('DEBUG - Student Group:', group);

            if (!group || !group.groupId) {
                console.log('Student is not in a group');
                setEntries([]);
                setLoading(false);
                return;
            }

            // Fetch logbook entries by GroupId
            const response = await api.get(`/logbook/group/${group.groupId}`);
            setEntries(response.data);
        } catch (err) {
            console.error('Error fetching logbook history:', err);
            if (err.response?.status === 404) {
                // Student not in a group
                setEntries([]);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (entry) => {
        setSelectedEntry(entry);
        setShowDetailsModal(true);
    };

    const getStatusBadge = (entry) => {
        if (entry.supervisorApproved === null) {
            return <span className="status-badge pending">⏳ Pending Review</span>;
        } else if (entry.supervisorApproved === true) {
            return <span className="status-badge approved">✅ Approved</span>;
        } else {
            return <span className="status-badge rejected">❌ Rejected</span>;
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen size="large" text="Loading logbook history..." />;
    }

    return (
        <div className="logbook-history">
            <h2>My Logbook History</h2>

            {entries.length === 0 ? (
                <div className="no-entries">
                    <p>No logbook entries yet.</p>
                </div>
            ) : (
                <div className="entries-list">
                    {entries.map((entry) => (
                        <div key={entry.logbookId} className="entry-card">
                            <div className="entry-header">
                                <h3>{entry.projectTitle}</h3>
                                {getStatusBadge(entry)}
                            </div>
                            <div className="entry-info">
                                <p><strong>Meeting Date:</strong> {new Date(entry.meetingDate).toLocaleDateString()}</p>
                                <p><strong>Submitted:</strong> {new Date(entry.entryDate).toLocaleDateString()}</p>
                                {entry.groupName && <p><strong>Group:</strong> {entry.groupName}</p>}
                            </div>
                            <div className="entry-description">
                                <p>{entry.description.substring(0, 100)}...</p>
                            </div>
                            {entry.supervisorComments && (
                                <div className="supervisor-comments">
                                    <strong>Supervisor Comments:</strong>
                                    <p>{entry.supervisorComments}</p>
                                </div>
                            )}
                            <button
                                onClick={() => handleViewDetails(entry)}
                                className="btn-view-details"
                            >
                                View Details
                            </button>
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
                            <div className="detail-section">
                                <h3>Status</h3>
                                {getStatusBadge(selectedEntry)}
                                {selectedEntry.approvalDate && (
                                    <p><strong>Reviewed on:</strong> {new Date(selectedEntry.approvalDate).toLocaleDateString()}</p>
                                )}
                            </div>

                            <div className="detail-section">
                                <h3>Project Information</h3>
                                <p><strong>Project:</strong> {selectedEntry.projectTitle}</p>
                                {selectedEntry.groupName && <p><strong>Group:</strong> {selectedEntry.groupName}</p>}
                                <p><strong>Meeting Date:</strong> {new Date(selectedEntry.meetingDate).toLocaleDateString()}</p>
                                <p><strong>Submitted:</strong> {new Date(selectedEntry.entryDate).toLocaleString()}</p>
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

                            {selectedEntry.supervisorComments && (
                                <div className="detail-section supervisor-feedback">
                                    <h3>Supervisor Feedback</h3>
                                    <p>{selectedEntry.supervisorComments}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LogbookHistory;
