using Microsoft.AspNetCore.Mvc;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Services;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EvaluationsController : ControllerBase
    {
        private readonly IEvaluationService _evaluationService;

        public EvaluationsController(IEvaluationService evaluationService)
        {
            _evaluationService = evaluationService;
        }

        // POST: api/evaluations
        [HttpPost]
        public async Task<ActionResult<EvaluationResponse>> SubmitEvaluation([FromBody] EvaluationRequest request)
        {
            try
            {
                var evaluatorId = GetEvaluatorIdFromUser();
                var result = await _evaluationService.SubmitEvaluationAsync(evaluatorId, request);
                return CreatedAtAction(nameof(GetEvaluation), new { id = result.EvaluationId }, result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        // GET: api/evaluations/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<EvaluationResponse>> GetEvaluation(int id)
        {
            try
            {
                var result = await _evaluationService.GetEvaluationAsync(id);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // GET: api/evaluations/defense/{defenseId}
        [HttpGet("defense/{defenseId}")]
        public async Task<ActionResult<List<EvaluationResponse>>> GetDefenseEvaluations(int defenseId)
        {
            var result = await _evaluationService.GetDefenseEvaluationsAsync(defenseId);
            return Ok(result);
        }

        // GET: api/evaluations/project/{projectId}
        [HttpGet("project/{projectId}")]
        public async Task<ActionResult<List<EvaluationResponse>>> GetProjectEvaluations(int projectId)
        {
            var result = await _evaluationService.GetProjectEvaluationsAsync(projectId);
            return Ok(result);
        }

        // GET: api/evaluations/defense/{defenseId}/final-score
        [HttpGet("defense/{defenseId}/final-score")]
        public async Task<ActionResult<decimal>> GetFinalScore(int defenseId)
        {
            var score = await _evaluationService.CalculateFinalScoreAsync(defenseId);
            return Ok(new { defenseId, finalScore = score });
        }

        // POST: api/evaluations/{id}/feedback
        [HttpPost("{id}/feedback")]
        public async Task<ActionResult<EvaluationResponse>> AddFeedback(int id, [FromBody] FeedbackItemRequest request)
        {
            try
            {
                var result = await _evaluationService.AddFeedbackItemAsync(id, request);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        // PUT: api/evaluations/feedback/{feedbackId}/respond
        [HttpPut("feedback/{feedbackId}/respond")]
        public async Task<ActionResult> RespondToFeedback(int feedbackId, [FromBody] FeedbackResponseRequest request)
        {
            try
            {
                await _evaluationService.RespondToFeedbackAsync(feedbackId, request);
                return Ok(new { message = "Feedback response submitted successfully" });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        private int GetEvaluatorIdFromUser()
        {
            // TODO: Implement based on authentication
            return 1;
        }
    }
}
