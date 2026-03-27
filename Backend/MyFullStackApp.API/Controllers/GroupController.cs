using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Data;
using MyFullStackApp.API.DTOs;
using MyFullStackApp.API.Models;
using System.Security.Claims;

namespace MyFullStackApp.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class GroupController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public GroupController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/group/my-group
        [HttpGet("my-group")]
        public async Task<ActionResult<GroupDTO>> GetMyGroup()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            // Get student record for current user
            var student = await _context.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
            {
                return NotFound(new { message = "Student record not found" });
            }

            // Find group that this student is a member of
            var groupMember = await _context.Set<GroupMember>()
                .Include(gm => gm.Group)
                    .ThenInclude(g => g.Members)
                        .ThenInclude(m => m.Student)
                            .ThenInclude(s => s.User)
                .FirstOrDefaultAsync(gm => gm.StudentId == student.Id);

            if (groupMember == null || groupMember.Group == null)
            {
                return NotFound(new { message = "You are not in any group" });
            }

            var group = groupMember.Group;

            var groupDto = new GroupDTO
            {
                GroupId = group.GroupId,
                GroupName = group.GroupName,
                RegistrationDate = group.RegistrationDate,
                Status = group.Status,
                Members = group.Members.Select(m => new GroupMemberDTO
                {
                    GroupMemberId = m.GroupMemberId,
                    StudentId = m.StudentId,
                    StudentName = m.Student?.User != null 
                        ? $"{m.Student.User.FirstName} {m.Student.User.LastName}" 
                        : "Unknown",
                    Email = m.Student?.User?.Email ?? "",
                    StudentIdNumber = m.Student?.StudentId ?? "",
                    Role = m.Role,
                    JoinedDate = m.JoinedDate
                }).ToList()
            };

            return Ok(groupDto);
        }

        // GET: api/group/{groupId}/members
        [HttpGet("{groupId}/members")]
        public async Task<ActionResult<List<object>>> GetGroupMembers(int groupId)
        {
            var group = await _context.FYPGroups
                .Include(g => g.Members)
                    .ThenInclude(m => m.Student)
                        .ThenInclude(s => s.User)
                .FirstOrDefaultAsync(g => g.GroupId == groupId);

            if (group == null)
            {
                return NotFound(new { message = "Group not found" });
            }

            var members = group.Members.Select(m => new
            {
                studentId = m.Student.Id,
                studentName = $"{m.Student.User.FirstName} {m.Student.User.LastName}",
                email = m.Student.User.Email,
                studentIdNumber = m.Student.StudentId,
                role = m.Role
            }).ToList();

            return Ok(members);
        }

        // POST: api/group
        [HttpPost]
        public async Task<ActionResult<GroupDTO>> CreateGroup([FromBody] CreateGroupRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            // Get student record for current user
            var student = await _context.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
            {
                return BadRequest(new { message = "Student record not found" });
            }

            // Check if student is already in a group
            var existingMembership = await _context.Set<GroupMember>()
                .AnyAsync(gm => gm.StudentId == student.Id);

            if (existingMembership)
            {
                return BadRequest(new { message = "You are already in a group" });
            }

            // Create new group
            var group = new FYPGroup
            {
                GroupName = request.GroupName,
                RegistrationDate = DateTime.UtcNow,
                Status = "Active"
            };

            _context.Set<FYPGroup>().Add(group);
            await _context.SaveChangesAsync();

            // Add creator as Lead member
            var creatorMember = new GroupMember
            {
                GroupId = group.GroupId,
                StudentId = student.Id,
                Role = "Lead",
                JoinedDate = DateTime.UtcNow
            };

            _context.Set<GroupMember>().Add(creatorMember);

            // Add initial members if provided (excluding the creator)
            foreach (var memberId in request.InitialMemberIds)
            {
                // Skip if this is the creator (already added as Lead)
                if (memberId == student.Id)
                {
                    continue;
                }

                // Check if student exists and is not already in a group
                var memberStudent = await _context.Students.FindAsync(memberId);
                if (memberStudent != null)
                {
                    var alreadyInGroup = await _context.Set<GroupMember>()
                        .AnyAsync(gm => gm.StudentId == memberId);

                    if (!alreadyInGroup)
                    {
                        var member = new GroupMember
                        {
                            GroupId = group.GroupId,
                            StudentId = memberId,
                            Role = "Member",
                            JoinedDate = DateTime.UtcNow
                        };
                        _context.Set<GroupMember>().Add(member);
                    }
                }
            }

            await _context.SaveChangesAsync();

            // Reload group with members
            var createdGroup = await _context.Set<FYPGroup>()
                .Include(g => g.Members)
                    .ThenInclude(m => m.Student)
                        .ThenInclude(s => s.User)
                .FirstOrDefaultAsync(g => g.GroupId == group.GroupId);

            if (createdGroup == null)
            {
                return StatusCode(500, new { message = "Error loading created group" });
            }

            var groupDto = new GroupDTO
            {
                GroupId = createdGroup.GroupId,
                GroupName = createdGroup.GroupName,
                RegistrationDate = createdGroup.RegistrationDate,
                Status = createdGroup.Status,
                Members = createdGroup.Members.Select(m => new GroupMemberDTO
                {
                    GroupMemberId = m.GroupMemberId,
                    StudentId = m.StudentId,
                    StudentName = m.Student?.User != null 
                        ? $"{m.Student.User.FirstName} {m.Student.User.LastName}" 
                        : "Unknown",
                    Email = m.Student?.User?.Email ?? "",
                    StudentIdNumber = m.Student?.StudentId ?? "",
                    Role = m.Role,
                    JoinedDate = m.JoinedDate
                }).ToList()
            };

            return CreatedAtAction(nameof(GetMyGroup), groupDto);
        }

        // POST: api/group/{id}/members
        [HttpPost("{id}/members")]
        public async Task<ActionResult> AddMember(int id, [FromBody] AddMemberRequest request)
        {
            var group = await _context.Set<FYPGroup>()
                .Include(g => g.Members)
                .FirstOrDefaultAsync(g => g.GroupId == id);

            if (group == null)
            {
                return NotFound(new { message = "Group not found" });
            }

            // Check if student exists
            var student = await _context.Students.FindAsync(request.StudentId);
            if (student == null)
            {
                return NotFound(new { message = "Student not found" });
            }

            // Check if student is already in a group
            var alreadyInGroup = await _context.Set<GroupMember>()
                .AnyAsync(gm => gm.StudentId == request.StudentId);

            if (alreadyInGroup)
            {
                return BadRequest(new { message = "Student is already in a group" });
            }

            // Check group size limit (max 4 members)
            if (group.Members.Count >= 4)
            {
                return BadRequest(new { message = "Group is full (maximum 4 members)" });
            }

            var member = new GroupMember
            {
                GroupId = id,
                StudentId = request.StudentId,
                Role = "Member",
                JoinedDate = DateTime.UtcNow
            };

            _context.Set<GroupMember>().Add(member);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Member added successfully" });
        }

        // DELETE: api/group/{id}/members/{studentId}
        [HttpDelete("{id}/members/{studentId}")]
        public async Task<ActionResult> RemoveMember(int id, int studentId)
        {
            var member = await _context.Set<GroupMember>()
                .FirstOrDefaultAsync(gm => gm.GroupId == id && gm.StudentId == studentId);

            if (member == null)
            {
                return NotFound(new { message = "Member not found in group" });
            }

            // Don't allow removing the lead if there are other members
            var group = await _context.Set<FYPGroup>()
                .Include(g => g.Members)
                .FirstOrDefaultAsync(g => g.GroupId == id);

            if (group != null && member.Role == "Lead" && group.Members.Count > 1)
            {
                return BadRequest(new { message = "Cannot remove group lead while other members exist. Transfer leadership first or remove other members." });
            }

            _context.Set<GroupMember>().Remove(member);
            await _context.SaveChangesAsync();

            // If this was the last member, delete the group
            var remainingMembers = await _context.Set<GroupMember>()
                .CountAsync(gm => gm.GroupId == id);

            if (remainingMembers == 0 && group != null)
            {
                _context.Set<FYPGroup>().Remove(group);
                await _context.SaveChangesAsync();
            }

            return Ok(new { message = "Member removed successfully" });
        }

        // PUT: api/group/{id}
        [HttpPut("{id}")]
        public async Task<ActionResult> UpdateGroup(int id, [FromBody] UpdateGroupRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var student = await _context.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
            {
                return BadRequest(new { message = "Student record not found" });
            }

            // Check if user is the group lead
            var leadMember = await _context.Set<GroupMember>()
                .FirstOrDefaultAsync(gm => gm.GroupId == id && gm.StudentId == student.Id && gm.Role == "Lead");

            if (leadMember == null)
            {
                return Forbid();
            }

            var group = await _context.Set<FYPGroup>()
                .FirstOrDefaultAsync(g => g.GroupId == id);

            if (group == null)
            {
                return NotFound(new { message = "Group not found" });
            }

            // Update group name if provided
            if (!string.IsNullOrEmpty(request.GroupName))
            {
                group.GroupName = request.GroupName;
            }

            // Update status if provided
            if (!string.IsNullOrEmpty(request.Status))
            {
                group.Status = request.Status;
            }

            await _context.SaveChangesAsync();

            return Ok(new { message = "Group updated successfully" });
        }

        // GET: api/group/available-students
        [HttpGet("available-students")]
        public async Task<ActionResult<List<AvailableStudentDTO>>> GetAvailableStudents()
        {
            // Get all students who are not in any group
            var studentsInGroups = await _context.Set<GroupMember>()
                .Select(gm => gm.StudentId)
                .ToListAsync();

            var availableStudents = await _context.Students
                .Include(s => s.User)
                .Where(s => !studentsInGroups.Contains(s.Id))
                .Select(s => new AvailableStudentDTO
                {
                    StudentId = s.Id,
                    UserId = s.UserId,
                    Name = s.User != null ? $"{s.User.FirstName} {s.User.LastName}" : "Unknown",
                    Email = s.User != null ? s.User.Email : "",
                    StudentIdNumber = s.StudentId
                })
                .ToListAsync();

            return Ok(availableStudents);
        }

        // DELETE: api/group/{id}
        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteGroup(int id)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out int userId))
            {
                return Unauthorized();
            }

            var student = await _context.Students
                .FirstOrDefaultAsync(s => s.UserId == userId);

            if (student == null)
            {
                return BadRequest(new { message = "Student record not found" });
            }

            // Check if user is the group lead
            var leadMember = await _context.Set<GroupMember>()
                .FirstOrDefaultAsync(gm => gm.GroupId == id && gm.StudentId == student.Id && gm.Role == "Lead");

            if (leadMember == null)
            {
                return Forbid();
            }

            var group = await _context.Set<FYPGroup>()
                .Include(g => g.Members)
                .FirstOrDefaultAsync(g => g.GroupId == id);

            if (group == null)
            {
                return NotFound(new { message = "Group not found" });
            }

            // Remove all members first
            _context.Set<GroupMember>().RemoveRange(group.Members);
            
            // Remove group
            _context.Set<FYPGroup>().Remove(group);
            
            await _context.SaveChangesAsync();

            return Ok(new { message = "Group deleted successfully" });
        }

        // GET: api/group/all - Get all groups (for coordinators)
        [HttpGet("all")]
        [Authorize(Roles = "FYP Coordinator")]
        public async Task<ActionResult<List<object>>> GetAllGroups()
        {
            try
            {
                var groups = await _context.FYPGroups
                    .Include(g => g.Members)
                        .ThenInclude(m => m.Student)
                    .Select(g => new
                    {
                        GroupId = g.GroupId,
                        GroupName = g.GroupName,
                        ProjectTitle = _context.FYPProjects
                            .Where(p => p.GroupId == g.GroupId)
                            .Select(p => p.Title)
                            .FirstOrDefault() ?? "Project Not Assigned",
                        ProjectId = _context.FYPProjects
                            .Where(p => p.GroupId == g.GroupId)
                            .Select(p => p.Id)
                            .FirstOrDefault(),
                        MemberCount = g.Members.Count,
                        RegistrationDate = g.RegistrationDate,
                        Status = g.Status
                    })
                    .OrderBy(g => g.GroupName)
                    .ToListAsync();

                return Ok(groups);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error fetching groups", error = ex.Message });
            }
        }

        // POST: api/group/sync-project-relationships - Sync project-group relationships (for coordinators)
        [HttpPost("sync-project-relationships")]
        [Authorize(Roles = "FYP Coordinator")]
        public async Task<ActionResult> SyncProjectGroupRelationships()
        {
            try
            {
                // Get all projects that have a GroupId
                var projectsWithGroups = await _context.FYPProjects
                    .Where(p => p.GroupId != null)
                    .ToListAsync();

                int updatedCount = 0;

                foreach (var project in projectsWithGroups)
                {
                    var group = await _context.FYPGroups.FindAsync(project.GroupId);
                    if (group != null && group.ProjectId != project.Id)
                    {
                        group.ProjectId = project.Id;
                        updatedCount++;
                    }
                }

                await _context.SaveChangesAsync();

                return Ok(new { 
                    message = "Project-group relationships synchronized successfully", 
                    updatedGroups = updatedCount 
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error syncing relationships", error = ex.Message });
            }
        }
    }
}
