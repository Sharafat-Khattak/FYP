namespace MyFullStackApp.API.DTOs
{
    public class ProposalRequest
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Objectives { get; set; } = string.Empty;
        public string Methodology { get; set; } = string.Empty;
        public string? ExpectedOutcomes { get; set; }
        public string? Tools { get; set; }
        public string? DocumentPath { get; set; }
        public int? SupervisorId { get; set; }
        public int? GroupId { get; set; }  // NEW: Group assignment
    }

    public class ProposalResponse
    {
        public int ProposalId { get; set; }
        public int StudentId { get; set; }
        public string StudentName { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Objectives { get; set; } = string.Empty;
        public string Methodology { get; set; } = string.Empty;
        public string? ExpectedOutcomes { get; set; }
        public string? Tools { get; set; }
        public string? DocumentPath { get; set; }
        public DateTime SubmissionDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? SupervisorComments { get; set; }
        public DateTime? ReviewDate { get; set; }
        public int? SupervisorId { get; set; }
        public string? SupervisorName { get; set; }
        public int? GroupId { get; set; }
        
        // Coordinator fields
        public int? CoordinatorId { get; set; }
        public string? CoordinatorComments { get; set; }
        public DateTime? CoordinatorReviewDate { get; set; }
        public int? DefenseMeetingId { get; set; }
    }

    public class ProposalReviewRequest
    {
        public string Comments { get; set; } = string.Empty;
    }
}
