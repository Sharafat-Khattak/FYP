namespace MyFullStackApp.API.Services
{
    public interface IWorkflowService
    {
        Task<bool> CanScheduleMidDefenseAsync(int projectId);
        Task<bool> CanScheduleFinalDefenseAsync(int projectId);
        Task<int> GetMeetingCountAsync(int projectId);
        Task<string> GetProjectWorkflowStatusAsync(int projectId);
        Task<int> GetGroupMeetingCountAsync(int groupId);
        Task<string> GetGroupWorkflowStatusAsync(int groupId);
    }
}
