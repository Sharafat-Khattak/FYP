using MyFullStackApp.API.DTOs;

namespace MyFullStackApp.API.Services
{
    public interface IDefenseMeetingService
    {
        Task<DefenseMeetingResponse> ScheduleDefenseMeetingAsync(int proposalId, int coordinatorId, DefenseMeetingRequest request);
        Task<List<DefenseMeetingResponse>> GetCoordinatorScheduledMeetingsAsync();
        Task<DefenseMeetingResponse?> GetStudentDefenseMeetingAsync(int studentId);
        Task<DefenseMeetingResponse> CompleteDefenseMeetingAsync(int meetingId, CompleteDefenseRequest request);
        Task CancelDefenseMeetingAsync(int meetingId);
    }
}
