using System.ComponentModel.DataAnnotations.Schema;

namespace MyFullStackApp.API.Models
{
    public class EvaluationCommitteeMember
    {
        public int CommitteeId { get; set; }
        public int? DefenseId { get; set; } // For proposal defenses (DefenseMeeting)
        public int? ProjectDefenseId { get; set; } // For project defenses (Initial/Mid/Final)
        public int EvaluatorId { get; set; }
        public string? EvaluatorType { get; set; }
        public string? Role { get; set; }
        public DateTime AssignedDate { get; set; }

        // Navigation properties
        [ForeignKey("DefenseId")]
        public DefenseSession? DefenseSession { get; set; }
        
        [ForeignKey("ProjectDefenseId")]
        public ProjectDefense? ProjectDefense { get; set; }
        
        [ForeignKey("EvaluatorId")]
        public User? Evaluator { get; set; }
    }
}
