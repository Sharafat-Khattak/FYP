using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;
using BCrypt.Net;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public AdminController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/admin/users
        [HttpGet("users")]
        public async Task<ActionResult<List<UserListItemDTO>>> GetAllUsers()
        {
            var users = await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .OrderByDescending(u => u.CreatedAt)
                .Select(u => new UserListItemDTO
                {
                    Id = u.Id,
                    Email = u.Email,
                    FirstName = u.FirstName,
                    LastName = u.LastName,
                    Roles = u.UserRoles.Select(ur => ur.Role.Name).ToList(),
                    IsActive = u.IsActive,
                    CreatedAt = u.CreatedAt,
                    LastLoginAt = u.LastLoginAt
                })
                .ToListAsync();

            return Ok(users);
        }

        // GET: api/admin/users/{id}
        [HttpGet("users/{id}")]
        public async Task<ActionResult<UserDetailDTO>> GetUser(int id)
        {
            var user = await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .Include(u => u.Student)
                .Include(u => u.Supervisor)
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user == null)
                return NotFound(new { message = "User not found" });

            var userDetail = new UserDetailDTO
            {
                Id = user.Id,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList(),
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt,
                LastLoginAt = user.LastLoginAt
            };

            if (user.Student != null)
            {
                userDetail.StudentInfo = new StudentInfo
                {
                    StudentId = user.Student.StudentId,
                    Program = user.Student.Program,
                    Year = user.Student.Year
                };
            }

            if (user.Supervisor != null)
            {
                userDetail.SupervisorInfo = new SupervisorInfo
                {
                    EmployeeId = user.Supervisor.EmployeeId,
                    Department = user.Supervisor.Department,
                    Specialization = user.Supervisor.Specialization
                };
            }

            return Ok(userDetail);
        }

        // POST: api/admin/users
        [HttpPost("users")]
        public async Task<ActionResult<UserDetailDTO>> CreateUser([FromBody] CreateUserRequest request)
        {
            // Check if user already exists
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
                return BadRequest(new { message = "User with this email already exists" });

            // Create user
            var user = new User
            {
                Email = request.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                FirstName = request.FirstName,
                LastName = request.LastName,
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            // Assign roles
            foreach (var roleName in request.Roles)
            {
                var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == roleName);
                if (role != null)
                {
                    var userRole = new UserRole
                    {
                        UserId = user.Id,
                        RoleId = role.Id,
                        AssignedAt = DateTime.UtcNow
                    };
                    _context.UserRoles.Add(userRole);
                }
            }

            // Create role-specific profiles
            if (request.Roles.Contains("Student") && !string.IsNullOrEmpty(request.StudentId))
            {
                var student = new Student
                {
                    UserId = user.Id,
                    StudentId = request.StudentId,
                    Program = request.Program ?? "",
                    Year = request.Year ?? 1
                };
                _context.Students.Add(student);
            }

            if (request.Roles.Contains("Supervisor") && !string.IsNullOrEmpty(request.EmployeeId))
            {
                var supervisor = new Supervisor
                {
                    UserId = user.Id,
                    EmployeeId = request.EmployeeId,
                    Department = request.Department ?? "",
                    Specialization = request.Specialization
                };
                _context.Supervisors.Add(supervisor);
            }

            await _context.SaveChangesAsync();

            // Return created user
            return await GetUser(user.Id);
        }

        // PUT: api/admin/users/{id}
        [HttpPut("users/{id}")]
        public async Task<ActionResult<UserDetailDTO>> UpdateUser(int id, [FromBody] UpdateUserRequest request)
        {
            var user = await _context.Users
                .Include(u => u.UserRoles)
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user == null)
                return NotFound(new { message = "User not found" });

            // Update basic info
            if (!string.IsNullOrEmpty(request.Email))
            {
                // Check if email is already taken by another user
                if (await _context.Users.AnyAsync(u => u.Email == request.Email && u.Id != id))
                    return BadRequest(new { message = "Email already in use" });
                
                user.Email = request.Email;
            }

            if (!string.IsNullOrEmpty(request.FirstName))
                user.FirstName = request.FirstName;

            if (!string.IsNullOrEmpty(request.LastName))
                user.LastName = request.LastName;

            if (request.IsActive.HasValue)
                user.IsActive = request.IsActive.Value;

            // Update roles if provided
            if (request.Roles != null && request.Roles.Count > 0)
            {
                // Remove existing roles
                _context.UserRoles.RemoveRange(user.UserRoles);

                // Add new roles
                foreach (var roleName in request.Roles)
                {
                    var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == roleName);
                    if (role != null)
                    {
                        var userRole = new UserRole
                        {
                            UserId = user.Id,
                            RoleId = role.Id,
                            AssignedAt = DateTime.UtcNow
                        };
                        _context.UserRoles.Add(userRole);
                    }
                }
            }

            await _context.SaveChangesAsync();

            return await GetUser(id);
        }

        // DELETE: api/admin/users/{id}
        [HttpDelete("users/{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            var user = await _context.Users
                .Include(u => u.UserRoles)
                .Include(u => u.Student)
                .Include(u => u.Supervisor)
                .FirstOrDefaultAsync(u => u.Id == id);

            if (user == null)
                return NotFound(new { message = "User not found" });

            // Remove related entities
            if (user.Student != null)
                _context.Students.Remove(user.Student);

            if (user.Supervisor != null)
                _context.Supervisors.Remove(user.Supervisor);

            _context.UserRoles.RemoveRange(user.UserRoles);
            _context.Users.Remove(user);

            await _context.SaveChangesAsync();

            return Ok(new { message = "User deleted successfully" });
        }

        // GET: api/admin/stats
        [HttpGet("stats")]
        public async Task<ActionResult<SystemStatsDTO>> GetSystemStats()
        {
            var totalUsers = await _context.Users.CountAsync();
            var activeUsers = await _context.Users.CountAsync(u => u.IsActive);
            var totalStudents = await _context.Students.CountAsync();
            var totalSupervisors = await _context.Supervisors.CountAsync();
            var totalProjects = await _context.Proposals.CountAsync();
            var activeProjects = await _context.Proposals.CountAsync(p => p.Status == "Approved");

            // Get recent activities (last 10 user logins)
            var recentUsers = await _context.Users
                .Where(u => u.LastLoginAt != null)
                .OrderByDescending(u => u.LastLoginAt)
                .Take(10)
                .Select(u => new
                {
                    u.Id,
                    u.FirstName,
                    u.LastName,
                    LastLoginAt = u.LastLoginAt!.Value
                })
                .ToListAsync();

            var recentActivities = recentUsers.Select(u => new RecentActivityDTO
            {
                Id = u.Id,
                Action = "User logged in",
                UserName = u.FirstName + " " + u.LastName,
                Timestamp = u.LastLoginAt,
                TimeAgo = GetTimeAgo(u.LastLoginAt)
            }).ToList();

            var stats = new SystemStatsDTO
            {
                TotalUsers = totalUsers,
                ActiveUsers = activeUsers,
                TotalStudents = totalStudents,
                TotalSupervisors = totalSupervisors,
                TotalProjects = totalProjects,
                ActiveProjects = activeProjects,
                RecentActivities = recentActivities
            };

            return Ok(stats);
        }

        // GET: api/admin/roles
        [HttpGet("roles")]
        public async Task<ActionResult<List<Role>>> GetAllRoles()
        {
            var roles = await _context.Roles.ToListAsync();
            return Ok(roles);
        }

        private string GetTimeAgo(DateTime dateTime)
        {
            var timeSpan = DateTime.UtcNow - dateTime;

            if (timeSpan.TotalMinutes < 1)
                return "Just now";
            if (timeSpan.TotalMinutes < 60)
                return $"{(int)timeSpan.TotalMinutes} minutes ago";
            if (timeSpan.TotalHours < 24)
                return $"{(int)timeSpan.TotalHours} hours ago";
            if (timeSpan.TotalDays < 7)
                return $"{(int)timeSpan.TotalDays} days ago";
            if (timeSpan.TotalDays < 30)
                return $"{(int)(timeSpan.TotalDays / 7)} weeks ago";
            if (timeSpan.TotalDays < 365)
                return $"{(int)(timeSpan.TotalDays / 30)} months ago";
            
            return $"{(int)(timeSpan.TotalDays / 365)} years ago";
        }

        // GET: api/admin/supervisors
        [HttpGet("supervisors")]
        [AllowAnonymous] // Temporarily allow anonymous access for testing
        public async Task<ActionResult<List<object>>> GetAllSupervisors()
        {
            var supervisors = await _context.Supervisors
                .Include(s => s.User)
                .Include(s => s.SupervisedProjects)
                .Select(s => new
                {
                    id = s.Id,
                    firstName = s.User.FirstName,
                    lastName = s.User.LastName,
                    email = s.User.Email,
                    department = s.Department,
                    phoneNumber = (string?)null, // Not in model
                    specialization = s.Specialization,
                    maxStudents = s.MaxProjects,
                    currentStudents = s.SupervisedProjects.Count
                })
                .ToListAsync();

            return Ok(supervisors);
        }
    }
}
