import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { STORAGE_KEYS } from '@constants';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    const userId = user?.id || user?._id;
    if (!userId) {
      setSocket(null);
      return undefined;
    }

    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const newSocket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: token ? { token } : undefined,
      query: { userId: String(userId) },
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      newSocket.emit('join', String(userId));
    });

    return () => {
      newSocket.close();
    };
  }, [user?.id, user?._id]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  return useContext(SocketContext);
};
