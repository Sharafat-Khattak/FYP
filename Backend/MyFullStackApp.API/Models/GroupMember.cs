namespace MyFullStackApp.API.Models
{
    public class GroupMember
    {
        public int GroupMemberId { get; set; }
        public int GroupId { get; set; }
        public int StudentId { get; set; }
        public string Role { get; set; } = "Member"; // Lead, Member
        public DateTime JoinedDate { get; set; }
        
        // Navigation properties
        public FYPGroup? Group { get; set; }
        public Student? Student { get; set; }
    }
}
