import { useState, useEffect } from 'react';
import '../../styles/Modal.css';

export default function UserModal({ isOpen, onClose, onSubmit, user, roles }) {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        roles: [],
        isActive: true,
        // Student fields
        studentId: '',
        program: '',
        year: 1,
        // Supervisor fields
        employeeId: '',
        department: '',
        specialization: ''
    });

    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (user) {
            // Edit mode
            setFormData({
                email: user.email || '',
                password: '', // Don't populate password for edit
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                roles: user.roles || [],
                isActive: user.isActive !== undefined ? user.isActive : true,
                studentId: user.studentInfo?.studentId || '',
                program: user.studentInfo?.program || '',
                year: user.studentInfo?.year || 1,
                employeeId: user.supervisorInfo?.employeeId || '',
                department: user.supervisorInfo?.department || '',
                specialization: user.supervisorInfo?.specialization || ''
            });
        } else {
            // Create mode - reset form
            setFormData({
                email: '',
                password: '',
                firstName: '',
                lastName: '',
                roles: [],
                isActive: true,
                studentId: '',
                program: '',
                year: 1,
                employeeId: '',
                department: '',
                specialization: ''
            });
        }
        setErrors({});
    }, [user, isOpen]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleRoleChange = (roleName) => {
        setFormData(prev => ({
            ...prev,
            roles: prev.roles.includes(roleName)
                ? prev.roles.filter(r => r !== roleName)
                : [...prev.roles, roleName]
        }));
    };

    const validate = () => {
        const newErrors = {};

        if (!formData.email) newErrors.email = 'Email is required';
        if (!user && !formData.password) newErrors.password = 'Password is required';
        if (!formData.firstName) newErrors.firstName = 'First name is required';
        if (!formData.lastName) newErrors.lastName = 'Last name is required';
        if (formData.roles.length === 0) newErrors.roles = 'At least one role is required';

        // Validate role-specific fields
        if (formData.roles.includes('Student') && !formData.studentId) {
            newErrors.studentId = 'Student ID is required for Student role';
        }
        if (formData.roles.includes('Supervisor') && !formData.employeeId) {
            newErrors.employeeId = 'Employee ID is required for Supervisor role';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validate()) return;

        setIsLoading(true);
        try {
            await onSubmit(formData);
            onClose();
        } catch (error) {
            setErrors({ submit: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    const isStudent = formData.roles.includes('Student');
    const isSupervisor = formData.roles.includes('Supervisor');

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>{user ? 'Edit User' : 'Create New User'}</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="modal-body">
                        {/* Basic Information */}
                        <div className="form-section">
                            <h3>Basic Information</h3>

                            <div className="form-group">
                                <label>Email *</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className={errors.email ? 'error' : ''}
                                />
                                {errors.email && <span className="error-text">{errors.email}</span>}
                            </div>

                            {!user && (
                                <div className="form-group">
                                    <label>Password *</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className={errors.password ? 'error' : ''}
                                    />
                                    {errors.password && <span className="error-text">{errors.password}</span>}
                                </div>
                            )}

                            <div className="form-row">
                                <div className="form-group">
                                    <label>First Name *</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        className={errors.firstName ? 'error' : ''}
                                    />
                                    {errors.firstName && <span className="error-text">{errors.firstName}</span>}
                                </div>

                                <div className="form-group">
                                    <label>Last Name *</label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        className={errors.lastName ? 'error' : ''}
                                    />
                                    {errors.lastName && <span className="error-text">{errors.lastName}</span>}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="checkbox-label">
                                    <input
                                        type="checkbox"
                                        name="isActive"
                                        checked={formData.isActive}
                                        onChange={handleChange}
                                    />
                                    Active
                                </label>
                            </div>
                        </div>

                        {/* Roles */}
                        <div className="form-section">
                            <h3>Roles *</h3>
                            <div className="roles-grid">
                                {roles.map(role => (
                                    <label key={role.id} className="role-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={formData.roles.includes(role.name)}
                                            onChange={() => handleRoleChange(role.name)}
                                        />
                                        <span>{role.name}</span>
                                    </label>
                                ))}
                            </div>
                            {errors.roles && <span className="error-text">{errors.roles}</span>}
                        </div>

                        {/* Student-specific fields */}
                        {isStudent && (
                            <div className="form-section">
                                <h3>Student Information</h3>

                                <div className="form-group">
                                    <label>Student ID *</label>
                                    <input
                                        type="text"
                                        name="studentId"
                                        value={formData.studentId}
                                        onChange={handleChange}
                                        className={errors.studentId ? 'error' : ''}
                                    />
                                    {errors.studentId && <span className="error-text">{errors.studentId}</span>}
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Program</label>
                                        <input
                                            type="text"
                                            name="program"
                                            value={formData.program}
                                            onChange={handleChange}
                                            placeholder="e.g., Computer Science"
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Year</label>
                                        <input
                                            type="number"
                                            name="year"
                                            value={formData.year}
                                            onChange={handleChange}
                                            min="1"
                                            max="6"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Supervisor-specific fields */}
                        {isSupervisor && (
                            <div className="form-section">
                                <h3>Supervisor Information</h3>

                                <div className="form-group">
                                    <label>Employee ID *</label>
                                    <input
                                        type="text"
                                        name="employeeId"
                                        value={formData.employeeId}
                                        onChange={handleChange}
                                        className={errors.employeeId ? 'error' : ''}
                                    />
                                    {errors.employeeId && <span className="error-text">{errors.employeeId}</span>}
                                </div>

                                <div className="form-group">
                                    <label>Department</label>
                                    <input
                                        type="text"
                                        name="department"
                                        value={formData.department}
                                        onChange={handleChange}
                                        placeholder="e.g., Computer Science"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Specialization</label>
                                    <input
                                        type="text"
                                        name="specialization"
                                        value={formData.specialization}
                                        onChange={handleChange}
                                        placeholder="e.g., Machine Learning"
                                    />
                                </div>
                            </div>
                        )}

                        {errors.submit && (
                            <div className="error-banner">{errors.submit}</div>
                        )}
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn-secondary" onClick={onClose} disabled={isLoading}>
                            Cancel
                        </button>
                        <button type="submit" className="btn-primary" disabled={isLoading}>
                            {isLoading ? 'Saving...' : (user ? 'Update User' : 'Create User')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
