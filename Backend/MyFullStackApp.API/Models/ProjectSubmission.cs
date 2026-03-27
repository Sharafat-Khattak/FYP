namespace MyFullStackApp.API.Models
{
    public class ProjectSubmission
    {
        public int Id { get; set; }
        public int ProjectId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? FilePath { get; set; }
        public DateTime SubmittedAt { get; set; } = DateTime.UtcNow;
        public string? Feedback { get; set; }
        public decimal? Score { get; set; }

        // Navigation properties
        public FYPProject Project { get; set; } = null!;
    }
}
