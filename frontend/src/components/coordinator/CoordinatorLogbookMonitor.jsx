import { useState, useEffect } from 'react';
import api from '../../services/api';
import LoadingSpinner from '../shared/LoadingSpinner';
import './CoordinatorLogbookMonitor.css';

const CoordinatorLogbookMonitor = () => {
    const [groups, setGroups] = useState([]);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [logbookEntries, setLogbookEntries] = useState([]);
    const [filteredEntries, setFilteredEntries] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');
    const [selectedEntry, setSelectedEntry] = useState(null);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });

    useEffect(() => {
        fetchGroups();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [logbookEntries, statusFilter, dateFrom, dateTo]);

    const fetchGroups = async () => {
        try {
            const response = await api.get('/group/all');
            console.log('Groups API Response:', response.data);
            setGroups(response.data);
        } catch (err) {
            console.error('Error fetching groups:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchGroupLogbooks = async (groupId) => {
        try {
            setLoading(true);
            const response = await api.get(`/logbook/group/${groupId}`);
            setLogbookEntries(response.data);
            calculateStats(response.data);
        } catch (err) {
            console.error('Error fetching group logbooks:', err);
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (entries) => {
        const stats = {
            total: entries.length,
            pending: entries.filter(e => e.supervisorApproved === null).length,
            approved: entries.filter(e => e.supervisorApproved === true).length,
            rejected: entries.filter(e => e.supervisorApproved === false).length
        };
        setStats(stats);
    };

    const applyFilters = () => {
        let filtered = [...logbookEntries];

        // Status filter
        if (statusFilter !== 'all') {
            if (statusFilter === 'pending') {
                filtered = filtered.filter(e => e.supervisorApproved === null);
            } else if (statusFilter === 'approved') {
                filtered = filtered.filter(e => e.supervisorApproved === true);
            } else if (statusFilter === 'rejected') {
                filtered = filtered.filter(e => e.supervisorApproved === false);
            }
        }

        // Date range filter
        if (dateFrom) {
            filtered = filtered.filter(e => new Date(e.meetingDate) >= new Date(dateFrom));
        }
        if (dateTo) {
            filtered = filtered.filter(e => new Date(e.meetingDate) <= new Date(dateTo));
        }

        setFilteredEntries(filtered);
    };

    const handleGroupClick = (group) => {
        setSelectedGroup(group);
        fetchGroupLogbooks(group.groupId);
    };

    const handleViewDetails = (entry) => {
        setSelectedEntry(entry);
        setShowDetailsModal(true);
    };

    const getStatusBadge = (entry) => {
        if (entry.supervisorApproved === null) {
            return <span className="status-badge pending">⏳ Pending</span>;
        } else if (entry.supervisorApproved === true) {
            return <span className="status-badge approved">✅ Approved</span>;
        } else {
            return <span className="status-badge rejected">❌ Rejected</span>;
        }
    };

    const filteredGroups = groups.filter(g =>
        g.groupName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        g.projectTitle.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && groups.length === 0) {
        return <LoadingSpinner fullScreen size="large" text="Loading groups..." />;
    }

    return (
        <div className="coordinator-logbook-monitor">
            <h1>📚 Logbook Monitoring</h1>

            {!selectedGroup ? (
                <div className="groups-view">
                    <div className="search-bar">
                        <input
                            type="text"
                            placeholder="🔍 Search groups or projects..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="groups-grid">
                        {filteredGroups.map((group) => (
                            <div
                                key={group.groupId}
                                className="group-card"
                                onClick={() => handleGroupClick(group)}
                            >
                                <h3>{group.groupName}</h3>
                                <p className="project-title">{group.projectTitle}</p>
                                <div className="group-meta">
                                    <span>👥 {group.memberCount} members</span>
                                    <span className={`status ${group.status.toLowerCase()}`}>
                                        {group.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="logbooks-view">
                    <button className="btn-back" onClick={() => setSelectedGroup(null)}>
                        ← Back to Groups
                    </button>

                    <div className="group-header">
                        <h2>{selectedGroup.groupName}</h2>
                        <p>{selectedGroup.projectTitle}</p>
                    </div>

                    {/* Statistics */}
                    <div className="stats-grid">
                        <div className="stat-card total">
                            <div className="stat-value">{stats.total}</div>
                            <div className="stat-label">Total Entries</div>
                        </div>
                        <div className="stat-card pending">
                            <div className="stat-value">{stats.pending}</div>
                            <div className="stat-label">Pending</div>
                        </div>
                        <div className="stat-card approved">
                            <div className="stat-value">{stats.approved}</div>
                            <div className="stat-label">Approved</div>
                        </div>
                        <div className="stat-card rejected">
                            <div className="stat-value">{stats.rejected}</div>
                            <div className="stat-label">Rejected</div>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="filters">
                        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>

                        <input
                            type="date"
                            value={dateFrom}
                            onChange={(e) => setDateFrom(e.target.value)}
                            placeholder="From Date"
                        />

                        <input
                            type="date"
                            value={dateTo}
                            onChange={(e) => setDateTo(e.target.value)}
                            placeholder="To Date"
                        />

                        {(statusFilter !== 'all' || dateFrom || dateTo) && (
                            <button
                                className="btn-clear-filters"
                                onClick={() => {
                                    setStatusFilter('all');
                                    setDateFrom('');
                                    setDateTo('');
                                }}
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>

                    {/* Logbook Entries */}
                    {loading ? (
                        <div className="loading-spinner">
                            <LoadingSpinner size="medium" text="Loading logbooks..." />
                        </div>
                    ) : filteredEntries.length === 0 ? (
                        <div className="no-entries">No logbook entries found</div>
                    ) : (
                        <div className="entries-list">
                            {filteredEntries.map((entry) => (
                                <div key={entry.logbookId} className="entry-card">
                                    <div className="entry-header">
                                        <div>
                                            <h4>Meeting: {new Date(entry.meetingDate).toLocaleDateString()}</h4>
                                            <p className="student-name">{entry.studentName}</p>
                                        </div>
                                        {getStatusBadge(entry)}
                                    </div>
                                    <p className="entry-description">
                                        {entry.description.substring(0, 150)}...
                                    </p>
                                    <div className="entry-footer">
                                        <span>Submitted: {new Date(entry.entryDate).toLocaleDateString()}</span>
                                        <button onClick={() => handleViewDetails(entry)}>View Details</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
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
                                    <p><strong>Reviewed:</strong> {new Date(selectedEntry.approvalDate).toLocaleDateString()}</p>
                                )}
                            </div>

                            <div className="detail-section">
                                <h3>Information</h3>
                                <p><strong>Student:</strong> {selectedEntry.studentName}</p>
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
                                    <h3>Attendance</h3>
                                    <table className="attendance-table">
                                        <thead>
                                            <tr>
                                                <th>Student</th>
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

export default CoordinatorLogbookMonitor;
