namespace MyFullStackApp.API.DTOs
{
    public class MonthlyReportRequest
    {
        public int ProjectId { get; set; }
        public int Month { get; set; }
        public int Year { get; set; }
        public string ReportContent { get; set; } = string.Empty;
        public string? FilePath { get; set; }
    }

    public class MonthlyReportResponse
    {
        public int ReportId { get; set; }
        public int ProjectId { get; set; }
        public string ProjectTitle { get; set; } = string.Empty;
        public int Month { get; set; }
        public int Year { get; set; }
        public DateTime SubmissionDate { get; set; }
        public string ReportContent { get; set; } = string.Empty;
        public string? FilePath { get; set; }
        public string? SupervisorFeedback { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime? ReviewDate { get; set; }
    }

    public class ReportReviewRequest
    {
        public string Feedback { get; set; } = string.Empty;
        public string Status { get; set; } = "Reviewed"; // Reviewed, Approved, RevisionRequested
    }
}
