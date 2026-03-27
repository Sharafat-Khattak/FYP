import { useState, useEffect } from 'react';
import api from '../../services/api';
import './LogbookForm.css';

const LogbookForm = ({ onSubmit }) => {
    const [formData, setFormData] = useState({
        projectId: '',
        meetingDate: '',
        description: '',
        workDone: '',
        nextSteps: '',
        supervisorAvailable: true
    });

    const [group, setGroup] = useState(null);
    const [groupMembers, setGroupMembers] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchGroupAndProjects();
    }, []);

    const fetchGroupAndProjects = async () => {
        try {
            // Fetch student's group
            const groupRes = await api.get('/group/my-group');
            setGroup(groupRes.data);

            // Fetch group members
            if (groupRes.data?.groupId) {
                const membersRes = await api.get(`/group/${groupRes.data.groupId}/members`);
                setGroupMembers(membersRes.data);

                // Initialize attendance - all present by default
                const initialAttendance = {};
                membersRes.data.forEach(member => {
                    initialAttendance[member.studentId] = true;
                });
                setAttendance(initialAttendance);
            }

            // Fetch group's projects
            const projectsRes = await api.get('/projects/my-project');
            const projectsArray = Array.isArray(projectsRes.data) ? projectsRes.data : [projectsRes.data];
            setProjects(projectsArray);

            // Auto-select first project if only one
            if (projectsArray.length === 1) {
                setFormData(prev => ({ ...prev, projectId: projectsArray[0].id }));
            }
        } catch (err) {
            console.error('Error fetching data:', err);
        } finally {
            setLoadingData(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleAttendanceChange = (studentId) => {
        setAttendance(prev => ({
            ...prev,
            [studentId]: !prev[studentId]
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Build attendance records array only if there are group members
            const attendanceRecords = groupMembers.length > 0
                ? Object.keys(attendance).map(studentId => ({
                    studentId: parseInt(studentId),
                    isPresent: attendance[studentId]
                }))
                : [];

            const payload = {
                ...formData,
                projectId: parseInt(formData.projectId),
                groupId: group?.groupId || null,
                attendanceRecords
            };

            console.log('Submitting logbook payload:', payload); // Debug log

            const response = await api.post('/logbook', payload);
            onSubmit?.(response.data);

            // Reset form
            setFormData({
                projectId: projects.length === 1 ? projects[0].id : '',
                meetingDate: '',
                description: '',
                workDone: '',
                nextSteps: '',
                supervisorAvailable: true
            });

            // Reset attendance to all present
            if (groupMembers.length > 0) {
                const resetAttendance = {};
                groupMembers.forEach(member => {
                    resetAttendance[member.studentId] = true;
                });
                setAttendance(resetAttendance);
            }

        } catch (err) {
            console.error('Error creating logbook entry:', err);
            console.error('Error response:', err.response?.data); // Debug log
            setError(err.response?.data?.message || err.message || 'Failed to create logbook entry');
        } finally {
            setLoading(false);
        }
    };

    if (loadingData) {
        return (
            <div className="logbook-form-container">
                <div className="loading-state">
                    <div className="spinner-large"></div>
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="logbook-form-container">
            <div className="logbook-form-card">
                <h2 className="form-title">Create Logbook Entry</h2>

                {group && (
                    <div className="group-info">
                        <span className="group-badge">👥 {group.groupName}</span>
                    </div>
                )}

                {error && (
                    <div className="error-message">
                        <span className="error-icon">⚠️</span>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="logbook-form">
                    {projects.length > 0 && (
                        <div className="form-group">
                            <label htmlFor="projectId">Project *</label>
                            <select
                                id="projectId"
                                name="projectId"
                                value={formData.projectId}
                                onChange={handleChange}
                                required
                                className="form-select"
                            >
                                <option value="">Select a project</option>
                                {projects.map((project) => (
                                    <option key={project.id} value={project.id}>
                                        {project.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="meetingDate">Meeting Date *</label>
                        <input
                            type="date"
                            id="meetingDate"
                            name="meetingDate"
                            value={formData.meetingDate}
                            onChange={handleChange}
                            required
                            className="form-input"
                        />
                    </div>

                    {/* Attendance Section */}
                    {groupMembers.length > 0 && (
                        <div className="form-group attendance-section">
                            <label className="section-label">Attendance (Required) *</label>
                            <div className="attendance-grid">
                                {groupMembers.map((member) => (
                                    <div key={member.studentId} className="attendance-item">
                                        <label className="attendance-label">
                                            <input
                                                type="checkbox"
                                                checked={attendance[member.studentId] || false}
                                                onChange={() => handleAttendanceChange(member.studentId)}
                                                className="attendance-checkbox"
                                            />
                                            <span className="member-name">
                                                {member.studentName}
                                                {attendance[member.studentId] ? ' ✓' : ' ✗'}
                                            </span>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="form-group checkbox-group">
                        <label className="checkbox-label">
                            <input
                                type="checkbox"
                                name="supervisorAvailable"
                                checked={formData.supervisorAvailable}
                                onChange={handleChange}
                                className="form-checkbox"
                            />
                            <span>Supervisor was available</span>
                        </label>
                        <p className="help-text">
                            {formData.supervisorAvailable
                                ? '✅ This entry will require supervisor approval'
                                : 'ℹ️ This will be recorded as a self-reported entry'}
                        </p>
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Meeting Description *</label>
                        <textarea
                            id="description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                            rows="4"
                            placeholder="Describe what was discussed in the meeting"
                            className="form-textarea"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="workDone">Work Done</label>
                        <textarea
                            id="workDone"
                            name="workDone"
                            value={formData.workDone}
                            onChange={handleChange}
                            rows="3"
                            placeholder="What progress have you made?"
                            className="form-textarea"
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="nextSteps">Next Steps</label>
                        <textarea
                            id="nextSteps"
                            name="nextSteps"
                            value={formData.nextSteps}
                            onChange={handleChange}
                            rows="3"
                            placeholder="What are your next action items?"
                            className="form-textarea"
                        />
                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-submit"
                        >
                            {loading ? (
                                <>
                                    <span className="spinner"></span>
                                    Saving...
                                </>
                            ) : (
                                'Create Entry'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default LogbookForm;
