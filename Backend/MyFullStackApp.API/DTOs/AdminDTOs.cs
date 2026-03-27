namespace MyFullStackApp.API.DTOs
{
    // Request DTOs
    public class CreateUserRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public List<string> Roles { get; set; } = new();
        
        // Student-specific fields
        public string? StudentId { get; set; }
        public string? Program { get; set; }
        public int? Year { get; set; }
        
        // Supervisor-specific fields
        public string? EmployeeId { get; set; }
        public string? Department { get; set; }
        public string? Specialization { get; set; }
    }

    public class UpdateUserRequest
    {
        public string? Email { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public bool? IsActive { get; set; }
        public List<string>? Roles { get; set; }
    }

    // Response DTOs
    public class UserListItemDTO
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string FullName => $"{FirstName} {LastName}";
        public List<string> Roles { get; set; } = new();
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? LastLoginAt { get; set; }
    }

    public class UserDetailDTO
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public List<string> Roles { get; set; } = new();
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? LastLoginAt { get; set; }
        
        // Student info if applicable
        public StudentInfo? StudentInfo { get; set; }
        
        // Supervisor info if applicable
        public SupervisorInfo? SupervisorInfo { get; set; }
    }

    public class SystemStatsDTO
    {
        public int TotalUsers { get; set; }
        public int ActiveUsers { get; set; }
        public int TotalStudents { get; set; }
        public int TotalSupervisors { get; set; }
        public int TotalProjects { get; set; }
        public int ActiveProjects { get; set; }
        public List<RecentActivityDTO> RecentActivities { get; set; } = new();
    }

    public class RecentActivityDTO
    {
        public int Id { get; set; }
        public string Action { get; set; } = string.Empty;
        public string UserName { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; }
        public string TimeAgo { get; set; } = string.Empty;
    }
}
