namespace MyFullStackApp.API.DTOs
{
    public class LoginResponse
    {
        public string Token { get; set; } = string.Empty;
        public UserInfo User { get; set; } = null!;
    }

    public class UserInfo
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public List<string> Roles { get; set; } = new List<string>();
        public StudentInfo? StudentInfo { get; set; }
        public SupervisorInfo? SupervisorInfo { get; set; }
    }

    public class StudentInfo
    {
        public int Id { get; set; } // Student.Id from Students table
        public string StudentId { get; set; } = string.Empty;
        public string Program { get; set; } = string.Empty;
        public int Year { get; set; }
    }

    public class SupervisorInfo
    {
        public int Id { get; set; } // Supervisor.Id from Supervisors table
        public string EmployeeId { get; set; } = string.Empty;
        public string Department { get; set; } = string.Empty;
        public string? Specialization { get; set; }
    }
}
