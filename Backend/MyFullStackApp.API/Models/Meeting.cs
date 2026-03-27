namespace MyFullStackApp.API.Models
{
    public class Meeting
    {
        public int MeetingId { get; set; }
        public int ProjectId { get; set; }
        public int SupervisorId { get; set; }
        public DateTime MeetingDate { get; set; }
        public int Duration { get; set; } // in minutes
        public string? Agenda { get; set; }
        public string? Minutes { get; set; }
        public string Status { get; set; } = "Scheduled"; // Scheduled, Completed, Cancelled, Rescheduled
        public string? Location { get; set; }
        public DateTime CreatedDate { get; set; }
        
        // Navigation properties
        public FYPProject? Project { get; set; }
        public Supervisor? Supervisor { get; set; }
    }
}
