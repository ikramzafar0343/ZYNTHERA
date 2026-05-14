import { useQuery } from '@tanstack/react-query';
import api from '@api/axios';

export const useReport = (range = 'weekly') => {
  return useQuery({
    queryKey: ['report', range],
    queryFn: async () => {
      const response = await api.get('/reports', { params: { range } });
      return response.data.data;
    },
  });
};
