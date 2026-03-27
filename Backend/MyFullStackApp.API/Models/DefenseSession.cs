namespace MyFullStackApp.API.Models
{
    public class DefenseSession
    {
        public int DefenseId { get; set; }
        public int ProjectId { get; set; }
        public string DefenseType { get; set; } = string.Empty; // Mid, Final
        public DateTime ScheduledDate { get; set; }
        public string? Location { get; set; }
        public string Status { get; set; } = "Scheduled"; // Scheduled, Completed, Cancelled, Rescheduled
        public int? MeetingCountAtScheduling { get; set; }
        public DateTime CreatedDate { get; set; }
        public int? CoordinatorId { get; set; }
        
        // Navigation properties
        public FYPProject? Project { get; set; }
        public ICollection<EvaluationCommitteeMember> CommitteeMembers { get; set; } = new List<EvaluationCommitteeMember>();
        public ICollection<Evaluation> Evaluations { get; set; } = new List<Evaluation>();
    }
}
