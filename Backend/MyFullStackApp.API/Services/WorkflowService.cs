using MyFullStackApp.API.Data;

namespace MyFullStackApp.API.Services
{
    public class WorkflowService : IWorkflowService
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogbookService _logbookService;
        private const int MID_DEFENSE_MEETING_REQUIREMENT = 18;
        private const int FINAL_DEFENSE_MEETING_REQUIREMENT = 24;

        public WorkflowService(ApplicationDbContext context, ILogbookService logbookService)
        {
            _context = context;
            _logbookService = logbookService;
        }

        public async Task<bool> CanScheduleMidDefenseAsync(int projectId)
        {
            var meetingCount = await _logbookService.GetApprovedMeetingCountAsync(projectId);
            return meetingCount >= MID_DEFENSE_MEETING_REQUIREMENT;
        }

        public async Task<bool> CanScheduleFinalDefenseAsync(int projectId)
        {
            var meetingCount = await _logbookService.GetApprovedMeetingCountAsync(projectId);
            return meetingCount >= FINAL_DEFENSE_MEETING_REQUIREMENT;
        }

        public async Task<int> GetMeetingCountAsync(int projectId)
        {
            return await _logbookService.GetApprovedMeetingCountAsync(projectId);
        }

        public async Task<string> GetProjectWorkflowStatusAsync(int projectId)
        {
            var meetingCount = await GetMeetingCountAsync(projectId);

            if (meetingCount < MID_DEFENSE_MEETING_REQUIREMENT)
            {
                return $"In Progress - {meetingCount}/{MID_DEFENSE_MEETING_REQUIREMENT} meetings for Mid Defense";
            }
            else if (meetingCount < FINAL_DEFENSE_MEETING_REQUIREMENT)
            {
                return $"Mid Defense Ready - {meetingCount}/{FINAL_DEFENSE_MEETING_REQUIREMENT} meetings for Final Defense";
            }
            else
            {
                return $"Final Defense Ready - {meetingCount} meetings completed";
            }
        }

        public async Task<int> GetGroupMeetingCountAsync(int groupId)
        {
            return await _logbookService.GetGroupApprovedMeetingCountAsync(groupId);
        }

        public async Task<string> GetGroupWorkflowStatusAsync(int groupId)
        {
            var meetingCount = await GetGroupMeetingCountAsync(groupId);

            if (meetingCount < MID_DEFENSE_MEETING_REQUIREMENT)
            {
                return $"In Progress - {meetingCount}/{MID_DEFENSE_MEETING_REQUIREMENT} meetings for Mid Defense";
            }
            else if (meetingCount < FINAL_DEFENSE_MEETING_REQUIREMENT)
            {
                return $"Mid Defense Ready - {meetingCount}/{FINAL_DEFENSE_MEETING_REQUIREMENT} meetings for Final Defense";
            }
            else
            {
                return $"Final Defense Ready - {meetingCount} meetings completed";
            }
        }
    }
}
