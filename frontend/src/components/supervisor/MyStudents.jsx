import { useState, useEffect } from 'react';
import api from '../../services/api';
import { authService } from '../../services/authService';
import './MyStudents.css';

const MyStudents = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const user = authService.getUser();
            const userId = user?.id;

            if (!userId) {
                setError('User ID not found');
                setLoading(false);
                return;
            }

            // First get supervisor ID from user ID
            const supervisorResponse = await api.get(`/supervisors/by-user/${userId}`);
            const supervisorId = supervisorResponse.data.id;

            // Then get students for this supervisor
            const response = await api.get(`/supervisors/${supervisorId}/students`);
            setStudents(response.data);
        } catch (err) {
            console.error('Error fetching students:', err);
            setError('Failed to load students');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Loading students...</div>;
    }

    return (
        <div className="my-students">
            <h1>👥 My Students</h1>
            <p className="subtitle">Students from groups where you are supervising projects</p>

            {error && <div className="error-message">{error}</div>}

            {students.length === 0 ? (
                <div className="no-students">
                    <p>No students found</p>
                    <small>You don't have any students in groups with assigned projects yet</small>
                </div>
            ) : (
                <div className="students-grid">
                    {students.map((student) => (
                        <div key={student.id} className="student-card">
                            <div className="student-header">
                                <div className="student-avatar">
                                    {student.name.charAt(0)}
                                </div>
                                <div className="student-info">
                                    <h3>{student.name}</h3>
                                    <p className="student-email">{student.email}</p>
                                </div>
                            </div>
                            <div className="student-details">
                                <div className="detail-row">
                                    <span className="label">Group:</span>
                                    <span className="value">{student.groupName}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="label">Roll Number:</span>
                                    <span className="value">{student.rollNumber}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyStudents;
