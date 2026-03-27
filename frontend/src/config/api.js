// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5128';

export const API_ENDPOINTS = {
    // Auth
    LOGIN: `${API_BASE_URL}/api/auth/login`,
    REGISTER: `${API_BASE_URL}/api/auth/register`,
    ME: `${API_BASE_URL}/api/auth/me`,

    // Proposals
    PROPOSALS: `${API_BASE_URL}/api/proposals`,

    // Logbook
    LOGBOOK: `${API_BASE_URL}/api/logbook`,

    // Monthly Reports
    MONTHLY_REPORTS: `${API_BASE_URL}/api/monthlyreports`,

    // Defense
    DEFENSE: `${API_BASE_URL}/api/defense`,

    // Evaluations
    EVALUATIONS: `${API_BASE_URL}/api/evaluations`,

    // Workflow
    WORKFLOW: `${API_BASE_URL}/api/workflow`,

    // File Upload
    FILE_UPLOAD: `${API_BASE_URL}/api/fileupload`,
};

export default API_BASE_URL;
