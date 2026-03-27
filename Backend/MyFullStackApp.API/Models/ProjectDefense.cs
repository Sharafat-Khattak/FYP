namespace MyFullStackApp.API.Models
{
    public class ProjectDefense
    {
        public int ProjectDefenseId { get; set; }
        public int ProjectId { get; set; }
        public int GroupId { get; set; }
        public string DefenseType { get; set; } = string.Empty; // "Initial", "Mid", "Final"
        public DateTime ScheduledDate { get; set; }
        public string ScheduledTime { get; set; } = string.Empty; // e.g., "10:00 AM"
        public string MeetingType { get; set; } = string.Empty; // "Physical" or "Online"
        public string? PhysicalLocation { get; set; }
        public string? OnlineMeetingLink { get; set; }
        public string Status { get; set; } = "Scheduled"; // "Scheduled", "Completed", "Cancelled"
        public int ApprovedEntriesAtScheduling { get; set; }
        public int CoordinatorId { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? CompletedDate { get; set; }

        // Navigation properties
        public FYPProject? Project { get; set; }
        public FYPGroup? Group { get; set; }
        public ICollection<EvaluationCommitteeMember> Evaluators { get; set; } = new List<EvaluationCommitteeMember>();
    }
}
