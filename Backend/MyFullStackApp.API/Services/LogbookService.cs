using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Services
{
    public class LogbookService : ILogbookService
    {
        private readonly ApplicationDbContext _context;

        public LogbookService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<LogbookEntryResponse> CreateEntryAsync(int studentId, LogbookEntryRequest request)
        {
            // Get the project to extract supervisor ID
            var project = await _context.FYPProjects
                .FirstOrDefaultAsync(p => p.Id == request.ProjectId);

            if (project == null)
            {
                throw new KeyNotFoundException($"Project with ID {request.ProjectId} not found");
            }

            var entry = new LogbookEntry
            {
                ProjectId = request.ProjectId,
                StudentId = studentId,
                GroupId = request.GroupId,
                SupervisorId = project.SupervisorId, // Auto-assign from project
                EntryDate = DateTime.UtcNow,
                MeetingDate = request.MeetingDate,
                Description = request.Description,
                WorkDone = request.WorkDone,
                NextSteps = request.NextSteps,
                SupervisorAvailable = request.SupervisorAvailable,
                SupervisorApproved = request.SupervisorAvailable ? false : null // Decision gateway
            };

            _context.LogbookEntries.Add(entry);
            await _context.SaveChangesAsync();

            // Save attendance records
            Console.WriteLine($"DEBUG: AttendanceRecords is null? {request.AttendanceRecords == null}");
            Console.WriteLine($"DEBUG: AttendanceRecords count: {request.AttendanceRecords?.Count ?? 0}");
            
            if (request.AttendanceRecords != null && request.AttendanceRecords.Any())
            {
                Console.WriteLine($"DEBUG: Saving {request.AttendanceRecords.Count} attendance records for LogbookId={entry.LogbookId}");
                foreach (var attendance in request.AttendanceRecords)
                {
                    Console.WriteLine($"DEBUG: StudentId={attendance.StudentId}, IsPresent={attendance.IsPresent}");
                    var attendanceRecord = new LogbookAttendance
                    {
                        LogbookEntryLogbookId = entry.LogbookId,
                        StudentId = attendance.StudentId,
                        IsPresent = attendance.IsPresent
                    };
                    _context.LogbookAttendances.Add(attendanceRecord);
                }
                await _context.SaveChangesAsync();
                Console.WriteLine("DEBUG: Attendance records saved successfully");
            }
            else
            {
                Console.WriteLine("DEBUG: No attendance records to save");
            }

            return await GetEntryAsync(entry.LogbookId);
        }

        public async Task<LogbookEntryResponse> GetEntryAsync(int logbookId)
        {
            var entry = await _context.LogbookEntries
                .Include(e => e.Project)
                .Include(e => e.Student)
                    .ThenInclude(s => s!.User)
                .Include(e => e.Group)
                .Include(e => e.AttendanceRecords)
                    .ThenInclude(a => a.Student)
                        .ThenInclude(s => s.User)
                .FirstOrDefaultAsync(e => e.LogbookId == logbookId);

            if (entry == null)
                throw new KeyNotFoundException($"Logbook entry with ID {logbookId} not found");

            return MapToResponse(entry);
        }

        public async Task<List<LogbookEntryResponse>> GetProjectEntriesAsync(int projectId)
        {
            var entries = await _context.LogbookEntries
                .Include(e => e.Project)
                .Include(e => e.Student)
                    .ThenInclude(s => s!.User)
                .Include(e => e.Group)
                .Include(e => e.AttendanceRecords)
                    .ThenInclude(a => a.Student)
                        .ThenInclude(s => s.User)
                .Where(e => e.ProjectId == projectId)
                .OrderByDescending(e => e.MeetingDate)
                .ToListAsync();

            return entries.Select(MapToResponse).ToList();
        }

        public async Task<List<LogbookEntryResponse>> GetStudentEntriesAsync(int studentId)
        {
            var entries = await _context.LogbookEntries
                .Include(e => e.Project)
                .Include(e => e.Student)
                    .ThenInclude(s => s!.User)
                .Include(e => e.Group)
                .Include(e => e.AttendanceRecords)
                .Where(e => e.StudentId == studentId)
                .OrderByDescending(e => e.MeetingDate)
                .ToListAsync();

            return entries.Select(MapToResponse).ToList();
        }

        public async Task<List<LogbookEntryResponse>> GetEntriesForApprovalAsync(int supervisorId)
        {
            var entries = await _context.LogbookEntries
                .Include(e => e.Project)
                .Include(e => e.Student)
                    .ThenInclude(s => s!.User)
                .Include(e => e.Group)
                .Include(e => e.AttendanceRecords)
                    .ThenInclude(a => a.Student)
                        .ThenInclude(s => s.User)
                .Where(e => e.SupervisorId == supervisorId && 
                           e.SupervisorAvailable && 
                           e.SupervisorApproved == false)
                .OrderByDescending(e => e.MeetingDate)
                .ToListAsync();

            return entries.Select(MapToResponse).ToList();
        }

        public async Task<LogbookEntryResponse> ApproveEntryAsync(int logbookId, int supervisorId, LogbookApprovalRequest request)
        {
            var entry = await _context.LogbookEntries.FindAsync(logbookId);
            if (entry == null)
                throw new KeyNotFoundException($"Logbook entry with ID {logbookId} not found");

            if (!entry.SupervisorAvailable)
                throw new InvalidOperationException("Cannot approve entry when supervisor was not available");

            entry.SupervisorId = supervisorId;
            entry.SupervisorApproved = request.Approved;
            entry.SupervisorComments = request.Comments;
            entry.ApprovalDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return await GetEntryAsync(logbookId);
        }

        public async Task<LogbookEntryResponse> UpdateEntryAsync(int logbookId, int supervisorId, LogbookUpdateRequest request)
        {
            var entry = await _context.LogbookEntries
                .Include(e => e.AttendanceRecords)
                .FirstOrDefaultAsync(e => e.LogbookId == logbookId);

            if (entry == null)
                throw new KeyNotFoundException($"Logbook entry with ID {logbookId} not found");

            // Update entry fields
            entry.MeetingDate = request.MeetingDate;
            entry.Description = request.Description;
            entry.WorkDone = request.WorkDone;
            entry.NextSteps = request.NextSteps;
            
            // Audit trail
            entry.LastEditedBy = supervisorId;
            entry.LastEditedAt = DateTime.UtcNow;

            // Update attendance records
            // Remove existing attendance records
            _context.LogbookAttendances.RemoveRange(entry.AttendanceRecords);

            // Add new attendance records
            foreach (var attendance in request.AttendanceRecords)
            {
                var attendanceRecord = new LogbookAttendance
                {
                    LogbookEntryLogbookId = entry.LogbookId,
                    StudentId = attendance.StudentId,
                    IsPresent = attendance.IsPresent
                };
                _context.LogbookAttendances.Add(attendanceRecord);
            }

            await _context.SaveChangesAsync();

            return await GetEntryAsync(logbookId);
        }

        public async Task<int> GetApprovedMeetingCountAsync(int projectId)
        {
            return await _context.LogbookEntries
                .Where(e => e.ProjectId == projectId && 
                           e.SupervisorAvailable && 
                           e.SupervisorApproved == true)
                .CountAsync();
        }

        private LogbookEntryResponse MapToResponse(LogbookEntry entry)
        {
            return new LogbookEntryResponse
            {
                LogbookId = entry.LogbookId,
                ProjectId = entry.ProjectId,
                ProjectTitle = entry.Project?.Title ?? "Unknown",
                StudentId = entry.StudentId,
                StudentName = entry.Student?.User != null
                    ? $"{entry.Student.User.FirstName} {entry.Student.User.LastName}"
                    : "Unknown",
                EntryDate = entry.EntryDate,
                MeetingDate = entry.MeetingDate,
                Description = entry.Description,
                WorkDone = entry.WorkDone,
                NextSteps = entry.NextSteps,
                SupervisorAvailable = entry.SupervisorAvailable,
                SupervisorApproved = entry.SupervisorApproved,
                SupervisorComments = entry.SupervisorComments,
                ApprovalDate = entry.ApprovalDate,
                LastEditedBy = entry.LastEditedBy,
                LastEditedAt = entry.LastEditedAt,
                GroupId = entry.GroupId,
                GroupName = entry.Group?.GroupName,
                AttendanceRecords = entry.AttendanceRecords?.Select(a => new AttendanceRecordResponse
                {
                    StudentId = a.StudentId,
                    StudentName = a.Student?.User != null
                        ? $"{a.Student.User.FirstName} {a.Student.User.LastName}"
                        : "Unknown",
                    IsPresent = a.IsPresent
                }).ToList() ?? new List<AttendanceRecordResponse>()
            };
        }

        public async Task<List<LogbookEntryResponse>> GetGroupEntriesAsync(int groupId)
        {
            var entries = await _context.LogbookEntries
                .Include(e => e.Project)
                .Include(e => e.Student)
                    .ThenInclude(s => s!.User)
                .Include(e => e.Group)
                .Include(e => e.AttendanceRecords)
                    .ThenInclude(a => a.Student)
                        .ThenInclude(s => s.User)
                .Where(e => e.GroupId == groupId)
                .OrderByDescending(e => e.EntryDate)
                .ToListAsync();

            return entries.Select(MapToResponse).ToList();
        }

        public async Task<int> GetGroupApprovedMeetingCountAsync(int groupId)
        {
            return await _context.LogbookEntries
                .Where(e => e.GroupId == groupId && 
                           e.SupervisorAvailable && 
                           e.SupervisorApproved == true)
                .CountAsync();
        }
    }
}
