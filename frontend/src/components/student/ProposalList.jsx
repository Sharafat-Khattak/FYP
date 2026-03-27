import { useState, useEffect, useCallback } from 'react';
import { authService } from '../../services/authService';
import api from '../../services/api';
import './ProposalList.css';

const ProposalList = () => {
    const [proposals, setProposals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedProposal, setSelectedProposal] = useState(null);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);

    const fetchProposals = useCallback(async () => {
        try {
            // Use endpoint that gets student ID from auth token
            const response = await api.get('/proposals/my-proposals');
            setProposals(response.data);
        } catch (err) {
            console.error('Error fetching proposals:', err);
            setError(err.response?.data?.message || err.message || 'Failed to fetch proposals');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProposals();
    }, [fetchProposals]);

    const submitProposal = async (proposalId) => {
        try {
            await api.put(`/proposals/${proposalId}/submit`);
            fetchProposals(); // Refresh list
        } catch (err) {
            console.error('Error submitting proposal:', err);
            alert(err.response?.data?.message || err.message || 'Failed to submit proposal');
        }
    };

    const deleteProposal = async (proposalId) => {
        try {
            await api.delete(`/proposals/${proposalId}`);
            alert('Proposal deleted successfully!');
            setDeleteConfirmId(null);
            fetchProposals(); // Refresh list
        } catch (err) {
            console.error('Error deleting proposal:', err);
            alert(err.response?.data?.message || err.message || 'Failed to delete proposal');
        }
    };

    const editProposal = (proposalId) => {
        window.location.href = `/edit-proposal/${proposalId}`;
    };

    const viewDetails = (proposal) => {
        setSelectedProposal(proposal);
    };

    const submitToCoordinator = async (proposalId) => {
        try {
            await api.put(`/proposals/${proposalId}/submit-to-coordinator`);
            alert('Proposal submitted to coordinator successfully!');
            fetchProposals(); // Refresh list
        } catch (err) {
            console.error('Error submitting to coordinator:', err);
            alert(err.response?.data?.message || err.message || 'Failed to submit to coordinator');
        }
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'Draft': { class: 'status-draft', icon: '📝' },
            'Submitted': { class: 'status-submitted', icon: '📤' },
            'UnderReview': { class: 'status-review', icon: '👀' },
            'Approved': { class: 'status-approved', icon: '✅' },
            'Rejected': { class: 'status-rejected', icon: '❌' },
            'RevisionRequested': { class: 'status-revision', icon: '🔄' },
            'SubmittedToCoordinator': { class: 'status-coordinator-pending', icon: '📋' },
            'CoordinatorApproved': { class: 'status-coordinator-approved', icon: '✅✅' },
            'CoordinatorRejected': { class: 'status-coordinator-rejected', icon: '❌' }
        };
        const config = statusConfig[status] || statusConfig['Draft'];

        // Format display name
        let displayName = status;
        if (status === 'SubmittedToCoordinator') displayName = 'Submitted to Coordinator';
        if (status === 'CoordinatorApproved') displayName = 'Coordinator Approved';
        if (status === 'CoordinatorRejected') displayName = 'Coordinator Rejected';
        if (status === 'RevisionRequested') displayName = 'Revision Requested';

        return (
            <span className={`status-badge ${config.class}`}>
                <span className="status-icon">{config.icon}</span>
                {displayName}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="proposals-loading">
                <div className="spinner-large"></div>
                <p>Loading proposals...</p>
            </div>
        );
    }

    return (
        <div className="proposals-container">
            <div className="proposals-header">
                <h2>My Proposals</h2>
                <p className="proposals-count">{proposals.length} proposal(s)</p>
            </div>

            {error && (
                <div className="error-message">
                    <span className="error-icon">⚠️</span>
                    {error}
                </div>
            )}

            {proposals.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">📄</div>
                    <h3>No Proposals Yet</h3>
                    <p>Create your first project proposal to get started!</p>
                </div>
            ) : (
                <div className="proposals-grid">
                    {proposals.map((proposal) => (
                        <div key={proposal.proposalId} className="proposal-card stagger-item">
                            <div className="proposal-header">
                                <h3 className="proposal-title">{proposal.title}</h3>
                                {getStatusBadge(proposal.status)}
                            </div>

                            <p className="proposal-description">{proposal.description}</p>

                            <div className="proposal-meta">
                                <div className="meta-item">
                                    <span className="meta-label">Submitted:</span>
                                    <span className="meta-value">
                                        {new Date(proposal.submissionDate).toLocaleDateString()}
                                    </span>
                                </div>
                                {proposal.supervisorName && (
                                    <div className="meta-item">
                                        <span className="meta-label">Supervisor:</span>
                                        <span className="meta-value">{proposal.supervisorName}</span>
                                    </div>
                                )}
                            </div>

                            {proposal.supervisorComments && (
                                <div className="supervisor-comments">
                                    <strong>Supervisor Comments:</strong>
                                    <p>{proposal.supervisorComments}</p>
                                </div>
                            )}

                            <div className="proposal-actions">
                                {/* View Details - Always visible */}
                                <button
                                    onClick={() => viewDetails(proposal)}
                                    className="btn-view"
                                >
                                    👁️ View Details
                                </button>

                                {/* Edit - For Draft proposals */}
                                {proposal.status === 'Draft' && (
                                    <button
                                        onClick={() => editProposal(proposal.proposalId)}
                                        className="btn-edit-proposal"
                                    >
                                        ✏️ Edit
                                    </button>
                                )}

                                {/* Submit - For Draft proposals */}
                                {proposal.status === 'Draft' && (
                                    <button
                                        onClick={() => submitProposal(proposal.proposalId)}
                                        className="btn-submit-proposal"
                                    >
                                        📤 Submit
                                    </button>
                                )}

                                {/* Edit and Resubmit - For RevisionRequested */}
                                {proposal.status === 'RevisionRequested' && (
                                    <>
                                        <button
                                            onClick={() => editProposal(proposal.proposalId)}
                                            className="btn-edit-proposal"
                                        >
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => submitProposal(proposal.proposalId)}
                                            className="btn-resubmit-proposal"
                                        >
                                            🔄 Resubmit
                                        </button>
                                    </>
                                )}

                                {/* Submit to Coordinator - For Approved proposals */}
                                {proposal.status === 'Approved' && (
                                    <button
                                        onClick={() => submitToCoordinator(proposal.proposalId)}
                                        className="btn-submit-coordinator"
                                    >
                                        📋 Submit to Coordinator
                                    </button>
                                )}

                                {/* Edit and Resubmit - For CoordinatorRejected */}
                                {proposal.status === 'CoordinatorRejected' && (
                                    <>
                                        <button
                                            onClick={() => editProposal(proposal.proposalId)}
                                            className="btn-edit-proposal"
                                        >
                                            ✏️ Edit
                                        </button>
                                        <button
                                            onClick={() => submitProposal(proposal.proposalId)}
                                            className="btn-resubmit-proposal"
                                        >
                                            🔄 Resubmit
                                        </button>
                                    </>
                                )}

                                {/* Delete - For Draft and RevisionRequested */}
                                {(proposal.status === 'Draft' || proposal.status === 'RevisionRequested' || proposal.status === 'CoordinatorRejected') && (
                                    deleteConfirmId === proposal.proposalId ? (
                                        <div className="delete-confirm">
                                            <span>Delete?</span>
                                            <button
                                                onClick={() => deleteProposal(proposal.proposalId)}
                                                className="btn-confirm-delete"
                                            >
                                                ✓ Yes
                                            </button>
                                            <button
                                                onClick={() => setDeleteConfirmId(null)}
                                                className="btn-cancel-delete"
                                            >
                                                ✗ No
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            onClick={() => setDeleteConfirmId(proposal.proposalId)}
                                            className="btn-delete-proposal"
                                        >
                                            🗑️ Delete
                                        </button>
                                    )
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* View Details Modal */}
            {selectedProposal && (
                <div className="modal-overlay" onClick={() => setSelectedProposal(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{selectedProposal.title}</h2>
                            <button
                                className="modal-close"
                                onClick={() => setSelectedProposal(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="detail-section">
                                <h3>Status</h3>
                                {getStatusBadge(selectedProposal.status)}
                            </div>

                            <div className="detail-section">
                                <h3>Description</h3>
                                <p>{selectedProposal.description}</p>
                            </div>

                            <div className="detail-section">
                                <h3>Objectives</h3>
                                <p>{selectedProposal.objectives}</p>
                            </div>

                            <div className="detail-section">
                                <h3>Methodology</h3>
                                <p>{selectedProposal.methodology}</p>
                            </div>

                            {selectedProposal.expectedOutcomes && (
                                <div className="detail-section">
                                    <h3>Expected Outcomes</h3>
                                    <p>{selectedProposal.expectedOutcomes}</p>
                                </div>
                            )}

                            {selectedProposal.tools && (
                                <div className="detail-section">
                                    <h3>Tools & Technologies</h3>
                                    <p>{selectedProposal.tools}</p>
                                </div>
                            )}

                            {selectedProposal.documentPath && (
                                <div className="detail-section">
                                    <h3>📄 Attached Document</h3>
                                    <a
                                        href={`http://localhost:5128/${selectedProposal.documentPath}`}
                                        className="download-btn"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        📥 Download Document
                                    </a>
                                </div>
                            )}

                            {selectedProposal.supervisorName && (
                                <div className="detail-section">
                                    <h3>Supervisor</h3>
                                    <p>{selectedProposal.supervisorName}</p>
                                </div>
                            )}

                            {selectedProposal.supervisorComments && (
                                <div className="detail-section">
                                    <h3>Supervisor Comments</h3>
                                    <p>{selectedProposal.supervisorComments}</p>
                                </div>
                            )}

                            {selectedProposal.coordinatorComments && (
                                <div className="detail-section">
                                    <h3>Coordinator Comments</h3>
                                    <p>{selectedProposal.coordinatorComments}</p>
                                </div>
                            )}

                            <div className="detail-section">
                                <h3>Submission Date</h3>
                                <p>{new Date(selectedProposal.submissionDate).toLocaleString()}</p>
                            </div>

                            {selectedProposal.reviewDate && (
                                <div className="detail-section">
                                    <h3>Supervisor Review Date</h3>
                                    <p>{new Date(selectedProposal.reviewDate).toLocaleString()}</p>
                                </div>
                            )}

                            {selectedProposal.coordinatorReviewDate && (
                                <div className="detail-section">
                                    <h3>Coordinator Review Date</h3>
                                    <p>{new Date(selectedProposal.coordinatorReviewDate).toLocaleString()}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProposalList;
