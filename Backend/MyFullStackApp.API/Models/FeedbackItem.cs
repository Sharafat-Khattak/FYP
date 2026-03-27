namespace MyFullStackApp.API.Models
{
    public class FeedbackItem
    {
        public int FeedbackId { get; set; }
        public int EvaluationId { get; set; }
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Priority { get; set; } = "Medium"; // High, Medium, Low
        public string Status { get; set; } = "Pending"; // Pending, Addressed, Verified
        public string? StudentResponse { get; set; }
        public DateTime? ResponseDate { get; set; }
        public DateTime CreatedDate { get; set; }
        
        // Navigation properties
        public Evaluation? Evaluation { get; set; }
    }
}
