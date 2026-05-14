import api from '@api/axios';

export const userService = {
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/users/profile', data);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/admin/analytics');
    return response.data;
  },
};
