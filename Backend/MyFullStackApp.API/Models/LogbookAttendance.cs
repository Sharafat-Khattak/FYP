namespace MyFullStackApp.API.Models
{
    public class LogbookAttendance
    {
        public int Id { get; set; }
        public int LogbookEntryLogbookId { get; set; }  // Foreign key - matches database column
        public int StudentId { get; set; }
        public bool IsPresent { get; set; }

        // Navigation properties
        public LogbookEntry LogbookEntry { get; set; } = null!;
        public Student Student { get; set; } = null!;
    }
}
