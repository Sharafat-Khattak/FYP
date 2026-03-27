using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Services
{
    public interface IProposalService
    {
        Task<ProposalResponse> CreateProposalAsync(int studentId, ProposalRequest request);
        Task<ProposalResponse> UpdateProposalAsync(int proposalId, ProposalRequest request);
        Task<ProposalResponse> GetProposalAsync(int proposalId);
        Task<List<ProposalResponse>> GetStudentProposalsAsync(int studentId);
        Task<List<ProposalResponse>> GetProposalsForReviewAsync(int supervisorId);
        Task<List<ProposalResponse>> GetAllProposalsAsync(string? status = null);
        Task<ProposalResponse> SubmitProposalAsync(int proposalId);
        Task<ProposalResponse> ApproveProposalAsync(int proposalId, int supervisorId, ProposalReviewRequest request);
        Task<ProposalResponse> RejectProposalAsync(int proposalId, int supervisorId, ProposalReviewRequest request);
        Task<ProposalResponse> RequestRevisionAsync(int proposalId, int supervisorId, ProposalReviewRequest request);
        Task DeleteProposalAsync(int proposalId, int studentId);
        
        // Coordinator approval methods
        Task<ProposalResponse> SubmitToCoordinatorAsync(int proposalId, int studentId);
        Task<List<ProposalResponse>> GetCoordinatorPendingProposalsAsync();
        Task<ProposalResponse> CoordinatorApproveAsync(int proposalId, int coordinatorId, ProposalReviewRequest request);
        Task<ProposalResponse> CoordinatorRejectAsync(int proposalId, int coordinatorId, ProposalReviewRequest request);
        
        Student? GetStudentByUserId(int userId);
    }
}
