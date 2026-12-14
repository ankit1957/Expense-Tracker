
import api from './api';

export const adminService = {
    getAllUsers: () => api.get('/admin/users'),

    getUserById: (id) => api.get(`/admin/users/${id}`),

    blockUser: (id) => api.patch(`/admin/users/${id}/block`),

    unblockUser: (id) => api.patch(`/admin/users/${id}/unblock`),
    
    getAllTransactions: (page = 0, size = 10) =>
        api.get(`/admin/transactions?page=${page}&size=${size}`)

};
