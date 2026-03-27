using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using System.Security.Claims;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public DashboardController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/dashboard/student
        [HttpGet("student")]
        public async Task<ActionResult<StudentDashboardResponse>> GetStudentDashboard()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(new { message = "User not authenticated" });
                }

                var student = await _context.Students.FirstOrDefaultAsync(s => s.UserId == userId);
                if (student == null)
                {
                    return NotFound(new { message = "Student record not found" });
                }

                var response = new StudentDashboardResponse();

                // Get student's group
                var groupMember = await _context.GroupMembers
                    .Include(gm => gm.Group)
                    .FirstOrDefaultAsync(gm => gm.StudentId == student.Id);

                // Get project information
                var project = await _context.FYPProjects
                    .Include(p => p.Supervisor).ThenInclude(s => s.User)
                    .Include(p => p.Group)
                    .Where(p => p.StudentId == student.Id || 
                               (groupMember != null && p.GroupId == groupMember.GroupId))
                    .FirstOrDefaultAsync();

                if (project != null)
                {
                    // Calculate progress based on logbook entries
                    var totalLogbookEntries = await _context.LogbookEntries
                        .Where(l => l.StudentId == student.Id || 
                                   (groupMember != null && l.GroupId == groupMember.GroupId))
                        .CountAsync();

                    var approvedLogbookEntries = await _context.LogbookEntries
                        .Where(l => (l.StudentId == student.Id || 
                                    (groupMember != null && l.GroupId == groupMember.GroupId)) &&
                                    l.SupervisorApproved == true)
                        .CountAsync();

                    int progress = totalLogbookEntries > 0 
                        ? (int)((approvedLogbookEntries / (double)totalLogbookEntries) * 100) 
                        : 0;

                    response.Project = new ProjectInfo
                    {
                        Id = project.Id,
                        Title = project.Title,
                        Description = project.Description ?? string.Empty,
                        Status = project.Status,
                        Progress = progress,
                        SupervisorName = project.Supervisor?.User != null 
                            ? $"{project.Supervisor.User.FirstName} {project.Supervisor.User.LastName}" 
                            : "Not assigned",
                        StartDate = project.StartDate,
                        Grade = project.Grade?.ToString(),
                        GroupName = project.Group?.GroupName
                    };
                }

                // Get logbook statistics
                var logbookEntries = await _context.LogbookEntries
                    .Where(l => l.StudentId == student.Id || 
                               (groupMember != null && l.GroupId == groupMember.GroupId))
                    .ToListAsync();

                response.Logbook = new LogbookStats
                {
                    TotalEntries = logbookEntries.Count,
                    ApprovedEntries = logbookEntries.Count(l => l.SupervisorApproved == true),
                    PendingEntries = logbookEntries.Count(l => l.SupervisorApproved == false || l.SupervisorApproved == null)
                };

                // Get proposal statistics
                var proposals = await _context.Proposals
                    .Where(p => p.StudentId == student.Id)
                    .OrderByDescending(p => p.SubmissionDate)
                    .ToListAsync();

                response.Proposal = new ProposalStats
                {
                    TotalProposals = proposals.Count,
                    LatestStatus = proposals.FirstOrDefault()?.Status
                };

                // Get defense statistics
                var defenses = await _context.ProjectDefenses
                    .Where(d => groupMember != null && d.GroupId == groupMember.GroupId)
                    .ToListAsync();

                response.Defense = new DefenseStats
                {
                    ScheduledDefenses = defenses.Count(d => d.Status == "Scheduled"),
                    CompletedDefenses = defenses.Count(d => d.Status == "Completed")
                };

                // Total submissions (logbook + proposals)
                response.TotalSubmissions = response.Logbook.TotalEntries + response.Proposal.TotalProposals;

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching dashboard data", error = ex.Message });
            }
        }

        // GET: api/dashboard/supervisor
        [HttpGet("supervisor")]
        public async Task<ActionResult<SupervisorDashboardResponse>> GetSupervisorDashboard()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(new { message = "User not authenticated" });
                }

                var supervisor = await _context.Supervisors.FirstOrDefaultAsync(s => s.UserId == userId);
                if (supervisor == null)
                {
                    return NotFound(new { message = "Supervisor record not found" });
                }

                var response = new SupervisorDashboardResponse();

                // Get all projects supervised by this supervisor
                var projects = await _context.FYPProjects
                    .Include(p => p.Student).ThenInclude(s => s.User)
                    .Include(p => p.Group)
                    .Where(p => p.SupervisorId == supervisor.Id)
                    .ToListAsync();

                response.TotalProjects = projects.Count;

                // Get unique students from projects
                var studentIds = projects.Select(p => p.StudentId).Distinct().ToList();
                response.TotalStudents = studentIds.Count;

                // Get pending logbook approvals
                response.PendingLogbookApprovals = await _context.LogbookEntries
                    .Where(l => l.SupervisorId == supervisor.Id && 
                               l.SupervisorAvailable == true &&
                               l.SupervisorApproved == false)
                    .CountAsync();

                // Get pending proposal reviews
                response.PendingProposalReviews = await _context.Proposals
                    .Where(p => p.SupervisorId == supervisor.Id && 
                               (p.Status == "Submitted" || p.Status == "RevisionRequested"))
                    .CountAsync();

                // Calculate average progress from logbook entries
                var allLogbookEntries = await _context.LogbookEntries
                    .Where(l => l.SupervisorId == supervisor.Id)
                    .ToListAsync();

                if (allLogbookEntries.Any())
                {
                    var approvedCount = allLogbookEntries.Count(l => l.SupervisorApproved == true);
                    response.AverageProgress = (int)((approvedCount / (double)allLogbookEntries.Count) * 100);
                }

                // Get recent projects with progress
                response.RecentProjects = projects.Take(5).Select(p => new SupervisedProjectInfo
                {
                    ProjectId = p.Id,
                    Title = p.Title,
                    StudentName = p.Student?.User != null 
                        ? $"{p.Student.User.FirstName} {p.Student.User.LastName}" 
                        : "Unknown",
                    Status = p.Status,
                    Progress = CalculateProjectProgress(p.Id, _context).Result,
                    GroupName = p.Group?.GroupName
                }).ToList();

                // Get pending reviews (logbook + proposals)
                var pendingLogbooks = await _context.LogbookEntries
                    .Include(l => l.Student).ThenInclude(s => s.User)
                    .Where(l => l.SupervisorId == supervisor.Id && 
                               l.SupervisorAvailable == true &&
                               l.SupervisorApproved == false)
                    .OrderByDescending(l => l.MeetingDate)
                    .Take(5)
                    .ToListAsync();

                response.PendingReviews.AddRange(pendingLogbooks.Select(l => new PendingReviewInfo
                {
                    Id = l.LogbookId,
                    Type = "Logbook",
                    StudentName = l.Student?.User != null 
                        ? $"{l.Student.User.FirstName} {l.Student.User.LastName}" 
                        : "Unknown",
                    Title = $"Logbook Entry - {l.MeetingDate.ToString("MMM dd, yyyy")}",
                    SubmittedDate = l.MeetingDate
                }));

                var pendingProposals = await _context.Proposals
                    .Include(p => p.Student).ThenInclude(s => s.User)
                    .Where(p => p.SupervisorId == supervisor.Id && 
                               (p.Status == "Submitted" || p.Status == "RevisionRequested"))
                    .OrderByDescending(p => p.SubmissionDate)
                    .Take(5)
                    .ToListAsync();

                response.PendingReviews.AddRange(pendingProposals.Select(p => new PendingReviewInfo
                {
                    Id = p.ProposalId,
                    Type = "Proposal",
                    StudentName = p.Student?.User != null 
                        ? $"{p.Student.User.FirstName} {p.Student.User.LastName}" 
                        : "Unknown",
                    Title = p.Title,
                    SubmittedDate = p.SubmissionDate
                }));

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching supervisor dashboard data", error = ex.Message });
            }
        }

        // GET: api/dashboard/coordinator
        [HttpGet("coordinator")]
        public async Task<ActionResult<CoordinatorDashboardResponse>> GetCoordinatorDashboard()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
                {
                    return Unauthorized(new { message = "User not authenticated" });
                }

                var response = new CoordinatorDashboardResponse();

                // Get all projects with related data
                var projects = await _context.FYPProjects
                    .Include(p => p.Student).ThenInclude(s => s.User)
                    .Include(p => p.Supervisor).ThenInclude(s => s.User)
                    .Include(p => p.Group)
                    .ToListAsync();

                response.TotalProjects = projects.Count;
                response.InProgressProjects = projects.Count(p => p.Status == "InProgress" || p.Status == "In Progress");
                response.CompletedProjects = projects.Count(p => p.Status == "Completed");

                // Calculate average progress
                if (projects.Any())
                {
                    var progressValues = new List<int>();
                    foreach (var project in projects)
                    {
                        var progress = await CalculateProjectProgress(project.Id, _context);
                        progressValues.Add(progress);
                    }
                    response.AverageProgress = progressValues.Any() ? (int)progressValues.Average() : 0;
                }

                // Map all projects
                response.AllProjects = projects.Select(p => new CoordinatorProjectInfo
                {
                    Id = p.Id,
                    Title = p.Title,
                    StudentName = p.Student?.User != null 
                        ? $"{p.Student.User.FirstName} {p.Student.User.LastName}" 
                        : "Unknown",
                    SupervisorName = p.Supervisor?.User != null 
                        ? $"{p.Supervisor.User.FirstName} {p.Supervisor.User.LastName}" 
                        : "Not assigned",
                    Status = p.Status,
                    Progress = CalculateProjectProgress(p.Id, _context).Result,
                    GroupName = p.Group?.GroupName
                }).ToList();

                // Get supervisor workload
                var supervisors = await _context.Supervisors
                    .Include(s => s.User)
                    .ToListAsync();

                foreach (var supervisor in supervisors)
                {
                    var studentCount = await _context.FYPProjects
                        .Where(p => p.SupervisorId == supervisor.Id)
                        .Select(p => p.StudentId)
                        .Distinct()
                        .CountAsync();

                    response.SupervisorWorkload.Add(new SupervisorWorkloadInfo
                    {
                        Id = supervisor.Id,
                        Name = supervisor.User != null 
                            ? $"{supervisor.User.FirstName} {supervisor.User.LastName}" 
                            : "Unknown",
                        CurrentStudents = studentCount,
                        MaxCapacity = supervisor.MaxProjects
                    });
                }

                // Project status distribution
                response.StatusDistribution = new ProjectStatusDistribution
                {
                    InProgress = response.InProgressProjects,
                    Completed = response.CompletedProjects,
                    NotStarted = projects.Count(p => p.Status == "NotStarted" || p.Status == "Not Started")
                };

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching coordinator dashboard data", error = ex.Message });
            }
        }

        private async Task<int> CalculateProjectProgress(int projectId, ApplicationDbContext context)
        {
            var logbookEntries = await context.LogbookEntries
                .Where(l => l.ProjectId == projectId)
                .ToListAsync();

            if (!logbookEntries.Any()) return 0;

            var approvedCount = logbookEntries.Count(l => l.SupervisorApproved == true);
            return (int)((approvedCount / (double)logbookEntries.Count) * 100);
        }
    }
}
