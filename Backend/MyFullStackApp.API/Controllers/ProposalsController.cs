using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Services;
using MyFullStackApp.API.Data;
using System.Security.Claims;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProposalsController : ControllerBase
    {
        private readonly IProposalService _proposalService;
        private readonly ApplicationDbContext _context;

        public ProposalsController(IProposalService proposalService, ApplicationDbContext context)
        {
            _proposalService = proposalService;
            _context = context;
        }

        // POST: api/proposals
        [HttpPost]
        public async Task<ActionResult<ProposalResponse>> CreateProposal([FromBody] ProposalRequest request)
        {
            try
            {
                // Get student ID from authenticated user
                var studentId = GetStudentIdFromUser();
                var result = await _proposalService.CreateProposalAsync(studentId, request);
                return CreatedAtAction(nameof(GetProposal), new { id = result.ProposalId }, result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // PUT: api/proposals/{id}
        [HttpPut("{id}")]
        public async Task<ActionResult<ProposalResponse>> UpdateProposal(int id, [FromBody] ProposalRequest request)
        {
            try
            {
                var result = await _proposalService.UpdateProposalAsync(id, request);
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

        // DELETE: api/proposals/{id}
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteProposal(int id)
        {
            try
            {
                var studentId = GetStudentIdFromUser();
                await _proposalService.DeleteProposalAsync(id, studentId);
                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET: api/proposals/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<ProposalResponse>> GetProposal(int id)
        {
            try
            {
                var result = await _proposalService.GetProposalAsync(id);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // GET: api/proposals/my-proposals
        [HttpGet("my-proposals")]
        public async Task<ActionResult<List<ProposalResponse>>> GetMyProposals()
        {
            try
            {
                var studentId = GetStudentIdFromUser();
                var result = await _proposalService.GetStudentProposalsAsync(studentId);
                return Ok(result);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET: api/proposals/student/{studentId}
        [HttpGet("student/{studentId}")]
        public async Task<ActionResult<List<ProposalResponse>>> GetStudentProposals(int studentId)
        {
            var result = await _proposalService.GetStudentProposalsAsync(studentId);
            return Ok(result);
        }

        // GET: api/proposals/supervisor/{supervisorId}/review
        [HttpGet("supervisor/{supervisorId}/review")]
        public async Task<ActionResult<List<ProposalResponse>>> GetProposalsForReview(int supervisorId)
        {
            var result = await _proposalService.GetProposalsForReviewAsync(supervisorId);
            return Ok(result);
        }

        // GET: api/proposals
        [HttpGet]
        public async Task<ActionResult<List<ProposalResponse>>> GetAllProposals([FromQuery] string? status = null)
        {
            var result = await _proposalService.GetAllProposalsAsync(status);
            return Ok(result);
        }

        // PUT: api/proposals/{id}/submit
        [HttpPut("{id}/submit")]
        public async Task<ActionResult<ProposalResponse>> SubmitProposal(int id)
        {
            try
            {
                var result = await _proposalService.SubmitProposalAsync(id);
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

        // PUT: api/proposals/{id}/approve
        [HttpPut("{id}/approve")]
        public async Task<ActionResult<ProposalResponse>> ApproveProposal(int id, [FromBody] ProposalReviewRequest request)
        {
            try
            {
                var supervisorId = GetSupervisorIdFromUser();
                var result = await _proposalService.ApproveProposalAsync(id, supervisorId, request);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in ApproveProposal: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return StatusCode(500, new { message = "An error occurred while approving the proposal", details = ex.Message });
            }
        }

        // PUT: api/proposals/{id}/reject
        [HttpPut("{id}/reject")]
        public async Task<ActionResult<ProposalResponse>> RejectProposal(int id, [FromBody] ProposalReviewRequest request)
        {
            try
            {
                var supervisorId = GetSupervisorIdFromUser();
                var result = await _proposalService.RejectProposalAsync(id, supervisorId, request);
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

        // PUT: api/proposals/{id}/request-revision
        [HttpPut("{id}/request-revision")]
        public async Task<ActionResult<ProposalResponse>> RequestRevision(int id, [FromBody] ProposalReviewRequest request)
        {
            try
            {
                var supervisorId = GetSupervisorIdFromUser();
                var result = await _proposalService.RequestRevisionAsync(id, supervisorId, request);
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

        // PUT: api/proposals/{id}/submit-to-coordinator
        [HttpPut("{id}/submit-to-coordinator")]
        public async Task<ActionResult<ProposalResponse>> SubmitToCoordinator(int id)
        {
            try
            {
                var studentId = GetStudentIdFromUser();
                var result = await _proposalService.SubmitToCoordinatorAsync(id, studentId);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET: api/proposals/coordinator/pending
        [HttpGet("coordinator/pending")]
        public async Task<ActionResult<List<ProposalResponse>>> GetCoordinatorPendingProposals()
        {
            var result = await _proposalService.GetCoordinatorPendingProposalsAsync();
            return Ok(result);
        }

        // PUT: api/proposals/{id}/coordinator-approve
        [HttpPut("{id}/coordinator-approve")]
        public async Task<ActionResult<ProposalResponse>> CoordinatorApprove(int id, [FromBody] ProposalReviewRequest request)
        {
            try
            {
                // TODO: Get coordinator ID from authenticated user
                var coordinatorId = 1; // Placeholder - implement GetCoordinatorIdFromUser()
                var result = await _proposalService.CoordinatorApproveAsync(id, coordinatorId, request);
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

        // PUT: api/proposals/{id}/coordinator-reject
        [HttpPut("{id}/coordinator-reject")]
        public async Task<ActionResult<ProposalResponse>> CoordinatorReject(int id, [FromBody] ProposalReviewRequest request)
        {
            try
            {
                // TODO: Get coordinator ID from authenticated user
                var coordinatorId = 1; // Placeholder - implement GetCoordinatorIdFromUser()
                var result = await _proposalService.CoordinatorRejectAsync(id, coordinatorId, request);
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

        // Helper methods (implement based on your auth system)
        private int GetStudentIdFromUser()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                throw new UnauthorizedAccessException("User not authenticated");
            }
            
            // Query the database to get the actual Student.Id from the Students table
            var student = _proposalService.GetStudentByUserId(userId);
            if (student == null)
            {
                throw new InvalidOperationException("Student record not found for this user");
            }
            
            return student.Id;
        }

        private int GetSupervisorIdFromUser()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                throw new UnauthorizedAccessException("User not authenticated");
            }
            
            // Query the database to get the actual Supervisor.Id from the Supervisors table
            var supervisor = _context.Supervisors.FirstOrDefault(s => s.UserId == userId);
            if (supervisor == null)
            {
                throw new InvalidOperationException("Supervisor record not found for this user");
            }
            
            return supervisor.Id;
        }
    }
}
