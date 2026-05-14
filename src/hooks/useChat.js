import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@api/axios';

export const useChatHistory = () => {
  return useQuery({
    queryKey: ['chat-history'],
    queryFn: async () => {
      const response = await api.get('/chat/history');
      return response.data.data;
    },
  });
};

export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (messageData) => {
      const response = await api.post('/chat/messages', messageData);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat-history'] });
    },
  });
};
