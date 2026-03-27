import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

const roles = [
    {
        id: 'student',
        name: 'Student',
        icon: '🎓',
        description: 'Access your FYP projects and submissions',
        color: 'var(--primary)'
    },
    {
        id: 'supervisor',
        name: 'Supervisor',
        icon: '👨‍🏫',
        description: 'Manage and guide student projects',
        color: 'var(--secondary)'
    },
    {
        id: 'admin',
        name: 'Admin',
        icon: '⚙️',
        description: 'System administration and settings',
        color: 'var(--accent)'
    },
    {
        id: 'coordinator',
        name: 'FYP Coordinator',
        icon: '📋',
        description: 'Oversee all FYP activities',
        color: 'var(--success)'
    },
    {
        id: 'evaluation committee',
        name: 'Evaluation Committee',
        icon: '⭐',
        description: 'Evaluate project defenses',
        color: 'var(--warning)'
    }
];

function Login() {
    const [selectedRole, setSelectedRole] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [errors, setErrors] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const validateForm = () => {
        const newErrors = {};

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (!selectedRole) {
            newErrors.role = 'Please select a role';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            // Get the role name from the selected role
            const selectedRoleObj = roles.find(r => r.id === selectedRole);
            const roleName = selectedRoleObj ? selectedRoleObj.name : selectedRole;

            // Call real authentication API
            const response = await authService.login(
                formData.email,
                formData.password,
                roleName  // Send the full role name, not the ID
            );

            // Navigate to role-specific dashboard
            const userRole = response.user.roles[0].toLowerCase();

            // Special handling for Evaluation Committee
            if (userRole === 'evaluation committee') {
                navigate('/evaluation/dashboard');
            } else {
                navigate(`/dashboard/${userRole}`);
            }
        } catch (error) {
            setErrors({
                ...errors,
                general: error.message || 'Invalid credentials. Please try again.'
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const handleRoleSelect = (roleId) => {
        setSelectedRole(roleId);
        if (errors.role) {
            setErrors(prev => ({
                ...prev,
                role: ''
            }));
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <h1 className="login-title">Welcome Back</h1>
                    <p className="login-subtitle">Sign in to your FYP Management System</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form">
                    {/* Role Selection */}
                    <div className="form-group">
                        <label className="form-label">Select Your Role</label>
                        <div className="role-grid">
                            {roles.map((role) => (
                                <div
                                    key={role.id}
                                    className={`role-card ${selectedRole === role.id ? 'selected' : ''}`}
                                    onClick={() => handleRoleSelect(role.id)}
                                    style={{
                                        '--role-color': role.color
                                    }}
                                >
                                    <div className="role-icon">{role.icon}</div>
                                    <div className="role-name">{role.name}</div>
                                    <div className="role-description">{role.description}</div>
                                    {selectedRole === role.id && (
                                        <div className="role-checkmark">✓</div>
                                    )}
                                </div>
                            ))}
                        </div>
                        {errors.role && <span className="error-text">{errors.role}</span>}
                        {errors.general && <div className="error-text" style={{ marginTop: '10px', textAlign: 'center' }}>{errors.general}</div>}
                    </div>

                    {/* Email Input */}
                    <div className="form-group">
                        <label htmlFor="email" className="form-label">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className={`form-input ${errors.email ? 'error' : ''}`}
                            placeholder="Enter your email"
                        />
                        {errors.email && <span className="error-text">{errors.email}</span>}
                    </div>

                    {/* Password Input */}
                    <div className="form-group">
                        <label htmlFor="password" className="form-label">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            className={`form-input ${errors.password ? 'error' : ''}`}
                            placeholder="Enter your password"
                        />
                        {errors.password && <span className="error-text">{errors.password}</span>}
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div className="form-options">
                        <label className="checkbox-label">
                            <input type="checkbox" />
                            <span>Remember me</span>
                        </label>
                        <a href="#" className="forgot-password">Forgot password?</a>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="login-button"
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <span className="loading-spinner">Signing in...</span>
                        ) : (
                            'Sign In'
                        )}
                    </button>
                </form>

                <div className="login-footer">
                    <p>Don't have an account? <Link to="/register" className="signup-link">Sign up</Link></p>
                </div>
            </div>

            {/* Decorative Background Elements */}
            <div className="login-bg-decoration">
                <div className="decoration-circle circle-1"></div>
                <div className="decoration-circle circle-2"></div>
                <div className="decoration-circle circle-3"></div>
            </div>
        </div>
    );
}

export default Login;
