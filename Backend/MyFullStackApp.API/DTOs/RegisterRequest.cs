namespace MyFullStackApp.API.DTOs
{
    public class RegisterRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        
        // Student-specific fields
        public string? StudentId { get; set; }
        public string? Program { get; set; }
        public int? Year { get; set; }
        
        // Supervisor-specific fields
        public string? EmployeeId { get; set; }
        public string? Department { get; set; }
        public string? Specialization { get; set; }
    }
}
