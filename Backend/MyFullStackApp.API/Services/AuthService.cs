using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using BCrypt.Net;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Services
{
    public class AuthService : IAuthService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthService(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public async Task<LoginResponse?> LoginAsync(LoginRequest request)
        {
            // Find user by email
            var user = await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .Include(u => u.Student)
                .Include(u => u.Supervisor)
                .FirstOrDefaultAsync(u => u.Email == request.Email);

            if (user == null || !user.IsActive)
                return null;

            // Verify password
            if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                return null;

            // Check if user has the requested role
            var hasRole = user.UserRoles.Any(ur => ur.Role.Name.Equals(request.Role, StringComparison.OrdinalIgnoreCase));
            if (!hasRole)
                return null;

            // Update last login
            user.LastLoginAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            // Generate JWT token
            var token = GenerateJwtToken(user);

            // Build user info
            var userInfo = new UserInfo
            {
                Id = user.Id,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList()
            };

            // Add role-specific info
            if (user.Student != null)
            {
                userInfo.StudentInfo = new StudentInfo
                {
                    Id = user.Student.Id,
                    StudentId = user.Student.StudentId,
                    Program = user.Student.Program,
                    Year = user.Student.Year
                };
            }

            if (user.Supervisor != null)
            {
                userInfo.SupervisorInfo = new SupervisorInfo
                {
                    Id = user.Supervisor.Id,
                    EmployeeId = user.Supervisor.EmployeeId,
                    Department = user.Supervisor.Department,
                    Specialization = user.Supervisor.Specialization
                };
            }

            return new LoginResponse
            {
                Token = token,
                User = userInfo
            };
        }

        public async Task<LoginResponse?> RegisterAsync(RegisterRequest request)
        {
            // Check if user already exists
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
                return null;

            // Find role
            var normalizedRole = (request.Role ?? string.Empty).Trim().ToLower();
            var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name.ToLower() == normalizedRole);
            if (role == null)
                return null;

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

            // Assign role
            var userRole = new UserRole
            {
                UserId = user.Id,
                RoleId = role.Id,
                AssignedAt = DateTime.UtcNow
            };
            _context.UserRoles.Add(userRole);

            // Create role-specific profile
            if (request.Role.Equals("Student", StringComparison.OrdinalIgnoreCase) && !string.IsNullOrEmpty(request.StudentId))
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
            else if (request.Role.Equals("Supervisor", StringComparison.OrdinalIgnoreCase) && !string.IsNullOrEmpty(request.EmployeeId))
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

            // Return login response
            return await LoginAsync(new LoginRequest
            {
                Email = request.Email,
                Password = request.Password,
                Role = request.Role
            });
        }

        public async Task<UserInfo?> GetUserByIdAsync(int userId)
        {
            var user = await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .Include(u => u.Student)
                .Include(u => u.Supervisor)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
                return null;

            var userInfo = new UserInfo
            {
                Id = user.Id,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Roles = user.UserRoles.Select(ur => ur.Role.Name).ToList()
            };

            if (user.Student != null)
            {
                userInfo.StudentInfo = new StudentInfo
                {
                    Id = user.Student.Id,
                    StudentId = user.Student.StudentId,
                    Program = user.Student.Program,
                    Year = user.Student.Year
                };
            }

            if (user.Supervisor != null)
            {
                userInfo.SupervisorInfo = new SupervisorInfo
                {
                    Id = user.Supervisor.Id,
                    EmployeeId = user.Supervisor.EmployeeId,
                    Department = user.Supervisor.Department,
                    Specialization = user.Supervisor.Specialization
                };
            }

            return userInfo;
        }

        private string GenerateJwtToken(User user)
        {
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var secretKey = jwtSettings["SecretKey"] ?? throw new InvalidOperationException("JWT SecretKey not configured");
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Name, $"{user.FirstName} {user.LastName}")
            };

            // Add roles as claims
            foreach (var userRole in user.UserRoles)
            {
                claims.Add(new Claim(ClaimTypes.Role, userRole.Role.Name));
            }

            var token = new JwtSecurityToken(
                issuer: jwtSettings["Issuer"],
                audience: jwtSettings["Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(Convert.ToDouble(jwtSettings["ExpirationHours"] ?? "24")),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
