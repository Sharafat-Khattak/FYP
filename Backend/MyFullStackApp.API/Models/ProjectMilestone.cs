namespace MyFullStackApp.API.Models
{
    public class ProjectMilestone
    {
        public int Id { get; set; }
        public int ProjectId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime DueDate { get; set; }
        public bool IsCompleted { get; set; } = false;
        public DateTime? CompletedAt { get; set; }

        // Navigation properties
        public FYPProject Project { get; set; } = null!;
    }
}
