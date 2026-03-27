import api from './api';

const groupService = {
    // Get current student's group
    getMyGroup: async () => {
        try {
            const response = await api.get('/group/my-group');
            return response.data;
        } catch (error) {
            if (error.response?.status === 404) {
                return null; // Student is not in any group
            }
            throw error;
        }
    },

    // Create a new group
    createGroup: async (groupData) => {
        const response = await api.post('/group', groupData);
        return response.data;
    },

    // Add a member to the group
    addMember: async (groupId, studentId) => {
        const response = await api.post(`/group/${groupId}/members`, { studentId });
        return response.data;
    },

    // Remove a member from the group
    removeMember: async (groupId, studentId) => {
        const response = await api.delete(`/group/${groupId}/members/${studentId}`);
        return response.data;
    },

    // Update group details
    updateGroup: async (groupId, data) => {
        const response = await api.put(`/group/${groupId}`, data);
        return response.data;
    },

    // Delete the group
    deleteGroup: async (groupId) => {
        const response = await api.delete(`/group/${groupId}`);
        return response.data;
    },

    // Get list of students who are not in any group
    getAvailableStudents: async () => {
        const response = await api.get('/group/available-students');
        return response.data;
    }
};

export default groupService;
