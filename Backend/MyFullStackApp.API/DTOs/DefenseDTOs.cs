namespace MyFullStackApp.API.DTOs
{
    public class DefenseSessionRequest
    {
        public int ProjectId { get; set; }
        public string DefenseType { get; set; } = string.Empty; // "Mid" or "Final"
        public DateTime ScheduledDate { get; set; }
        public string? Location { get; set; }
    }

    public class DefenseSessionResponse
    {
        public int DefenseId { get; set; }
        public int ProjectId { get; set; }
        public string ProjectTitle { get; set; } = string.Empty;
        public string DefenseType { get; set; } = string.Empty;
        public DateTime ScheduledDate { get; set; }
        public string? Location { get; set; }
        public string Status { get; set; } = string.Empty;
        public int? MeetingCountAtScheduling { get; set; }
        public DateTime CreatedDate { get; set; }
        public List<CommitteeMemberInfo> CommitteeMembers { get; set; } = new();
    }

    public class CommitteeMemberInfo
    {
        public int CommitteeId { get; set; }
        public int EvaluatorId { get; set; }
        public string EvaluatorName { get; set; } = string.Empty;
        public string EvaluatorType { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
    }

    public class AssignCommitteeRequest
    {
        public int EvaluatorId { get; set; }
        public string EvaluatorType { get; set; } = string.Empty; // "Internal" or "External"
        public string Role { get; set; } = "Member"; // "Chair" or "Member"
    }

    // Evaluation submission by committee members
    public class SubmitEvaluationRequest
    {
        public decimal PresentationScore { get; set; } // 0-100
        public decimal TechnicalScore { get; set; } // 0-100
        public decimal QAScore { get; set; } // 0-100
        public string? Comments { get; set; }
    }

    // Defense eligibility tracking
    public class DefenseEligibility
    {
        public int ApprovedEntries { get; set; }
        public bool CanScheduleInitial { get; set; }
        public bool CanScheduleMid { get; set; }
        public bool CanScheduleFinal { get; set; }
        public string NextMilestone { get; set; } = string.Empty;
        public int EntriesNeeded { get; set; }
    }

    public class GroupDefenseStatus
    {
        public int GroupId { get; set; }
        public string GroupName { get; set; } = string.Empty;
        public string ProjectTitle { get; set; } = string.Empty;
        public int ProjectId { get; set; }
        public int ApprovedEntries { get; set; }
        public DefenseEligibility Eligibility { get; set; } = new();
        public List<string> CompletedDefenses { get; set; } = new();
    }
}
