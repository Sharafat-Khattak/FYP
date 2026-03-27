namespace MyFullStackApp.API.Models
{
    public class Supervisor
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string EmployeeId { get; set; } = string.Empty;
        public string Department { get; set; } = string.Empty;
        public string? Specialization { get; set; }
        public int MaxProjects { get; set; } = 5;

        // Navigation properties
        public User User { get; set; } = null!;
        public ICollection<FYPProject> SupervisedProjects { get; set; } = new List<FYPProject>();
    }
}
