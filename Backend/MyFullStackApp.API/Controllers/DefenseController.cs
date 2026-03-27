using Microsoft.AspNetCore.Mvc;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Services;
using MyFullStackApp.API.Data;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DefenseController : ControllerBase
    {
        private readonly IDefenseService _defenseService;
        private readonly ApplicationDbContext _context;

        public DefenseController(IDefenseService defenseService, ApplicationDbContext context)
        {
            _defenseService = defenseService;
            _context = context;
        }

        // POST: api/defense
        [HttpPost]
        public async Task<ActionResult<DefenseSessionResponse>> ScheduleDefense([FromBody] DefenseSessionRequest request)
        {
            try
            {
                var coordinatorId = GetCoordinatorIdFromUser();
                var result = await _defenseService.ScheduleDefenseAsync(coordinatorId, request);
                return CreatedAtAction(nameof(GetDefense), new { id = result.DefenseId }, result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET: api/defense/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<DefenseSessionResponse>> GetDefense(int id)
        {
            try
            {
                var result = await _defenseService.GetDefenseAsync(id);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // GET: api/defense/project/{projectId}
        [HttpGet("project/{projectId}")]
        public async Task<ActionResult<List<DefenseSessionResponse>>> GetProjectDefenses(int projectId)
        {
            var result = await _defenseService.GetProjectDefensesAsync(projectId);
            return Ok(result);
        }

        // GET: api/defense/upcoming
        [HttpGet("upcoming")]
        public async Task<ActionResult<List<DefenseSessionResponse>>> GetUpcomingDefenses()
        {
            var result = await _defenseService.GetUpcomingDefensesAsync();
            return Ok(result);
        }

        // POST: api/defense/{id}/committee
        [HttpPost("{id}/committee")]
        public async Task<ActionResult<DefenseSessionResponse>> AssignCommitteeMember(int id, [FromBody] AssignCommitteeRequest request)
        {
            try
            {
                var result = await _defenseService.AssignCommitteeMemberAsync(id, request);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // PUT: api/defense/{id}/status
        [HttpPut("{id}/status")]
        public async Task<ActionResult<DefenseSessionResponse>> UpdateStatus(int id, [FromBody] string status)
        {
            try
            {
                var result = await _defenseService.UpdateDefenseStatusAsync(id, status);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        private int GetCoordinatorIdFromUser()
        {
            // TODO: Implement based on authentication
            return 1;
        }

        // POST: api/defense/{id}/evaluate - Submit evaluation (Evaluation Committee)
        [HttpPost("{id}/evaluate")]
        public async Task<ActionResult<EvaluationResponse>> SubmitEvaluation(int id, [FromBody] SubmitEvaluationRequest request)
        {
            try
            {
                var evaluatorId = GetEvaluatorIdFromUser();
                var result = await _defenseService.SubmitEvaluationAsync(id, evaluatorId, request);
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

        // GET: api/defense/{id}/evaluation - Get evaluation for a defense
        [HttpGet("{id}/evaluation")]
        public async Task<ActionResult<EvaluationResponse>> GetEvaluation(int id)
        {
            try
            {
                var result = await _defenseService.GetEvaluationAsync(id);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // GET: api/defense/my-defenses - Get defenses assigned to evaluator
        [HttpGet("my-defenses")]
        public async Task<ActionResult<List<DefenseSessionResponse>>> GetMyDefenses()
        {
            var evaluatorId = GetEvaluatorIdFromUser();
            var result = await _defenseService.GetEvaluatorDefensesAsync(evaluatorId);
            return Ok(result);
        }

        private int GetEvaluatorIdFromUser()
        {
            // TODO: Implement based on authentication
            return 1;
        }

        // GET: api/defense/group-status - Get all groups' defense eligibility status
        [HttpGet("group-status")]
        public async Task<ActionResult<List<GroupDefenseStatus>>> GetAllGroupDefenseStatus()
        {
            var result = await _defenseService.GetAllGroupDefenseStatusAsync();
            return Ok(result);
        }

        // GET: api/defense/eligibility/{groupId} - Get defense eligibility for a specific group
        [HttpGet("eligibility/{groupId}")]
        public async Task<ActionResult<DefenseEligibility>> GetDefenseEligibility(int groupId)
        {
            try
            {
                var result = await _defenseService.GetDefenseEligibilityAsync(groupId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error checking defense eligibility", error = ex.Message });
            }
        }

        // POST: api/defense/validate - Validate if defense can be scheduled
        [HttpPost("validate")]
        public async Task<ActionResult<bool>> ValidateDefenseScheduling([FromBody] DefenseSessionRequest request)
        {
            try
            {
                // Get group ID from project
                var project = await _context.FYPProjects.FindAsync(request.ProjectId);
                if (project == null || project.GroupId == null)
                {
                    return BadRequest(new { message = "Project not found or not assigned to a group" });
                }

                var canSchedule = await _defenseService.CanScheduleDefenseAsync(project.GroupId.Value, request.DefenseType);
                
                if (!canSchedule)
                {
                    var eligibility = await _defenseService.GetDefenseEligibilityAsync(project.GroupId.Value);
                    return BadRequest(new { 
                        message = $"Cannot schedule {request.DefenseType} defense. Need {eligibility.EntriesNeeded} more approved entries.",
                        eligibility
                    });
                }

                return Ok(true);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error validating defense", error = ex.Message });
            }
        }
    }
}
