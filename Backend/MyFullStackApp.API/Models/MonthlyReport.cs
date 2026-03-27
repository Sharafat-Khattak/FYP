namespace MyFullStackApp.API.Models
{
    public class MonthlyReport
    {
        public int ReportId { get; set; }
        public int ProjectId { get; set; }
        public int Month { get; set; }
        public int Year { get; set; }
        public DateTime SubmissionDate { get; set; }
        public string ReportContent { get; set; } = string.Empty;
        public string? FilePath { get; set; }
        public string? SupervisorFeedback { get; set; }
        public string Status { get; set; } = "Submitted"; // Submitted, Reviewed, Approved, RevisionRequested
        public DateTime? ReviewDate { get; set; }
        public int? SupervisorId { get; set; }
        
        // Navigation properties
        public FYPProject? Project { get; set; }
        public Supervisor? Supervisor { get; set; }
    }
}
