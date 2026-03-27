namespace MyFullStackApp.API.Models
{
    public class Award
    {
        public int AwardId { get; set; }
        public int EventId { get; set; }
        public int ProjectId { get; set; }
        public string AwardType { get; set; } = string.Empty; // Best Brochure, Best Prototype, etc.
        public DateTime AwardDate { get; set; }
        public string? Description { get; set; }
        
        // Navigation properties
        public OpenHouseEvent? Event { get; set; }
        public FYPProject? Project { get; set; }
    }
}
