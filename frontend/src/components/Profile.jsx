import { useState, useEffect } from 'react';
import { authService } from '../services/authService';
import './Profile.css';

export default function Profile() {
    const [user, setUser] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        studentId: '',
        program: '',
        year: '',
        employeeId: '',
        department: '',
        specialization: ''
    });
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    useEffect(() => {
        const userData = authService.getUser();
        setUser(userData);

        // Initialize form data
        setFormData({
            firstName: userData?.firstName || '',
            lastName: userData?.lastName || '',
            email: userData?.email || '',
            phoneNumber: userData?.studentInfo?.phoneNumber || userData?.supervisorInfo?.phoneNumber || '',
            studentId: userData?.studentInfo?.studentId || '',
            program: userData?.studentInfo?.program || '',
            year: userData?.studentInfo?.year || '',
            employeeId: userData?.supervisorInfo?.employeeId || '',
            department: userData?.supervisorInfo?.department || '',
            specialization: userData?.supervisorInfo?.specialization || ''
        });
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        setIsSaving(true);
        setMessage({ type: '', text: '' });

        try {
            // Simulate API call - replace with actual API endpoint later
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Update local storage (temporary - should update via API)
            const updatedUser = {
                ...user,
                firstName: formData.firstName,
                lastName: formData.lastName,
                studentInfo: user?.studentInfo ? {
                    ...user.studentInfo,
                    phoneNumber: formData.phoneNumber,
                    program: formData.program,
                    year: parseInt(formData.year)
                } : null,
                supervisorInfo: user?.supervisorInfo ? {
                    ...user.supervisorInfo,
                    phoneNumber: formData.phoneNumber,
                    department: formData.department,
                    specialization: formData.specialization
                } : null
            };

            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
            setIsEditing(false);
            setMessage({ type: 'success', text: 'Profile updated successfully!' });

            // Clear message after 3 seconds
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } catch (error) {
            setMessage({ type: 'error', text: 'Failed to update profile. Please try again.' });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCancel = () => {
        // Reset form data
        setFormData({
            firstName: user?.firstName || '',
            lastName: user?.lastName || '',
            email: user?.email || '',
            phoneNumber: user?.studentInfo?.phoneNumber || user?.supervisorInfo?.phoneNumber || '',
            studentId: user?.studentInfo?.studentId || '',
            program: user?.studentInfo?.program || '',
            year: user?.studentInfo?.year || '',
            employeeId: user?.supervisorInfo?.employeeId || '',
            department: user?.supervisorInfo?.department || '',
            specialization: user?.supervisorInfo?.specialization || ''
        });
        setIsEditing(false);
        setMessage({ type: '', text: '' });
    };

    const userRole = user?.roles?.[0]?.toLowerCase();
    const isStudent = userRole === 'student';
    const isSupervisor = userRole === 'supervisor';

    return (
        <div className="profile-container">
            <div className="profile-header">
                <h1 className="profile-title">My Profile</h1>
                {!isEditing && (
                    <button className="btn-primary" onClick={() => setIsEditing(true)}>
                        ✏️ Edit Profile
                    </button>
                )}
            </div>

            {message.text && (
                <div className={`profile-message ${message.type}`}>
                    {message.text}
                </div>
            )}

            <div className="profile-content">
                {/* Profile Avatar */}
                <div className="profile-avatar-section">
                    <div className="profile-avatar-large">
                        {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                    </div>
                    <h2 className="profile-name">{user?.firstName} {user?.lastName}</h2>
                    <p className="profile-role">{user?.roles?.[0]}</p>
                </div>

                {/* Profile Information */}
                <div className="profile-info-section">
                    <h3 className="section-title">Personal Information</h3>

                    <div className="profile-grid">
                        <div className="profile-field">
                            <label className="field-label">First Name</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="firstName"
                                    value={formData.firstName}
                                    onChange={handleInputChange}
                                    className="field-input"
                                />
                            ) : (
                                <p className="field-value">{user?.firstName}</p>
                            )}
                        </div>

                        <div className="profile-field">
                            <label className="field-label">Last Name</label>
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="lastName"
                                    value={formData.lastName}
                                    onChange={handleInputChange}
                                    className="field-input"
                                />
                            ) : (
                                <p className="field-value">{user?.lastName}</p>
                            )}
                        </div>

                        <div className="profile-field">
                            <label className="field-label">Email</label>
                            <p className="field-value">{user?.email}</p>
                            {isEditing && <span className="field-note">Email cannot be changed</span>}
                        </div>

                        <div className="profile-field">
                            <label className="field-label">Phone Number</label>
                            {isEditing ? (
                                <input
                                    type="tel"
                                    name="phoneNumber"
                                    value={formData.phoneNumber}
                                    onChange={handleInputChange}
                                    className="field-input"
                                    placeholder="Enter phone number"
                                />
                            ) : (
                                <p className="field-value">{formData.phoneNumber || 'Not provided'}</p>
                            )}
                        </div>
                    </div>

                    {/* Student-specific fields */}
                    {isStudent && (
                        <>
                            <h3 className="section-title" style={{ marginTop: 'var(--spacing-xl)' }}>Student Information</h3>
                            <div className="profile-grid">
                                <div className="profile-field">
                                    <label className="field-label">Student ID</label>
                                    <p className="field-value">{user?.studentInfo?.studentId}</p>
                                </div>

                                <div className="profile-field">
                                    <label className="field-label">Program</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="program"
                                            value={formData.program}
                                            onChange={handleInputChange}
                                            className="field-input"
                                        />
                                    ) : (
                                        <p className="field-value">{user?.studentInfo?.program}</p>
                                    )}
                                </div>

                                <div className="profile-field">
                                    <label className="field-label">Year</label>
                                    {isEditing ? (
                                        <select
                                            name="year"
                                            value={formData.year}
                                            onChange={handleInputChange}
                                            className="field-input"
                                        >
                                            <option value="1">1st Year</option>
                                            <option value="2">2nd Year</option>
                                            <option value="3">3rd Year</option>
                                            <option value="4">4th Year</option>
                                        </select>
                                    ) : (
                                        <p className="field-value">{user?.studentInfo?.year}th Year</p>
                                    )}
                                </div>
                            </div>
                        </>
                    )}

                    {/* Supervisor-specific fields */}
                    {isSupervisor && (
                        <>
                            <h3 className="section-title" style={{ marginTop: 'var(--spacing-xl)' }}>Supervisor Information</h3>
                            <div className="profile-grid">
                                <div className="profile-field">
                                    <label className="field-label">Employee ID</label>
                                    <p className="field-value">{user?.supervisorInfo?.employeeId}</p>
                                </div>

                                <div className="profile-field">
                                    <label className="field-label">Department</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="department"
                                            value={formData.department}
                                            onChange={handleInputChange}
                                            className="field-input"
                                        />
                                    ) : (
                                        <p className="field-value">{user?.supervisorInfo?.department}</p>
                                    )}
                                </div>

                                <div className="profile-field">
                                    <label className="field-label">Specialization</label>
                                    {isEditing ? (
                                        <input
                                            type="text"
                                            name="specialization"
                                            value={formData.specialization}
                                            onChange={handleInputChange}
                                            className="field-input"
                                            placeholder="Enter specialization"
                                        />
                                    ) : (
                                        <p className="field-value">{user?.supervisorInfo?.specialization || 'Not provided'}</p>
                                    )}
                                </div>
                            </div>
                        </>
                    )}

                    {/* Action Buttons */}
                    {isEditing && (
                        <div className="profile-actions">
                            <button
                                className="btn-primary"
                                onClick={handleSave}
                                disabled={isSaving}
                            >
                                {isSaving ? 'Saving...' : '💾 Save Changes'}
                            </button>
                            <button
                                className="btn-secondary"
                                onClick={handleCancel}
                                disabled={isSaving}
                            >
                                ❌ Cancel
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
