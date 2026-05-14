import { useQuery } from '@tanstack/react-query';
import api from '@api/axios';

export const useRecommendations = () => {
  return useQuery({
    queryKey: ['recommendations'],
    queryFn: async () => {
      const response = await api.get('/recommendations');
      return response.data.data;
    },
  });
};
