import { useState, useEffect } from 'react';
import { authService } from '../../services/authService';
import api from '../../services/api';
import './ProposalReview.css';
import './ProposalReviewModal.css';

const ProposalReview = () => {
    const user = authService.getUser();
    // Use supervisorInfo.id which corresponds to Supervisor.Id (integer primary key from Supervisors table)
    const supervisorId = user?.supervisorInfo?.id;

    const [proposals, setProposals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedProposal, setSelectedProposal] = useState(null);
    const [comments, setComments] = useState('');

    useEffect(() => {
        if (supervisorId) {
            fetchProposals();
        }
    }, [supervisorId]);

    const fetchProposals = async () => {
        try {
            console.log('Fetching proposals for supervisor ID:', supervisorId);
            const response = await api.get(`/proposals/supervisor/${supervisorId}/review`);
            console.log('Received proposals:', response.data);
            setProposals(response.data);
        } catch (err) {
            console.error('Error fetching proposals:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (proposalId, action) => {
        try {
            await api.put(`/proposals/${proposalId}/${action}`, { comments });
            setSelectedProposal(null);
            setComments('');
            fetchProposals();
        } catch (err) {
            console.error(`Error ${action} proposal:`, err);
            alert(err.response?.data?.message || err.message || `Failed to ${action} proposal`);
        }
    };

    if (loading) {
        return <div className="review-loading">Loading proposals...</div>;
    }

    return (
        <div className="proposal-review-container">
            <h2>Proposals for Review</h2>

            {proposals.length === 0 ? (
                <div className="empty-state">
                    <p>No proposals pending review</p>
                </div>
            ) : (
                <div className="proposals-list">
                    {proposals.map((proposal) => (
                        <div key={proposal.proposalId} className="proposal-review-card">
                            <div className="proposal-header">
                                <h3>{proposal.title}</h3>
                                <span className="student-name">by {proposal.studentName}</span>
                            </div>

                            <div className="proposal-content">
                                <div className="content-section">
                                    <strong>Description:</strong>
                                    <p>{proposal.description}</p>
                                </div>
                                <div className="content-section">
                                    <strong>Objectives:</strong>
                                    <p>{proposal.objectives}</p>
                                </div>
                                <div className="content-section">
                                    <strong>Methodology:</strong>
                                    <p>{proposal.methodology}</p>
                                </div>
                                {proposal.tools && (
                                    <div className="content-section">
                                        <strong>Tools:</strong>
                                        <p>{proposal.tools}</p>
                                    </div>
                                )}
                            </div>

                            <button
                                onClick={() => {
                                    console.log('Review button clicked, proposal ID:', proposal.proposalId);
                                    setSelectedProposal(proposal.proposalId);
                                }}
                                className="btn-review"
                            >
                                📝 Review Proposal
                            </button>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal for reviewing proposal */}
            {selectedProposal && (
                <div className="modal-overlay" onClick={() => setSelectedProposal(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        {proposals.find(p => p.proposalId === selectedProposal) && (() => {
                            const proposal = proposals.find(p => p.proposalId === selectedProposal);
                            console.log('Modal proposal data:', proposal);
                            console.log('DocumentPath:', proposal.documentPath);
                            return (
                                <>
                                    <div className="modal-header">
                                        <h2>{proposal.title}</h2>
                                        <button className="modal-close" onClick={() => setSelectedProposal(null)}>×</button>
                                    </div>

                                    <div className="modal-body">
                                        <div className="proposal-details">
                                            <p className="student-info">Submitted by: <strong>{proposal.studentName}</strong></p>

                                            <div className="detail-section">
                                                <h3>Description</h3>
                                                <p>{proposal.description}</p>
                                            </div>

                                            <div className="detail-section">
                                                <h3>Objectives</h3>
                                                <p>{proposal.objectives}</p>
                                            </div>

                                            <div className="detail-section">
                                                <h3>Methodology</h3>
                                                <p>{proposal.methodology}</p>
                                            </div>

                                            {proposal.expectedOutcomes && (
                                                <div className="detail-section">
                                                    <h3>Expected Outcomes</h3>
                                                    <p>{proposal.expectedOutcomes}</p>
                                                </div>
                                            )}

                                            {proposal.tools && (
                                                <div className="detail-section">
                                                    <h3>Tools & Technologies</h3>
                                                    <p>{proposal.tools}</p>
                                                </div>
                                            )}

                                            {proposal.documentPath && (
                                                <div className="document-section">
                                                    <h3>📄 Proposal Document</h3>
                                                    <a
                                                        href={`http://localhost:5128/${proposal.documentPath}`}
                                                        className="download-btn"
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        📥 Download Document
                                                    </a>
                                                </div>
                                            )}
                                        </div>

                                        <div className="review-section">
                                            <h3>Your Review</h3>
                                            <textarea
                                                value={comments}
                                                onChange={(e) => setComments(e.target.value)}
                                                placeholder="Enter your comments and feedback..."
                                                rows="5"
                                                className="review-textarea"
                                            />
                                        </div>
                                    </div>

                                    <div className="modal-footer">
                                        <button
                                            onClick={() => handleAction(proposal.proposalId, 'approve')}
                                            className="btn-approve"
                                        >
                                            ✅ Approve
                                        </button>
                                        <button
                                            onClick={() => handleAction(proposal.proposalId, 'request-revision')}
                                            className="btn-revision"
                                        >
                                            🔄 Request Revision
                                        </button>
                                        <button
                                            onClick={() => handleAction(proposal.proposalId, 'reject')}
                                            className="btn-reject"
                                        >
                                            ❌ Reject
                                        </button>
                                        <button
                                            onClick={() => setSelectedProposal(null)}
                                            className="btn-cancel"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </>
                            );
                        })()}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProposalReview;
