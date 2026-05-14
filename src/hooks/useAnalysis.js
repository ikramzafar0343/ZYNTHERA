import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@api/axios';

export const useAnalysisHistory = () => {
  return useQuery({
    queryKey: ['analysis-history'],
    queryFn: async () => {
      const response = await api.get('/analysis');
      return response.data.data;
    },
  });
};

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const response = await api.get('/users/dashboard-stats');
      return response.data.data;
    },
  });
};

export const useAnalyzeEmotion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (text) => {
      const response = await api.post('/analysis/emotion', { text });
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['analysis-history'] });
    },
  });
};
