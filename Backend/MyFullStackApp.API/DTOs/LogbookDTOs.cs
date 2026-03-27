namespace MyFullStackApp.API.DTOs
{
    public class LogbookEntryRequest
    {
        public int ProjectId { get; set; }
        public int? GroupId { get; set; }
        public DateTime MeetingDate { get; set; }
        public string Description { get; set; } = string.Empty;
        public string? WorkDone { get; set; }
        public string? NextSteps { get; set; }
        public bool SupervisorAvailable { get; set; }
        public List<AttendanceRecord> AttendanceRecords { get; set; } = new List<AttendanceRecord>();
    }

    public class AttendanceRecord
    {
        public int StudentId { get; set; }
        public bool IsPresent { get; set; }
    }

    public class LogbookEntryResponse
    {
        public int LogbookId { get; set; }
        public int ProjectId { get; set; }
        public string ProjectTitle { get; set; } = string.Empty;
        public int StudentId { get; set; }
        public string StudentName { get; set; } = string.Empty;
        public int? GroupId { get; set; }
        public string? GroupName { get; set; }
        public DateTime EntryDate { get; set; }
        public DateTime MeetingDate { get; set; }
        public string Description { get; set; } = string.Empty;
        public string? WorkDone { get; set; }
        public string? NextSteps { get; set; }
        public bool SupervisorAvailable { get; set; }
        public bool? SupervisorApproved { get; set; }
        public string? SupervisorComments { get; set; }
        public DateTime? ApprovalDate { get; set; }
        public int? LastEditedBy { get; set; }
        public DateTime? LastEditedAt { get; set; }
        public List<AttendanceRecordResponse> AttendanceRecords { get; set; } = new List<AttendanceRecordResponse>();
    }

    public class AttendanceRecordResponse
    {
        public int StudentId { get; set; }
        public string StudentName { get; set; } = string.Empty;
        public bool IsPresent { get; set; }
    }

    public class LogbookApprovalRequest
    {
        public bool Approved { get; set; }
        public string? Comments { get; set; }
    }

    public class LogbookUpdateRequest
    {
        public DateTime MeetingDate { get; set; }
        public string Description { get; set; } = string.Empty;
        public string? WorkDone { get; set; }
        public string? NextSteps { get; set; }
        public List<AttendanceRecord> AttendanceRecords { get; set; } = new List<AttendanceRecord>();
    }
}
