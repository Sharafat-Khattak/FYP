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
    public class ProjectsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public ProjectsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/projects/all (Coordinator)
        [HttpGet("all")]
        public async Task<ActionResult<List<ProjectResponse>>> GetAllProjects()
        {
            try
            {
                var projects = await _context.FYPProjects
                    .Include(p => p.Student).ThenInclude(s => s.User)
                    .Include(p => p.Supervisor).ThenInclude(s => s.User)
                    .Include(p => p.Group)
                    .OrderByDescending(p => p.CreatedAt)
                    .ToListAsync();

                var response = projects.Select(p => new ProjectResponse
                {
                    Id = p.Id,
                    Title = p.Title,
                    Description = p.Description,
                    StudentId = p.StudentId,
                    StudentName = p.Student?.User != null 
                        ? $"{p.Student.User.FirstName} {p.Student.User.LastName}" 
                        : "Unknown",
                    SupervisorId = p.SupervisorId,
                    SupervisorName = p.Supervisor?.User != null 
                        ? $"{p.Supervisor.User.FirstName} {p.Supervisor.User.LastName}" 
                        : "Unknown",
                    GroupId = p.GroupId,
                    GroupName = p.Group?.GroupName,
                    ProposalId = p.ProposalId,
                    Status = p.Status,
                    StartDate = p.StartDate,
                    EndDate = p.EndDate,
                    Grade = p.Grade,
                    CreatedAt = p.CreatedAt
                }).ToList();

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching projects", details = ex.Message });
            }
        }

        // GET: api/projects/my-project (Student)
        [HttpGet("my-project")]
        public async Task<ActionResult<ProjectResponse>> GetMyProject()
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

                // Find student's group
                var groupMember = await _context.GroupMembers
                    .FirstOrDefaultAsync(gm => gm.StudentId == student.Id);

                var project = await _context.FYPProjects
                    .Include(p => p.Student).ThenInclude(s => s.User)
                    .Include(p => p.Supervisor).ThenInclude(s => s.User)
                    .Include(p => p.Group)
                    .Where(p => p.StudentId == student.Id || 
                               (groupMember != null && p.GroupId == groupMember.GroupId))
                    .FirstOrDefaultAsync();

                if (project == null)
                {
                    return NotFound(new { message = "No project found" });
                }

                var response = new ProjectResponse
                {
                    Id = project.Id,
                    Title = project.Title,
                    Description = project.Description,
                    StudentId = project.StudentId,
                    StudentName = project.Student?.User != null 
                        ? $"{project.Student.User.FirstName} {project.Student.User.LastName}" 
                        : "Unknown",
                    SupervisorId = project.SupervisorId,
                    SupervisorName = project.Supervisor?.User != null 
                        ? $"{project.Supervisor.User.FirstName} {project.Supervisor.User.LastName}" 
                        : "Unknown",
                    GroupId = project.GroupId,
                    GroupName = project.Group?.GroupName,
                    ProposalId = project.ProposalId,
                    Status = project.Status,
                    StartDate = project.StartDate,
                    EndDate = project.EndDate,
                    Grade = project.Grade,
                    CreatedAt = project.CreatedAt
                };

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching project", details = ex.Message });
            }
        }

        // GET: api/projects/supervisor/{supervisorId}
        [HttpGet("supervisor/{supervisorId}")]
        public async Task<ActionResult<List<ProjectResponse>>> GetSupervisorProjects(int supervisorId)
        {
            try
            {
                var projects = await _context.FYPProjects
                    .Include(p => p.Student).ThenInclude(s => s.User)
                    .Include(p => p.Supervisor).ThenInclude(s => s.User)
                    .Include(p => p.Group)
                    .Where(p => p.SupervisorId == supervisorId)
                    .OrderByDescending(p => p.CreatedAt)
                    .ToListAsync();

                var response = projects.Select(p => new ProjectResponse
                {
                    Id = p.Id,
                    Title = p.Title,
                    Description = p.Description,
                    StudentId = p.StudentId,
                    StudentName = p.Student?.User != null 
                        ? $"{p.Student.User.FirstName} {p.Student.User.LastName}" 
                        : "Unknown",
                    SupervisorId = p.SupervisorId,
                    SupervisorName = p.Supervisor?.User != null 
                        ? $"{p.Supervisor.User.FirstName} {p.Supervisor.User.LastName}" 
                        : "Unknown",
                    GroupId = p.GroupId,
                    GroupName = p.Group?.GroupName,
                    ProposalId = p.ProposalId,
                    Status = p.Status,
                    StartDate = p.StartDate,
                    EndDate = p.EndDate,
                    Grade = p.Grade,
                    CreatedAt = p.CreatedAt
                }).ToList();

                return Ok(response);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching supervisor projects", details = ex.Message });
            }
        }
    }
}
