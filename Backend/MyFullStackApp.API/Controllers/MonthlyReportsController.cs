using Microsoft.AspNetCore.Mvc;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Services;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MonthlyReportsController : ControllerBase
    {
        private readonly IMonthlyReportService _reportService;

        public MonthlyReportsController(IMonthlyReportService reportService)
        {
            _reportService = reportService;
        }

        // POST: api/monthlyreports
        [HttpPost]
        public async Task<ActionResult<MonthlyReportResponse>> SubmitReport([FromBody] MonthlyReportRequest request)
        {
            try
            {
                var studentId = GetStudentIdFromUser();
                var result = await _reportService.SubmitReportAsync(studentId, request);
                return CreatedAtAction(nameof(GetReport), new { id = result.ReportId }, result);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET: api/monthlyreports/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<MonthlyReportResponse>> GetReport(int id)
        {
            try
            {
                var result = await _reportService.GetReportAsync(id);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // GET: api/monthlyreports/project/{projectId}
        [HttpGet("project/{projectId}")]
        public async Task<ActionResult<List<MonthlyReportResponse>>> GetProjectReports(int projectId)
        {
            var result = await _reportService.GetProjectReportsAsync(projectId);
            return Ok(result);
        }

        // GET: api/monthlyreports/supervisor/{supervisorId}/review
        [HttpGet("supervisor/{supervisorId}/review")]
        public async Task<ActionResult<List<MonthlyReportResponse>>> GetReportsForReview(int supervisorId)
        {
            var result = await _reportService.GetReportsForReviewAsync(supervisorId);
            return Ok(result);
        }

        // PUT: api/monthlyreports/{id}/review
        [HttpPut("{id}/review")]
        public async Task<ActionResult<MonthlyReportResponse>> ReviewReport(int id, [FromBody] ReportReviewRequest request)
        {
            try
            {
                var supervisorId = GetSupervisorIdFromUser();
                var result = await _reportService.ReviewReportAsync(id, supervisorId, request);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        private int GetStudentIdFromUser()
        {
            // TODO: Implement based on authentication
            return 1;
        }

        private int GetSupervisorIdFromUser()
        {
            // TODO: Implement based on authentication
            return 1;
        }
    }
}
