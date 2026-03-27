using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Services;
using System.Security.Claims;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DefenseMeetingsController : ControllerBase
    {
        private readonly IDefenseMeetingService _defenseMeetingService;
        private readonly IProposalService _proposalService;

        public DefenseMeetingsController(IDefenseMeetingService defenseMeetingService, IProposalService proposalService)
        {
            _defenseMeetingService = defenseMeetingService;
            _proposalService = proposalService;
        }

        // POST: api/defensemeetings/schedule/{proposalId}
        [HttpPost("schedule/{proposalId}")]
        public async Task<ActionResult<DefenseMeetingResponse>> ScheduleDefenseMeeting(int proposalId, [FromBody] DefenseMeetingRequest request)
        {
            try
            {
                // TODO: Get coordinator ID from authenticated user
                var coordinatorId = 1; // Placeholder
                var result = await _defenseMeetingService.ScheduleDefenseMeetingAsync(proposalId, coordinatorId, request);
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
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while scheduling defense", details = ex.Message });
            }
        }

        // GET: api/defensemeetings/coordinator/scheduled
        [HttpGet("coordinator/scheduled")]
        public async Task<ActionResult<List<DefenseMeetingResponse>>> GetCoordinatorScheduledMeetings()
        {
            try
            {
                var result = await _defenseMeetingService.GetCoordinatorScheduledMeetingsAsync();
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while fetching meetings", details = ex.Message });
            }
        }

        // GET: api/defensemeetings/my-meeting
        [HttpGet("my-meeting")]
        public async Task<ActionResult<DefenseMeetingResponse>> GetMyDefenseMeeting()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(new { message = "User not authenticated" });
                }

                var student = _proposalService.GetStudentByUserId(userId);
                if (student == null)
                {
                    return NotFound(new { message = "Student record not found" });
                }

                var result = await _defenseMeetingService.GetStudentDefenseMeetingAsync(student.Id);
                if (result == null)
                {
                    return NotFound(new { message = "No scheduled defense meeting found" });
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while fetching meeting", details = ex.Message });
            }
        }

        // PUT: api/defensemeetings/{id}/complete
        [HttpPut("{id}/complete")]
        public async Task<ActionResult<DefenseMeetingResponse>> CompleteDefenseMeeting(int id, [FromBody] CompleteDefenseRequest request)
        {
            try
            {
                var result = await _defenseMeetingService.CompleteDefenseMeetingAsync(id, request);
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
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while completing defense", details = ex.Message });
            }
        }

        // DELETE: api/defensemeetings/{id}
        [HttpDelete("{id}")]
        public async Task<ActionResult> CancelDefenseMeeting(int id)
        {
            try
            {
                await _defenseMeetingService.CancelDefenseMeetingAsync(id);
                return Ok(new { message = "Defense meeting cancelled successfully" });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "An error occurred while cancelling meeting", details = ex.Message });
            }
        }
    }
}
