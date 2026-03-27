using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Services
{
    public class DefenseMeetingService : IDefenseMeetingService
    {
        private readonly ApplicationDbContext _context;

        public DefenseMeetingService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<DefenseMeetingResponse> ScheduleDefenseMeetingAsync(int proposalId, int coordinatorId, DefenseMeetingRequest request)
        {
            var proposal = await _context.Proposals
                .Include(p => p.Student).ThenInclude(s => s!.User)
                .Include(p => p.Supervisor).ThenInclude(s => s!.User)
                .FirstOrDefaultAsync(p => p.ProposalId == proposalId);

            if (proposal == null)
            {
                throw new KeyNotFoundException("Proposal not found");
            }

            if (proposal.Status != "SubmittedToCoordinator")
            {
                throw new InvalidOperationException("Can only schedule defense for proposals submitted to coordinator");
            }

            // Create defense meeting
            var meeting = new DefenseMeeting
            {
                ProposalId = proposalId,
                ScheduledDate = request.ScheduledDate,
                ScheduledTime = request.ScheduledTime,
                MeetingType = request.MeetingType,
                PhysicalLocation = request.PhysicalLocation,
                OnlineMeetingLink = request.OnlineMeetingLink,
                CoordinatorId = coordinatorId,
                Status = "Scheduled",
                CreatedDate = DateTime.UtcNow
            };

            _context.DefenseMeetings.Add(meeting);

            // Update proposal status and link to meeting
            proposal.Status = "DefenseScheduled";
            proposal.DefenseMeetingId = meeting.MeetingId;

            await _context.SaveChangesAsync();

            return MapToResponse(meeting, proposal);
        }

        public async Task<List<DefenseMeetingResponse>> GetCoordinatorScheduledMeetingsAsync()
        {
            var meetings = await _context.DefenseMeetings
                .Include(m => m.Proposal)
                    .ThenInclude(p => p!.Student).ThenInclude(s => s!.User)
                .Include(m => m.Proposal)
                    .ThenInclude(p => p!.Supervisor).ThenInclude(s => s!.User)
                .Where(m => (m.Status == "Scheduled" || m.Status == "Completed") 
                    && m.Proposal!.Status != "CoordinatorApproved" 
                    && m.Proposal!.Status != "CoordinatorRejected")
                .OrderBy(m => m.ScheduledDate)
                .ToListAsync();

            return meetings.Select(m => MapToResponse(m, m.Proposal!)).ToList();
        }

        public async Task<DefenseMeetingResponse?> GetStudentDefenseMeetingAsync(int studentId)
        {
            var meeting = await _context.DefenseMeetings
                .Include(m => m.Proposal)
                    .ThenInclude(p => p!.Student).ThenInclude(s => s!.User)
                .Include(m => m.Proposal)
                    .ThenInclude(p => p!.Supervisor).ThenInclude(s => s!.User)
                .Where(m => m.Proposal!.StudentId == studentId && m.Status == "Scheduled")
                .OrderBy(m => m.ScheduledDate)
                .FirstOrDefaultAsync();

            return meeting != null ? MapToResponse(meeting, meeting.Proposal!) : null;
        }

        public async Task<DefenseMeetingResponse> CompleteDefenseMeetingAsync(int meetingId, CompleteDefenseRequest request)
        {
            var meeting = await _context.DefenseMeetings
                .Include(m => m.Proposal)
                    .ThenInclude(p => p!.Student).ThenInclude(s => s!.User)
                .Include(m => m.Proposal)
                    .ThenInclude(p => p!.Supervisor).ThenInclude(s => s!.User)
                .FirstOrDefaultAsync(m => m.MeetingId == meetingId);

            if (meeting == null)
            {
                throw new KeyNotFoundException("Defense meeting not found");
            }

            if (meeting.Status != "Scheduled")
            {
                throw new InvalidOperationException("Can only complete scheduled meetings");
            }

            meeting.Status = "Completed";
            meeting.AttendanceNotes = request.AttendanceNotes;
            meeting.DefenseScore = request.DefenseScore;
            meeting.CompletedDate = DateTime.UtcNow;

            // Update proposal status
            if (meeting.Proposal != null)
            {
                meeting.Proposal.Status = "DefenseCompleted";
            }

            await _context.SaveChangesAsync();

            return MapToResponse(meeting, meeting.Proposal!);
        }

        public async Task CancelDefenseMeetingAsync(int meetingId)
        {
            var meeting = await _context.DefenseMeetings
                .Include(m => m.Proposal)
                .FirstOrDefaultAsync(m => m.MeetingId == meetingId);

            if (meeting == null)
            {
                throw new KeyNotFoundException("Defense meeting not found");
            }

            meeting.Status = "Cancelled";

            // Revert proposal status
            if (meeting.Proposal != null)
            {
                meeting.Proposal.Status = "SubmittedToCoordinator";
                meeting.Proposal.DefenseMeetingId = null;
            }

            await _context.SaveChangesAsync();
        }

        private DefenseMeetingResponse MapToResponse(DefenseMeeting meeting, Proposal proposal)
        {
            return new DefenseMeetingResponse
            {
                MeetingId = meeting.MeetingId,
                ProposalId = meeting.ProposalId,
                ProposalTitle = proposal.Title,
                StudentName = proposal.Student?.User != null
                    ? $"{proposal.Student.User.FirstName} {proposal.Student.User.LastName}"
                    : "Unknown",
                SupervisorName = proposal.Supervisor?.User != null
                    ? $"{proposal.Supervisor.User.FirstName} {proposal.Supervisor.User.LastName}"
                    : "Unknown",
                ScheduledDate = meeting.ScheduledDate,
                ScheduledTime = meeting.ScheduledTime,
                MeetingType = meeting.MeetingType,
                PhysicalLocation = meeting.PhysicalLocation,
                OnlineMeetingLink = meeting.OnlineMeetingLink,
                Status = meeting.Status,
                AttendanceNotes = meeting.AttendanceNotes,
                DefenseScore = meeting.DefenseScore,
                CreatedDate = meeting.CreatedDate,
                CompletedDate = meeting.CompletedDate
            };
        }
    }
}
