import { useEffect, useState } from 'react';
import groupService from '../../services/groupService';
import LoadingSpinner from '../shared/LoadingSpinner';
import '../../styles/Dashboard.css';
import '../../styles/Modal.css';

export default function GroupManagement() {
    const [group, setGroup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [showAddMemberModal, setShowAddMemberModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [availableStudents, setAvailableStudents] = useState([]);
    const [groupName, setGroupName] = useState('');
    const [editGroupName, setEditGroupName] = useState('');
    const [selectedStudents, setSelectedStudents] = useState([]);

    useEffect(() => {
        loadGroup();
    }, []);

    useEffect(() => {
        if (showCreateForm) {
            loadAvailableStudents();
        }
    }, [showCreateForm]);

    const loadGroup = async () => {
        try {
            setLoading(true);
            setError(null);
            const groupData = await groupService.getMyGroup();
            setGroup(groupData);
            setShowCreateForm(groupData === null);
        } catch (err) {
            console.error('Error loading group:', err);
            // If 404, student is not in a group, show create form
            if (err.response?.status === 404) {
                setGroup(null);
                setShowCreateForm(true);
                setError(null);
            } else {
                setError('Failed to load group information');
            }
        } finally {
            setLoading(false);
        }
    };

    const loadAvailableStudents = async () => {
        try {
            const students = await groupService.getAvailableStudents();
            setAvailableStudents(students);
        } catch (err) {
            console.error('Error loading available students:', err);
        }
    };

    const handleCreateGroup = async (e) => {
        e.preventDefault();
        try {
            const groupData = {
                groupName,
                initialMemberIds: selectedStudents
            };
            await groupService.createGroup(groupData);
            setGroupName('');
            setSelectedStudents([]);
            setShowCreateForm(false);
            loadGroup();
        } catch (err) {
            console.error('Error creating group:', err);
            alert(err.response?.data?.message || 'Failed to create group');
        }
    };

    const handleAddMember = async (studentId) => {
        try {
            await groupService.addMember(group.groupId, studentId);
            setShowAddMemberModal(false);
            loadGroup();
        } catch (err) {
            console.error('Error adding member:', err);
            alert(err.response?.data?.message || 'Failed to add member');
        }
    };

    const handleRemoveMember = async (studentId) => {
        if (!window.confirm('Are you sure you want to remove this member?')) {
            return;
        }

        try {
            await groupService.removeMember(group.groupId, studentId);
            loadGroup();
        } catch (err) {
            console.error('Error removing member:', err);
            alert(err.response?.data?.message || 'Failed to remove member');
        }
    };

    const handleDeleteGroup = async () => {
        if (!window.confirm('Are you sure you want to delete this group? This action cannot be undone.')) {
            return;
        }

        try {
            await groupService.deleteGroup(group.groupId);
            setGroup(null);
            setShowCreateForm(true);
        } catch (err) {
            console.error('Error deleting group:', err);
            alert(err.response?.data?.message || 'Failed to delete group');
        }
    };

    const openAddMemberModal = () => {
        loadAvailableStudents();
        setShowAddMemberModal(true);
    };

    const toggleMemberSelection = (studentId) => {
        setSelectedStudents(prev =>
            prev.includes(studentId)
                ? prev.filter(id => id !== studentId)
                : [...prev, studentId]
        );
    };

    const openCreateForm = () => {
        loadAvailableStudents();
        setShowCreateForm(true);
    };

    const openEditModal = () => {
        setEditGroupName(group.groupName);
        setShowEditModal(true);
    };

    const handleEditGroup = async (e) => {
        e.preventDefault();
        try {
            await groupService.updateGroup(group.groupId, { groupName: editGroupName });
            setShowEditModal(false);
            loadGroup();
        } catch (err) {
            console.error('Error updating group:', err);
            alert(err.response?.data?.message || 'Failed to update group');
        }
    };

    if (loading) {
        return <LoadingSpinner fullScreen size="large" text="Loading group information..." />;
    }

    if (error) {
        return (
            <div className="error-container">
                <p className="error-message">{error}</p>
                <button onClick={loadGroup} className="btn btn-primary">Retry</button>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>My Group</h1>
                {group && (
                    <div style={{ display: 'flex', gap: '12px' }}>
                        {group.members.find(m => m.role === 'Lead') && (
                            <>
                                <button onClick={openEditModal} className="btn btn-secondary">
                                    ✏️ Edit Group
                                </button>
                                <button onClick={openAddMemberModal} className="btn btn-primary">
                                    + Add Member
                                </button>
                                <button onClick={handleDeleteGroup} className="btn btn-danger">
                                    Delete Group
                                </button>
                            </>
                        )}
                    </div>
                )}
            </div>

            {showCreateForm ? (
                <div className="card">
                    <div className="card-header">
                        <h2 className="card-title">Create New Group</h2>
                        <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                            Create a group for your FYP project (2-4 members including yourself)
                        </p>
                    </div>
                    <div className="card-body">
                        <form onSubmit={handleCreateGroup}>
                            <div className="form-group" style={{ marginBottom: '24px' }}>
                                <label className="form-label">Group Name *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={groupName}
                                    onChange={(e) => setGroupName(e.target.value)}
                                    placeholder="Enter group name"
                                    required
                                />
                            </div>

                            <div className="form-group" style={{ marginBottom: '24px' }}>
                                <label className="form-label">Add Members (Optional)</label>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '12px' }}>
                                    Select students to add to your group. You can also add members later.
                                </p>
                                {availableStudents.length === 0 ? (
                                    <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                                        Loading available students...
                                    </p>
                                ) : (
                                    <div style={{ maxHeight: '300px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '12px' }}>
                                        {availableStudents.map(student => (
                                            <div key={student.studentId} style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                padding: '12px',
                                                borderBottom: '1px solid var(--border-color)',
                                                cursor: 'pointer',
                                                backgroundColor: selectedStudents.includes(student.studentId) ? 'var(--primary-light)' : 'transparent'
                                            }}
                                                onClick={() => toggleMemberSelection(student.studentId)}>
                                                <input
                                                    type="checkbox"
                                                    checked={selectedStudents.includes(student.studentId)}
                                                    onChange={() => toggleMemberSelection(student.studentId)}
                                                    style={{ marginRight: '12px' }}
                                                />
                                                <div style={{ flex: 1 }}>
                                                    <div style={{ fontWeight: '500' }}>{student.name}</div>
                                                    <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                                        {student.studentIdNumber} • {student.email}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {selectedStudents.length > 0 && (
                                    <p style={{ marginTop: '8px', color: 'var(--primary)', fontSize: '14px' }}>
                                        {selectedStudents.length} member(s) selected (Total: {selectedStudents.length + 1}/4)
                                    </p>
                                )}
                            </div>

                            <button type="submit" className="btn btn-primary">
                                Create Group
                            </button>
                        </form>
                    </div>
                </div>
            ) : group ? (
                <>
                    <div className="card">
                        <div className="card-header">
                            <h2 className="card-title">{group.groupName}</h2>
                            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                <span className={`badge ${group.status === 'Active' ? 'badge-success' : 'badge-secondary'} `}>
                                    {group.status}
                                </span>
                                <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                                    Created: {new Date(group.registrationDate).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                        <div className="card-body">
                            <h3 style={{ marginBottom: '16px' }}>Group Members ({group.members.length}/4)</h3>
                            <div className="table-responsive">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Student ID</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Joined Date</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {group.members.map(member => (
                                            <tr key={member.groupMemberId}>
                                                <td>{member.studentName}</td>
                                                <td>{member.studentIdNumber}</td>
                                                <td>{member.email}</td>
                                                <td>
                                                    <span className={`badge ${member.role === 'Lead' ? 'badge-primary' : 'badge-secondary'} `}>
                                                        {member.role}
                                                    </span>
                                                </td>
                                                <td>{new Date(member.joinedDate).toLocaleDateString()}</td>
                                                <td>
                                                    {member.role !== 'Lead' && group.members.find(m => m.role === 'Lead') && (
                                                        <button
                                                            onClick={() => handleRemoveMember(member.studentId)}
                                                            className="btn btn-sm btn-danger"
                                                        >
                                                            Remove
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </>
            ) : null}

            {/* Add Member Modal */}
            {showAddMemberModal && (
                <div className="modal-overlay" onClick={() => setShowAddMemberModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Add Group Member</h2>
                            <button className="modal-close" onClick={() => setShowAddMemberModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <p style={{ marginBottom: '16px', color: 'var(--text-secondary)' }}>
                                Select a student to add to your group
                            </p>
                            {availableStudents.length === 0 ? (
                                <p style={{ textAlign: 'center', padding: '20px', color: 'var(--text-secondary)' }}>
                                    No available students found. All students are already in groups.
                                </p>
                            ) : (
                                <div className="table-responsive">
                                    <table className="data-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Student ID</th>
                                                <th>Email</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {availableStudents.map(student => (
                                                <tr key={student.studentId}>
                                                    <td>{student.name}</td>
                                                    <td>{student.studentIdNumber}</td>
                                                    <td>{student.email}</td>
                                                    <td>
                                                        <button
                                                            onClick={() => handleAddMember(student.studentId)}
                                                            className="btn btn-sm btn-primary"
                                                        >
                                                            Add
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Group Modal */}
            {showEditModal && (
                <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Edit Group</h2>
                            <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <form onSubmit={handleEditGroup}>
                                <div className="form-group" style={{ marginBottom: '24px' }}>
                                    <label className="form-label">Group Name *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={editGroupName}
                                        onChange={(e) => setEditGroupName(e.target.value)}
                                        placeholder="Enter group name"
                                        required
                                    />
                                </div>
                                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                                    <button
                                        type="button"
                                        onClick={() => setShowEditModal(false)}
                                        className="btn btn-secondary"
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        Save Changes
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
