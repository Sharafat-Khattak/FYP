using System.ComponentModel.DataAnnotations;

namespace MyFullStackApp.API.Models
{
    public class ProjectDefenseEvaluation
    {
        [Key]
        public int EvaluationId { get; set; }
        
        public int ProjectDefenseId { get; set; }
        public int EvaluatorId { get; set; }
        
        public decimal PresentationScore { get; set; }
        public decimal TechnicalScore { get; set; }
        public decimal QaScore { get; set; }
        public decimal WeightedScore { get; set; }
        public string FinalGrade { get; set; } = string.Empty;
        
        public string? Comments { get; set; }
        public DateTime EvaluatedAt { get; set; }
        
        // Navigation properties
        public ProjectDefense? ProjectDefense { get; set; }
        public User? Evaluator { get; set; }
    }
}
