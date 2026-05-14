import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@api/axios';

export const useMoods = () => {
  return useQuery({
    queryKey: ['moods'],
    queryFn: async () => {
      const response = await api.get('/moods');
      return response.data.data;
    },
  });
};

export const useMoodStats = () => {
  return useQuery({
    queryKey: ['mood-stats'],
    queryFn: async () => {
      const response = await api.get('/moods/stats');
      return response.data.data;
    },
  });
};

export const useLogMood = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (moodData) => {
      const response = await api.post('/moods', moodData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moods'] });
      queryClient.invalidateQueries({ queryKey: ['mood-stats'] });
    },
  });
};
