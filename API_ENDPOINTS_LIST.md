# API Endpoints List
## FYP Management System

**Base URL**: `https://localhost:7000/api`  
**Date**: December 10, 2025

---

## 1. Authentication APIs

### AuthController (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/login` | User login | No |
| POST | `/api/auth/register` | Register new user | No |

---

## 2. Proposal Management APIs

### ProposalsController (`/api/proposals`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/api/proposals` | Create new proposal | Yes | Student |
| PUT | `/api/proposals/{id}` | Update proposal | Yes | Student |
| DELETE | `/api/proposals/{id}` | Delete proposal | Yes | Student |
| GET | `/api/proposals/{id}` | Get proposal by ID | Yes | All |
| GET | `/api/proposals/my-proposals` | Get current user's proposals | Yes | Student |
| GET | `/api/proposals/student/{studentId}` | Get proposals by student ID | Yes | All |
| GET | `/api/proposals/supervisor/{supervisorId}/review` | Get proposals for supervisor review | Yes | Supervisor |
| GET | `/api/proposals` | Get all proposals | Yes | Admin/Coordinator |
| PUT | `/api/proposals/{id}/submit` | Submit proposal for review | Yes | Student |
| PUT | `/api/proposals/{id}/approve` | Approve proposal | Yes | Supervisor |
| PUT | `/api/proposals/{id}/reject` | Reject proposal | Yes | Supervisor |
| PUT | `/api/proposals/{id}/request-revision` | Request revision | Yes | Supervisor |
| PUT | `/api/proposals/{id}/submit-to-coordinator` | Submit to coordinator | Yes | Supervisor |
| GET | `/api/proposals/coordinator/pending` | Get pending coordinator reviews | Yes | Coordinator |
| PUT | `/api/proposals/{id}/coordinator-approve` | Coordinator approval | Yes | Coordinator |
| PUT | `/api/proposals/{id}/coordinator-reject` | Coordinator rejection | Yes | Coordinator |

---

## 3. Logbook Management APIs

### LogbookController (`/api/logbook`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/api/logbook` | Create logbook entry | Yes | Student |
| GET | `/api/logbook/{id}` | Get logbook entry by ID | Yes | All |
| GET | `/api/logbook/project/{projectId}` | Get logbook entries by project | Yes | All |
| GET | `/api/logbook/student/{studentId}` | Get logbook entries by student | Yes | All |
| GET | `/api/logbook/supervisor/{supervisorId}/pending` | Get pending approvals | Yes | Supervisor |
| PUT | `/api/logbook/{id}/approve` | Approve logbook entry | Yes | Supervisor |
| PUT | `/api/logbook/{id}` | Update logbook entry | Yes | Student |
| GET | `/api/logbook/project/{projectId}/meeting-count` | Get meeting count | Yes | All |

---

## 4. Defense Meeting APIs

### DefenseMeetingsController (`/api/defense-meetings`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/api/defense-meetings` | Schedule defense meeting | Yes | Coordinator |
| GET | `/api/defense-meetings` | Get all defense meetings | Yes | All |
| GET | `/api/defense-meetings/{id}` | Get defense meeting by ID | Yes | All |
| GET | `/api/defense-meetings/proposal/{proposalId}` | Get defense by proposal ID | Yes | All |
| GET | `/api/defense-meetings/student/{studentId}` | Get student's defense meetings | Yes | Student |
| PUT | `/api/defense-meetings/{id}` | Update defense meeting | Yes | Coordinator |
| PUT | `/api/defense-meetings/{id}/complete` | Mark defense as completed | Yes | Coordinator |
| DELETE | `/api/defense-meetings/{id}` | Cancel defense meeting | Yes | Coordinator |

---

## 5. Defense Session APIs

### DefenseController (`/api/defense`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/api/defense` | Create defense session | Yes | Coordinator |
| GET | `/api/defense/{id}` | Get defense session by ID | Yes | All |
| GET | `/api/defense/project/{projectId}` | Get defense sessions by project | Yes | All |
| PUT | `/api/defense/{id}` | Update defense session | Yes | Coordinator |
| PUT | `/api/defense/{id}/complete` | Complete defense session | Yes | Committee |

---

## 6. Evaluation APIs

### EvaluationsController (`/api/evaluations`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/api/evaluations` | Create evaluation | Yes | Committee |
| GET | `/api/evaluations/{id}` | Get evaluation by ID | Yes | All |
| GET | `/api/evaluations/defense/{defenseId}` | Get evaluations by defense | Yes | All |
| GET | `/api/evaluations/project/{projectId}` | Get evaluations by project | Yes | All |
| PUT | `/api/evaluations/{id}` | Update evaluation | Yes | Committee |
| GET | `/api/evaluations/project/{projectId}/average` | Get average score | Yes | All |

---

## 7. Monthly Report APIs

### MonthlyReportsController (`/api/monthly-reports`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/api/monthly-reports` | Submit monthly report | Yes | Student |
| GET | `/api/monthly-reports/{id}` | Get report by ID | Yes | All |
| GET | `/api/monthly-reports/project/{projectId}` | Get reports by project | Yes | All |
| GET | `/api/monthly-reports/supervisor/{supervisorId}/review` | Get reports for review | Yes | Supervisor |
| PUT | `/api/monthly-reports/{id}/review` | Review monthly report | Yes | Supervisor |

---

## 8. Group Management APIs

