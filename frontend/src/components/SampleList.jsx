import { useState, useEffect } from 'react';
import { sampleApi } from '../services/api';

function SampleList() {
    const [samples, setSamples] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [newSample, setNewSample] = useState({ name: '', description: '' });
    const [editingSample, setEditingSample] = useState(null);

    useEffect(() => {
        fetchSamples();
    }, []);

    const fetchSamples = async () => {
        try {
            setLoading(true);
            const response = await sampleApi.getAll();
            setSamples(response.data);
            setError(null);
        } catch (err) {
            setError('Failed to fetch samples. Make sure the backend API is running.');
            console.error('Error fetching samples:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await sampleApi.create(newSample);
            setNewSample({ name: '', description: '' });
            fetchSamples();
        } catch (err) {
            setError('Failed to create sample');
            console.error('Error creating sample:', err);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await sampleApi.update(editingSample.id, editingSample);
            setEditingSample(null);
            fetchSamples();
        } catch (err) {
            setError('Failed to update sample');
            console.error('Error updating sample:', err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this item?')) {
            try {
                await sampleApi.delete(id);
                fetchSamples();
            } catch (err) {
                setError('Failed to delete sample');
                console.error('Error deleting sample:', err);
            }
        }
    };

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="sample-list-container">
            <h1>Sample Data Management</h1>

            {error && <div className="error-message">{error}</div>}

            {/* Create Form */}
            <div className="form-card">
                <h2>Add New Sample</h2>
                <form onSubmit={handleCreate} className="sample-form">
                    <input
                        type="text"
                        placeholder="Name"
                        value={newSample.name}
                        onChange={(e) => setNewSample({ ...newSample, name: e.target.value })}
                        required
                    />
                    <input
                        type="text"
                        placeholder="Description"
                        value={newSample.description}
                        onChange={(e) => setNewSample({ ...newSample, description: e.target.value })}
                        required
                    />
                    <button type="submit" className="btn-primary">Add Sample</button>
                </form>
            </div>

            {/* Edit Form */}
            {editingSample && (
                <div className="form-card edit-form">
                    <h2>Edit Sample</h2>
                    <form onSubmit={handleUpdate} className="sample-form">
                        <input
                            type="text"
                            placeholder="Name"
                            value={editingSample.name}
                            onChange={(e) => setEditingSample({ ...editingSample, name: e.target.value })}
                            required
                        />
                        <input
                            type="text"
                            placeholder="Description"
                            value={editingSample.description}
                            onChange={(e) => setEditingSample({ ...editingSample, description: e.target.value })}
                            required
                        />
                        <div className="form-actions">
                            <button type="submit" className="btn-primary">Update</button>
                            <button type="button" onClick={() => setEditingSample(null)} className="btn-secondary">
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Sample List */}
            <div className="samples-grid">
                {samples.map((sample) => (
                    <div key={sample.id} className="sample-card">
                        <h3>{sample.name}</h3>
                        <p>{sample.description}</p>
                        <div className="sample-meta">
                            <span className={`status ${sample.isActive ? 'active' : 'inactive'}`}>
                                {sample.isActive ? 'Active' : 'Inactive'}
                            </span>
                            <span className="date">
                                {new Date(sample.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                        <div className="sample-actions">
                            <button onClick={() => setEditingSample(sample)} className="btn-edit">
                                Edit
                            </button>
                            <button onClick={() => handleDelete(sample.id)} className="btn-delete">
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {samples.length === 0 && !loading && (
                <div className="empty-state">
                    <p>No samples found. Create your first sample above!</p>
                </div>
            )}
        </div>
    );
}

export default SampleList;
