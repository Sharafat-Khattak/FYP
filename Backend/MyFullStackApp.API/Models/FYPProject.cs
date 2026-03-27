namespace MyFullStackApp.API.Models
{
    public class FYPProject
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int StudentId { get; set; }
        public int SupervisorId { get; set; }
        public int? GroupId { get; set; }
        public int? ProposalId { get; set; }
        public string Status { get; set; } = "Pending"; // Pending, InProgress, Completed, Cancelled
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public decimal? Grade { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public Student Student { get; set; } = null!;
        public Supervisor Supervisor { get; set; } = null!;
        public FYPGroup? Group { get; set; }
        public Proposal? Proposal { get; set; }
        public ICollection<ProjectSubmission> Submissions { get; set; } = new List<ProjectSubmission>();
        public ICollection<ProjectMilestone> Milestones { get; set; } = new List<ProjectMilestone>();
    }
}
