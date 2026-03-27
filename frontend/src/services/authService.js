const API_URL = 'http://localhost:5128/api';

async function parseApiResponse(response, fallbackMessage) {
    const raw = await response.text();

    let parsed = null;
    if (raw) {
        try {
            parsed = JSON.parse(raw);
        } catch {
            parsed = null;
        }
    }

    if (!response.ok) {
        const message =
            parsed?.message ||
            (typeof parsed === 'string' ? parsed : null) ||
            (raw && !raw.trim().startsWith('<') ? raw : null) ||
            fallbackMessage;
        throw new Error(message);
    }

    return parsed;
}

export const authService = {
    async login(email, password, role) {
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password, role }),
            });

            const data = await parseApiResponse(response, 'Login failed');

            // Store token and user info
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            return data;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    },

    async register(userData) {
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData),
            });

            const data = await parseApiResponse(response, 'Registration failed');

            // Store token and user info
            localStorage.setItem('authToken', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));

            return data;
        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    },

    async getRoles() {
        try {
            const response = await fetch(`${API_URL}/auth/roles`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            const roles = await parseApiResponse(response, 'Failed to load roles');
            return Array.isArray(roles) ? roles : [];
        } catch (error) {
            console.error('Get roles error:', error);
            return [];
        }
    },

    async getCurrentUser() {
        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
                return null;
            }

            const response = await fetch(`${API_URL}/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (!response.ok) {
                this.logout();
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error('Get current user error:', error);
            this.logout();
            return null;
        }
    },

    logout() {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
    },

    getToken() {
        return localStorage.getItem('authToken');
    },

    getUser() {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    isAuthenticated() {
        return !!this.getToken();
    }
};
