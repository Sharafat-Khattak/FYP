namespace MyFullStackApp.API.Models
{
    public class ProjectExhibition
    {
        public int ExhibitionId { get; set; }
        public int EventId { get; set; }
        public int ProjectId { get; set; }
        public string? BoothNumber { get; set; }
        public string? BrochurePath { get; set; }
        public string? PrototypeDescription { get; set; }
        public DateTime RegistrationDate { get; set; }
        
        // Navigation properties
        public OpenHouseEvent? Event { get; set; }
        public FYPProject? Project { get; set; }
    }
}
