namespace MyFullStackApp.API.Models
{
    public class LogbookEntry
    {
        public int LogbookId { get; set; }
        public int ProjectId { get; set; }
        public int StudentId { get; set; }
        public int? GroupId { get; set; }
        public DateTime EntryDate { get; set; }
        public DateTime MeetingDate { get; set; }
        public string Description { get; set; } = string.Empty;
        public string? WorkDone { get; set; }
        public string? NextSteps { get; set; }
        public bool SupervisorAvailable { get; set; }
        public bool? SupervisorApproved { get; set; }
        public string? SupervisorComments { get; set; }
        public DateTime? ApprovalDate { get; set; }
        public int? SupervisorId { get; set; }
        
        // Audit trail for edits
        public int? LastEditedBy { get; set; }
        public DateTime? LastEditedAt { get; set; }
        
        // Navigation properties
        public FYPProject? Project { get; set; }
        public Student? Student { get; set; }
        public Supervisor? Supervisor { get; set; }
        public FYPGroup? Group { get; set; }
        public ICollection<LogbookAttendance> AttendanceRecords { get; set; } = new List<LogbookAttendance>();
    }
}
