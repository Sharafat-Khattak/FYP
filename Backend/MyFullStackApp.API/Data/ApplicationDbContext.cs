using Microsoft.EntityFrameworkCore;
using MyFullStackApp.API.Models;

namespace MyFullStackApp.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            base.OnConfiguring(optionsBuilder);
            optionsBuilder.ConfigureWarnings(warnings => 
                warnings.Ignore(Microsoft.EntityFrameworkCore.Diagnostics.RelationalEventId.PendingModelChangesWarning));
        }

        // Existing
        public DbSet<SampleEntity> SampleEntities { get; set; }

        // Authentication & Users
        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<UserRole> UserRoles { get; set; }

        // FYP System
        public DbSet<Student> Students { get; set; }
        public DbSet<Supervisor> Supervisors { get; set; }
        public DbSet<FYPProject> FYPProjects { get; set; }
        public DbSet<ProjectSubmission> ProjectSubmissions { get; set; }
        public DbSet<ProjectMilestone> ProjectMilestones { get; set; }
        
        // BPMN Workflow Entities
        public DbSet<Proposal> Proposals { get; set; }
        public DbSet<DefenseMeeting> DefenseMeetings { get; set; }
        public DbSet<FYPGroup> FYPGroups { get; set; }
        public DbSet<GroupMember> GroupMembers { get; set; }
        public DbSet<LogbookEntry> LogbookEntries { get; set; }
        public DbSet<LogbookAttendance> LogbookAttendances { get; set; }
        public DbSet<Meeting> Meetings { get; set; }
        public DbSet<MonthlyReport> MonthlyReports { get; set; }
        public DbSet<DefenseSession> DefenseSessions { get; set; }
        public DbSet<EvaluationCommitteeMember> EvaluationCommitteeMembers { get; set; }
        public DbSet<Evaluation> Evaluations { get; set; }
        public DbSet<FeedbackItem> FeedbackItems { get; set; }
        
        // Phase 5: Open House Entities
        public DbSet<FinalSubmission> FinalSubmissions { get; set; }
        public DbSet<OpenHouseEvent> OpenHouseEvents { get; set; }
        public DbSet<ProjectExhibition> ProjectExhibitions { get; set; }
        public DbSet<Award> Awards { get; set; }
        public DbSet<CompanyParticipant> CompanyParticipants { get; set; }

        // Project Defense System (Logbook-based defenses)
        public DbSet<ProjectDefense> ProjectDefenses { get; set; }
        public DbSet<ProjectDefenseEvaluation> ProjectDefenseEvaluations { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure SampleEntity (existing)
            modelBuilder.Entity<SampleEntity>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Description).HasMaxLength(500);
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("GETUTCDATE()");
            });

            // Configure User
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.Email).IsUnique();
                entity.Property(e => e.Email).IsRequired().HasMaxLength(255);
                entity.Property(e => e.PasswordHash).IsRequired();
                entity.Property(e => e.FirstName).IsRequired().HasMaxLength(100);
                entity.Property(e => e.LastName).IsRequired().HasMaxLength(100);
            });

            // Configure Role
            modelBuilder.Entity<Role>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.Name).IsUnique();
                entity.Property(e => e.Name).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Description).HasMaxLength(200);
            });

            // Configure UserRole
            modelBuilder.Entity<UserRole>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => new { e.UserId, e.RoleId }).IsUnique();

                entity.HasOne(e => e.User)
                    .WithMany(u => u.UserRoles)
                    .HasForeignKey(e => e.UserId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(e => e.Role)
                    .WithMany(r => r.UserRoles)
                    .HasForeignKey(e => e.RoleId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure Student
            modelBuilder.Entity<Student>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.StudentId).IsUnique();
                entity.Property(e => e.StudentId).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Program).IsRequired().HasMaxLength(100);
                entity.Property(e => e.PhoneNumber).HasMaxLength(20);

                entity.HasOne(e => e.User)
                    .WithOne(u => u.Student)
                    .HasForeignKey<Student>(e => e.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure Supervisor
            modelBuilder.Entity<Supervisor>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.EmployeeId).IsUnique();
                entity.Property(e => e.EmployeeId).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Department).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Specialization).HasMaxLength(200);

                entity.HasOne(e => e.User)
                    .WithOne(u => u.Supervisor)
                    .HasForeignKey<Supervisor>(e => e.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure FYPProject
            modelBuilder.Entity<FYPProject>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Description).HasMaxLength(1000);
                entity.Property(e => e.Status).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Grade).HasColumnType("decimal(5,2)");

                entity.HasOne(e => e.Student)
                    .WithMany(s => s.Projects)
                    .HasForeignKey(e => e.StudentId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(e => e.Supervisor)
                    .WithMany(s => s.SupervisedProjects)
                    .HasForeignKey(e => e.SupervisorId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            // Configure ProjectSubmission
            modelBuilder.Entity<ProjectSubmission>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
                entity.Property(e => e.FilePath).HasMaxLength(500);
                entity.Property(e => e.Feedback).HasMaxLength(1000);
                entity.Property(e => e.Score).HasColumnType("decimal(5,2)");

                entity.HasOne(e => e.Project)
                    .WithMany(p => p.Submissions)
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure ProjectMilestone
            modelBuilder.Entity<ProjectMilestone>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Description).HasMaxLength(1000);

                entity.HasOne(e => e.Project)
                    .WithMany(p => p.Milestones)
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // ========================================
            // BPMN Workflow Entity Configurations
            // ========================================
            
            // Proposal
            modelBuilder.Entity<Proposal>(entity =>
            {
                entity.HasKey(e => e.ProposalId);
                entity.Property(e => e.Title).IsRequired().HasMaxLength(500);
                entity.Property(e => e.Status).HasMaxLength(50);
                entity.HasIndex(e => e.StudentId);
                
                entity.HasOne(e => e.Student)
                    .WithMany()
                    .HasForeignKey(e => e.StudentId)
                    .OnDelete(DeleteBehavior.NoAction);
                    
                entity.HasOne(e => e.Supervisor)
                    .WithMany()
                    .HasForeignKey(e => e.SupervisorId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // FYPGroup
            modelBuilder.Entity<FYPGroup>(entity =>
            {
                entity.HasKey(e => e.GroupId);
                entity.Property(e => e.GroupName).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Status).HasMaxLength(50);
                
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // GroupMember
            modelBuilder.Entity<GroupMember>(entity =>
            {
                entity.HasKey(e => e.GroupMemberId);
                entity.Property(e => e.Role).HasMaxLength(100);
                entity.HasIndex(e => new { e.GroupId, e.StudentId }).IsUnique();
                
                entity.HasOne(e => e.Group)
                    .WithMany(g => g.Members)
                    .HasForeignKey(e => e.GroupId)
                    .OnDelete(DeleteBehavior.Cascade);
                    
                entity.HasOne(e => e.Student)
                    .WithMany()
                    .HasForeignKey(e => e.StudentId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // LogbookEntry
            modelBuilder.Entity<LogbookEntry>(entity =>
            {
                entity.HasKey(e => e.LogbookId);
                entity.Property(e => e.Description).IsRequired();
                entity.HasIndex(e => e.ProjectId);
                
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
                    
                entity.HasOne(e => e.Student)
                    .WithMany()
                    .HasForeignKey(e => e.StudentId)
                    .OnDelete(DeleteBehavior.NoAction);
                    
                entity.HasOne(e => e.Supervisor)
                    .WithMany()
                    .HasForeignKey(e => e.SupervisorId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // Meeting
            modelBuilder.Entity<Meeting>(entity =>
            {
                entity.HasKey(e => e.MeetingId);
                entity.Property(e => e.Status).HasMaxLength(50);
                entity.HasIndex(e => e.ProjectId);
                
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
                    
                entity.HasOne(e => e.Supervisor)
                    .WithMany()
                    .HasForeignKey(e => e.SupervisorId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // MonthlyReport
            modelBuilder.Entity<MonthlyReport>(entity =>
            {
                entity.HasKey(e => e.ReportId);
                entity.Property(e => e.ReportContent).IsRequired();
                entity.Property(e => e.Status).HasMaxLength(50);
                entity.HasIndex(e => new { e.ProjectId, e.Month, e.Year }).IsUnique();
                
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
                    
                entity.HasOne(e => e.Supervisor)
                    .WithMany()
                    .HasForeignKey(e => e.SupervisorId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // DefenseSession
            modelBuilder.Entity<DefenseSession>(entity =>
            {
                entity.HasKey(e => e.DefenseId);
                entity.Property(e => e.DefenseType).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Status).HasMaxLength(50);
                entity.HasIndex(e => e.ProjectId);
                
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // EvaluationCommitteeMember Configuration
            modelBuilder.Entity<EvaluationCommitteeMember>(entity =>
            {
                entity.HasKey(e => e.CommitteeId);
                entity.Property(e => e.EvaluatorType).HasMaxLength(50);
                entity.Property(e => e.Role).HasMaxLength(50);

                entity.HasOne(e => e.DefenseSession)
                    .WithMany(d => d.CommitteeMembers)
                    .HasForeignKey(e => e.DefenseId)
                    .OnDelete(DeleteBehavior.NoAction);

                entity.HasOne(e => e.ProjectDefense)
                    .WithMany(d => d.Evaluators)
                    .HasForeignKey(e => e.ProjectDefenseId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(e => e.Evaluator)
                    .WithMany()
                    .HasForeignKey(e => e.EvaluatorId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // Evaluation
            modelBuilder.Entity<Evaluation>(entity =>
            {
                entity.HasKey(e => e.EvaluationId);
                entity.Property(e => e.Score).HasColumnType("decimal(5,2)");
                entity.Property(e => e.MaxScore).HasColumnType("decimal(5,2)");
                entity.Property(e => e.TechnicalScore).HasColumnType("decimal(5,2)");
                entity.Property(e => e.PresentationScore).HasColumnType("decimal(5,2)");
                entity.Property(e => e.DocumentationScore).HasColumnType("decimal(5,2)");
                entity.Property(e => e.InnovationScore).HasColumnType("decimal(5,2)");
                entity.Property(e => e.EvaluatorType).HasMaxLength(50);
                entity.HasIndex(e => e.DefenseId);
                
                entity.HasOne(e => e.Defense)
                    .WithMany(d => d.Evaluations)
                    .HasForeignKey(e => e.DefenseId)
                    .OnDelete(DeleteBehavior.Cascade);
                    
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // FeedbackItem
            modelBuilder.Entity<FeedbackItem>(entity =>
            {
                entity.HasKey(e => e.FeedbackId);
                entity.Property(e => e.Category).HasMaxLength(200);
                entity.Property(e => e.Description).IsRequired();
                entity.Property(e => e.Priority).HasMaxLength(50);
                entity.Property(e => e.Status).HasMaxLength(50);
                
                entity.HasOne(e => e.Evaluation)
                    .WithMany(ev => ev.FeedbackItems)
                    .HasForeignKey(e => e.EvaluationId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Phase 5: Open House Entity Configurations
            
            // FinalSubmission
            modelBuilder.Entity<FinalSubmission>(entity =>
            {
                entity.HasKey(e => e.SubmissionId);
                entity.Property(e => e.DocumentationPath).HasMaxLength(500);
                entity.Property(e => e.PresentationPath).HasMaxLength(500);
                entity.Property(e => e.SourceCodePath).HasMaxLength(500);
                entity.Property(e => e.Status).HasMaxLength(50);
                entity.HasIndex(e => e.ProjectId);
                
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // OpenHouseEvent
            modelBuilder.Entity<OpenHouseEvent>(entity =>
            {
                entity.HasKey(e => e.EventId);
                entity.Property(e => e.Location).IsRequired().HasMaxLength(300);
                entity.Property(e => e.Status).HasMaxLength(50);
            });

            // ProjectExhibition
            modelBuilder.Entity<ProjectExhibition>(entity =>
            {
                entity.HasKey(e => e.ExhibitionId);
                entity.Property(e => e.BoothNumber).HasMaxLength(50);
                entity.Property(e => e.BrochurePath).HasMaxLength(500);
                entity.HasIndex(e => new { e.EventId, e.ProjectId }).IsUnique();
                
                entity.HasOne(e => e.Event)
                    .WithMany(ev => ev.Exhibitions)
                    .HasForeignKey(e => e.EventId)
                    .OnDelete(DeleteBehavior.Cascade);
                    
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // Award
            modelBuilder.Entity<Award>(entity =>
            {
                entity.HasKey(e => e.AwardId);
                entity.Property(e => e.AwardType).IsRequired().HasMaxLength(200);
                
                entity.HasOne(e => e.Event)
                    .WithMany(ev => ev.Awards)
                    .HasForeignKey(e => e.EventId)
                    .OnDelete(DeleteBehavior.Cascade);
                    
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // CompanyParticipant
            modelBuilder.Entity<CompanyParticipant>(entity =>
            {
                entity.HasKey(e => e.CompanyId);
                entity.Property(e => e.CompanyName).IsRequired().HasMaxLength(300);
                entity.Property(e => e.Representative).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Phone).HasMaxLength(50);
                
                entity.HasOne(e => e.Event)
                    .WithMany(ev => ev.Companies)
                    .HasForeignKey(e => e.EventId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // ProjectDefense Configuration
            modelBuilder.Entity<ProjectDefense>(entity =>
            {
                entity.HasKey(e => e.ProjectDefenseId);
                entity.Property(e => e.DefenseType).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Status).IsRequired().HasMaxLength(50);
                entity.Property(e => e.MeetingType).HasMaxLength(20);
                entity.HasIndex(e => e.GroupId);
                entity.HasIndex(e => e.ProjectId);
                
                entity.HasOne(e => e.Project)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectId)
                    .OnDelete(DeleteBehavior.NoAction);
                    
                entity.HasOne(e => e.Group)
                    .WithMany()
                    .HasForeignKey(e => e.GroupId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // ProjectDefenseEvaluation Configuration
            modelBuilder.Entity<ProjectDefenseEvaluation>(entity =>
            {
                entity.HasKey(e => e.EvaluationId);
                entity.Property(e => e.PresentationScore).HasColumnType("decimal(5,2)");
                entity.Property(e => e.TechnicalScore).HasColumnType("decimal(5,2)");
                entity.Property(e => e.QaScore).HasColumnType("decimal(5,2)");
                entity.Property(e => e.WeightedScore).HasColumnType("decimal(5,2)");
                entity.Property(e => e.FinalGrade).IsRequired().HasMaxLength(5);
                
                entity.HasOne(e => e.ProjectDefense)
                    .WithMany()
                    .HasForeignKey(e => e.ProjectDefenseId)
                    .OnDelete(DeleteBehavior.Cascade);
                    
                entity.HasOne(e => e.Evaluator)
                    .WithMany()
                    .HasForeignKey(e => e.EvaluatorId)
                    .OnDelete(DeleteBehavior.NoAction);
            });

            // Seed Roles
            modelBuilder.Entity<Role>().HasData(
                new Role { Id = 1, Name = "Student", Description = "Student role for FYP projects" },
                new Role { Id = 2, Name = "Supervisor", Description = "Supervisor role for guiding students" },
                new Role { Id = 3, Name = "Admin", Description = "Administrator role for system management" },
                new Role { Id = 4, Name = "FYP Coordinator", Description = "FYP Coordinator role for overseeing all projects" },
                new Role { Id = 5, Name = "Evaluation Committee", Description = "Evaluation Committee role for evaluating project defenses" }
            );

            // Seed Test Users (passwords are hashed "Test123!")
            var passwordHash = BCrypt.Net.BCrypt.HashPassword("Test123!");

            modelBuilder.Entity<User>().HasData(
                new User { Id = 1, Email = "student@test.com", PasswordHash = passwordHash, FirstName = "John", LastName = "Student", CreatedAt = DateTime.UtcNow, IsActive = true },
                new User { Id = 2, Email = "supervisor@test.com", PasswordHash = passwordHash, FirstName = "Jane", LastName = "Supervisor", CreatedAt = DateTime.UtcNow, IsActive = true },
                new User { Id = 3, Email = "admin@test.com", PasswordHash = passwordHash, FirstName = "Admin", LastName = "User", CreatedAt = DateTime.UtcNow, IsActive = true },
                new User { Id = 4, Email = "coordinator@test.com", PasswordHash = passwordHash, FirstName = "Coordinator", LastName = "User", CreatedAt = DateTime.UtcNow, IsActive = true },
                new User { Id = 5, Email = "evaluator@test.com", PasswordHash = passwordHash, FirstName = "Evaluator", LastName = "Committee", CreatedAt = DateTime.UtcNow, IsActive = true }
            );

            // Seed UserRoles
            modelBuilder.Entity<UserRole>().HasData(
                new UserRole { Id = 1, UserId = 1, RoleId = 1, AssignedAt = DateTime.UtcNow }, // Student
                new UserRole { Id = 2, UserId = 2, RoleId = 2, AssignedAt = DateTime.UtcNow }, // Supervisor
                new UserRole { Id = 3, UserId = 3, RoleId = 3, AssignedAt = DateTime.UtcNow }, // Admin
                new UserRole { Id = 4, UserId = 4, RoleId = 4, AssignedAt = DateTime.UtcNow }, // Coordinator
                new UserRole { Id = 5, UserId = 5, RoleId = 5, AssignedAt = DateTime.UtcNow }  // Evaluation Committee
            );

            // Seed Student Profile
            modelBuilder.Entity<Student>().HasData(
                new Student { Id = 1, UserId = 1, StudentId = "S001", Program = "Computer Science", Year = 4 }
            );

            // Seed Supervisor Profile
            modelBuilder.Entity<Supervisor>().HasData(
                new Supervisor { Id = 1, UserId = 2, EmployeeId = "E001", Department = "Computer Science", Specialization = "Software Engineering", MaxProjects = 5 }
            );

            // Seed existing SampleEntity data
            modelBuilder.Entity<SampleEntity>().HasData(
                new SampleEntity
                {
                    Id = 1,
                    Name = "Sample Item 1",
                    Description = "This is a sample item created during database initialization",
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true
                },
                new SampleEntity
                {
                    Id = 2,
                    Name = "Sample Item 2",
                    Description = "Another sample item for testing",
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true
                }
            );
        }
    }
}
