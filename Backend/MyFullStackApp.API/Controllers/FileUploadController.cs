using Microsoft.AspNetCore.Mvc;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FileUploadController : ControllerBase
    {
        private readonly IWebHostEnvironment _environment;
        private readonly ILogger<FileUploadController> _logger;

        public FileUploadController(IWebHostEnvironment environment, ILogger<FileUploadController> logger)
        {
            _environment = environment;
            _logger = logger;
        }

        // POST: api/fileupload
        [HttpPost]
        public async Task<ActionResult<string>> UploadFile([FromForm] IFormFile file, [FromForm] string category = "general")
        {
            try
            {
                if (file == null || file.Length == 0)
                    return BadRequest(new { message = "No file uploaded" });

                // Validate file type (PDF, DOCX, PPTX, ZIP)
                var allowedExtensions = new[] { ".pdf", ".docx", ".pptx", ".zip", ".doc", ".ppt" };
                var extension = Path.GetExtension(file.FileName).ToLowerInvariant();
                
                if (!allowedExtensions.Contains(extension))
                    return BadRequest(new { message = "Invalid file type. Allowed: PDF, DOCX, PPTX, ZIP" });

                // Validate file size (max 50MB)
                if (file.Length > 50 * 1024 * 1024)
                    return BadRequest(new { message = "File size exceeds 50MB limit" });

                // Create uploads directory if it doesn't exist
                var uploadsFolder = Path.Combine(_environment.ContentRootPath, "Uploads", category);
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                // Generate unique filename
                var uniqueFileName = $"{Guid.NewGuid()}_{file.FileName}";
                var filePath = Path.Combine(uploadsFolder, uniqueFileName);

                // Save file
                using (var stream = new FileStream(filePath, FileMode.Create))
                {
                    await file.CopyToAsync(stream);
                }

                // Return relative path
                var relativePath = Path.Combine("Uploads", category, uniqueFileName);
                _logger.LogInformation($"File uploaded successfully: {relativePath}");

                return Ok(new { 
                    filePath = relativePath.Replace("\\", "/"),
                    fileName = file.FileName,
                    fileSize = file.Length,
                    message = "File uploaded successfully"
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading file");
                return StatusCode(500, new { message = "Error uploading file", error = ex.Message });
            }
        }

        // GET: api/fileupload/{category}/{fileName}
        [HttpGet("{category}/{fileName}")]
        public IActionResult DownloadFile(string category, string fileName)
        {
            try
            {
                var filePath = Path.Combine(_environment.ContentRootPath, "Uploads", category, fileName);
                
                if (!System.IO.File.Exists(filePath))
                    return NotFound(new { message = "File not found" });

                var fileBytes = System.IO.File.ReadAllBytes(filePath);
                var contentType = GetContentType(fileName);
                
                return File(fileBytes, contentType, fileName);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error downloading file");
                return StatusCode(500, new { message = "Error downloading file" });
            }
        }

        // DELETE: api/fileupload/{category}/{fileName}
        [HttpDelete("{category}/{fileName}")]
        public IActionResult DeleteFile(string category, string fileName)
        {
            try
            {
                var filePath = Path.Combine(_environment.ContentRootPath, "Uploads", category, fileName);
                
                if (!System.IO.File.Exists(filePath))
                    return NotFound(new { message = "File not found" });

                System.IO.File.Delete(filePath);
                return Ok(new { message = "File deleted successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting file");
                return StatusCode(500, new { message = "Error deleting file" });
            }
        }

        private string GetContentType(string fileName)
        {
            var extension = Path.GetExtension(fileName).ToLowerInvariant();
            return extension switch
            {
                ".pdf" => "application/pdf",
                ".doc" => "application/msword",
                ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                ".ppt" => "application/vnd.ms-powerpoint",
                ".pptx" => "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                ".zip" => "application/zip",
                _ => "application/octet-stream"
            };
        }
    }
}
