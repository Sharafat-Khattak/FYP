# FYP Business Process Application - Project Flow

## Project Description
The FYP Business Process Application is a full-stack system for managing Final Year Project (FYP) activities across the complete academic workflow. It supports multiple roles (Student, Supervisor, Admin, FYP Coordinator, and Evaluation Committee) and digitizes proposal submission, group management, logbook tracking, monthly reporting, defense scheduling, evaluation, and progress monitoring.

The application is built with a React frontend and a .NET Web API backend, with SQL Server as the database. It enforces role-based access and process-driven flow so each stakeholder can perform their assigned tasks in one integrated system.

## Key Workflows / Features

### 1. Authentication and Role-Based Access
- Users can register and log in with role selection.
- The system issues JWT-based authentication tokens.
- Each user is redirected to a role-specific dashboard after login.
- Protected routes prevent unauthorized access to other role modules.

### 2. Student Workflow
- Submit and manage FYP proposals.
- View proposal review status and feedback.
- Manage group information and members.
- Create and track logbook entries.
- Submit monthly reports.
- View workflow status and meeting progress.
- View scheduled defenses and received feedback.

### 3. Supervisor Workflow
- Review and decide on student proposals.
- Approve or reject student logbook entries.
- View supervised students and project status.
- Monitor pending reviews and project progress.

### 4. FYP Coordinator Workflow
- Review proposals at coordinator stage.
- Monitor logbook and project progression across students/groups.
- Register groups and oversee project assignments.
- Schedule project defenses.
- View defense outcomes and overall process analytics.

### 5. Evaluation Committee Workflow
- View assigned defenses.
- Open defense evaluation forms.
- Submit scoring for presentation, technical quality, and Q&A.
- Complete evaluation records used in defense results.

### 6. Admin Workflow
- Manage users and system roles.
- Control activation/status of users.
- View system-level dashboard metrics and analytics.

### 7. Defense and Evaluation Process
- Defenses are scheduled with date/time and meeting type.
- Evaluators submit structured scoring.
- System computes weighted scores and supports result visibility.

### 8. Data and API Layer
- Backend exposes REST APIs for all major modules.
- Entity Framework Core handles data access and migrations.
- SQL Server stores users, roles, projects, proposals, groups, logbooks, reports, defenses, and evaluations.

### 9. Reporting and Monitoring
- Dashboards provide summary metrics per role.
- Process visibility is supported through status cards, tables, and workflow tracking views.

## Summary
This application serves as a centralized FYP process automation platform that reduces manual coordination, improves visibility for all stakeholders, and enforces structured academic project workflows from proposal to final defense.
