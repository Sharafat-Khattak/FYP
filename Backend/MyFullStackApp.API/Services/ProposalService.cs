using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Services
{
    public class ProposalService : IProposalService
    {
        private readonly ApplicationDbContext _context;

        public ProposalService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ProposalResponse> CreateProposalAsync(int studentId, ProposalRequest request)
        {
            var proposal = new Proposal
            {
                StudentId = studentId,
                Title = request.Title,
                Description = request.Description,
                Objectives = request.Objectives,
                Methodology = request.Methodology,
                ExpectedOutcomes = request.ExpectedOutcomes,
                Tools = request.Tools,
                DocumentPath = request.DocumentPath,
                SupervisorId = request.SupervisorId,
                GroupId = request.GroupId,  // NEW: Save group assignment
                SubmissionDate = DateTime.UtcNow,
                Status = "Draft"
            };

            _context.Proposals.Add(proposal);
            await _context.SaveChangesAsync();

            return await GetProposalAsync(proposal.ProposalId);
        }

        public async Task<ProposalResponse> UpdateProposalAsync(int proposalId, ProposalRequest request)
        {
            var proposal = await _context.Proposals.FindAsync(proposalId);
            if (proposal == null)
                throw new KeyNotFoundException($"Proposal with ID {proposalId} not found");

            // Update proposal fields
            proposal.Title = request.Title;
            proposal.Description = request.Description;
            proposal.Objectives = request.Objectives;
            proposal.Methodology = request.Methodology;
            proposal.ExpectedOutcomes = request.ExpectedOutcomes;
            proposal.Tools = request.Tools;
            proposal.DocumentPath = request.DocumentPath;
            proposal.SupervisorId = request.SupervisorId;

            await _context.SaveChangesAsync();

            return await GetProposalAsync(proposalId);
        }

        public async Task<ProposalResponse> GetProposalAsync(int proposalId)
        {
            var proposal = await _context.Proposals
                .Include(p => p.Student)
                    .ThenInclude(s => s!.User)
                .Include(p => p.Supervisor)
                    .ThenInclude(s => s!.User)
                .FirstOrDefaultAsync(p => p.ProposalId == proposalId);

            if (proposal == null)
                throw new KeyNotFoundException($"Proposal with ID {proposalId} not found");

            return MapToResponse(proposal);
        }

        public async Task<List<ProposalResponse>> GetStudentProposalsAsync(int studentId)
        {
            Console.WriteLine($"=== GetStudentProposalsAsync called for StudentId: {studentId} ===");
            
            // First, find the student's group
            var student = await _context.Students
                .FirstOrDefaultAsync(s => s.Id == studentId);

            if (student == null)
            {
                Console.WriteLine("Student not found");
                return new List<ProposalResponse>();
            }

            Console.WriteLine($"Student found: {student.Id}");

            // Find the group this student belongs to
            var groupMember = await _context.Set<GroupMember>()
                .FirstOrDefaultAsync(gm => gm.StudentId == studentId);

            Console.WriteLine($"GroupMember found: {groupMember != null}, GroupId: {groupMember?.GroupId}");

            if (groupMember == null)
            {
                Console.WriteLine("Student is not in a group, returning individual proposals");
                // Student is not in a group, return only their own proposals
                var individualProposals = await _context.Proposals
                    .Include(p => p.Student)
                        .ThenInclude(s => s!.User)
                    .Include(p => p.Supervisor)
                        .ThenInclude(s => s!.User)
                    .Where(p => p.StudentId == studentId)
                    .OrderByDescending(p => p.SubmissionDate)
                    .ToListAsync();

                Console.WriteLine($"Returning {individualProposals.Count} individual proposals");
                return individualProposals.Select(MapToResponse).ToList();
            }

            // Get all proposals for the group (by GroupId)
            Console.WriteLine($"Getting proposals for GroupId: {groupMember.GroupId}");
            var proposals = await _context.Proposals
                .Include(p => p.Student)
                    .ThenInclude(s => s!.User)
                .Include(p => p.Supervisor)
                    .ThenInclude(s => s!.User)
                .Where(p => p.GroupId == groupMember.GroupId)
                .OrderByDescending(p => p.SubmissionDate)
                .ToListAsync();

            Console.WriteLine($"Found {proposals.Count} proposals for the group");
            foreach (var p in proposals)
            {
                Console.WriteLine($"  - Proposal {p.ProposalId}: {p.Title} (GroupId: {p.GroupId}, StudentId: {p.StudentId})");
            }

            return proposals.Select(MapToResponse).ToList();
        }


        public async Task<List<ProposalResponse>> GetProposalsForReviewAsync(int supervisorId)
        {
            var proposals = await _context.Proposals
                .Include(p => p.Student)
                    .ThenInclude(s => s!.User)
                .Include(p => p.Supervisor)
                    .ThenInclude(s => s!.User)
                .Where(p => p.SupervisorId == supervisorId && p.Status == "Submitted")
                .OrderByDescending(p => p.SubmissionDate)
                .ToListAsync();

            return proposals.Select(MapToResponse).ToList();
        }

        public async Task<List<ProposalResponse>> GetAllProposalsAsync(string? status = null)
        {
            var query = _context.Proposals
                .Include(p => p.Student)
                    .ThenInclude(s => s!.User)
                .Include(p => p.Supervisor)
                    .ThenInclude(s => s!.User)
                .AsQueryable();

            if (!string.IsNullOrEmpty(status))
                query = query.Where(p => p.Status == status);

            var proposals = await query
                .OrderByDescending(p => p.SubmissionDate)
                .ToListAsync();

            return proposals.Select(MapToResponse).ToList();
        }

        public async Task<ProposalResponse> SubmitProposalAsync(int proposalId)
        {
            var proposal = await _context.Proposals.FindAsync(proposalId);
            if (proposal == null)
                throw new KeyNotFoundException($"Proposal with ID {proposalId} not found");

            // Allow submission for Draft and RevisionRequested proposals
            if (proposal.Status != "Draft" && proposal.Status != "RevisionRequested")
                throw new InvalidOperationException("Only draft or revision-requested proposals can be submitted");

            proposal.Status = "Submitted";
            await _context.SaveChangesAsync();

            return await GetProposalAsync(proposalId);
        }

        public async Task<ProposalResponse> ApproveProposalAsync(int proposalId, int supervisorId, ProposalReviewRequest request)
        {
            var proposal = await _context.Proposals.FindAsync(proposalId);
            if (proposal == null)
                throw new KeyNotFoundException($"Proposal with ID {proposalId} not found");

            if (proposal.Status != "Submitted")
                throw new InvalidOperationException("Only submitted proposals can be reviewed");

            proposal.Status = "Approved";
            proposal.SupervisorId = supervisorId;
            proposal.SupervisorComments = request.Comments;
            proposal.ReviewDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return await GetProposalAsync(proposalId);
        }

        public async Task<ProposalResponse> RejectProposalAsync(int proposalId, int supervisorId, ProposalReviewRequest request)
        {
            var proposal = await _context.Proposals.FindAsync(proposalId);
            if (proposal == null)
                throw new KeyNotFoundException($"Proposal with ID {proposalId} not found");

            if (proposal.Status != "Submitted")
                throw new InvalidOperationException("Only submitted proposals can be reviewed");

            proposal.Status = "Rejected";
            proposal.SupervisorId = supervisorId;
            proposal.SupervisorComments = request.Comments;
            proposal.ReviewDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return await GetProposalAsync(proposalId);
        }

        public async Task<ProposalResponse> RequestRevisionAsync(int proposalId, int supervisorId, ProposalReviewRequest request)
        {
            var proposal = await _context.Proposals.FindAsync(proposalId);
            if (proposal == null)
                throw new KeyNotFoundException($"Proposal with ID {proposalId} not found");

            if (proposal.Status != "Submitted")
                throw new InvalidOperationException("Only submitted proposals can be reviewed");

            proposal.Status = "RevisionRequested";
            proposal.SupervisorId = supervisorId;
            proposal.SupervisorComments = request.Comments;
            proposal.ReviewDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return await GetProposalAsync(proposalId);
        }

        public async Task DeleteProposalAsync(int proposalId, int studentId)
        {
            var proposal = await _context.Proposals
                .FirstOrDefaultAsync(p => p.ProposalId == proposalId);

            if (proposal == null)
            {
                throw new KeyNotFoundException("Proposal not found");
            }

            // Verify the proposal belongs to the student
            if (proposal.StudentId != studentId)
            {
                throw new UnauthorizedAccessException("You can only delete your own proposals");
            }

            // Only allow deletion if status is Draft or RevisionRequested
            if (proposal.Status != "Draft" && proposal.Status != "RevisionRequested")
            {
                throw new InvalidOperationException($"Cannot delete proposal with status: {proposal.Status}");
            }

            _context.Proposals.Remove(proposal);
            await _context.SaveChangesAsync();
        }

        public async Task<ProposalResponse> SubmitToCoordinatorAsync(int proposalId, int studentId)
        {
            var proposal = await _context.Proposals
                .Include(p => p.Student).ThenInclude(s => s!.User)
                .Include(p => p.Supervisor).ThenInclude(s => s!.User)
                .FirstOrDefaultAsync(p => p.ProposalId == proposalId);

            if (proposal == null)
            {
                throw new KeyNotFoundException("Proposal not found");
            }

            if (proposal.StudentId != studentId)
            {
                throw new UnauthorizedAccessException("You can only submit your own proposals");
            }

            if (proposal.Status != "Approved")
            {
                throw new InvalidOperationException("Only supervisor-approved proposals can be submitted to coordinator");
            }

            proposal.Status = "SubmittedToCoordinator";
            await _context.SaveChangesAsync();

            return await GetProposalAsync(proposalId);
        }

        public async Task<List<ProposalResponse>> GetCoordinatorPendingProposalsAsync()
        {
            var proposals = await _context.Proposals
                .Include(p => p.Student).ThenInclude(s => s!.User)
                .Include(p => p.Supervisor).ThenInclude(s => s!.User)
                .Where(p => p.Status == "SubmittedToCoordinator")
                .OrderBy(p => p.SubmissionDate)
                .ToListAsync();

            return proposals.Select(MapToResponse).ToList();
        }

        public async Task<ProposalResponse> CoordinatorApproveAsync(int proposalId, int coordinatorId, ProposalReviewRequest request)
        {
            var proposal = await _context.Proposals
                .Include(p => p.Student).ThenInclude(s => s!.User)
                .Include(p => p.Supervisor).ThenInclude(s => s!.User)
                .FirstOrDefaultAsync(p => p.ProposalId == proposalId);

            if (proposal == null)
            {
                throw new KeyNotFoundException("Proposal not found");
            }

            if (proposal.Status != "SubmittedToCoordinator" && proposal.Status != "DefenseCompleted")
            {
                throw new InvalidOperationException("Proposal must be submitted to coordinator or have completed defense");
            }

            proposal.Status = "CoordinatorApproved";
            proposal.CoordinatorId = coordinatorId;
            proposal.CoordinatorComments = request.Comments;
            proposal.CoordinatorReviewDate = DateTime.UtcNow;

            // Automatically create FYP Project
            var project = new FYPProject
            {
                Title = proposal.Title,
                Description = proposal.Description,
                StudentId = proposal.StudentId,
                SupervisorId = proposal.SupervisorId ?? 0,
                GroupId = proposal.GroupId,
                ProposalId = proposal.ProposalId,
                Status = "InProgress",
                StartDate = DateTime.UtcNow,
                CreatedAt = DateTime.UtcNow
            };

            _context.FYPProjects.Add(project);
            await _context.SaveChangesAsync();

            return await GetProposalAsync(proposalId);
        }

        public async Task<ProposalResponse> CoordinatorRejectAsync(int proposalId, int coordinatorId, ProposalReviewRequest request)
        {
            var proposal = await _context.Proposals
                .Include(p => p.Student).ThenInclude(s => s!.User)
                .Include(p => p.Supervisor).ThenInclude(s => s!.User)
                .FirstOrDefaultAsync(p => p.ProposalId == proposalId);

            if (proposal == null)
            {
                throw new KeyNotFoundException("Proposal not found");
            }

            if (proposal.Status != "SubmittedToCoordinator" && proposal.Status != "DefenseCompleted")
            {
                throw new InvalidOperationException("Proposal must be submitted to coordinator or have completed defense");
            }

            proposal.Status = "CoordinatorRejected";
            proposal.CoordinatorId = coordinatorId;
            proposal.CoordinatorComments = request.Comments;
            proposal.CoordinatorReviewDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return await GetProposalAsync(proposalId);
        }

        public Student? GetStudentByUserId(int userId)
        {
            return _context.Students.FirstOrDefault(s => s.UserId == userId);
        }

        private ProposalResponse MapToResponse(Proposal proposal)
        {
            return new ProposalResponse
            {
                ProposalId = proposal.ProposalId,
                StudentId = proposal.StudentId,
                StudentName = proposal.Student?.User != null 
                    ? $"{proposal.Student.User.FirstName} {proposal.Student.User.LastName}" 
                    : "Unknown",
                Title = proposal.Title,
                Description = proposal.Description,
                Objectives = proposal.Objectives,
                Methodology = proposal.Methodology,
                ExpectedOutcomes = proposal.ExpectedOutcomes,
                Tools = proposal.Tools,
                DocumentPath = proposal.DocumentPath,
                SubmissionDate = proposal.SubmissionDate,
                Status = proposal.Status,
                SupervisorComments = proposal.SupervisorComments,
                ReviewDate = proposal.ReviewDate,
                SupervisorId = proposal.SupervisorId,
                SupervisorName = proposal.Supervisor?.User != null 
                    ? $"{proposal.Supervisor.User.FirstName} {proposal.Supervisor.User.LastName}" 
                    : null,
                GroupId = proposal.GroupId,
                CoordinatorId = proposal.CoordinatorId,
                CoordinatorComments = proposal.CoordinatorComments,
                CoordinatorReviewDate = proposal.CoordinatorReviewDate,
                DefenseMeetingId = proposal.DefenseMeetingId
            };
        }
    }
}
