namespace MyFullStackApp.API.Models
{
    public class ProjectDefenseEvaluator
    {
        public int Id { get; set; }
        public int ProjectDefenseId { get; set; }
        public int EvaluatorId { get; set; }
        public DateTime AssignedDate { get; set; }
        public string? Role { get; set; } // "Chair", "Member", etc.

        // Navigation properties
        public ProjectDefense? ProjectDefense { get; set; }
        public User? Evaluator { get; set; }
    }
}
