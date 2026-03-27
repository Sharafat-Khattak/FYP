# Software Design Specification (SDS)
## FYP Management System

**Version:** 1.0  
**Date:** December 10, 2025  
**Author:** System Architecture Team

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [System Overview](#2-system-overview)
3. [System Architecture](#3-system-architecture)
4. [Data Model](#4-data-model)
5. [API Specifications](#5-api-specifications)
6. [User Interface Design](#6-user-interface-design)
7. [Security Design](#7-security-design)
8. [Workflow Design](#8-workflow-design)
9. [Technology Stack](#9-technology-stack)
10. [Deployment Architecture](#10-deployment-architecture)

---

## 1. Introduction

### 1.1 Purpose
This Software Design Specification (SDS) document provides a comprehensive architectural and design overview of the Final Year Project (FYP) Management System. It describes the system's structure, components, interfaces, and data flow to guide development and maintenance.

### 1.2 Scope
The FYP Management System is a full-stack web application designed to streamline the management of final year projects in an academic institution. It supports multiple user roles including Students, Supervisors, FYP Coordinators, Administrators, and Evaluation Committee Members.

### 1.3 Objectives
- Automate FYP proposal submission and approval workflows
- Facilitate communication between students and supervisors
- Track project progress through logbooks and monthly reports
- Schedule and manage defense meetings
- Provide comprehensive project evaluation capabilities
- Enable group project management
- Generate analytics and reports for administrators

### 1.4 Definitions and Acronyms
- **FYP**: Final Year Project
- **API**: Application Programming Interface
- **SPA**: Single Page Application
- **CRUD**: Create, Read, Update, Delete
- **JWT**: JSON Web Token
- **ORM**: Object-Relational Mapping
- **CORS**: Cross-Origin Resource Sharing
- **BPMN**: Business Process Model and Notation

---

## 2. System Overview

### 2.1 System Context
The FYP Management System is a web-based platform that manages the entire lifecycle of final year projects from proposal submission to final evaluation and grading.

### 2.2 User Roles

#### 2.2.1 Student
- Submit and edit project proposals
- Create and manage project groups
- Maintain project logbooks
- Submit monthly progress reports
- View defense schedules and feedback
- Track project workflow status

#### 2.2.2 Supervisor
- Review and approve/reject student proposals
- Provide feedback on proposals
- Approve logbook entries
- Monitor student progress
- Participate in project evaluations

#### 2.2.3 FYP Coordinator
- Review supervisor-approved proposals
- Schedule defense meetings
- Register and manage project groups
- Assign supervisors to projects
- Monitor overall project progress
- Generate reports

#### 2.2.4 Administrator
- Manage user accounts and roles
- Configure system settings
- View system analytics
- Monitor activity logs
- Manage permissions

#### 2.2.5 Evaluation Committee Member
- Evaluate project defenses
- Provide scores and feedback
- Review project submissions

### 2.3 Key Features

#### Proposal Management
- Multi-stage approval workflow (Student → Supervisor → Coordinator)
- Document upload and management
- Revision request handling
- Status tracking

#### Logbook Management
- Weekly/regular entry submission
- Supervisor approval workflow
- Attendance tracking
- Edit history and audit trail

#### Defense Management
- Meeting scheduling (physical/online)
- Automated notifications
- Score recording
- Attendance management

#### Group Management
- Group formation and registration
- Member management
- Collaborative proposal submission
- Group-based logbook entries

#### Evaluation System
- Structured evaluation forms
- Score calculation
- Feedback collection
- Final grade determination

---

## 3. System Architecture

### 3.1 Architecture Pattern
The system follows a **Three-Tier Architecture** pattern:

```
┌─────────────────────────────────────────┐
│     Presentation Layer (Frontend)       │
│         React SPA (Port 5173)           │
└─────────────────────────────────────────┘
                    ↕ HTTP/HTTPS
┌─────────────────────────────────────────┐
│    Application Layer (Backend API)      │
│      .NET Web API (Port 7000/5000)      │
└─────────────────────────────────────────┘
                    ↕ EF Core
┌─────────────────────────────────────────┐
│       Data Layer (Database)             │
│    SQL Server / LocalDB                 │
└─────────────────────────────────────────┘
```

### 3.2 Frontend Architecture

#### 3.2.1 Technology Stack
- **React 18+**: UI library
- **React Router**: Client-side routing
- **Axios**: HTTP client
- **Vite**: Build tool and dev server

#### 3.2.2 Component Structure
```
src/
├── components/
│   ├── admin/              # Admin-specific components
│   │   ├── UserManagement.jsx
│   │   ├── RolesPermissions.jsx
│   │   ├── Analytics.jsx
│   │   ├── ActivityLogs.jsx
│   │   └── Settings.jsx
│   ├── student/            # Student-specific components
│   │   ├── ProposalForm.jsx
│   │   ├── ProposalList.jsx
│   │   ├── EditProposal.jsx
│   │   ├── LogbookForm.jsx
│   │   ├── MonthlyReportForm.jsx
│   │   ├── DefenseInfo.jsx
│   │   ├── FeedbackViewer.jsx
│   │   ├── GroupManagement.jsx
│   │   └── MyProject.jsx
│   ├── supervisor/         # Supervisor-specific components
│   │   ├── ProposalReview.jsx
│   │   └── LogbookApproval.jsx
│   ├── coordinator/        # Coordinator-specific components
│   │   ├── DefenseScheduler.jsx
│   │   ├── GroupRegistration.jsx
│   │   ├── CoordinatorReview.jsx
│   │   ├── AllProjects.jsx
│   │   └── SupervisorsList.jsx
│   ├── committee/          # Committee-specific components
│   │   └── EvaluationForm.jsx
│   ├── dashboards/         # Role-based dashboards
│   │   ├── StudentDashboard.jsx
│   │   ├── SupervisorDashboard.jsx
│   │   ├── AdminDashboard.jsx
│   │   └── CoordinatorDashboard.jsx
│   ├── shared/             # Shared components
│   │   ├── Sidebar.jsx
│   │   ├── ThemeToggle.jsx
│   │   ├── WorkflowStatus.jsx
│   │   └── MeetingCounter.jsx
│   ├── Login.jsx
│   ├── Profile.jsx
│   └── ProtectedRoute.jsx
├── services/               # API service layer
│   ├── api.js
│   └── authService.js
├── styles/                 # Global styles
│   ├── LightTheme.css
│   └── Animations.css
├── App.jsx                 # Main application component
├── App.css
├── index.css               # Global styles
└── main.jsx                # Application entry point
```

#### 3.2.3 Routing Strategy
- **Protected Routes**: All routes except login require authentication
- **Role-Based Access**: Routes are protected based on user roles
- **Dynamic Redirects**: Users are redirected to their role-specific dashboard after login

### 3.3 Backend Architecture

#### 3.3.1 Technology Stack
- **.NET 10.0**: Web API framework
- **Entity Framework Core**: ORM
- **SQL Server**: Database
- **JWT**: Authentication
- **Swagger**: API documentation

#### 3.3.2 Project Structure
```
Backend/MyFullStackApp.API/
├── Controllers/            # API endpoints
│   ├── AuthController.cs
│   ├── ProposalsController.cs
│   ├── LogbookController.cs
│   ├── DefenseMeetingsController.cs
│   ├── EvaluationsController.cs
│   ├── MonthlyReportsController.cs
│   ├── GroupController.cs
│   ├── ProjectsController.cs
│   ├── SupervisorsController.cs
│   ├── AdminController.cs
│   ├── WorkflowController.cs
│   └── FileUploadController.cs
├── Models/                 # Entity models
│   ├── User.cs
│   ├── Role.cs
│   ├── UserRole.cs
│   ├── Student.cs
│   ├── Supervisor.cs
│   ├── FYPProject.cs
│   ├── FYPGroup.cs
│   ├── GroupMember.cs
│   ├── Proposal.cs
│   ├── LogbookEntry.cs
│   ├── LogbookAttendance.cs
│   ├── MonthlyReport.cs
│   ├── DefenseMeeting.cs
│   ├── DefenseSession.cs
│   ├── Evaluation.cs
│   ├── EvaluationCommitteeMember.cs
│   ├── ProjectSubmission.cs
│   ├── ProjectMilestone.cs
│   ├── FeedbackItem.cs
│   ├── Meeting.cs
│   ├── CompanyParticipant.cs
│   ├── OpenHouseEvent.cs
│   ├── ProjectExhibition.cs
│   ├── Award.cs
│   └── FinalSubmission.cs
├── DTOs/                   # Data Transfer Objects
├── Services/               # Business logic layer
│   ├── IAuthService.cs
│   ├── AuthService.cs
│   ├── IProposalService.cs
│   ├── ProposalService.cs
│   ├── ILogbookService.cs
│   ├── LogbookService.cs
│   ├── IDefenseMeetingService.cs
│   ├── DefenseMeetingService.cs
│   ├── IDefenseService.cs
│   ├── DefenseService.cs
│   ├── IEvaluationService.cs
│   ├── EvaluationService.cs
│   ├── IMonthlyReportService.cs
│   ├── MonthlyReportService.cs
│   ├── IWorkflowService.cs
│   └── WorkflowService.cs
├── Data/                   # Database context
│   └── ApplicationDbContext.cs
├── Migrations/             # EF Core migrations
├── Uploads/                # File storage
├── Program.cs              # Application configuration
└── appsettings.json        # Configuration settings
```

#### 3.3.3 Layered Architecture

**Controller Layer**
- Handles HTTP requests and responses
- Validates input data
- Calls service layer methods
- Returns appropriate HTTP status codes

**Service Layer**
- Contains business logic
- Implements workflow rules
- Handles data validation
- Manages transactions

**Data Access Layer**
- Entity Framework Core DbContext
- Database queries and operations
- Migration management

### 3.4 Communication Flow

```
User Action (Frontend)
        ↓
React Component
        ↓
API Service (Axios)
        ↓
HTTP Request
        ↓
.NET Controller
        ↓
Service Layer
        ↓
EF Core DbContext
        ↓
SQL Server Database
        ↓
Response (JSON)
        ↓
Frontend State Update
        ↓
UI Re-render
```

---

## 4. Data Model

### 4.1 Entity Relationship Diagram

```
┌──────────────┐
│     User     │
├──────────────┤
│ Id (PK)      │
│ Email        │
│ PasswordHash │
│ FirstName    │
│ LastName     │
│ CreatedAt    │
│ LastLoginAt  │
│ IsActive     │
└──────────────┘
       │
       ├─────────────┬──────────────┐
       │             │              │
┌──────▼──────┐ ┌───▼────────┐ ┌──▼─────────┐
│  UserRole   │ │  Student   │ │ Supervisor │
├─────────────┤ ├────────────┤ ├────────────┤
│ UserId (FK) │ │ UserId(FK) │ │ UserId(FK) │
│ RoleId (FK) │ │ StudentId  │ │ EmployeeId │
└─────────────┘ │ Program    │ │ Department │
                │ Year       │ │ MaxProjects│
                └────────────┘ └────────────┘
                       │              │
                       └──────┬───────┘
                              │
                      ┌───────▼────────┐
                      │   FYPProject   │
                      ├────────────────┤
                      │ Id (PK)        │
                      │ Title          │
                      │ Description    │
                      │ StudentId (FK) │
                      │ SupervisorId   │
                      │ GroupId (FK)   │
                      │ ProposalId(FK) │
                      │ Status         │
                      │ StartDate      │
                      │ EndDate        │
                      │ Grade          │
                      └────────────────┘
                              │
                ┌─────────────┼─────────────┐
                │             │             │
        ┌───────▼──────┐ ┌───▼────────┐ ┌─▼──────────┐
        │   Proposal   │ │  Logbook   │ │ Submission │
        ├──────────────┤ │   Entry    │ ├────────────┤
        │ ProposalId   │ ├────────────┤ │ Id (PK)    │
        │ StudentId    │ │ LogbookId  │ │ ProjectId  │
        │ Title        │ │ ProjectId  │ │ Title      │
        │ Description  │ │ StudentId  │ │ FilePath   │
        │ Status       │ │ EntryDate  │ │ SubmitDate │
        │ SupervisorId │ │ WorkDone   │ └────────────┘
        │ CoordinatorId│ │ Approved   │
        │ DocumentPath │ └────────────┘
        └──────────────┘
                │
        ┌───────▼──────────┐
        │ DefenseMeeting   │
        ├──────────────────┤
        │ MeetingId (PK)   │
        │ ProposalId (FK)  │
        │ ScheduledDate    │
        │ MeetingType      │
        │ Status           │
        │ DefenseScore     │
        └──────────────────┘
                │
        ┌───────▼──────────┐
        │   Evaluation     │
        ├──────────────────┤
        │ EvaluationId(PK) │
        │ DefenseId (FK)   │
        │ ProjectId (FK)   │
        │ Score            │
        │ Comments         │
        └──────────────────┘
```

### 4.2 Core Entities

#### 4.2.1 User
**Purpose**: Stores user authentication and basic profile information

| Field | Type | Description |
|-------|------|-------------|
| Id | int | Primary key |
| Email | string | Unique email address |
| PasswordHash | string | Hashed password |
| FirstName | string | User's first name |
| LastName | string | User's last name |
| CreatedAt | DateTime | Account creation timestamp |
| LastLoginAt | DateTime? | Last login timestamp |
| IsActive | bool | Account status |

**Relationships**:
- One-to-Many with UserRole
- One-to-One with Student
- One-to-One with Supervisor

#### 4.2.2 Student
**Purpose**: Stores student-specific information

| Field | Type | Description |
|-------|------|-------------|
| Id | int | Primary key |
| UserId | int | Foreign key to User |
| StudentId | string | University student ID |
| Program | string | Academic program |
| Year | int | Current year of study |
| PhoneNumber | string? | Contact number |

**Relationships**:
- Many-to-One with User
- One-to-Many with FYPProject

#### 4.2.3 Supervisor
**Purpose**: Stores supervisor-specific information

| Field | Type | Description |
|-------|------|-------------|
| Id | int | Primary key |
| UserId | int | Foreign key to User |
| EmployeeId | string | Employee ID |
| Department | string | Department name |
| Specialization | string? | Area of expertise |
| MaxProjects | int | Maximum projects allowed |

**Relationships**:
- Many-to-One with User
- One-to-Many with FYPProject

#### 4.2.4 FYPProject
**Purpose**: Represents a final year project

| Field | Type | Description |
|-------|------|-------------|
| Id | int | Primary key |
| Title | string | Project title |
| Description | string | Project description |
| StudentId | int | Foreign key to Student |
| SupervisorId | int | Foreign key to Supervisor |
| GroupId | int? | Foreign key to FYPGroup |
| ProposalId | int? | Foreign key to Proposal |
| Status | string | Pending, InProgress, Completed, Cancelled |
| StartDate | DateTime | Project start date |
| EndDate | DateTime? | Project end date |
| Grade | decimal? | Final grade |
| CreatedAt | DateTime | Creation timestamp |

**Relationships**:
- Many-to-One with Student
- Many-to-One with Supervisor
- Many-to-One with FYPGroup
- One-to-One with Proposal
- One-to-Many with ProjectSubmission
- One-to-Many with ProjectMilestone
- One-to-Many with LogbookEntry

#### 4.2.5 Proposal
**Purpose**: Stores project proposal information

| Field | Type | Description |
|-------|------|-------------|
| ProposalId | int | Primary key |
| StudentId | int | Foreign key to Student |
| Title | string | Proposal title |
| Description | string | Project description |
| Objectives | string | Project objectives |
| Methodology | string | Proposed methodology |
| ExpectedOutcomes | string? | Expected results |
| Tools | string? | Tools and technologies |
| DocumentPath | string? | Uploaded document path |
| SubmissionDate | DateTime | Submission timestamp |
| Status | string | Draft, Submitted, Approved, Rejected, etc. |
| SupervisorComments | string? | Supervisor feedback |
| ReviewDate | DateTime? | Review timestamp |
| SupervisorId | int? | Assigned supervisor |
| GroupId | int? | Associated group |
| CoordinatorId | int? | Coordinator who reviewed |
| CoordinatorComments | string? | Coordinator feedback |
| CoordinatorReviewDate | DateTime? | Coordinator review date |
| DefenseMeetingId | int? | Associated defense meeting |

**Status Values**:
- Draft
- Submitted
- Approved (by Supervisor)
- SubmittedToCoordinator
- CoordinatorApproved
- Rejected
- RevisionRequested
- CoordinatorRejected

**Relationships**:
- Many-to-One with Student
- Many-to-One with Supervisor
- Many-to-One with FYPGroup
- One-to-One with DefenseMeeting

#### 4.2.6 FYPGroup
**Purpose**: Manages group projects

| Field | Type | Description |
|-------|------|-------------|
| GroupId | int | Primary key |
| ProjectId | int? | Associated project |
| GroupName | string | Group name |
| RegistrationDate | DateTime | Registration date |
| Status | string | Active, Completed, Cancelled |
| CoordinatorId | int? | Coordinator who registered |

**Relationships**:
- One-to-One with FYPProject
- One-to-Many with GroupMember

#### 4.2.7 GroupMember
**Purpose**: Links students to groups

| Field | Type | Description |
|-------|------|-------------|
| Id | int | Primary key |
| GroupId | int | Foreign key to FYPGroup |
| StudentId | int | Foreign key to Student |
| Role | string | Leader, Member |
| JoinedDate | DateTime | Join timestamp |

#### 4.2.8 LogbookEntry
**Purpose**: Tracks project progress through logbook entries

| Field | Type | Description |
|-------|------|-------------|
| LogbookId | int | Primary key |
| ProjectId | int | Foreign key to FYPProject |
| StudentId | int | Foreign key to Student |
| GroupId | int? | Foreign key to FYPGroup |
| EntryDate | DateTime | Entry creation date |
| MeetingDate | DateTime | Meeting date |
| Description | string | Entry description |
| WorkDone | string? | Work completed |
| NextSteps | string? | Planned next steps |
| SupervisorAvailable | bool | Supervisor attendance |
| SupervisorApproved | bool? | Approval status |
| SupervisorComments | string? | Supervisor feedback |
| ApprovalDate | DateTime? | Approval timestamp |
| SupervisorId | int? | Supervisor who approved |
| LastEditedBy | int? | User who last edited |
| LastEditedAt | DateTime? | Last edit timestamp |

**Relationships**:
- Many-to-One with FYPProject
- Many-to-One with Student
- Many-to-One with Supervisor
- Many-to-One with FYPGroup
- One-to-Many with LogbookAttendance

#### 4.2.9 DefenseMeeting
**Purpose**: Manages proposal defense meetings

| Field | Type | Description |
|-------|------|-------------|
| MeetingId | int | Primary key |
| ProposalId | int | Foreign key to Proposal |
| ScheduledDate | DateTime | Meeting date |
| ScheduledTime | string | Meeting time |
| MeetingType | string | Physical, Online |
| PhysicalLocation | string? | Room/building |
| OnlineMeetingLink | string? | Video call link |
| Status | string | Scheduled, Completed, Cancelled |
| CoordinatorId | int | Coordinator who scheduled |
| AttendanceNotes | string? | Attendance information |
| DefenseScore | int? | Score out of 100 |
| CreatedDate | DateTime | Creation timestamp |
| CompletedDate | DateTime? | Completion timestamp |

**Relationships**:
- One-to-One with Proposal

#### 4.2.10 MonthlyReport
**Purpose**: Stores monthly progress reports

| Field | Type | Description |
|-------|------|-------------|
| ReportId | int | Primary key |
| ProjectId | int | Foreign key to FYPProject |
| StudentId | int | Foreign key to Student |
| Month | int | Report month (1-12) |
| Year | int | Report year |
| ProgressSummary | string | Progress description |
| Challenges | string? | Challenges faced |
| NextMonthPlan | string? | Next month's plan |
| SubmissionDate | DateTime | Submission timestamp |
| Status | string | Submitted, Reviewed |

#### 4.2.11 Evaluation
**Purpose**: Stores project evaluations

| Field | Type | Description |
|-------|------|-------------|
| EvaluationId | int | Primary key |
| DefenseId | int | Foreign key to DefenseSession |
| ProjectId | int | Foreign key to FYPProject |
| EvaluatorId | int | Evaluator user ID |
| TechnicalScore | decimal | Technical score |
| PresentationScore | decimal | Presentation score |
| DocumentationScore | decimal | Documentation score |
| TotalScore | decimal | Total score |
| Comments | string? | Evaluator comments |
| EvaluationDate | DateTime | Evaluation timestamp |

### 4.3 Database Indexes

**Performance Optimization Indexes**:
- User.Email (Unique)
- Student.StudentId (Unique)
- Supervisor.EmployeeId (Unique)
- Proposal.StudentId
- Proposal.SupervisorId
- Proposal.Status
- LogbookEntry.ProjectId
- LogbookEntry.StudentId
- DefenseMeeting.ProposalId
- FYPProject.StudentId
- FYPProject.SupervisorId

---

## 5. API Specifications

### 5.1 API Architecture

**Base URL**: `https://localhost:7000/api`

**Authentication**: JWT Bearer Token

**Response Format**: JSON

**HTTP Status Codes**:
- 200: Success
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

### 5.2 Authentication Endpoints

#### POST /api/auth/login
**Description**: Authenticate user and receive JWT token

**Request Body**:
```json
{
  "email": "student@example.com",
  "password": "password123"
}
```

**Response**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "student@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "roles": ["Student"]
  }
}
```

#### POST /api/auth/register
**Description**: Register new user

**Request Body**:
```json
{
  "email": "newuser@example.com",
  "password": "password123",
  "firstName": "Jane",
  "lastName": "Smith",
  "role": "Student"
}
```

### 5.3 Proposal Endpoints

#### GET /api/proposals
**Description**: Get all proposals (filtered by role)

**Query Parameters**:
- `status`: Filter by status
- `studentId`: Filter by student
- `supervisorId`: Filter by supervisor

**Response**:
```json
[
  {
    "proposalId": 1,
    "title": "AI-Based Recommendation System",
    "description": "...",
    "status": "Submitted",
    "submissionDate": "2025-12-01T10:00:00Z",
    "studentName": "John Doe"
  }
]
```

#### GET /api/proposals/{id}
**Description**: Get proposal by ID

#### POST /api/proposals
**Description**: Create new proposal

**Request Body**:
```json
{
  "title": "Project Title",
  "description": "Project description",
  "objectives": "Project objectives",
  "methodology": "Proposed methodology",
  "expectedOutcomes": "Expected results",
  "tools": "Technologies to be used"
}
```

#### PUT /api/proposals/{id}
**Description**: Update proposal

#### POST /api/proposals/{id}/submit
**Description**: Submit proposal for review

#### POST /api/proposals/{id}/approve
**Description**: Approve proposal (Supervisor)

**Request Body**:
```json
{
  "comments": "Good proposal, approved"
}
```

#### POST /api/proposals/{id}/reject
**Description**: Reject proposal

**Request Body**:
```json
{
  "comments": "Needs more detail in methodology"
}
```

#### POST /api/proposals/{id}/coordinator-approve
**Description**: Coordinator approval

#### POST /api/proposals/{id}/coordinator-reject
**Description**: Coordinator rejection

#### POST /api/proposals/{id}/upload-document
**Description**: Upload proposal document

**Request**: Multipart form data with file

### 5.4 Logbook Endpoints

#### GET /api/logbook
**Description**: Get logbook entries

**Query Parameters**:
- `projectId`: Filter by project
- `studentId`: Filter by student
- `approved`: Filter by approval status

#### POST /api/logbook
**Description**: Create logbook entry

**Request Body**:
```json
{
  "projectId": 1,
  "meetingDate": "2025-12-10T14:00:00Z",
  "description": "Weekly progress meeting",
  "workDone": "Completed database design",
  "nextSteps": "Implement API endpoints",
  "supervisorAvailable": true
}
```

#### PUT /api/logbook/{id}
**Description**: Update logbook entry

#### POST /api/logbook/{id}/approve
**Description**: Approve logbook entry (Supervisor)

#### POST /api/logbook/{id}/reject
**Description**: Reject logbook entry

### 5.5 Defense Meeting Endpoints

#### GET /api/defense-meetings
**Description**: Get all defense meetings

#### POST /api/defense-meetings
**Description**: Schedule defense meeting

**Request Body**:
```json
{
  "proposalId": 1,
  "scheduledDate": "2025-12-15T10:00:00Z",
  "scheduledTime": "10:00 AM",
  "meetingType": "Physical",
  "physicalLocation": "Room 301, CS Building"
}
```

#### PUT /api/defense-meetings/{id}
**Description**: Update defense meeting

#### POST /api/defense-meetings/{id}/complete
**Description**: Mark meeting as completed

**Request Body**:
```json
{
  "defenseScore": 85,
  "attendanceNotes": "All members present"
}
```

### 5.6 Group Management Endpoints

#### GET /api/groups
**Description**: Get all groups

#### POST /api/groups
**Description**: Create new group

**Request Body**:
```json
{
  "groupName": "Team Alpha",
  "members": [
    { "studentId": 1, "role": "Leader" },
    { "studentId": 2, "role": "Member" }
  ]
}
```

#### PUT /api/groups/{id}
**Description**: Update group

#### POST /api/groups/{id}/add-member
**Description**: Add member to group

#### DELETE /api/groups/{id}/remove-member/{studentId}
**Description**: Remove member from group

### 5.7 Project Endpoints

#### GET /api/projects
**Description**: Get all projects

#### GET /api/projects/{id}
**Description**: Get project by ID

#### POST /api/projects
**Description**: Create new project

#### PUT /api/projects/{id}
**Description**: Update project

#### GET /api/projects/student/{studentId}
**Description**: Get student's projects

#### GET /api/projects/supervisor/{supervisorId}
**Description**: Get supervisor's projects

### 5.8 File Upload Endpoints

#### POST /api/file-upload/proposal
**Description**: Upload proposal document

#### POST /api/file-upload/report
**Description**: Upload report document

#### GET /api/file-upload/{filename}
**Description**: Download file

### 5.9 Admin Endpoints

#### GET /api/admin/users
**Description**: Get all users

#### POST /api/admin/users
**Description**: Create user

#### PUT /api/admin/users/{id}
**Description**: Update user

#### DELETE /api/admin/users/{id}
**Description**: Delete user

#### GET /api/admin/analytics
**Description**: Get system analytics

#### GET /api/admin/activity-logs
**Description**: Get activity logs

---

## 6. User Interface Design

### 6.1 Design Principles

#### 6.1.1 Visual Design
- **Modern Aesthetic**: Clean, professional interface with vibrant colors
- **Dark Theme**: Default dark mode with light theme option
- **Glassmorphism**: Frosted glass effects for cards and modals
- **Smooth Animations**: Micro-animations for enhanced UX
- **Responsive Design**: Mobile-first approach

#### 6.1.2 Color Palette
```css
/* Primary Colors */
--primary-color: #6366f1;      /* Indigo */
--secondary-color: #8b5cf6;    /* Purple */
--accent-color: #ec4899;       /* Pink */

/* Background Colors */
--bg-primary: #0f172a;         /* Dark blue */
--bg-secondary: #1e293b;       /* Lighter dark */
--bg-card: rgba(30, 41, 59, 0.8);

/* Text Colors */
--text-primary: #f1f5f9;
--text-secondary: #94a3b8;

/* Status Colors */
--success: #10b981;
--warning: #f59e0b;
--error: #ef4444;
--info: #3b82f6;
```

#### 6.1.3 Typography
- **Font Family**: 'Inter', 'Segoe UI', sans-serif
- **Headings**: Bold, larger sizes
- **Body Text**: Regular weight, readable size (16px base)

### 6.2 Layout Structure

#### 6.2.1 Dashboard Layout
```
┌─────────────────────────────────────────────┐
│              Top Navigation Bar              │
│  Logo    |    User Info    |    Theme Toggle │
├──────┬──────────────────────────────────────┤
│      │                                       │
│      │         Main Content Area            │
│ Side │                                       │
│ bar  │    Dashboard Cards / Components      │
│      │                                       │
│      │                                       │
├──────┴──────────────────────────────────────┤
│                  Footer                      │
└─────────────────────────────────────────────┘
```

#### 6.2.2 Sidebar Navigation
- Collapsible sidebar
- Role-based menu items
- Active route highlighting
- Icons for each menu item

### 6.3 Key UI Components

#### 6.3.1 Login Page
- Centered login form
- Role selection dropdown
- Email and password fields
- "Remember me" checkbox
- Animated background

#### 6.3.2 Dashboard Cards
- Statistics cards with icons
- Gradient backgrounds
- Hover effects
- Quick action buttons

#### 6.3.3 Forms
- Labeled input fields
- Validation feedback
- Submit/Cancel buttons
- File upload with drag-and-drop

#### 6.3.4 Tables
- Sortable columns
- Pagination
- Search/filter functionality
- Action buttons per row

#### 6.3.5 Modals
- Glassmorphic design
- Backdrop blur
- Smooth open/close animations
- Responsive sizing

### 6.4 Page Specifications

#### 6.4.1 Student Dashboard
**Components**:
- Welcome message
- Quick stats (proposals, logbook entries, upcoming defenses)
- Recent activities
- Action buttons (Submit Proposal, Add Logbook Entry)
- Workflow status indicator

#### 6.4.2 Proposal Form
**Fields**:
- Title (text input)
- Description (textarea)
- Objectives (textarea)
- Methodology (textarea)
- Expected Outcomes (textarea)
- Tools & Technologies (text input)
- Document Upload (file input)

**Actions**:
- Save as Draft
- Submit for Review
- Cancel

#### 6.4.3 Proposal Review (Supervisor)
**Components**:
- Proposal list with filters
- Proposal details modal
- Document viewer/download
- Approval/rejection form
- Comment section

#### 6.4.4 Defense Scheduler (Coordinator)
**Components**:
- Calendar view
- Meeting list
- Schedule form
- Meeting type selector (Physical/Online)
- Location/link input

---

## 7. Security Design

### 7.1 Authentication & Authorization

#### 7.1.1 JWT Authentication
**Token Structure**:
```json
{
  "sub": "user@example.com",
  "userId": "1",
  "roles": ["Student"],
  "exp": 1702234567,
  "iss": "FYPManagementSystem",
  "aud": "FYPManagementSystem"
}
```

**Token Lifecycle**:
- Issued on successful login
- Stored in browser localStorage
- Sent in Authorization header: `Bearer <token>`
- Expires after configured time (default: 24 hours)
- Validated on each API request

#### 7.1.2 Role-Based Access Control (RBAC)
**Roles**:
- Student
- Supervisor
- FYP Coordinator
- Administrator
- Evaluation Committee Member

**Permission Matrix**:

| Resource | Student | Supervisor | Coordinator | Admin |
|----------|---------|------------|-------------|-------|
| Create Proposal | ✓ | ✗ | ✗ | ✗ |
| Edit Own Proposal | ✓ | ✗ | ✗ | ✓ |
| Review Proposal | ✗ | ✓ | ✓ | ✓ |
| Schedule Defense | ✗ | ✗ | ✓ | ✓ |
| Manage Users | ✗ | ✗ | ✗ | ✓ |
| View All Projects | ✗ | Own Only | ✓ | ✓ |

### 7.2 Data Security

#### 7.2.1 Password Security
- Passwords hashed using bcrypt
- Minimum password length: 8 characters
- Password complexity requirements
- No plain-text password storage

#### 7.2.2 Input Validation
- Server-side validation for all inputs
- SQL injection prevention via parameterized queries (EF Core)
- XSS prevention via input sanitization
- File upload validation (type, size)

#### 7.2.3 HTTPS/TLS
- All communications over HTTPS
- TLS 1.2 or higher
- Certificate validation

### 7.3 File Security

#### 7.3.1 Upload Restrictions
- Allowed file types: PDF, DOCX, XLSX, PNG, JPG
- Maximum file size: 10MB
- Virus scanning (recommended)
- Unique filename generation

#### 7.3.2 Access Control
- Files stored outside web root
- Access via authenticated API endpoint
- User authorization check before file access

### 7.4 API Security

#### 7.4.1 CORS Configuration
```csharp
AllowedOrigins: ["http://localhost:5173", "http://localhost:3000"]
AllowedMethods: ["GET", "POST", "PUT", "DELETE"]
AllowedHeaders: ["*"]
```

#### 7.4.2 Rate Limiting
- Prevent brute force attacks
- Limit API requests per user/IP
- Throttling for resource-intensive operations

---

## 8. Workflow Design

### 8.1 Proposal Workflow

```
┌─────────────┐
│   Student   │
│ Creates     │
│ Proposal    │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Draft     │
│   Status    │
└──────┬──────┘
       │ Student Submits
       ▼
┌─────────────┐
│  Submitted  │
│  Status     │
└──────┬──────┘
       │
       ▼
┌─────────────────────────┐
│   Supervisor Reviews    │
└────┬──────────────┬─────┘
     │              │
     │ Approve      │ Reject/Revise
     ▼              ▼
┌─────────┐    ┌──────────────┐
│Approved │    │Revision      │
│         │    │Requested     │
└────┬────┘    └──────┬───────┘
     │                │
     │                │ Student Revises
     │                ▼
     │         ┌─────────────┐
     │         │ Resubmitted │
     │         └──────┬──────┘
     │                │
     │◄───────────────┘
     │
     │ Submit to Coordinator
     ▼
┌──────────────────┐
│ Submitted to     │
│ Coordinator      │
└────┬─────────────┘
     │
     ▼
┌─────────────────────────┐
│ Coordinator Reviews     │
└────┬──────────────┬─────┘
     │              │
     │ Approve      │ Reject
     ▼              ▼
┌─────────┐    ┌──────────────┐
│Coord.   │    │Coordinator   │
│Approved │    │Rejected      │
└────┬────┘    └──────────────┘
     │
     │ Schedule Defense
     ▼
┌─────────────┐
│  Defense    │
│  Scheduled  │
└─────────────┘
```

### 8.2 Logbook Workflow

```
┌─────────────┐
│   Student   │
│   Creates   │
│   Entry     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Pending    │
│  Approval   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────┐
│   Supervisor Reviews    │
└────┬──────────────┬─────┘
     │              │
     │ Approve      │ Reject
     ▼              ▼
┌─────────┐    ┌──────────┐
│Approved │    │Rejected  │
└─────────┘    └────┬─────┘
                    │
                    │ Student Edits
                    ▼
               ┌─────────┐
               │Resubmit │
               └────┬────┘
                    │
                    └──────► Back to Pending
```

### 8.3 Defense Meeting Workflow

```
┌──────────────┐
│ Coordinator  │
│  Schedules   │
│   Meeting    │
└──────┬───────┘
       │
       ▼
┌─────────────┐
│  Scheduled  │
└──────┬──────┘
       │
       │ Meeting Date Arrives
       ▼
┌─────────────┐
│  In         │
│  Progress   │
└──────┬──────┘
       │
       │ Defense Conducted
       ▼
┌─────────────┐
│  Completed  │
│  (Score     │
│   Recorded) │
└─────────────┘
```

### 8.4 Business Rules

#### 8.4.1 Proposal Rules
1. Student can only have one active proposal at a time
2. Proposal must be approved by supervisor before coordinator review
3. Coordinator can only review supervisor-approved proposals
4. Student can edit proposal only in Draft or RevisionRequested status
5. Document upload is optional but recommended

#### 8.4.2 Logbook Rules
1. Students must submit at least one logbook entry per week
2. Only the entry creator can edit (before approval)
3. Supervisor can approve/reject entries
4. Approved entries cannot be edited
5. Group projects require all members to be marked present/absent

#### 8.4.3 Defense Rules
1. Defense can only be scheduled for coordinator-approved proposals
2. Minimum 3 days notice required for defense scheduling
3. Defense score must be between 0-100
4. Defense cannot be rescheduled within 24 hours of meeting time

#### 8.4.4 Group Rules
1. Group must have 2-4 members
2. Each group must have one leader
3. Students cannot be in multiple active groups
4. Group proposal requires all members' consent

---

## 9. Technology Stack

### 9.1 Frontend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18+ | UI library |
| React Router | 6+ | Client-side routing |
| Axios | 1.x | HTTP client |
| Vite | 5+ | Build tool |
| CSS3 | - | Styling |

### 9.2 Backend Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| .NET | 10.0 | Web API framework |
| C# | 12 | Programming language |
| Entity Framework Core | 9.x | ORM |
| SQL Server | 2019+ | Database |
| JWT | - | Authentication |
| Swagger/OpenAPI | 3.0 | API documentation |

### 9.3 Development Tools

| Tool | Purpose |
|------|---------|
| Visual Studio Code | Frontend development |
| Visual Studio 2022 | Backend development |
| SQL Server Management Studio | Database management |
| Postman | API testing |
| Git | Version control |

### 9.4 Third-Party Libraries

**Backend**:
- Microsoft.AspNetCore.Authentication.JwtBearer
- Microsoft.EntityFrameworkCore.SqlServer
- Microsoft.EntityFrameworkCore.Tools
- Swashbuckle.AspNetCore

**Frontend**:
- react-router-dom
- axios

---

## 10. Deployment Architecture

### 10.1 Development Environment

```
┌─────────────────────────────────────┐
│      Developer Machine              │
├─────────────────────────────────────┤
│  Frontend (Vite Dev Server)         │
│  Port: 5173                         │
├─────────────────────────────────────┤
│  Backend (.NET Web API)             │
│  Port: 7000 (HTTPS), 5000 (HTTP)    │
├─────────────────────────────────────┤
│  SQL Server LocalDB                 │
│  Database: MyFullStackAppDb         │
└─────────────────────────────────────┘
```

### 10.2 Production Environment (Recommended)

```
┌─────────────────────────────────────┐
│         Load Balancer               │
│         (HTTPS/SSL)                 │
└────────────┬────────────────────────┘
             │
    ┌────────┴────────┐
    │                 │
┌───▼────┐      ┌────▼────┐
│  Web   │      │   Web   │
│ Server │      │  Server │
│   #1   │      │    #2   │
└───┬────┘      └────┬────┘
    │                │
    └────────┬───────┘
             │
    ┌────────▼────────┐
    │   API Servers   │
    │  (.NET Web API) │
    └────────┬────────┘
             │
    ┌────────▼────────┐
    │   SQL Server    │
    │    Cluster      │
    └─────────────────┘
```

### 10.3 Deployment Steps

#### 10.3.1 Frontend Deployment
1. Build production bundle: `npm run build`
2. Deploy `dist` folder to web server
3. Configure web server (IIS, Nginx, Apache)
4. Set up SSL certificate
5. Configure environment variables

#### 10.3.2 Backend Deployment
1. Publish .NET application: `dotnet publish -c Release`
2. Deploy to IIS or Linux server
3. Configure connection strings
4. Run database migrations
5. Set up SSL certificate
6. Configure CORS for production domain

#### 10.3.3 Database Deployment
1. Create production database
2. Run migrations: `dotnet ef database update`
3. Configure backup strategy
4. Set up monitoring
5. Optimize indexes

### 10.4 Configuration Management

#### 10.4.1 Environment Variables
**Frontend** (`.env`):
```
VITE_API_URL=https://api.fypmanagement.com
```

**Backend** (`appsettings.Production.json`):
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=prod-server;Database=FYPDb;..."
  },
  "JwtSettings": {
    "SecretKey": "production-secret-key",
    "Issuer": "FYPManagementSystem",
    "Audience": "FYPManagementSystem",
    "ExpiryMinutes": 1440
  }
}
```

### 10.5 Monitoring & Logging

#### 10.5.1 Application Logging
- Log levels: Debug, Info, Warning, Error, Critical
- Log storage: File system, Database, Cloud service
- Log rotation and archival

#### 10.5.2 Performance Monitoring
- API response times
- Database query performance
- Server resource utilization
- Error rates

#### 10.5.3 Security Monitoring
- Failed login attempts
- Unauthorized access attempts
- Suspicious activity patterns

---

## 11. Appendices

### 11.1 Glossary

| Term | Definition |
|------|------------|
| FYP | Final Year Project |
| Proposal | Project proposal document submitted by students |
| Logbook | Weekly progress tracking document |
| Defense | Presentation and evaluation of project proposal |
| Coordinator | FYP Coordinator responsible for overall management |
| Supervisor | Faculty member guiding student projects |

### 11.2 References

- React Documentation: https://react.dev
- .NET Documentation: https://docs.microsoft.com/dotnet
- Entity Framework Core: https://docs.microsoft.com/ef/core
- JWT: https://jwt.io

### 11.3 Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2025-12-10 | System Team | Initial SDS document |

---

**End of Document**