### GroupController (`/api/groups`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/groups/my-group` | Get current user's group | Yes | Student |
| GET | `/api/groups/{groupId}/members` | Get group members | Yes | All |
| POST | `/api/groups` | Create new group | Yes | Student |
| POST | `/api/groups/{id}/members` | Add member to group | Yes | Student (Leader) |
| DELETE | `/api/groups/{id}/members/{studentId}` | Remove member from group | Yes | Student (Leader) |
| PUT | `/api/groups/{id}` | Update group | Yes | Student (Leader) |
| GET | `/api/groups/available-students` | Get students without group | Yes | Student |
| DELETE | `/api/groups/{id}` | Delete group | Yes | Student (Leader) |

---

## 9. Project Management APIs

### ProjectsController (`/api/projects`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/projects/all` | Get all projects | Yes | Coordinator/Admin |
| GET | `/api/projects/my-project` | Get current user's project | Yes | Student |
| GET | `/api/projects/{id}` | Get project by ID | Yes | All |
| GET | `/api/projects/student/{studentId}` | Get student's projects | Yes | All |
| GET | `/api/projects/supervisor/{supervisorId}` | Get supervisor's projects | Yes | Supervisor |
| POST | `/api/projects` | Create new project | Yes | Coordinator |
| PUT | `/api/projects/{id}` | Update project | Yes | Coordinator |
| DELETE | `/api/projects/{id}` | Delete project | Yes | Admin |

---

## 10. Supervisor APIs

### SupervisorsController (`/api/supervisors`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/supervisors` | Get all supervisors | Yes | All |
| GET | `/api/supervisors/{id}` | Get supervisor by ID | Yes | All |
| GET | `/api/supervisors/by-user/{userId}` | Get supervisor by user ID | Yes | All |

---

## 11. Workflow APIs

### WorkflowController (`/api/workflow`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/workflow/project/{projectId}/can-schedule-mid-defense` | Check if mid-defense can be scheduled | Yes | Coordinator |
| GET | `/api/workflow/project/{projectId}/can-schedule-final-defense` | Check if final defense can be scheduled | Yes | Coordinator |
| GET | `/api/workflow/project/{projectId}/status` | Get project workflow status | Yes | All |

---

## 12. File Upload APIs

### FileUploadController (`/api/file-upload`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/api/file-upload/proposal` | Upload proposal document | Yes | Student |
| POST | `/api/file-upload/report` | Upload report document | Yes | Student |
| POST | `/api/file-upload/logbook` | Upload logbook attachment | Yes | Student |
| GET | `/api/file-upload/{filename}` | Download file | Yes | All |
| DELETE | `/api/file-upload/{filename}` | Delete file | Yes | Student/Admin |

---

## 13. Admin APIs

### AdminController (`/api/admin`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/admin/users` | Get all users | Yes | Admin |
| GET | `/api/admin/users/{id}` | Get user by ID | Yes | Admin |
| POST | `/api/admin/users` | Create new user | Yes | Admin |
| PUT | `/api/admin/users/{id}` | Update user | Yes | Admin |
| DELETE | `/api/admin/users/{id}` | Delete user | Yes | Admin |
| PUT | `/api/admin/users/{id}/activate` | Activate user account | Yes | Admin |
| PUT | `/api/admin/users/{id}/deactivate` | Deactivate user account | Yes | Admin |
| GET | `/api/admin/analytics` | Get system analytics | Yes | Admin |
| GET | `/api/admin/activity-logs` | Get activity logs | Yes | Admin |
| POST | `/api/admin/users/{userId}/roles` | Assign role to user | Yes | Admin |
| DELETE | `/api/admin/users/{userId}/roles/{roleId}` | Remove role from user | Yes | Admin |

---

## 14. Sample/Legacy APIs

### SampleController (`/api/sample`)

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/api/sample` | Get all samples | Yes | All |
| GET | `/api/sample/{id}` | Get sample by ID | Yes | All |
| POST | `/api/sample` | Create sample | Yes | All |
| PUT | `/api/sample/{id}` | Update sample | Yes | All |
| DELETE | `/api/sample/{id}` | Delete sample | Yes | All |

---

## API Summary Statistics

| Category | Number of Endpoints |
|----------|---------------------|
| Authentication | 2 |
| Proposals | 16 |
| Logbook | 8 |
| Defense Meetings | 8 |
| Defense Sessions | 5 |
| Evaluations | 6 |
| Monthly Reports | 5 |
| Groups | 8 |
| Projects | 9 |
| Supervisors | 3 |
| Workflow | 3 |
| File Upload | 5 |
| Admin | 11 |
| Sample/Legacy | 5 |
| **Total** | **94 Endpoints** |

---

## Common Request Headers

```
Authorization: Bearer {JWT_TOKEN}
Content-Type: application/json
Accept: application/json
```

---

## Common Response Codes

| Code | Meaning | Description |
|------|---------|-------------|
| 200 | OK | Request successful |
| 201 | Created | Resource created successfully |
| 204 | No Content | Request successful, no content to return |
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 500 | Internal Server Error | Server error |

---

## Authentication Flow

1. **Login**: `POST /api/auth/login`
   - Send email and password
   - Receive JWT token

2. **Use Token**: Include in all subsequent requests
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

3. **Token Expiry**: Token expires after 24 hours (configurable)
   - Re-login required after expiry

---

## File Upload Format

For file upload endpoints, use `multipart/form-data`:

```
Content-Type: multipart/form-data

{
  "file": [binary file data],
  "proposalId": 123,
  "description": "Proposal document"
}
```

---

## Pagination (Where Applicable)

Some endpoints support pagination:

```
GET /api/proposals?page=1&pageSize=10
```

---

## Filtering (Where Applicable)

Many GET endpoints support filtering:

```
GET /api/proposals?status=Submitted&studentId=5
GET /api/logbook/project/1?approved=true
```

---

**End of Document**
