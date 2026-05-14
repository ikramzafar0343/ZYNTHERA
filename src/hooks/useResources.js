import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@api/axios';

export const useResources = (filters = {}) => {
  return useQuery({
    queryKey: ['resources', filters],
    queryFn: async () => {
      const response = await api.get('/resources', { params: filters });
      return response.data.data;
    },
  });
};

export const useCreateResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (resourceData) => {
      const response = await api.post('/resources', resourceData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
};

export const useUpdateResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...resourceData }) => {
      const response = await api.put(`/resources/${id}`, resourceData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
};

export const useDeleteResource = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id) => {
      await api.delete(`/resources/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
    },
  });
};
