using MyFullStackApp.API.DTOs;

namespace MyFullStackApp.API.Services
{
    public interface IEvaluationService
    {
        Task<EvaluationResponse> SubmitEvaluationAsync(int evaluatorId, EvaluationRequest request);
        Task<EvaluationResponse> GetEvaluationAsync(int evaluationId);
        Task<List<EvaluationResponse>> GetDefenseEvaluationsAsync(int defenseId);
        Task<List<EvaluationResponse>> GetProjectEvaluationsAsync(int projectId);
        Task<decimal> CalculateFinalScoreAsync(int defenseId);
        Task<EvaluationResponse> AddFeedbackItemAsync(int evaluationId, FeedbackItemRequest request);
        Task RespondToFeedbackAsync(int feedbackId, FeedbackResponseRequest request);
    }
}
