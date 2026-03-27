import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import './EvaluationDashboard.css';

const EvaluationDashboard = () => {
    const navigate = useNavigate();
    const [defenses, setDefenses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMyDefenses();
    }, []);

    const fetchMyDefenses = async () => {
        try {
            const user = JSON.parse(localStorage.getItem('user'));
            const evaluatorId = user?.id;

            if (!evaluatorId) {
                console.error('Evaluator ID not found');
                setLoading(false);
                return;
            }

            const response = await api.get(`/projectdefense/evaluator/${evaluatorId}`);
            setDefenses(response.data);
        } catch (err) {
            console.error('Error fetching defenses:', err);
        } finally {
            setLoading(false);
        }
    };

    const stats = {
        total: defenses.length,
        upcoming: defenses.filter(d => d.status === 'Scheduled').length,
        completed: defenses.filter(d => d.status === 'Completed').length
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="evaluation-dashboard">
            <h1>📊 Evaluation Committee Dashboard</h1>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-value">{stats.total}</div>
                    <div className="stat-label">Total Defenses</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats.upcoming}</div>
                    <div className="stat-label">Upcoming</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">{stats.completed}</div>
                    <div className="stat-label">Completed</div>
                </div>
            </div>

            <h2>Assigned Defenses</h2>
            {defenses.length === 0 ? (
                <div className="no-defenses">No defenses assigned yet</div>
            ) : (
                <div className="defenses-grid">
                    {defenses.map((defense) => (
                        <div key={defense.projectDefenseId} className="defense-card">
                            <h3>{defense.projectTitle}</h3>
                            <div className="defense-meta">
                                <span>{defense.defenseType} Defense</span>
                                <span className={`status ${typeof defense.status === 'string' ? defense.status.toLowerCase() : 'scheduled'}`}>
                                    {defense.status || 'Scheduled'}
                                </span>
                            </div>
                            <p className="defense-date">
                                📅 {new Date(defense.scheduledDate).toLocaleDateString()} at {defense.scheduledTime}
                            </p>
                            <p className="defense-location">
                                📍 {defense.meetingType === 'Physical' ? defense.physicalLocation : 'Online Meeting'}
                            </p>
                            <p className="defense-group">
                                👥 Group: {defense.groupName}
                            </p>
                            <button
                                className="btn-evaluate"
                                onClick={() => navigate(`/evaluation/evaluate/${defense.projectDefenseId}`)}
                            >
                                {defense.status === 'Completed' ? 'View Evaluation' : 'Evaluate'}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default EvaluationDashboard;
