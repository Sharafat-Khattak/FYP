using Microsoft.AspNetCore.Mvc;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Services;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LogbookController : ControllerBase
    {
        private readonly ILogbookService _logbookService;

        public LogbookController(ILogbookService logbookService)
        {
            _logbookService = logbookService;
        }

        // POST: api/logbook
        [HttpPost]
        public async Task<ActionResult<LogbookEntryResponse>> CreateEntry([FromBody] LogbookEntryRequest request)
        {
            try
            {
                var studentId = GetStudentIdFromUser();
                var result = await _logbookService.CreateEntryAsync(studentId, request);
                return CreatedAtAction(nameof(GetEntry), new { id = result.LogbookId }, result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET: api/logbook/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<LogbookEntryResponse>> GetEntry(int id)
        {
            try
            {
                var result = await _logbookService.GetEntryAsync(id);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // GET: api/logbook/project/{projectId}
        [HttpGet("project/{projectId}")]
        public async Task<ActionResult<List<LogbookEntryResponse>>> GetProjectEntries(int projectId)
        {
            var result = await _logbookService.GetProjectEntriesAsync(projectId);
            return Ok(result);
        }

        // GET: api/logbook/student/{studentId}
        [HttpGet("student/{studentId}")]
        public async Task<ActionResult<List<LogbookEntryResponse>>> GetStudentEntries(int studentId)
        {
            var result = await _logbookService.GetStudentEntriesAsync(studentId);
            return Ok(result);
        }

        // GET: api/logbook/supervisor/{supervisorId}/pending
        [HttpGet("supervisor/{supervisorId}/pending")]
        public async Task<ActionResult<List<LogbookEntryResponse>>> GetEntriesForApproval(int supervisorId)
        {
            var result = await _logbookService.GetEntriesForApprovalAsync(supervisorId);
            return Ok(result);
        }

        // PUT: api/logbook/{id}/approve
        [HttpPut("{id}/approve")]
        public async Task<ActionResult<LogbookEntryResponse>> ApproveEntry(int id, [FromBody] LogbookApprovalRequest request)
        {
            try
            {
                var supervisorId = GetSupervisorIdFromUser();
                var result = await _logbookService.ApproveEntryAsync(id, supervisorId, request);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT: api/logbook/{id}
        [HttpPut("{id}")]
        public async Task<ActionResult<LogbookEntryResponse>> UpdateEntry(int id, [FromBody] LogbookUpdateRequest request)
        {
            try
            {
                var supervisorId = GetSupervisorIdFromUser();
                var result = await _logbookService.UpdateEntryAsync(id, supervisorId, request);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET: api/logbook/project/{projectId}/meeting-count
        [HttpGet("project/{projectId}/meeting-count")]
        public async Task<ActionResult<int>> GetMeetingCount(int projectId)
        {
            var count = await _logbookService.GetApprovedMeetingCountAsync(projectId);
            return Ok(new { projectId, meetingCount = count });
        }

        private int GetStudentIdFromUser()
        {
            // TODO: Implement based on authentication
            return 1;
        }

        private int GetSupervisorIdFromUser()
        {
            // TODO: Implement based on authentication
            return 1;
        }

        // GET: api/logbook/group/{groupId} - Get all logbook entries for a group (for coordinators)
        [HttpGet("group/{groupId}")]
        public async Task<ActionResult<List<LogbookEntryResponse>>> GetGroupLogbooks(int groupId)
        {
            try
            {
                var result = await _logbookService.GetGroupEntriesAsync(groupId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching group logbooks", error = ex.Message });
            }
        }
    }
}
