using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Services
{
    public class EvaluationService : IEvaluationService
    {
        private readonly ApplicationDbContext _context;

        public EvaluationService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<EvaluationResponse> SubmitEvaluationAsync(int evaluatorId, EvaluationRequest request)
        {
            var evaluation = new Evaluation
            {
                DefenseId = request.DefenseId,
                EvaluatorId = evaluatorId,
                ProjectId = request.ProjectId,
                Score = request.Score,
                MaxScore = request.MaxScore,
                Comments = request.Comments,
                EvaluationDate = DateTime.UtcNow,
                EvaluatorType = request.EvaluatorType,
                TechnicalScore = request.TechnicalScore,
                PresentationScore = request.PresentationScore,
                DocumentationScore = request.DocumentationScore,
                InnovationScore = request.InnovationScore
            };

            _context.Evaluations.Add(evaluation);
            await _context.SaveChangesAsync();

            return await GetEvaluationAsync(evaluation.EvaluationId);
        }

        public async Task<EvaluationResponse> GetEvaluationAsync(int evaluationId)
        {
            var evaluation = await _context.Evaluations
                .Include(e => e.Defense)
                .Include(e => e.Project)
                .Include(e => e.FeedbackItems)
                .FirstOrDefaultAsync(e => e.EvaluationId == evaluationId);

            if (evaluation == null)
                throw new KeyNotFoundException($"Evaluation with ID {evaluationId} not found");

            return MapToResponse(evaluation);
        }

        public async Task<List<EvaluationResponse>> GetDefenseEvaluationsAsync(int defenseId)
        {
            var evaluations = await _context.Evaluations
                .Include(e => e.Defense)
                .Include(e => e.Project)
                .Include(e => e.FeedbackItems)
                .Where(e => e.DefenseId == defenseId)
                .ToListAsync();

            return evaluations.Select(MapToResponse).ToList();
        }

        public async Task<List<EvaluationResponse>> GetProjectEvaluationsAsync(int projectId)
        {
            var evaluations = await _context.Evaluations
                .Include(e => e.Defense)
                .Include(e => e.Project)
                .Include(e => e.FeedbackItems)
                .Where(e => e.ProjectId == projectId)
                .OrderByDescending(e => e.EvaluationDate)
                .ToListAsync();

            return evaluations.Select(MapToResponse).ToList();
        }

        public async Task<decimal> CalculateFinalScoreAsync(int defenseId)
        {
            var evaluations = await _context.Evaluations
                .Where(e => e.DefenseId == defenseId)
                .ToListAsync();

            if (!evaluations.Any())
                return 0;

            // Sum all scores (Internal: 10 marks, External: 20 marks for Final Defense)
            return evaluations.Sum(e => e.Score);
        }

        public async Task<EvaluationResponse> AddFeedbackItemAsync(int evaluationId, FeedbackItemRequest request)
        {
            var evaluation = await _context.Evaluations.FindAsync(evaluationId);
            if (evaluation == null)
                throw new KeyNotFoundException($"Evaluation with ID {evaluationId} not found");

            var feedbackItem = new FeedbackItem
            {
                EvaluationId = evaluationId,
                Category = request.Category,
                Description = request.Description,
                Priority = request.Priority,
                Status = "Pending",
                CreatedDate = DateTime.UtcNow
            };

            _context.FeedbackItems.Add(feedbackItem);
            await _context.SaveChangesAsync();

            return await GetEvaluationAsync(evaluationId);
        }

        public async Task RespondToFeedbackAsync(int feedbackId, FeedbackResponseRequest request)
        {
            var feedback = await _context.FeedbackItems.FindAsync(feedbackId);
            if (feedback == null)
                throw new KeyNotFoundException($"Feedback item with ID {feedbackId} not found");

            feedback.StudentResponse = request.Response;
            feedback.ResponseDate = DateTime.UtcNow;
            feedback.Status = "Addressed";

            await _context.SaveChangesAsync();
        }

        private EvaluationResponse MapToResponse(Evaluation evaluation)
        {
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
                FeedbackItems = evaluation.FeedbackItems.Select(f => new FeedbackItemInfo
                {
                    FeedbackId = f.FeedbackId,
                    Category = f.Category,
                    Description = f.Description,
                    Priority = f.Priority,
                    Status = f.Status
                }).ToList()
            };
        }
    }
}
