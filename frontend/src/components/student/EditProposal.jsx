import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ProposalForm from './ProposalForm';
import api from '../../services/api';

const EditProposal = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [proposalData, setProposalData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProposal();
    }, [id]);

    const fetchProposal = async () => {
        try {
            const response = await api.get(`/proposals/${id}`);
            setProposalData(response.data);
        } catch (err) {
            console.error('Error fetching proposal:', err);
            alert(err.response?.data?.message || err.message || 'Failed to load proposal');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (updatedData) => {
        try {
            await api.put(`/proposals/${id}`, updatedData);
            alert('Proposal updated successfully!');
            navigate('/student/proposals');
        } catch (err) {
            console.error('Error updating proposal:', err);
            alert(err.response?.data?.message || err.message || 'Failed to update proposal');
        }
    };

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '400px'
            }}>
                <div className="spinner-large"></div>
            </div>
        );
    }

    return <ProposalForm initialData={proposalData} onSubmit={handleUpdate} />;
};

export default EditProposal;
