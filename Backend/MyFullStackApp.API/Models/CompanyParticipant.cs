namespace MyFullStackApp.API.Models
{
    public class CompanyParticipant
    {
        public int CompanyId { get; set; }
        public int EventId { get; set; }
        public string CompanyName { get; set; } = string.Empty;
        public string Representative { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? Phone { get; set; }
        public string? InterestAreas { get; set; }
        public DateTime RegistrationDate { get; set; }
        
        // Navigation properties
        public OpenHouseEvent? Event { get; set; }
    }
}
