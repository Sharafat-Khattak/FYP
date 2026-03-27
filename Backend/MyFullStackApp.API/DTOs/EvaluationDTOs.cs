namespace MyFullStackApp.API.DTOs
{
    public class EvaluationRequest
    {
        public int DefenseId { get; set; }
        public int ProjectId { get; set; }
        public decimal Score { get; set; }
        public decimal MaxScore { get; set; }
        public string? Comments { get; set; }
        public string EvaluatorType { get; set; } = string.Empty; // "Internal" or "External"
        
        // Optional detailed scoring
        public decimal? TechnicalScore { get; set; }
        public decimal? PresentationScore { get; set; }
        public decimal? DocumentationScore { get; set; }
        public decimal? InnovationScore { get; set; }
    }

    public class EvaluationResponse
    {
        public int EvaluationId { get; set; }
        public int DefenseId { get; set; }
        public string DefenseType { get; set; } = string.Empty;
        public int EvaluatorId { get; set; }
        public string EvaluatorName { get; set; } = string.Empty;
        public int ProjectId { get; set; }
        public string ProjectTitle { get; set; } = string.Empty;
        public decimal Score { get; set; }
        public decimal MaxScore { get; set; }
        public string? Comments { get; set; }
        public DateTime EvaluationDate { get; set; }
        public string EvaluatorType { get; set; } = string.Empty;
        public decimal? TechnicalScore { get; set; }
        public decimal? PresentationScore { get; set; }
        public decimal? DocumentationScore { get; set; }
        public decimal? InnovationScore { get; set; }
        public List<FeedbackItemInfo> FeedbackItems { get; set; } = new();
    }

    public class FeedbackItemInfo
    {
        public int FeedbackId { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
    }

    public class FeedbackItemRequest
    {
        public int EvaluationId { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = "Medium";
    }

    public class FeedbackResponseRequest
    {
        public string Response { get; set; } = string.Empty;
    }
}
