using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Services
{
    public class DefenseService : IDefenseService
    {
        private readonly ApplicationDbContext _context;
        private readonly IWorkflowService _workflowService;

        public DefenseService(ApplicationDbContext context, IWorkflowService workflowService)
        {
            _context = context;
            _workflowService = workflowService;
        }

        public async Task<DefenseSessionResponse> ScheduleDefenseAsync(int coordinatorId, DefenseSessionRequest request)
        {
            // Validate meeting count requirement
            bool canSchedule = request.DefenseType.ToLower() == "mid"
                ? await _workflowService.CanScheduleMidDefenseAsync(request.ProjectId)
                : await _workflowService.CanScheduleFinalDefenseAsync(request.ProjectId);

            if (!canSchedule)
            {
                var meetingCount = await _workflowService.GetMeetingCountAsync(request.ProjectId);
                var required = request.DefenseType.ToLower() == "mid" ? 18 : 24;
                throw new InvalidOperationException(
                    $"Cannot schedule {request.DefenseType} defense. Project has {meetingCount} meetings, but {required} are required.");
            }

            var meetingCountAtScheduling = await _workflowService.GetMeetingCountAsync(request.ProjectId);

            var defense = new DefenseSession
            {
                ProjectId = request.ProjectId,
                DefenseType = request.DefenseType,
                ScheduledDate = request.ScheduledDate,
                Location = request.Location,
                Status = "Scheduled",
                MeetingCountAtScheduling = meetingCountAtScheduling,
                CreatedDate = DateTime.UtcNow,
                CoordinatorId = coordinatorId
            };

            _context.DefenseSessions.Add(defense);
            await _context.SaveChangesAsync();

            return await GetDefenseAsync(defense.DefenseId);
        }

        public async Task<DefenseSessionResponse> GetDefenseAsync(int defenseId)
        {
            var defense = await _context.DefenseSessions
                .Include(d => d.Project)
                .Include(d => d.CommitteeMembers)
                .FirstOrDefaultAsync(d => d.DefenseId == defenseId);

            if (defense == null)
                throw new KeyNotFoundException($"Defense session with ID {defenseId} not found");

            return await MapToResponseAsync(defense);
        }

        public async Task<List<DefenseSessionResponse>> GetProjectDefensesAsync(int projectId)
        {
            var defenses = await _context.DefenseSessions
                .Include(d => d.Project)
                .Include(d => d.CommitteeMembers)
                .Where(d => d.ProjectId == projectId)
                .OrderByDescending(d => d.ScheduledDate)
                .ToListAsync();

            var responses = new List<DefenseSessionResponse>();
            foreach (var defense in defenses)
            {
                responses.Add(await MapToResponseAsync(defense));
            }
            return responses;
        }

        public async Task<List<DefenseSessionResponse>> GetUpcomingDefensesAsync()
        {
            var defenses = await _context.DefenseSessions
                .Include(d => d.Project)
                .Include(d => d.CommitteeMembers)
                .Where(d => d.Status == "Scheduled" && d.ScheduledDate >= DateTime.UtcNow)
                .OrderBy(d => d.ScheduledDate)
                .ToListAsync();

            var responses = new List<DefenseSessionResponse>();
            foreach (var defense in defenses)
            {
                responses.Add(await MapToResponseAsync(defense));
            }
            return responses;
        }

        public async Task<DefenseSessionResponse> AssignCommitteeMemberAsync(int defenseId, AssignCommitteeRequest request)
        {
            var defense = await _context.DefenseSessions.FindAsync(defenseId);
            if (defense == null)
                throw new KeyNotFoundException($"Defense session with ID {defenseId} not found");

            var member = new EvaluationCommitteeMember
            {
                DefenseId = defenseId,
                EvaluatorId = request.EvaluatorId,
                EvaluatorType = request.EvaluatorType,
                Role = request.Role,
                AssignedDate = DateTime.UtcNow
            };

            _context.EvaluationCommitteeMembers.Add(member);
            await _context.SaveChangesAsync();

            return await GetDefenseAsync(defenseId);
        }

        public async Task<DefenseSessionResponse> UpdateDefenseStatusAsync(int defenseId, string status)
        {
            var defense = await _context.DefenseSessions.FindAsync(defenseId);
            if (defense == null)
                throw new KeyNotFoundException($"Defense session with ID {defenseId} not found");

            defense.Status = status;
            await _context.SaveChangesAsync();

            return await GetDefenseAsync(defenseId);
        }

        private async Task<DefenseSessionResponse> MapToResponseAsync(DefenseSession defense)
        {
            var committeeMembers = new List<CommitteeMemberInfo>();
            
            foreach (var member in defense.CommitteeMembers)
            {
                committeeMembers.Add(new CommitteeMemberInfo
                {
                    CommitteeId = member.CommitteeId,
                    EvaluatorId = member.EvaluatorId,
                    EvaluatorName = "Evaluator", // TODO: Get actual name from User
                    EvaluatorType = member.EvaluatorType,
                    Role = member.Role
                });
            }

            return new DefenseSessionResponse
            {
                DefenseId = defense.DefenseId,
                ProjectId = defense.ProjectId,
                ProjectTitle = defense.Project?.Title ?? "Unknown",
                DefenseType = defense.DefenseType,
                ScheduledDate = defense.ScheduledDate,
                Location = defense.Location,
                Status = defense.Status,
                MeetingCountAtScheduling = defense.MeetingCountAtScheduling,
                CreatedDate = defense.CreatedDate,
                CommitteeMembers = committeeMembers
            };
        }

        public async Task<EvaluationResponse> SubmitEvaluationAsync(int defenseId, int evaluatorId, SubmitEvaluationRequest request)
        {
            var defense = await _context.DefenseSessions
                .Include(d => d.Project)
                .FirstOrDefaultAsync(d => d.DefenseId == defenseId);

            if (defense == null)
                throw new KeyNotFoundException($"Defense session with ID {defenseId} not found");

            // Check if evaluator is assigned to this defense
            var isAssigned = await _context.EvaluationCommitteeMembers
                .AnyAsync(m => m.DefenseId == defenseId && m.EvaluatorId == evaluatorId);

            if (!isAssigned)
                throw new InvalidOperationException("You are not assigned to evaluate this defense");

            // Calculate weighted score: Presentation 30%, Technical 40%, Q&A 30%
            decimal weightedScore = (request.PresentationScore * 0.30m) +
                                   (request.TechnicalScore * 0.40m) +
                                   (request.QAScore * 0.30m);

            // Determine grade based on weighted score
            string grade = CalculateGrade(weightedScore);

            // Check if evaluation already exists
            var existingEval = await _context.Evaluations
                .FirstOrDefaultAsync(e => e.DefenseId == defenseId && e.EvaluatorId == evaluatorId);

            if (existingEval != null)
            {
                // Update existing evaluation
                existingEval.PresentationScore = request.PresentationScore;
                existingEval.TechnicalScore = request.TechnicalScore;
                existingEval.Score = weightedScore;
                existingEval.Comments = request.Comments;
                existingEval.EvaluationDate = DateTime.UtcNow;
            }
            else
            {
                // Create new evaluation
                var evaluation = new Evaluation
                {
                    DefenseId = defenseId,
                    EvaluatorId = evaluatorId,
                    ProjectId = defense.ProjectId,
                    PresentationScore = request.PresentationScore,
                    TechnicalScore = request.TechnicalScore,
                    Score = weightedScore,
                    MaxScore = 100,
                    Comments = request.Comments,
                    EvaluationDate = DateTime.UtcNow,
                    EvaluatorType = "Committee"
                };

                _context.Evaluations.Add(evaluation);
            }

            await _context.SaveChangesAsync();

            return await GetEvaluationAsync(defenseId);
        }

        public async Task<EvaluationResponse> GetEvaluationAsync(int defenseId)
        {
            var evaluation = await _context.Evaluations
                .Include(e => e.Project)
                .Include(e => e.Defense)
                .FirstOrDefaultAsync(e => e.DefenseId == defenseId);

            if (evaluation == null)
                throw new KeyNotFoundException($"No evaluation found for defense {defenseId}");

            return new EvaluationResponse
            {
                EvaluationId = evaluation.EvaluationId,
                DefenseId = evaluation.DefenseId,
                DefenseType = evaluation.Defense?.DefenseType ?? "Unknown",
                EvaluatorId = evaluation.EvaluatorId,
                EvaluatorName = "Evaluator", // TODO: Get from User
                ProjectId = evaluation.ProjectId,
                ProjectTitle = evaluation.Project?.Title ?? "Unknown",
                Score = evaluation.Score,
                MaxScore = evaluation.MaxScore,
                Comments = evaluation.Comments,
                EvaluationDate = evaluation.EvaluationDate,
                EvaluatorType = evaluation.EvaluatorType,
                TechnicalScore = evaluation.TechnicalScore,
                PresentationScore = evaluation.PresentationScore,
                DocumentationScore = evaluation.DocumentationScore,
                InnovationScore = evaluation.InnovationScore,
                FeedbackItems = new List<FeedbackItemInfo>()
            };
        }

        public async Task<List<DefenseSessionResponse>> GetEvaluatorDefensesAsync(int evaluatorId)
        {
            var defenseIds = await _context.EvaluationCommitteeMembers
                .Where(m => m.EvaluatorId == evaluatorId)
                .Select(m => m.DefenseId)
                .ToListAsync();

            var defenses = await _context.DefenseSessions
                .Include(d => d.Project)
                .Include(d => d.CommitteeMembers)
                .Where(d => defenseIds.Contains(d.DefenseId))
                .OrderBy(d => d.ScheduledDate)
                .ToListAsync();

            var responses = new List<DefenseSessionResponse>();
            foreach (var defense in defenses)
            {
                responses.Add(await MapToResponseAsync(defense));
            }
            return responses;
        }

        private string CalculateGrade(decimal weightedScore)
        {
            if (weightedScore >= 90) return "A+";
            if (weightedScore >= 85) return "A";
            if (weightedScore >= 80) return "A-";
            if (weightedScore >= 75) return "B+";
            if (weightedScore >= 70) return "B";
            if (weightedScore >= 65) return "B-";
            if (weightedScore >= 60) return "C+";
            if (weightedScore >= 55) return "C";
            if (weightedScore >= 50) return "C-";
            return "F";
        }

        public async Task<DefenseEligibility> GetDefenseEligibilityAsync(int groupId)
        {
            // Count approved logbook entries for the group
            var approvedCount = await _context.LogbookEntries
                .Where(e => e.GroupId == groupId && e.SupervisorApproved == true)
                .CountAsync();

            // Get existing PROJECT defenses for this group (not DefenseSessions)
            var existingDefenses = await _context.ProjectDefenses
                .Where(d => d.GroupId == groupId && d.Status != "Cancelled")
                .Select(d => d.DefenseType)
                .ToListAsync();

            var hasInitial = existingDefenses.Any(d => d.Equals("Initial", StringComparison.OrdinalIgnoreCase));
            var hasMid = existingDefenses.Any(d => d.Equals("Mid", StringComparison.OrdinalIgnoreCase));
            var hasFinal = existingDefenses.Any(d => d.Equals("Final", StringComparison.OrdinalIgnoreCase));

            var eligibility = new DefenseEligibility
            {
                ApprovedEntries = approvedCount,
                CanScheduleInitial = approvedCount >= 12 && !hasInitial,
                CanScheduleMid = approvedCount >= 18 && hasInitial && !hasMid,
                CanScheduleFinal = approvedCount >= 24 && hasMid && !hasFinal
            };

            // Determine next milestone
            if (!hasInitial)
            {
                eligibility.NextMilestone = "Initial Defense";
                eligibility.EntriesNeeded = Math.Max(0, 12 - approvedCount);
            }
            else if (!hasMid)
            {
                eligibility.NextMilestone = "Mid Defense";
                eligibility.EntriesNeeded = Math.Max(0, 18 - approvedCount);
            }
            else if (!hasFinal)
            {
                eligibility.NextMilestone = "Final Defense";
                eligibility.EntriesNeeded = Math.Max(0, 24 - approvedCount);
            }
            else
            {
                eligibility.NextMilestone = "All Defenses Completed";
                eligibility.EntriesNeeded = 0;
            }

            return eligibility;
        }

        public async Task<List<GroupDefenseStatus>> GetAllGroupDefenseStatusAsync()
        {
            // Get groups that have projects (FYPProjects.GroupId is set)
            var groupsWithProjects = await _context.FYPProjects
                .Where(p => p.GroupId != null)
                .Select(p => p.GroupId!.Value)
                .Distinct()
                .ToListAsync();

            var groups = await _context.FYPGroups
                .Include(g => g.Project)
                .Where(g => groupsWithProjects.Contains(g.GroupId))
                .ToListAsync();

            var statusList = new List<GroupDefenseStatus>();

            foreach (var group in groups)
            {
                var eligibility = await GetDefenseEligibilityAsync(group.GroupId);
                
                // Get completed PROJECT defenses (not DefenseSessions)
                var completedDefenses = await _context.ProjectDefenses
                    .Where(d => d.GroupId == group.GroupId && d.Status != "Cancelled")
                    .Select(d => d.DefenseType)
                    .ToListAsync();

                // Get the project for this group
                var project = await _context.FYPProjects
                    .FirstOrDefaultAsync(p => p.GroupId == group.GroupId);

                statusList.Add(new GroupDefenseStatus
                {
                    GroupId = group.GroupId,
                    GroupName = group.GroupName,
                    ProjectTitle = project?.Title ?? "No Project",
                    ProjectId = project?.Id ?? 0,
                    ApprovedEntries = eligibility.ApprovedEntries,
                    Eligibility = eligibility,
                    CompletedDefenses = completedDefenses
                });
            }

            return statusList.OrderByDescending(s => s.ApprovedEntries).ToList();
        }

        public async Task<bool> CanScheduleDefenseAsync(int groupId, string defenseType)
        {
            var eligibility = await GetDefenseEligibilityAsync(groupId);

            return defenseType.ToLower() switch
            {
                "initial" => eligibility.CanScheduleInitial,
                "mid" => eligibility.CanScheduleMid,
                "final" => eligibility.CanScheduleFinal,
                _ => false
            };
        }
    }
}
