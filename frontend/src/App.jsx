import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import SampleList from './components/SampleList';
import Login from './components/Login';
import Register from './components/Register';
import StudentDashboard from './components/dashboards/StudentDashboard';
import SupervisorDashboard from './components/dashboards/SupervisorDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import CoordinatorDashboard from './components/dashboards/CoordinatorDashboard';
import Profile from './components/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/shared/Sidebar';
import ThemeToggle from './components/shared/ThemeToggle';
import { authService } from './services/authService';

// Admin Components
import UserManagement from './components/admin/UserManagement';
import RolesPermissions from './components/admin/RolesPermissions';
import Analytics from './components/admin/Analytics';
import ActivityLogs from './components/admin/ActivityLogs';
import Settings from './components/admin/Settings';

// Student Components
import ProposalForm from './components/student/ProposalForm';
import EditProposal from './components/student/EditProposal';
import ProposalList from './components/student/ProposalList';
import LogbookForm from './components/student/LogbookForm';
import LogbookHistory from './components/student/LogbookHistory';
import MonthlyReportForm from './components/student/MonthlyReportForm';
import DefenseInfo from './components/student/DefenseInfo';
import FeedbackViewer from './components/student/FeedbackViewer';
import GroupManagement from './components/student/GroupManagement';
import MyProject from './components/student/MyProject';

// Supervisor Components
import ProposalReview from './components/supervisor/ProposalReview';
import LogbookApproval from './components/supervisor/LogbookApproval';
import MyStudents from './components/supervisor/MyStudents';
import MyProjects from './components/supervisor/MyProjects';

// Coordinator Components
import DefenseScheduler from './components/coordinator/DefenseScheduler';
import GroupRegistration from './components/coordinator/GroupRegistration';
import CoordinatorReview from './components/coordinator/CoordinatorReview';
import CoordinatorLogbookMonitor from './components/coordinator/CoordinatorLogbookMonitor';
import AllProjects from './components/coordinator/AllProjects';
import SupervisorsList from './components/coordinator/SupervisorsList';
import DefenseResults from './components/coordinator/DefenseResults';

// Evaluation Committee Components
import EvaluationDashboard from './components/evaluation/EvaluationDashboard';
import DefenseEvaluation from './components/evaluation/DefenseEvaluation';
import AssignedDefenses from './components/evaluation/AssignedDefenses';

// Student Defense Components
import MyDefenses from './components/student/MyDefenses';

// Committee Components
import EvaluationForm from './components/committee/EvaluationForm';

// Shared Components
import WorkflowStatus from './components/shared/WorkflowStatus';
import MeetingCounter from './components/shared/MeetingCounter';

