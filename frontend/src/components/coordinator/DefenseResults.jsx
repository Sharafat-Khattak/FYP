import { useState, useEffect } from 'react';
import api from '../../services/api';
import './DefenseResults.css';

const DefenseResults = () => {
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ defenseType: '', status: '' });
    const [selectedResult, setSelectedResult] = useState(null);

    useEffect(() => {
        fetchResults();
    }, [filter]);

    const fetchResults = async () => {
        try {
            const params = new URLSearchParams();
            if (filter.defenseType) params.append('defenseType', filter.defenseType);
            if (filter.status) params.append('status', filter.status);

            const response = await api.get(`/projectdefense/results?${params}`);
            setResults(response.data);
        } catch (err) {
            console.error('Error fetching results:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading">Loading defense results...</div>;
    }

    return (
        <div className="defense-results">
            <h1>📊 Defense Results Monitor</h1>
            <p className="subtitle">View all group defense evaluation results</p>

            <div className="filters">
                <select
                    value={filter.defenseType}
                    onChange={(e) => setFilter({ ...filter, defenseType: e.target.value })}
                >
                    <option value="">All Types</option>
                    <option value="Initial">Initial Defense</option>
                    <option value="Mid">Mid Defense</option>
                    <option value="Final">Final Defense</option>
                </select>
            </div>

            {results.length === 0 ? (
                <div className="no-results">No completed defenses found</div>
            ) : (
                <div className="results-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Group</th>
                                <th>Project</th>
                                <th>Type</th>
                                <th>Date</th>
                                <th>Score</th>
                                <th>Grade</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((result) => (
                                <tr key={result.projectDefenseId}>
                                    <td>{result.groupName}</td>
                                    <td>{result.projectTitle}</td>
                                    <td><span className={`type-badge ${result.defenseType.toLowerCase()}`}>{result.defenseType}</span></td>
                                    <td>{new Date(result.scheduledDate).toLocaleDateString()}</td>
                                    <td>{result.overallWeightedScore.toFixed(2)}</td>
                                    <td><span className={`grade-badge ${result.finalGrade.replace('+', 'plus').replace('-', 'minus').toLowerCase()}`}>{result.finalGrade}</span></td>
                                    <td>
                                        <button onClick={() => setSelectedResult(result)} className="btn-view">View Details</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {selectedResult && (
                <div className="modal-overlay" onClick={() => setSelectedResult(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setSelectedResult(null)}>×</button>
                        <h2>{selectedResult.groupName} - {selectedResult.defenseType} Defense</h2>
                        <h3>{selectedResult.projectTitle}</h3>

                        <div className="overall-results">
                            <div className="grade-display">
                                <div className="grade-badge">{selectedResult.finalGrade}</div>
                                <div className="score-text">{selectedResult.overallWeightedScore.toFixed(2)}/100</div>
                            </div>
                        </div>

                        <div className="score-breakdown">
                            <h4>Average Scores</h4>
                            <p>Presentation: {selectedResult.averagePresentationScore.toFixed(2)}/100</p>
                            <p>Technical: {selectedResult.averageTechnicalScore.toFixed(2)}/100</p>
                            <p>Q&A: {selectedResult.averageQaScore.toFixed(2)}/100</p>
                        </div>

                        <div className="evaluator-scores">
                            <h4>Evaluator Scores</h4>
                            {selectedResult.evaluatorScores.map((evaluator, index) => (
                                <div key={index} className="evaluator-score-card">
                                    <h5>{evaluator.evaluatorName} - {evaluator.grade}</h5>
                                    <p>Presentation: {evaluator.presentationScore}/100</p>
                                    <p>Technical: {evaluator.technicalScore}/100</p>
                                    <p>Q&A: {evaluator.qaScore}/100</p>
                                    <p>Weighted: {evaluator.weightedScore.toFixed(2)}/100</p>
                                    {evaluator.comments && <p className="comments"><strong>Comments:</strong> {evaluator.comments}</p>}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DefenseResults;
