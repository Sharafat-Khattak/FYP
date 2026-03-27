namespace MyFullStackApp.API.Models
{
    public class Proposal
    {
        public int ProposalId { get; set; }
        public int StudentId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Objectives { get; set; } = string.Empty;
        public string Methodology { get; set; } = string.Empty;
        public string? ExpectedOutcomes { get; set; }
        public string? Tools { get; set; }
        public string? DocumentPath { get; set; }  // Path to uploaded proposal document
        public DateTime SubmissionDate { get; set; }
        public string Status { get; set; } = "Draft"; // Draft, Submitted, Approved, SubmittedToCoordinator, CoordinatorApproved, Rejected, RevisionRequested, CoordinatorRejected
        public string? SupervisorComments { get; set; }
        public DateTime? ReviewDate { get; set; }
        public int? SupervisorId { get; set; }
        public int? GroupId { get; set; }
        
        // Coordinator review fields
        public int? CoordinatorId { get; set; }
        public string? CoordinatorComments { get; set; }
        public DateTime? CoordinatorReviewDate { get; set; }
        public int? DefenseMeetingId { get; set; }
        
        // Navigation properties
        public Student? Student { get; set; }
        public Supervisor? Supervisor { get; set; }
        public FYPGroup? Group { get; set; }
    }
}
