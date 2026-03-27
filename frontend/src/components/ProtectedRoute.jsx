import { Navigate } from 'react-router-dom';
import { authService } from '../services/authService';

function getDefaultRouteForRole(role) {
    const normalizedRole = (role || '').toLowerCase();

    if (normalizedRole === 'evaluation committee') {
        return '/evaluation/dashboard';
    }

    if (normalizedRole === 'fyp coordinator') {
        return '/dashboard/coordinator';
    }

    return `/dashboard/${normalizedRole}`;
}

export default function ProtectedRoute({ children, allowedRoles }) {
    const isAuthenticated = authService.isAuthenticated();
    const user = authService.getUser();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // If specific roles are required, check if user has one of them
    if (allowedRoles && allowedRoles.length > 0) {
        const hasAllowedRole = user?.roles?.some(role =>
            allowedRoles.some(allowedRole =>
                allowedRole.toLowerCase() === role.toLowerCase()
            )
        );

        if (!hasAllowedRole) {
            // Redirect to their appropriate dashboard
            const userRole = user?.roles?.[0]?.toLowerCase();
            return <Navigate to={getDefaultRouteForRole(userRole)} replace />;
        }
    }

    return children;
}
