using MyFullStackApp.API.DTOs;

namespace MyFullStackApp.API.Services
{
    public interface IMonthlyReportService
    {
        Task<MonthlyReportResponse> SubmitReportAsync(int studentId, MonthlyReportRequest request);
        Task<MonthlyReportResponse> GetReportAsync(int reportId);
        Task<List<MonthlyReportResponse>> GetProjectReportsAsync(int projectId);
        Task<List<MonthlyReportResponse>> GetReportsForReviewAsync(int supervisorId);
        Task<MonthlyReportResponse> ReviewReportAsync(int reportId, int supervisorId, ReportReviewRequest request);
    }
}
