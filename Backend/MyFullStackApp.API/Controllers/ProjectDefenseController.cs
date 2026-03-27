using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;
using MyFullStackApp.API.Services;
using System.Security.Claims;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProjectDefenseController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IDefenseService _defenseService;

        public ProjectDefenseController(ApplicationDbContext context, IDefenseService defenseService)
        {
            _context = context;
            _defenseService = defenseService;
        }

        // POST: api/projectdefense/schedule/{groupId}
        [HttpPost("schedule/{groupId}")]
        public async Task<ActionResult<ProjectDefenseResponse>> ScheduleDefense(int groupId, [FromBody] ScheduleProjectDefenseRequest request)
        {
            try
            {
                // Get group
                var group = await _context.FYPGroups
                    .FirstOrDefaultAsync(g => g.GroupId == groupId);

                if (group == null)
                {
                    return NotFound(new { message = "Group not found" });
                }

                // Get project for this group (FYPProjects.GroupId)
                var project = await _context.FYPProjects
                    .FirstOrDefaultAsync(p => p.GroupId == groupId);

                if (project == null)
                {
                    return BadRequest(new { message = "Group does not have an associated project" });
                }

                // Check eligibility
                var eligibility = await _defenseService.GetDefenseEligibilityAsync(groupId);
                
                bool isEligible = request.DefenseType.ToLower() switch
                {
                    "initial" => eligibility.CanScheduleInitial,
                    "mid" => eligibility.CanScheduleMid,
                    "final" => eligibility.CanScheduleFinal,
                    _ => false
                };

                if (!isEligible)
                {
                    return BadRequest(new { 
                        message = $"Group is not eligible for {request.DefenseType} defense. Need {eligibility.EntriesNeeded} more approved logbook entries.",
                        eligibility
                    });
                }

                // Check if defense already scheduled
                var existingDefense = await _context.ProjectDefenses
                    .FirstOrDefaultAsync(d => d.GroupId == groupId && 
                                            d.DefenseType.ToLower() == request.DefenseType.ToLower() &&
                                            d.Status != "Cancelled");

                if (existingDefense != null)
                {
                    return BadRequest(new { message = $"{request.DefenseType} defense already scheduled for this group" });
                }

                // Create defense
                var defense = new ProjectDefense
                {
                    ProjectId = project.Id,
                    GroupId = groupId,
                    DefenseType = request.DefenseType,
                    ScheduledDate = request.ScheduledDate,
                    ScheduledTime = request.ScheduledTime,
                    MeetingType = request.MeetingType,
                    PhysicalLocation = request.PhysicalLocation,
                    OnlineMeetingLink = request.OnlineMeetingLink,
                    Status = "Scheduled",
                    ApprovedEntriesAtScheduling = eligibility.ApprovedEntries,
                    CoordinatorId = 1, // TODO: Get from authenticated user
                    CreatedDate = DateTime.UtcNow
                };

                _context.ProjectDefenses.Add(defense);
                await _context.SaveChangesAsync();

                // Assign evaluators using existing EvaluationCommitteeMembers table
                if (request.EvaluatorIds != null && request.EvaluatorIds.Any())
                {
                    foreach (var evaluatorId in request.EvaluatorIds)
                    {
                        var evaluatorAssignment = new EvaluationCommitteeMember
                        {
                            ProjectDefenseId = defense.ProjectDefenseId,
                            EvaluatorId = evaluatorId,
                            AssignedDate = DateTime.UtcNow,
                            Role = "Member", // Default role
                            EvaluatorType = "Committee Member"
                        };
                        _context.EvaluationCommitteeMembers.Add(evaluatorAssignment);
                    }
                    await _context.SaveChangesAsync();
                }

                return Ok(await MapToResponse(defense));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error scheduling defense", error = ex.Message });
            }
        }

        // GET: api/projectdefense/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<ProjectDefenseResponse>> GetProjectDefense(int id)
        {
            try
            {
                var defense = await _context.ProjectDefenses
                    .Include(d => d.Group)
                    .Include(d => d.Project)
                    .Include(d => d.Evaluators)
                        .ThenInclude(e => e.Evaluator)
                    .FirstOrDefaultAsync(d => d.ProjectDefenseId == id);

                if (defense == null)
                {
                    return NotFound(new { message = "Defense not found" });
                }

                return Ok(await MapToResponse(defense));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching defense", error = ex.Message });
            }
        }

        // GET: api/projectdefense/evaluators
        [HttpGet("evaluators")]
        public async Task<ActionResult> GetEvaluators()
        {
            try
            {
                // Get users with Evaluation Committee role (query by name for flexibility)
                var evaluators = await _context.UserRoles
                    .Include(ur => ur.Role)
                    .Include(ur => ur.User)
                    .Where(ur => ur.Role!.Name == "Evaluation Committee")
                    .Select(ur => new
                    {
                        id = ur.User!.Id,
                        name = $"{ur.User.FirstName} {ur.User.LastName}",
                        email = ur.User.Email
                    })
                    .ToListAsync();

                return Ok(evaluators);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching evaluators", error = ex.Message });
            }
        }

        // GET: api/projectdefense/group/{groupId}
        [HttpGet("group/{groupId}")]
        public async Task<ActionResult<List<ProjectDefenseResponse>>> GetGroupDefenses(int groupId)
        {
            try
            {
                var defenses = await _context.ProjectDefenses
                    .Include(d => d.Project)
                    .Include(d => d.Group)
                    .Where(d => d.GroupId == groupId)
                    .OrderByDescending(d => d.ScheduledDate)
                    .ToListAsync();

                var responses = new List<ProjectDefenseResponse>();
                foreach (var defense in defenses)
                {
                    responses.Add(await MapToResponse(defense));
                }

                return Ok(responses);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching defenses", error = ex.Message });
            }
        }

        // GET: api/projectdefense/all
        [HttpGet("all")]
        public async Task<ActionResult<List<ProjectDefenseResponse>>> GetAllDefenses()
        {
            try
            {
                var defenses = await _context.ProjectDefenses
                    .Include(d => d.Project)
                    .Include(d => d.Group)
                    .OrderByDescending(d => d.ScheduledDate)
                    .ToListAsync();

                var responses = new List<ProjectDefenseResponse>();
                foreach (var defense in defenses)
                {
                    responses.Add(await MapToResponse(defense));
                }

                return Ok(responses);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching defenses", error = ex.Message });
            }
        }



        // PUT: api/projectdefense/{id}/complete
        [HttpPut("{id}/complete")]
        public async Task<ActionResult<ProjectDefenseResponse>> CompleteDefense(int id, [FromBody] CompleteProjectDefenseRequest request)
        {
            try
            {
                var defense = await _context.ProjectDefenses.FindAsync(id);

                if (defense == null)
                {
                    return NotFound(new { message = "Defense not found" });
                }

                if (defense.Status == "Completed")
                {
                    return BadRequest(new { message = "Defense already completed" });
                }

                defense.Status = "Completed";
                defense.CompletedDate = DateTime.UtcNow;

                await _context.SaveChangesAsync();

                return Ok(await MapToResponse(defense));
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error completing defense", error = ex.Message });
            }
        }

        // POST: api/projectdefense/{id}/evaluate
        [HttpPost("{id}/evaluate")]
        public async Task<ActionResult> EvaluateDefense(int id, [FromBody] EvaluateDefenseRequest request)
        {
            try
            {
                // Debug: Log all claims
                var claims = User.Claims.Select(c => new { c.Type, c.Value }).ToList();
                Console.WriteLine($"All claims: {System.Text.Json.JsonSerializer.Serialize(claims)}");
                
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                Console.WriteLine($"User ID Claim: {userIdClaim}");
                
                if (userIdClaim == null || !int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(new { message = "User ID not found in token", claims = claims });
                }

                Console.WriteLine($"Looking for user with ID: {userId}");
                var user = await _context.Users.FindAsync(userId);
                if (user == null)
                {
                    return Unauthorized(new { message = $"User with ID {userId} not found in database" });
                }

                var defense = await _context.ProjectDefenses
                    .Include(d => d.Project)
                    .Include(d => d.Evaluators)
                    .FirstOrDefaultAsync(d => d.ProjectDefenseId == id);

                if (defense == null)
                {
                    return NotFound(new { message = "Defense not found" });
                }

                // Check if user is assigned as evaluator
                var isAssigned = defense.Evaluators.Any(e => e.EvaluatorId == user.Id);
                if (!isAssigned)
                {
                    return Forbid("You are not assigned as an evaluator for this defense");
                }

                // Check if already evaluated
                var existingEval = await _context.ProjectDefenseEvaluations
                    .FirstOrDefaultAsync(e => e.ProjectDefenseId == id && e.EvaluatorId == user.Id);

                if (existingEval != null)
                {
                    return BadRequest(new { message = "You have already submitted an evaluation for this defense" });
                }

                // Calculate weighted score and grade
                var weightedScore = (request.PresentationScore * 0.30m) + 
                                   (request.TechnicalScore * 0.40m) + 
                                   (request.QaScore * 0.30m);
                
                var grade = GetGrade(weightedScore);

                // Create evaluation record
                var evaluation = new ProjectDefenseEvaluation
                {
                    ProjectDefenseId = id,
                    EvaluatorId = user.Id,
                    PresentationScore = request.PresentationScore,
                    TechnicalScore = request.TechnicalScore,
                    QaScore = request.QaScore,
                    WeightedScore = weightedScore,
                    FinalGrade = grade,
                    Comments = request.Comments,
                    EvaluatedAt = DateTime.UtcNow
                };

                _context.ProjectDefenseEvaluations.Add(evaluation);

                // Check if all evaluators have submitted - if yes, mark defense as completed
                var totalEvaluators = defense.Evaluators.Count;
                var submittedEvaluations = await _context.ProjectDefenseEvaluations
                    .CountAsync(e => e.ProjectDefenseId == id);

                if (submittedEvaluations + 1 >= totalEvaluators)
                {
                    defense.Status = "Completed";
                    defense.CompletedDate = DateTime.UtcNow;
                }

                await _context.SaveChangesAsync();

                return Ok(new { message = "Evaluation submitted successfully", grade = grade, weightedScore = weightedScore });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error submitting evaluation", error = ex.Message });
            }
        }

        private string GetGrade(decimal score)
        {
            if (score >= 90) return "A+";
            if (score >= 85) return "A";
            if (score >= 80) return "A-";
            if (score >= 75) return "B+";
            if (score >= 70) return "B";
            if (score >= 65) return "B-";
            if (score >= 60) return "C+";
            if (score >= 55) return "C";
            if (score >= 50) return "C-";
            return "F";
        }

        // GET: api/projectdefense/student/{studentId}/results
        [HttpGet("student/{studentId}/results")]
        public async Task<ActionResult<List<DefenseResultResponse>>> GetStudentDefenseResults(int studentId)
        {
            try
            {
                // Get student's group
                var student = await _context.Users.FindAsync(studentId);
                if (student == null)
                {
                    return NotFound(new { message = "Student not found" });
                }

                var groupMember = await _context.GroupMembers
                    .Include(gm => gm.Group)
                    .FirstOrDefaultAsync(gm => gm.StudentId == studentId);

                if (groupMember == null)
                {
                    return Ok(new List<DefenseResultResponse>()); // Student not in a group yet
                }

                // Get all completed defenses for the group
                var defenses = await _context.ProjectDefenses
                    .Include(d => d.Project)
                    .Include(d => d.Group)
                    .Where(d => d.GroupId == groupMember.GroupId && d.Status == "Completed")
                    .ToListAsync();

                var results = new List<DefenseResultResponse>();

                foreach (var defense in defenses)
                {
                    var evaluations = await _context.ProjectDefenseEvaluations
                        .Include(e => e.Evaluator)
                        .Where(e => e.ProjectDefenseId == defense.ProjectDefenseId)
                        .ToListAsync();

                    if (evaluations.Any())
                    {
                        var result = new DefenseResultResponse
                        {
                            ProjectDefenseId = defense.ProjectDefenseId,
                            ProjectTitle = defense.Project?.Title ?? "Unknown",
                            GroupName = defense.Group?.GroupName ?? "Unknown",
                            DefenseType = defense.DefenseType,
                            ScheduledDate = defense.ScheduledDate,
                            Status = defense.Status,
                            EvaluatorScores = evaluations.Select(e => new EvaluatorScoreInfo
                            {
                                EvaluatorName = e.Evaluator != null ? $"{e.Evaluator.FirstName} {e.Evaluator.LastName}" : "Unknown",
                                PresentationScore = e.PresentationScore,
                                TechnicalScore = e.TechnicalScore,
                                QaScore = e.QaScore,
                                WeightedScore = e.WeightedScore,
                                Grade = e.FinalGrade,
                                Comments = e.Comments
                            }).ToList(),
                            AveragePresentationScore = evaluations.Average(e => e.PresentationScore),
                            AverageTechnicalScore = evaluations.Average(e => e.TechnicalScore),
                            AverageQaScore = evaluations.Average(e => e.QaScore),
                            OverallWeightedScore = evaluations.Average(e => e.WeightedScore)
                        };

                        result.FinalGrade = GetGrade(result.OverallWeightedScore);
                        results.Add(result);
                    }
                }

                return Ok(results);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching defense results", error = ex.Message });
            }
        }

        // GET: api/projectdefense/results
        [HttpGet("results")]
        public async Task<ActionResult<List<DefenseResultResponse>>> GetAllDefenseResults(
            [FromQuery] string? defenseType = null,
            [FromQuery] string? status = null)
        {
            try
            {
                var query = _context.ProjectDefenses
                    .Include(d => d.Project)
                    .Include(d => d.Group)
                    .AsQueryable();

                // Apply filters
                if (!string.IsNullOrEmpty(defenseType))
                {
                    query = query.Where(d => d.DefenseType == defenseType);
                }

                if (!string.IsNullOrEmpty(status))
                {
                    query = query.Where(d => d.Status == status);
                }

                // Only get completed defenses with evaluations
                query = query.Where(d => d.Status == "Completed");

                var defenses = await query.OrderByDescending(d => d.ScheduledDate).ToListAsync();

                var results = new List<DefenseResultResponse>();

                foreach (var defense in defenses)
                {
                    var evaluations = await _context.ProjectDefenseEvaluations
                        .Include(e => e.Evaluator)
                        .Where(e => e.ProjectDefenseId == defense.ProjectDefenseId)
                        .ToListAsync();

                    if (evaluations.Any())
                    {
                        var result = new DefenseResultResponse
                        {
                            ProjectDefenseId = defense.ProjectDefenseId,
                            ProjectTitle = defense.Project?.Title ?? "Unknown",
                            GroupName = defense.Group?.GroupName ?? "Unknown",
                            DefenseType = defense.DefenseType,
                            ScheduledDate = defense.ScheduledDate,
                            Status = defense.Status,
                            EvaluatorScores = evaluations.Select(e => new EvaluatorScoreInfo
                            {
                                EvaluatorName = e.Evaluator != null ? $"{e.Evaluator.FirstName} {e.Evaluator.LastName}" : "Unknown",
                                PresentationScore = e.PresentationScore,
                                TechnicalScore = e.TechnicalScore,
                                QaScore = e.QaScore,
                                WeightedScore = e.WeightedScore,
                                Grade = e.FinalGrade,
                                Comments = e.Comments
                            }).ToList(),
                            AveragePresentationScore = evaluations.Average(e => e.PresentationScore),
                            AverageTechnicalScore = evaluations.Average(e => e.TechnicalScore),
                            AverageQaScore = evaluations.Average(e => e.QaScore),
                            OverallWeightedScore = evaluations.Average(e => e.WeightedScore)
                        };

                        result.FinalGrade = GetGrade(result.OverallWeightedScore);
                        results.Add(result);
                    }
                }

                return Ok(results);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching defense results", error = ex.Message });
            }
        }

        // GET: api/projectdefense/student/{studentId}
        [HttpGet("student/{studentId}")]
        public async Task<ActionResult<List<ProjectDefenseResponse>>> GetStudentDefenses(int studentId)
        {
            try
            {
                // Get student's group
                var groupMember = await _context.GroupMembers
                    .FirstOrDefaultAsync(gm => gm.StudentId == studentId);

                if (groupMember == null)
                {
                    return Ok(new List<ProjectDefenseResponse>()); // Student not in a group
                }

                // Get defenses for the student's group
                var defenses = await _context.ProjectDefenses
                    .Include(d => d.Project)
                    .Include(d => d.Group)
                    .Include(d => d.Evaluators)
                        .ThenInclude(e => e.Evaluator)
                    .Where(d => d.GroupId == groupMember.GroupId)
                    .OrderBy(d => d.ScheduledDate)
                    .ToListAsync();

                var responses = new List<ProjectDefenseResponse>();
                foreach (var defense in defenses)
                {
                    responses.Add(await MapToResponse(defense));
                }

                return Ok(responses);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching student defenses", error = ex.Message });
            }
        }

        // GET: api/projectdefense/evaluator/{evaluatorId}
        [HttpGet("evaluator/{evaluatorId}")]
        public async Task<ActionResult<List<ProjectDefenseResponse>>> GetEvaluatorDefenses(int evaluatorId)
        {
            try
            {
                // Get defense IDs assigned to this evaluator from EvaluationCommitteeMembers
                var defenseIds = await _context.EvaluationCommitteeMembers
                    .Where(e => e.EvaluatorId == evaluatorId && e.ProjectDefenseId != null)
                    .Select(e => e.ProjectDefenseId!.Value)
                    .ToListAsync();

                // Get the defenses
                var defenses = await _context.ProjectDefenses
                    .Include(d => d.Project)
                    .Include(d => d.Group)
                    .Include(d => d.Evaluators)
                        .ThenInclude(e => e.Evaluator)
                    .Where(d => defenseIds.Contains(d.ProjectDefenseId))
                    .OrderBy(d => d.ScheduledDate)
                    .ToListAsync();

                var responses = new List<ProjectDefenseResponse>();
                foreach (var defense in defenses)
                {
                    responses.Add(await MapToResponse(defense));
                }

                return Ok(responses);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching evaluator defenses", error = ex.Message });
            }
        }

        // DELETE: api/projectdefense/{id}
        [HttpDelete("{id}")]
        public async Task<ActionResult> CancelDefense(int id)
        {
            try
            {
                var defense = await _context.ProjectDefenses.FindAsync(id);

                if (defense == null)
                {
                    return NotFound(new { message = "Defense not found" });
                }

                if (defense.Status == "Completed")
                {
                    return BadRequest(new { message = "Cannot cancel a completed defense" });
                }

                defense.Status = "Cancelled";
                await _context.SaveChangesAsync();

                return Ok(new { message = "Defense cancelled successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error cancelling defense", error = ex.Message });
            }
        }

        private async Task<ProjectDefenseResponse> MapToResponse(ProjectDefense defense)
        {
            // Reload navigation properties if needed
            if (defense.Project == null || defense.Group == null)
            {
                await _context.Entry(defense).Reference(d => d.Project).LoadAsync();
                await _context.Entry(defense).Reference(d => d.Group).LoadAsync();
            }

            // Load evaluators if not already loaded
            if (defense.Evaluators == null || !defense.Evaluators.Any())
            {
                await _context.Entry(defense).Collection(d => d.Evaluators).LoadAsync();
                foreach (var evaluator in defense.Evaluators)
                {
                    await _context.Entry(evaluator).Reference(e => e.Evaluator).LoadAsync();
                }
            }

            var evaluatorInfos = defense.Evaluators?.Select(e => new EvaluatorInfo
            {
                EvaluatorId = e.EvaluatorId,
                EvaluatorName = e.Evaluator != null ? $"{e.Evaluator.FirstName} {e.Evaluator.LastName}" : "Unknown",
                Role = e.Role
            }).ToList() ?? new List<EvaluatorInfo>();

            return new ProjectDefenseResponse
            {
                ProjectDefenseId = defense.ProjectDefenseId,
                ProjectId = defense.ProjectId,
                ProjectTitle = defense.Project?.Title ?? "Unknown",
                GroupId = defense.GroupId,
                GroupName = defense.Group?.GroupName ?? "Unknown",
                DefenseType = defense.DefenseType,
                ScheduledDate = defense.ScheduledDate,
                ScheduledTime = defense.ScheduledTime,
                MeetingType = defense.MeetingType,
                PhysicalLocation = defense.PhysicalLocation,
                OnlineMeetingLink = defense.OnlineMeetingLink,
                Status = defense.Status,
                ApprovedEntriesAtScheduling = defense.ApprovedEntriesAtScheduling,
                CreatedDate = defense.CreatedDate,
                CompletedDate = defense.CompletedDate,
                Evaluators = evaluatorInfos
            };
        }
    }
}
