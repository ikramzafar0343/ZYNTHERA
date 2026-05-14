import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@api/axios';

export const useAdminAnalytics = () => {
  return useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => {
      const response = await api.get('/admin/analytics');
      return response.data.data;
    },
  });
};

export const useEngineHealth = () => {
  return useQuery({
    queryKey: ['engine-health'],
    queryFn: async () => {
      const response = await api.get('/admin/health');
      return response.data.data;
    },
    refetchInterval: 5000, // Poll every 5 seconds
  });
};

export const useAdminResources = (filters = {}) => {
  return useQuery({
    queryKey: ['admin-resources', filters],
    queryFn: async () => {
      const response = await api.get('/admin/resources', { params: filters });
      return response.data.data;
    },
  });
};

const toFormData = (data) => {
  const formData = new FormData();
  if (!data || typeof data !== 'object') return formData;

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    if (key === 'imageFile') return;
    formData.append(key, typeof value === 'string' ? value : String(value));
  });

  if (data.imageFile instanceof File) {
    formData.append('image', data.imageFile);
  }

  return formData;
};

export const useUpsertResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data) => {
      const formData = toFormData(data);
      const response = await api.post('/admin/resources', formData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resources'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
};

export const useDeleteAdminResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      await api.delete(`/admin/resources/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-resources'] });
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
};
