import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@api/axios';

export const useCrisisAlerts = () => {
  return useQuery({
    queryKey: ['crisis-alerts'],
    queryFn: async () => {
      const response = await api.get('/crisis/alerts');
      return response.data.data;
    },
  });
};

export const useRespondToAlert = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...data }) => {
      const response = await api.put(`/crisis/alerts/${id}`, data);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crisis-alerts'] });
    },
  });
};
