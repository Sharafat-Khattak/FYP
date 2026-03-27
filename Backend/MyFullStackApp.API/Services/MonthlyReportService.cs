using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Services
{
    public class MonthlyReportService : IMonthlyReportService
    {
        private readonly ApplicationDbContext _context;

        public MonthlyReportService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<MonthlyReportResponse> SubmitReportAsync(int studentId, MonthlyReportRequest request)
        {
            // Check if report already exists for this month/year
            var existing = await _context.MonthlyReports
                .FirstOrDefaultAsync(r => r.ProjectId == request.ProjectId && 
                                         r.Month == request.Month && 
                                         r.Year == request.Year);

            if (existing != null)
                throw new InvalidOperationException($"Report for {request.Month}/{request.Year} already exists");

            var report = new MonthlyReport
            {
                ProjectId = request.ProjectId,
                Month = request.Month,
                Year = request.Year,
                SubmissionDate = DateTime.UtcNow,
                ReportContent = request.ReportContent,
                FilePath = request.FilePath,
                Status = "Submitted"
            };

            _context.MonthlyReports.Add(report);
            await _context.SaveChangesAsync();

            return await GetReportAsync(report.ReportId);
        }

        public async Task<MonthlyReportResponse> GetReportAsync(int reportId)
        {
            var report = await _context.MonthlyReports
                .Include(r => r.Project)
                .FirstOrDefaultAsync(r => r.ReportId == reportId);

            if (report == null)
                throw new KeyNotFoundException($"Report with ID {reportId} not found");

            return MapToResponse(report);
        }

        public async Task<List<MonthlyReportResponse>> GetProjectReportsAsync(int projectId)
        {
            var reports = await _context.MonthlyReports
                .Include(r => r.Project)
                .Where(r => r.ProjectId == projectId)
                .OrderByDescending(r => r.Year)
                .ThenByDescending(r => r.Month)
                .ToListAsync();

            return reports.Select(MapToResponse).ToList();
        }

        public async Task<List<MonthlyReportResponse>> GetReportsForReviewAsync(int supervisorId)
        {
            var reports = await _context.MonthlyReports
                .Include(r => r.Project)
                .Where(r => r.SupervisorId == supervisorId && r.Status == "Submitted")
                .OrderByDescending(r => r.SubmissionDate)
                .ToListAsync();

            return reports.Select(MapToResponse).ToList();
        }

        public async Task<MonthlyReportResponse> ReviewReportAsync(int reportId, int supervisorId, ReportReviewRequest request)
        {
            var report = await _context.MonthlyReports.FindAsync(reportId);
            if (report == null)
                throw new KeyNotFoundException($"Report with ID {reportId} not found");

            report.SupervisorId = supervisorId;
            report.SupervisorFeedback = request.Feedback;
            report.Status = request.Status;
            report.ReviewDate = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return await GetReportAsync(reportId);
        }

        private MonthlyReportResponse MapToResponse(MonthlyReport report)
        {
            return new MonthlyReportResponse
            {
                ReportId = report.ReportId,
                ProjectId = report.ProjectId,
                ProjectTitle = report.Project?.Title ?? "Unknown",
                Month = report.Month,
                Year = report.Year,
                SubmissionDate = report.SubmissionDate,
                ReportContent = report.ReportContent,
                FilePath = report.FilePath,
                SupervisorFeedback = report.SupervisorFeedback,
                Status = report.Status,
                ReviewDate = report.ReviewDate
            };
        }
    }
}
