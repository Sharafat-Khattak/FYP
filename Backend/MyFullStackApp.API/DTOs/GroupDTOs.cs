namespace MyFullStackApp.API.DTOs
{
    // Request DTOs
    public class CreateGroupRequest
    {
        public string GroupName { get; set; } = string.Empty;
        public List<int> InitialMemberIds { get; set; } = new List<int>();
    }

    public class AddMemberRequest
    {
        public int StudentId { get; set; }
    }

    public class UpdateGroupRequest
    {
        public string GroupName { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
    }

    // Response DTOs
    public class GroupDTO
    {
        public int GroupId { get; set; }
        public string GroupName { get; set; } = string.Empty;
        public DateTime RegistrationDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public List<GroupMemberDTO> Members { get; set; } = new List<GroupMemberDTO>();
    }

    public class GroupMemberDTO
    {
        public int GroupMemberId { get; set; }
        public int StudentId { get; set; }
        public string StudentName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string StudentIdNumber { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty; // Lead, Member
        public DateTime JoinedDate { get; set; }
    }

    public class AvailableStudentDTO
    {
        public int StudentId { get; set; }
        public int UserId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string StudentIdNumber { get; set; } = string.Empty;
    }
}
