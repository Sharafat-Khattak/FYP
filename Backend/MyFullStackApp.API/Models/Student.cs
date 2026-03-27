namespace MyFullStackApp.API.Models
{
    public class Student
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string StudentId { get; set; } = string.Empty;
        public string Program { get; set; } = string.Empty;
        public int Year { get; set; }
        public string? PhoneNumber { get; set; }

        // Navigation properties
        public User User { get; set; } = null!;
        public ICollection<FYPProject> Projects { get; set; } = new List<FYPProject>();
    }
}
