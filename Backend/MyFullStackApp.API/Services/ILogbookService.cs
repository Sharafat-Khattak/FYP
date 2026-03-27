using MyFullStackApp.API.DTOs;

namespace MyFullStackApp.API.Services
{
    public interface ILogbookService
    {
        Task<LogbookEntryResponse> CreateEntryAsync(int studentId, LogbookEntryRequest request);
        Task<LogbookEntryResponse> GetEntryAsync(int logbookId);
        Task<List<LogbookEntryResponse>> GetProjectEntriesAsync(int projectId);
        Task<List<LogbookEntryResponse>> GetStudentEntriesAsync(int studentId);
        Task<List<LogbookEntryResponse>> GetEntriesForApprovalAsync(int supervisorId);
        Task<LogbookEntryResponse> ApproveEntryAsync(int logbookId, int supervisorId, LogbookApprovalRequest request);
        Task<LogbookEntryResponse> UpdateEntryAsync(int logbookId, int supervisorId, LogbookUpdateRequest request);
        Task<int> GetApprovedMeetingCountAsync(int projectId);
        Task<List<LogbookEntryResponse>> GetGroupEntriesAsync(int groupId);
        Task<int> GetGroupApprovedMeetingCountAsync(int groupId);
    }
}
