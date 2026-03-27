import { useState } from 'react';
import '../../styles/Dashboard.css';

export default function Settings() {
    const [settings, setSettings] = useState({
        siteName: 'FYP Management System',
        emailNotifications: true,
        autoApproval: false,
        maintenanceMode: false,
        maxFileSize: '10',
        sessionTimeout: '30',
        defaultRole: 'Student'
    });

    const [saved, setSaved] = useState(false);

    const handleChange = (key, value) => {
        setSettings(prev => ({ ...prev, [key]: value }));
        setSaved(false);
    };

    const handleSave = () => {
        // In a real app, this would save to the backend
        console.log('Saving settings:', settings);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
    };

    return (
        <div className="dashboard-container">
            <div className="dashboard-header">
                <h1>System Settings</h1>
                <button
                    onClick={handleSave}
                    className={`btn ${saved ? 'btn-success' : 'btn-primary'}`}
                >
                    {saved ? '✓ Saved' : '💾 Save Changes'}
                </button>
            </div>

            {/* General Settings */}
            <div className="card">
                <div className="card-header">
                    <h2 className="card-title">General Settings</h2>
                </div>
                <div className="card-body">
                    <div className="form-group" style={{ marginBottom: '24px' }}>
                        <label className="form-label">Site Name</label>
                        <input
                            type="text"
                            className="form-input"
                            value={settings.siteName}
                            onChange={(e) => handleChange('siteName', e.target.value)}
                        />
                    </div>

                    <div className="form-group" style={{ marginBottom: '24px' }}>
                        <label className="form-label">Default User Role</label>
                        <select
                            className="form-input"
                            value={settings.defaultRole}
                            onChange={(e) => handleChange('defaultRole', e.target.value)}
                        >
                            <option value="Student">Student</option>
                            <option value="Supervisor">Supervisor</option>
                            <option value="FYP Coordinator">FYP Coordinator</option>
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: '24px' }}>
                        <label className="form-label">Session Timeout (minutes)</label>
                        <input
                            type="number"
                            className="form-input"
                            value={settings.sessionTimeout}
                            onChange={(e) => handleChange('sessionTimeout', e.target.value)}
                            min="5"
                            max="120"
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Max File Upload Size (MB)</label>
                        <input
                            type="number"
                            className="form-input"
                            value={settings.maxFileSize}
                            onChange={(e) => handleChange('maxFileSize', e.target.value)}
                            min="1"
                            max="100"
                        />
                    </div>
                </div>
            </div>

            {/* Notification Settings */}
            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header">
                    <h2 className="card-title">Notification Settings</h2>
                </div>
                <div className="card-body">
                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                        <div>
                            <div className="form-label" style={{ marginBottom: '4px' }}>Email Notifications</div>
                            <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                Send email notifications for important events
                            </div>
                        </div>
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={settings.emailNotifications}
                                onChange={(e) => handleChange('emailNotifications', e.target.checked)}
                            />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div>
                            <div className="form-label" style={{ marginBottom: '4px' }}>Auto-Approval</div>
                            <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                Automatically approve certain actions
                            </div>
                        </div>
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={settings.autoApproval}
                                onChange={(e) => handleChange('autoApproval', e.target.checked)}
                            />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>
                </div>
            </div>

            {/* System Maintenance */}
            <div className="card" style={{ marginTop: '24px' }}>
                <div className="card-header">
                    <h2 className="card-title">System Maintenance</h2>
                </div>
                <div className="card-body">
                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                        <div>
                            <div className="form-label" style={{ marginBottom: '4px' }}>Maintenance Mode</div>
                            <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                Put the system in maintenance mode (only admins can access)
                            </div>
                        </div>
                        <label className="toggle-switch">
                            <input
                                type="checkbox"
                                checked={settings.maintenanceMode}
                                onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                            />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div style={{ display: 'flex', gap: '16px' }}>
                        <button className="btn btn-secondary" style={{ flex: 1 }}>
                            🗄️ Backup Database
                        </button>
                        <button className="btn btn-secondary" style={{ flex: 1 }}>
                            🔄 Clear Cache
                        </button>
                        <button className="btn btn-danger" style={{ flex: 1 }}>
                            🗑️ Clear Logs
                        </button>
                    </div>
                </div>
            </div>

            <style jsx>{`
                .toggle-switch {
                    position: relative;
                    display: inline-block;
                    width: 50px;
                    height: 24px;
                }

                .toggle-switch input {
                    opacity: 0;
                    width: 0;
                    height: 0;
                }

                .toggle-slider {
                    position: absolute;
                    cursor: pointer;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-color: var(--border-color);
                    transition: 0.3s;
                    border-radius: 24px;
                }

                .toggle-slider:before {
                    position: absolute;
                    content: "";
                    height: 18px;
                    width: 18px;
                    left: 3px;
                    bottom: 3px;
                    background-color: white;
                    transition: 0.3s;
                    border-radius: 50%;
                }

                input:checked + .toggle-slider {
                    background-color: var(--primary-color);
                }

                input:checked + .toggle-slider:before {
                    transform: translateX(26px);
                }
            `}</style>
        </div>
    );
}
