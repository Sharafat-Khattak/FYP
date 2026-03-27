import { useState } from 'react';
import FileUpload from '../shared/FileUpload';
import { authService } from '../../services/authService';
import './MonthlyReportForm.css';

const MonthlyReportForm = ({ onSubmit }) => {
    const user = authService.getUser();
    const projectId = user?.studentInfo?.projectId || 1; // Default to 1 for now
    const currentDate = new Date();

    const [formData, setFormData] = useState({
        projectId: projectId,
        month: currentDate.getMonth() + 1,
        year: currentDate.getFullYear(),
        reportContent: '',
        filePath: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await fetch('http://localhost:5128/api/monthlyreports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.message || 'Failed to submit report');
            }

            const result = await response.json();
            onSubmit?.(result);
            setFormData({ ...formData, reportContent: '', filePath: '' });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="monthly-report-form">
            <h2>Submit Monthly Report</h2>
            {error && <div className="error-msg">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="form-row">
                    <div className="form-group">
                        <label>Month</label>
                        <select value={formData.month} onChange={(e) => setFormData({ ...formData, month: parseInt(e.target.value) })}>
                            {[...Array(12)].map((_, i) => (
                                <option key={i + 1} value={i + 1}>{new Date(2000, i).toLocaleString('default', { month: 'long' })}</option>
                            ))}
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Year</label>
                        <input type="number" value={formData.year} onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })} />
                    </div>
                </div>

                <div className="form-group">
                    <label>Report Content *</label>
                    <textarea
                        value={formData.reportContent}
                        onChange={(e) => setFormData({ ...formData, reportContent: e.target.value })}
                        rows="10"
                        required
                        placeholder="Describe your progress this month..."
                    />
                </div>

                <div className="form-group">
                    <label>Upload Report Document (Optional)</label>
                    <FileUpload
                        onFileUploaded={(filePath) => setFormData({ ...formData, filePath })}
                        category="monthly-reports"
                        acceptedTypes=".pdf,.docx"
                    />
                </div>

                <button type="submit" disabled={loading} className="btn-submit">
                    {loading ? 'Submitting...' : 'Submit Report'}
                </button>
            </form>
        </div>
    );
};

export default MonthlyReportForm;
