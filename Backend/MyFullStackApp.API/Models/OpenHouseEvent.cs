namespace MyFullStackApp.API.Models
{
    public class OpenHouseEvent
    {
        public int EventId { get; set; }
        public DateTime EventDate { get; set; }
        public string Location { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = "Planned"; // Planned, Ongoing, Completed
        public DateTime CreatedDate { get; set; }
        
        // Navigation properties
        public ICollection<ProjectExhibition> Exhibitions { get; set; } = new List<ProjectExhibition>();
        public ICollection<Award> Awards { get; set; } = new List<Award>();
        public ICollection<CompanyParticipant> Companies { get; set; } = new List<CompanyParticipant>();
    }
}
