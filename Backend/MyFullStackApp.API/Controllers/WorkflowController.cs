using Microsoft.AspNetCore.Mvc;
using MyFullStackApp.API.Services;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class WorkflowController : ControllerBase
    {
        private readonly IWorkflowService _workflowService;

        public WorkflowController(IWorkflowService workflowService)
        {
            _workflowService = workflowService;
        }

        // GET: api/workflow/project/{projectId}/can-schedule-mid-defense
        [HttpGet("project/{projectId}/can-schedule-mid-defense")]
        public async Task<ActionResult<bool>> CanScheduleMidDefense(int projectId)
        {
            var canSchedule = await _workflowService.CanScheduleMidDefenseAsync(projectId);
            var meetingCount = await _workflowService.GetMeetingCountAsync(projectId);
            
            return Ok(new 
            { 
                projectId, 
                canSchedule, 
                meetingCount, 
                required = 18,
                message = canSchedule 
                    ? "Project is eligible for Mid Defense" 
                    : $"Need {18 - meetingCount} more meetings"
            });
        }

        // GET: api/workflow/project/{projectId}/can-schedule-final-defense
        [HttpGet("project/{projectId}/can-schedule-final-defense")]
        public async Task<ActionResult<bool>> CanScheduleFinalDefense(int projectId)
        {
            var canSchedule = await _workflowService.CanScheduleFinalDefenseAsync(projectId);
            var meetingCount = await _workflowService.GetMeetingCountAsync(projectId);
            
            return Ok(new 
            { 
                projectId, 
                canSchedule, 
                meetingCount, 
                required = 24,
                message = canSchedule 
                    ? "Project is eligible for Final Defense" 
                    : $"Need {24 - meetingCount} more meetings"
            });
        }

        // GET: api/workflow/project/{projectId}/status
        [HttpGet("project/{projectId}/status")]
        public async Task<ActionResult<string>> GetProjectStatus(int projectId)
        {
            var status = await _workflowService.GetProjectWorkflowStatusAsync(projectId);
            var meetingCount = await _workflowService.GetMeetingCountAsync(projectId);
            
            return Ok(new 
            { 
                projectId, 
                status, 
                meetingCount,
                midDefenseEligible = meetingCount >= 18,
                finalDefenseEligible = meetingCount >= 24
            });
        }

        // GET: api/workflow/group/{groupId}/status
        [HttpGet("group/{groupId}/status")]
        public async Task<ActionResult<string>> GetGroupStatus(int groupId)
        {
            var status = await _workflowService.GetGroupWorkflowStatusAsync(groupId);
            var meetingCount = await _workflowService.GetGroupMeetingCountAsync(groupId);
            
            return Ok(new 
            { 
                groupId, 
                status, 
                meetingCount,
                midDefenseEligible = meetingCount >= 18,
                finalDefenseEligible = meetingCount >= 24
            });
        }
    }
}
