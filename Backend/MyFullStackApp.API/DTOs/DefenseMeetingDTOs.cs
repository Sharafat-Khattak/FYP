namespace MyFullStackApp.API.DTOs
{
    public class DefenseMeetingRequest
    {
        public DateTime ScheduledDate { get; set; }
        public string ScheduledTime { get; set; } = string.Empty;
        public string MeetingType { get; set; } = "Physical"; // "Physical" or "Online"
        public string? PhysicalLocation { get; set; }
        public string? OnlineMeetingLink { get; set; }
    }

    public class DefenseMeetingResponse
    {
        public int MeetingId { get; set; }
        public int ProposalId { get; set; }
        public string ProposalTitle { get; set; } = string.Empty;
        public string StudentName { get; set; } = string.Empty;
        public string SupervisorName { get; set; } = string.Empty;
        public DateTime ScheduledDate { get; set; }
        public string ScheduledTime { get; set; } = string.Empty;
        public string MeetingType { get; set; } = string.Empty;
        public string? PhysicalLocation { get; set; }
        public string? OnlineMeetingLink { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? AttendanceNotes { get; set; }
        public int? DefenseScore { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? CompletedDate { get; set; }
    }

    public class CompleteDefenseRequest
    {
        public string AttendanceNotes { get; set; } = string.Empty;
        public int? DefenseScore { get; set; }
    }
}
