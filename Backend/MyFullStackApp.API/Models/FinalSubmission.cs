namespace MyFullStackApp.API.Models
{
    public class FinalSubmission
    {
        public int SubmissionId { get; set; }
        public int ProjectId { get; set; }
        public DateTime SubmissionDate { get; set; }
        public DateTime Deadline { get; set; }
        public string? DocumentationPath { get; set; }
        public string? PresentationPath { get; set; }
        public string? SourceCodePath { get; set; }
        public string Status { get; set; } = "Pending"; // Pending, Submitted, Verified, Approved
        public bool MetDeadline { get; set; }
        
        // Navigation properties
        public FYPProject? Project { get; set; }
    }
}
