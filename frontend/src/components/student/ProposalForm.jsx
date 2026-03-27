import { useState, useEffect } from 'react';
import FileUpload from '../shared/FileUpload';
import groupService from '../../services/groupService';
import api from '../../services/api';
import './ProposalForm.css';

const ProposalForm = ({ onSubmit, initialData = null }) => {
    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        description: initialData?.description || '',
        objectives: initialData?.objectives || '',
        methodology: initialData?.methodology || '',
        expectedOutcomes: initialData?.expectedOutcomes || '',
        tools: initialData?.tools || '',
        documentPath: initialData?.documentPath || '',
        supervisorId: initialData?.supervisorId || null,
        groupId: initialData?.groupId || null
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Supervisor selection state
    const [supervisors, setSupervisors] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSupervisor, setSelectedSupervisor] = useState(null);
    const [showDropdown, setShowDropdown] = useState(false);

    // Group state
    const [group, setGroup] = useState(null);
    const [groupLoading, setGroupLoading] = useState(true);

    // Fetch supervisors and group on component mount
    useEffect(() => {
        fetchSupervisors();
        fetchGroup();
    }, []);

    const fetchGroup = async () => {
        try {
            setGroupLoading(true);
            const groupData = await groupService.getMyGroup();
            if (groupData) {
                setGroup(groupData);
                setFormData(prev => ({ ...prev, groupId: groupData.groupId }));
            }
        } catch (err) {
            console.error('Failed to fetch group:', err);
        } finally {
            setGroupLoading(false);
        }
    };

    const fetchSupervisors = async () => {
        try {
            const response = await api.get('/supervisors');
            setSupervisors(response.data);
        } catch (err) {
            console.error('Failed to fetch supervisors:', err);
        }
    };

    // Filter supervisors based on search term
    const filteredSupervisors = supervisors.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.specialization && s.specialization.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // If onSubmit is provided (edit mode), use it
            if (onSubmit) {
                await onSubmit(formData);
            } else {
                // Default create mode using api service with auth
                const response = await api.post('/proposals', formData);
                alert('Proposal created successfully!');
                window.location.href = '/student/proposals';
            }
        } catch (err) {
            console.error('Error creating proposal:', err);
            const errorMessage = err.response?.data?.message || err.message || 'Failed to create proposal';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="proposal-form-container">
            <div className="proposal-form-card">
                <h2 className="form-title">
                    {initialData ? 'Edit Proposal' : 'Create New Proposal'}
                </h2>

                {error && (
                    <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="proposal-form">
                    <div className="form-group">
                        <label htmlFor="title">Project Title *</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            placeholder="Enter your project title"
                            className="form-input"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Description *</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            rows="4"
                            placeholder="Describe your project in detail"
                            className="form-textarea"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="objectives">Objectives *</label>
                        <textarea
                            id="objectives"
                            name="objectives"
                            value={formData.objectives}
                            onChange={handleChange}
                            required
                            rows="4"
                            placeholder="List your project objectives"
                            className="form-textarea"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="methodology">Methodology *</label>
                        <textarea
                            id="methodology"
                            name="methodology"
                            value={formData.methodology}
                            onChange={handleChange}
                            required
                            rows="4"
                            placeholder="Explain your approach and methodology"
                            className="form-textarea"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="expectedOutcomes">Expected Outcomes</label>
                        <textarea
                            id="expectedOutcomes"
                            name="expectedOutcomes"
                            value={formData.expectedOutcomes}
                            onChange={handleChange}
                            rows="3"
                            placeholder="What outcomes do you expect?"
                            className="form-textarea"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="tools">Tools & Technologies</label>
                        <input
                            type="text"
                            id="tools"
                            name="tools"
                            value={formData.tools}
                            onChange={handleChange}
                            placeholder="e.g., React, .NET, SQL Server"
                            className="form-input"
                        />
                    </div>

                    <div className="form-group">
                        <label>Project Group</label>
                        {groupLoading ? (
                            <div style={{ padding: '12px', color: 'var(--text-secondary)' }}>
                                Loading group information...
                            </div>
                        ) : group ? (
                            <div style={{
                                padding: '16px',
                                backgroundColor: 'var(--background-secondary)',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                                    <span style={{ fontSize: '18px' }}>👥</span>
                                    <div>
                                        <div style={{ fontWeight: '600', fontSize: '16px' }}>{group.groupName}</div>
                                        <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                            {group.members.length} member{group.members.length !== 1 ? 's' : ''}
                                        </div>
                                    </div>
                                </div>
                                <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                    <strong>Members:</strong> {group.members.map(m => m.studentName).join(', ')}
                                </div>
                            </div>
                        ) : (
                            <div style={{
                                padding: '16px',
                                backgroundColor: '#fff3cd',
                                borderRadius: '8px',
                                border: '1px solid #ffc107',
                                color: '#856404'
                            }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span>⚠️</span>
                                    <div>
                                        <strong>No group found</strong>
                                        <div style={{ fontSize: '14px', marginTop: '4px' }}>
                                            You need to create or join a group before submitting a proposal.{' '}
                                            <a href="/student/group" style={{ color: '#856404', textDecoration: 'underline' }}>
                                                Go to My Group
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="form-group">
                        <label>Select Supervisor (Optional)</label>
                        <div className="supervisor-selector">
                            <input
                                type="text"
                                placeholder="Search by name, department, or specialization..."
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    setShowDropdown(true);
                                }}
                                onFocus={() => setShowDropdown(true)}
                                className="form-input"
                            />

                            {showDropdown && searchTerm && filteredSupervisors.length > 0 && (
                                <div className="supervisor-dropdown">
                                    {filteredSupervisors.map(supervisor => (
                                        <div
                                            key={supervisor.id}
                                            className="supervisor-option"
                                            onClick={() => {
                                                setSelectedSupervisor(supervisor);
                                                setFormData({ ...formData, supervisorId: supervisor.id });
                                                setSearchTerm('');
                                                setShowDropdown(false);
                                            }}
                                        >
                                            <div className="supervisor-name">{supervisor.name}</div>
                                            <div className="supervisor-details">
                                                {supervisor.department} {supervisor.specialization && `• ${supervisor.specialization}`}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {selectedSupervisor && (
                                <div className="selected-supervisor">
                                    <span className="supervisor-badge">
                                        ✅ {selectedSupervisor.name} ({selectedSupervisor.department})
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedSupervisor(null);
                                            setFormData({ ...formData, supervisorId: null });
                                        }}
                                        className="btn-remove"
                                    >
                                        ✕
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Proposal Document (Optional)</label>
                        <FileUpload
                            onFileUploaded={(filePath) => setFormData({ ...formData, documentPath: filePath })}
                            category="proposals"
                            acceptedTypes=".pdf,.docx"
                        />
                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            disabled={loading || !group}
                            className="btn-submit"
                            title={!group ? 'You must be in a group to submit a proposal' : ''}
                        >
                            {loading ? (
                                <>
                                    <span className="spinner"></span>
                                    Saving...
                                </>
                            ) : (
                                initialData ? 'Update Proposal' : 'Create Proposal'
                            )}
                        </button>
                        {!group && !groupLoading && (
                            <p style={{
                                marginTop: '12px',
                                color: '#856404',
                                fontSize: '14px',
                                textAlign: 'center'
                            }}>
                                ⚠️ You must create or join a group before submitting a proposal
                            </p>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProposalForm;
