namespace MyFullStackApp.API.Models
{
    public class Evaluation
    {
        public int EvaluationId { get; set; }
        public int DefenseId { get; set; }
        public int EvaluatorId { get; set; }
        public int ProjectId { get; set; }
        public decimal Score { get; set; }
        public decimal MaxScore { get; set; }
        public string? Comments { get; set; }
        public DateTime EvaluationDate { get; set; }
        public string EvaluatorType { get; set; } = string.Empty; // Internal, External
        
        // Detailed scoring (optional)
        public decimal? TechnicalScore { get; set; }
        public decimal? PresentationScore { get; set; }
        public decimal? DocumentationScore { get; set; }
        public decimal? InnovationScore { get; set; }
        
        // Navigation properties
        public DefenseSession? Defense { get; set; }
        public FYPProject? Project { get; set; }
        public ICollection<FeedbackItem> FeedbackItems { get; set; } = new List<FeedbackItem>();
    }
}
