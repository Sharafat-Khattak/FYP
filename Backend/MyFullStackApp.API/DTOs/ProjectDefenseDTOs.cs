namespace MyFullStackApp.API.DTOs
{
    public class ScheduleProjectDefenseRequest
    {
        public string DefenseType { get; set; } = string.Empty; // "Initial", "Mid", "Final"
        public DateTime ScheduledDate { get; set; }
        public string ScheduledTime { get; set; } = string.Empty; // e.g., "10:00 AM"
        public string MeetingType { get; set; } = string.Empty; // "Physical" or "Online"
        public string? PhysicalLocation { get; set; }
        public string? OnlineMeetingLink { get; set; }
        public List<int> EvaluatorIds { get; set; } = new List<int>(); // List of evaluator user IDs
    }

    public class ProjectDefenseResponse
    {
        public int ProjectDefenseId { get; set; }
        public int ProjectId { get; set; }
        public string ProjectTitle { get; set; } = string.Empty;
        public int GroupId { get; set; }
        public string GroupName { get; set; } = string.Empty;
        public string DefenseType { get; set; } = string.Empty;
        public DateTime ScheduledDate { get; set; }
        public string ScheduledTime { get; set; } = string.Empty;
        public string MeetingType { get; set; } = string.Empty;
        public string? PhysicalLocation { get; set; }
        public string? OnlineMeetingLink { get; set; }
        public string Status { get; set; } = string.Empty;
        public int ApprovedEntriesAtScheduling { get; set; }
        public DateTime CreatedDate { get; set; }
        public DateTime? CompletedDate { get; set; }
        public List<EvaluatorInfo> Evaluators { get; set; } = new List<EvaluatorInfo>();
    }

    public class EvaluatorInfo
    {
        public int EvaluatorId { get; set; }
        public string EvaluatorName { get; set; } = string.Empty;
        public string? Role { get; set; }
    }

    public class CompleteProjectDefenseRequest
    {
        public string? Notes { get; set; }
    }

    public class EvaluateDefenseRequest
    {
        public decimal PresentationScore { get; set; }
        public decimal TechnicalScore { get; set; }
        public decimal QaScore { get; set; }
        public string? Comments { get; set; }
    }

    public class DefenseResultResponse
    {
        public int ProjectDefenseId { get; set; }
        public string ProjectTitle { get; set; } = string.Empty;
        public string GroupName { get; set; } = string.Empty;
        public string DefenseType { get; set; } = string.Empty;
        public DateTime ScheduledDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public List<EvaluatorScoreInfo> EvaluatorScores { get; set; } = new List<EvaluatorScoreInfo>();
        public decimal AveragePresentationScore { get; set; }
        public decimal AverageTechnicalScore { get; set; }
        public decimal AverageQaScore { get; set; }
        public decimal OverallWeightedScore { get; set; }
        public string FinalGrade { get; set; } = string.Empty;
    }

    public class EvaluatorScoreInfo
    {
        public string EvaluatorName { get; set; } = string.Empty;
        public decimal PresentationScore { get; set; }
        public decimal TechnicalScore { get; set; }
        public decimal QaScore { get; set; }
        public decimal WeightedScore { get; set; }
        public string Grade { get; set; } = string.Empty;
        public string? Comments { get; set; }
    }
}
