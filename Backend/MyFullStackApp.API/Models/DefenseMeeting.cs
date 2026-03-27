using System.ComponentModel.DataAnnotations;

namespace MyFullStackApp.API.Models
{
    public class DefenseMeeting
    {
        [Key]
        public int MeetingId { get; set; }
        public int ProposalId { get; set; }
        public DateTime ScheduledDate { get; set; }
        public string ScheduledTime { get; set; } = string.Empty; // e.g., "10:00 AM"
        
        // Meeting location - either physical or online
        public string MeetingType { get; set; } = "Physical"; // "Physical" or "Online"
        public string? PhysicalLocation { get; set; } // Room number, building
        public string? OnlineMeetingLink { get; set; } // Zoom, Teams, etc.
        
        public string Status { get; set; } = "Scheduled"; // Scheduled, Completed, Cancelled
        public int CoordinatorId { get; set; }
        public string? AttendanceNotes { get; set; }
        public int? DefenseScore { get; set; } // Optional score out of 100
        public DateTime CreatedDate { get; set; } = DateTime.UtcNow;
        public DateTime? CompletedDate { get; set; }
        
        // Navigation properties
        public Proposal? Proposal { get; set; }
    }
}
