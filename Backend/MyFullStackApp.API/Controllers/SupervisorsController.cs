using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SupervisorsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public SupervisorsController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/supervisors
        [HttpGet]
        public async Task<ActionResult<List<SupervisorResponse>>> GetAllSupervisors()
        {
            var supervisors = await _context.Supervisors
                .Include(s => s.User)
                .Select(s => new SupervisorResponse
                {
                    Id = s.Id,
                    EmployeeId = s.EmployeeId,
                    Name = s.User.FirstName + " " + s.User.LastName,
                    Department = s.Department,
                    Specialization = s.Specialization
                })
                .ToListAsync();

            return Ok(supervisors);
        }

        // GET: api/supervisors/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<SupervisorResponse>> GetSupervisor(int id)
        {
            var supervisor = await _context.Supervisors
                .Include(s => s.User)
                .Where(s => s.Id == id)
                .Select(s => new SupervisorResponse
                {
                    Id = s.Id,
                    EmployeeId = s.EmployeeId,
                    Name = s.User.FirstName + " " + s.User.LastName,
                    Department = s.Department,
                    Specialization = s.Specialization
                })
                .FirstOrDefaultAsync();

            if (supervisor == null)
                return NotFound();

            return Ok(supervisor);
        }

        // GET: api/supervisors/by-user/{userId}
        [HttpGet("by-user/{userId}")]
        public async Task<ActionResult<SupervisorResponse>> GetSupervisorByUserId(int userId)
        {
            var supervisor = await _context.Supervisors
                .Include(s => s.User)
                .Where(s => s.UserId == userId)
                .Select(s => new SupervisorResponse
                {
                    Id = s.Id,
                    EmployeeId = s.EmployeeId,
                    Name = s.User.FirstName + " " + s.User.LastName,
                    Department = s.Department,
                    Specialization = s.Specialization
                })
                .FirstOrDefaultAsync();

            if (supervisor == null)
                return NotFound(new { message = "Supervisor not found for this user" });

            return Ok(supervisor);
        }

        // GET: api/supervisors/{supervisorId}/students
        [HttpGet("{supervisorId}/students")]
        public async Task<ActionResult<List<StudentResponse>>> GetSupervisorStudents(int supervisorId)
        {
            try
            {
                // Get all projects where this supervisor is assigned
                var projects = await _context.FYPProjects
                    .Where(p => p.SupervisorId == supervisorId && p.GroupId != null)
                    .Select(p => p.GroupId)
                    .Distinct()
                    .ToListAsync();

                if (!projects.Any())
                {
                    return Ok(new List<StudentResponse>());
                }

                // Get all students from those groups
                var students = await _context.GroupMembers
                    .Where(gm => projects.Contains(gm.GroupId))
                    .Include(gm => gm.Student)
                        .ThenInclude(s => s.User)
                    .Include(gm => gm.Group)
                    .Select(gm => new StudentResponse
                    {
                        Id = gm.Student.User.Id,
                        Name = gm.Student.User.FirstName + " " + gm.Student.User.LastName,
                        Email = gm.Student.User.Email,
                        RollNumber = gm.Student.Id.ToString(),
                        GroupName = gm.Group.GroupName,
                        GroupId = gm.GroupId
                    })
                    .Distinct()
                    .ToListAsync();

                return Ok(students);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching students", error = ex.Message });
            }
        }
    }
}
