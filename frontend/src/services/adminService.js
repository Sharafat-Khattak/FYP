const API_URL = 'http://localhost:5128/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

export const adminService = {
    // User Management
    async getAllUsers() {
        try {
            const response = await fetch(`${API_URL}/admin/users`, {
                headers: getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch users');
            }

            return await response.json();
        } catch (error) {
            console.error('Get users error:', error);
            throw error;
        }
    },

    async getUser(id) {
        try {
            const response = await fetch(`${API_URL}/admin/users/${id}`, {
                headers: getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch user');
            }

            return await response.json();
        } catch (error) {
            console.error('Get user error:', error);
            throw error;
        }
    },

    async createUser(userData) {
        try {
            const response = await fetch(`${API_URL}/admin/users`, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to create user');
            }

            return await response.json();
        } catch (error) {
            console.error('Create user error:', error);
            throw error;
        }
    },

    async updateUser(id, userData) {
        try {
            const response = await fetch(`${API_URL}/admin/users/${id}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify(userData)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to update user');
            }

            return await response.json();
        } catch (error) {
            console.error('Update user error:', error);
            throw error;
        }
    },

    async deleteUser(id) {
        try {
            const response = await fetch(`${API_URL}/admin/users/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Failed to delete user');
            }

            return await response.json();
        } catch (error) {
            console.error('Delete user error:', error);
            throw error;
        }
    },

    // System Statistics
    async getSystemStats() {
        try {
            const response = await fetch(`${API_URL}/admin/stats`, {
                headers: getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch system stats');
            }

            return await response.json();
        } catch (error) {
            console.error('Get stats error:', error);
            throw error;
        }
    },

    // Role Management
    async getAllRoles() {
        try {
            const response = await fetch(`${API_URL}/admin/roles`, {
                headers: getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error('Failed to fetch roles');
            }

            return await response.json();
        } catch (error) {
            console.error('Get roles error:', error);
            throw error;
        }
    }
};
