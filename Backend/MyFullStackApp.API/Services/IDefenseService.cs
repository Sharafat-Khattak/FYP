using MyFullStackApp.API.DTOs;

namespace MyFullStackApp.API.Services
{
    public interface IDefenseService
    {
        Task<DefenseSessionResponse> ScheduleDefenseAsync(int coordinatorId, DefenseSessionRequest request);
        Task<DefenseSessionResponse> GetDefenseAsync(int defenseId);
        Task<List<DefenseSessionResponse>> GetProjectDefensesAsync(int projectId);
        Task<List<DefenseSessionResponse>> GetUpcomingDefensesAsync();
        Task<DefenseSessionResponse> AssignCommitteeMemberAsync(int defenseId, AssignCommitteeRequest request);
        Task<DefenseSessionResponse> UpdateDefenseStatusAsync(int defenseId, string status);
        Task<EvaluationResponse> SubmitEvaluationAsync(int defenseId, int evaluatorId, SubmitEvaluationRequest request);
        Task<EvaluationResponse> GetEvaluationAsync(int defenseId);
        Task<List<DefenseSessionResponse>> GetEvaluatorDefensesAsync(int evaluatorId);
        Task<DefenseEligibility> GetDefenseEligibilityAsync(int groupId);
        Task<List<GroupDefenseStatus>> GetAllGroupDefenseStatusAsync();
        Task<bool> CanScheduleDefenseAsync(int groupId, string defenseType);
    }
}