import './App.css';
import './styles/LightTheme.css';
import './styles/Animations.css';

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const isLoginPage = ['/', '/login', '/register', '/signup'].includes(location.pathname);
  const isAuthenticated = authService.isAuthenticated();
  const user = authService.getUser();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const getDashboardPath = (role) => {
    const normalizedRole = (role || '').toLowerCase();
    if (normalizedRole === 'evaluation committee') {
      return '/evaluation/dashboard';
    }
    if (normalizedRole === 'fyp coordinator') {
      return '/dashboard/coordinator';
    }
    return `/dashboard/${normalizedRole}`;
  };

  // Redirect to appropriate dashboard after login
  useEffect(() => {
    if (isAuthenticated && isLoginPage) {
      const currentUser = authService.getUser();
      const userRole = currentUser?.roles?.[0]?.toLowerCase();
      if (userRole) {
        navigate(getDashboardPath(userRole), { replace: true });
      }
    }
  }, [isAuthenticated, isLoginPage, navigate]);

  return (
    <div className={`app ${!isLoginPage && isAuthenticated ? 'app-with-sidebar' : ''} ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      {/* Sidebar - only show when authenticated and not on login page */}
      {!isLoginPage && isAuthenticated && <Sidebar />}

      {/* Top Navbar - only show when authenticated and not on login page */}
      {!isLoginPage && isAuthenticated && (
        <nav className="navbar">
          <div className="nav-container">
              <Link to={getDashboardPath(user?.roles?.[0])} className="nav-logo">
              FYP Management System
            </Link>
            <ul className="nav-menu">
              <li className="nav-item">
                <ThemeToggle />
              </li>
              <li className="nav-item">
                <span className="nav-link" style={{ cursor: 'default', opacity: 0.7 }}>
                  {user?.firstName} ({user?.roles?.[0]})
                </span>
              </li>
            </ul>
          </div>
        </nav>
      )}

      <main className={isLoginPage ? '' : 'main-content'}>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/signup" element={<Navigate to="/register" replace />} />

          {/* Profile Route - accessible to all authenticated users */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Role-based Dashboard Routes */}
          <Route
            path="/dashboard/student"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/supervisor"
            element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <SupervisorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Sub-Routes */}
          <Route
            path="/dashboard/admin/users"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <UserManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/roles"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <RolesPermissions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/analytics"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Analytics />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/logs"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ActivityLogs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/settings"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/fyp coordinator"
            element={
              <ProtectedRoute allowedRoles={['fyp coordinator']}>
                <CoordinatorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/coordinator"
            element={
              <ProtectedRoute allowedRoles={['fyp coordinator']}>
                <CoordinatorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Student BPMN Workflow Routes */}
          <Route
            path="/student/proposals"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <ProposalList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/proposal/new"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <ProposalForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-proposal/:id"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <EditProposal />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/logbook"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <LogbookForm projectId={1} onSubmit={() => alert('Logbook entry created!')} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/logbook/history"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <LogbookHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/monthly-reports"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MonthlyReportForm projectId={1} onSubmit={() => alert('Report submitted!')} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/defense"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <DefenseInfo projectId={1} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/my-defenses"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyDefenses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/feedback"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <FeedbackViewer projectId={1} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/workflow-status"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <WorkflowStatus projectId={1} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/meeting-counter"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MeetingCounter projectId={1} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/my-project"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyProject />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/group"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <GroupManagement />
              </ProtectedRoute>
            }
          />

          {/* Supervisor BPMN Workflow Routes */}
          <Route
            path="/supervisor/proposals"
            element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <ProposalReview supervisorId={1} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/supervisor/logbook"
            element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <LogbookApproval supervisorId={1} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/supervisor/students"
            element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <MyStudents />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/supervisor/projects"
            element={
              <ProtectedRoute allowedRoles={['supervisor']}>
                <MyProjects />
              </ProtectedRoute>
            }
          />

          {/* Coordinator BPMN Workflow Routes */}
          <Route
            path="/coordinator/defense-scheduler"
            element={
              <ProtectedRoute allowedRoles={['fyp coordinator']}>
                <DefenseScheduler />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/group-registration"
            element={
              <ProtectedRoute allowedRoles={['fyp coordinator']}>
                <GroupRegistration />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/proposals"
            element={
              <ProtectedRoute allowedRoles={['fyp coordinator']}>
                <CoordinatorReview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/logbook-monitor"
            element={
              <ProtectedRoute allowedRoles={['fyp coordinator']}>
                <CoordinatorLogbookMonitor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/coordinator/projects"
            element={
              <ProtectedRoute allowedRoles={['fyp coordinator']}>
                <AllProjects />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/coordinator/supervisors"
            element={
              <ProtectedRoute allowedRoles={['fyp coordinator']}>
                <SupervisorsList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/coordinator/defense-results"
            element={
              <ProtectedRoute allowedRoles={['fyp coordinator']}>
                <DefenseResults />
              </ProtectedRoute>
            }
          />

          {/* Evaluation Committee Routes */}
          <Route
            path="/evaluation/dashboard"
            element={
              <ProtectedRoute allowedRoles={['evaluation committee']}>
                <EvaluationDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/evaluation/assigned-defenses"
            element={
              <ProtectedRoute allowedRoles={['evaluation committee']}>
                <AssignedDefenses />
              </ProtectedRoute>
            }
          />
          <Route
            path="/evaluation/evaluate/:id"
            element={
              <ProtectedRoute allowedRoles={['evaluation committee']}>
                <DefenseEvaluation />
              </ProtectedRoute>
            }
          />

          {/* Committee BPMN Workflow Routes */}
          <Route
            path="/committee/evaluation"
            element={
              <ProtectedRoute>
                <EvaluationForm defenseId={1} projectId={1} onSubmit={() => alert('Evaluation submitted!')} />
              </ProtectedRoute>
            }
          />

          {/* Legacy route - keep for backward compatibility */}
          <Route
            path="/samples"
            element={
              <ProtectedRoute>
                <SampleList />
              </ProtectedRoute>
            }
          />

          {/* Catch all - redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>

      {!isLoginPage && isAuthenticated && (
        <footer className="footer">
          <p>Built with React, .NET, and SQL Server</p>
        </footer>
      )}
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;



