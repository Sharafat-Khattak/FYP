namespace MyFullStackApp.API.Models
{
    public class FYPGroup
    {
        public int GroupId { get; set; }
        public int? ProjectId { get; set; }
        public string GroupName { get; set; } = string.Empty;
        public DateTime RegistrationDate { get; set; }
        public string Status { get; set; } = "Active"; // Active, Completed, Cancelled
        public int? CoordinatorId { get; set; }
        
        // Navigation properties
        public FYPProject? Project { get; set; }
        public ICollection<GroupMember> Members { get; set; } = new List<GroupMember>();
    }
}
