namespace MyFullStackApp.API.DTOs
{
    public class StudentDashboardResponse
    {
        public ProjectInfo? Project { get; set; }
        public LogbookStats Logbook { get; set; } = new LogbookStats();
        public ProposalStats Proposal { get; set; } = new ProposalStats();
        public DefenseStats Defense { get; set; } = new DefenseStats();
        public int TotalSubmissions { get; set; }
    }

    public class ProjectInfo
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public int Progress { get; set; }
        public string SupervisorName { get; set; } = string.Empty;
        public DateTime? StartDate { get; set; }
        public string? Grade { get; set; }
        public string? GroupName { get; set; }
    }

    public class LogbookStats
    {
        public int TotalEntries { get; set; }
        public int ApprovedEntries { get; set; }
        public int PendingEntries { get; set; }
    }

    public class ProposalStats
    {
        public int TotalProposals { get; set; }
        public string? LatestStatus { get; set; }
    }

    public class DefenseStats
    {
        public int ScheduledDefenses { get; set; }
        public int CompletedDefenses { get; set; }
    }

    public class SupervisorDashboardResponse
    {
        public int TotalStudents { get; set; }
        public int TotalProjects { get; set; }
        public int PendingLogbookApprovals { get; set; }
        public int PendingProposalReviews { get; set; }
        public int AverageProgress { get; set; }
        public List<SupervisedProjectInfo> RecentProjects { get; set; } = new List<SupervisedProjectInfo>();
        public List<PendingReviewInfo> PendingReviews { get; set; } = new List<PendingReviewInfo>();
    }

    public class SupervisedProjectInfo
    {
        public int ProjectId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string StudentName { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public int Progress { get; set; }
        public string? GroupName { get; set; }
    }

    public class PendingReviewInfo
    {
        public int Id { get; set; }
        public string Type { get; set; } = string.Empty; // "Logbook" or "Proposal"
        public string StudentName { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public DateTime SubmittedDate { get; set; }
    }

    public class CoordinatorDashboardResponse
    {
        public int TotalProjects { get; set; }
        public int InProgressProjects { get; set; }
        public int CompletedProjects { get; set; }
        public int AverageProgress { get; set; }
        public List<CoordinatorProjectInfo> AllProjects { get; set; } = new List<CoordinatorProjectInfo>();
        public List<SupervisorWorkloadInfo> SupervisorWorkload { get; set; } = new List<SupervisorWorkloadInfo>();
        public ProjectStatusDistribution StatusDistribution { get; set; } = new ProjectStatusDistribution();
    }

    public class CoordinatorProjectInfo
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string StudentName { get; set; } = string.Empty;
        public string SupervisorName { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public int Progress { get; set; }
        public string? GroupName { get; set; }
    }

    public class SupervisorWorkloadInfo
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int CurrentStudents { get; set; }
        public int MaxCapacity { get; set; }
    }

    public class ProjectStatusDistribution
    {
        public int InProgress { get; set; }
        public int Completed { get; set; }
        public int NotStarted { get; set; }
    }
}
