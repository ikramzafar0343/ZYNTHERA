/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { STORAGE_KEYS, ROLES } from '@constants';
import api from '@api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem(STORAGE_KEYS.TOKEN);
        const storedUser = localStorage.getItem(STORAGE_KEYS.USER);

        if (storedToken && storedUser) {
          try {
            setUser(JSON.parse(storedUser));
          } catch {
            localStorage.removeItem(STORAGE_KEYS.USER);
          }
        }

        if (storedToken) {
          const response = await api.get('/auth/me');
          if (response.data.success) {
            setUser(response.data.data.user);
            localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(response.data.data.user));
          }
        }
      } catch (error) {
        // Only remove tokens if the error is actually an auth error
        if (error.response?.status === 401 || error.status === 401) {
          localStorage.removeItem(STORAGE_KEYS.TOKEN);
          localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
          localStorage.removeItem(STORAGE_KEYS.USER);
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = useCallback(async (credentials) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', credentials);
      
      if (response.data.success) {
        const { accessToken, refreshToken, user: userData } = response.data.data;
        if (!accessToken || !userData) {
          throw new Error("Invalid response from server");
        }
        localStorage.setItem(STORAGE_KEYS.TOKEN, accessToken);
        localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userData));
        setUser(userData);
        return userData;
      } else {
        throw new Error(response.data.message || "Authentication failed");
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || error.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (userData) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', userData);
      
      if (response.data.success) {
        const { user: registeredUser } = response.data.data;
        // Registration might not return tokens if email verification is required
        // But if it does, handle them:
        if (response.data.data.accessToken) {
          localStorage.setItem(STORAGE_KEYS.TOKEN, response.data.data.accessToken);
          localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.data.data.refreshToken);
          setUser(registeredUser);
        }
        return registeredUser;
      }
    } catch (error) {
      throw new Error(error.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem(STORAGE_KEYS.TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.USER);
      setUser(null);
    }
  }, []);

  const updateUser = useCallback((updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(newUser));
  }, [user]);

  const value = useMemo(() => ({
    user,
    login,
    register,
    logout,
    updateUser,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === ROLES.ADMIN || user?.role === ROLES.SUPER_ADMIN,
    isSuperAdmin: user?.role === ROLES.SUPER_ADMIN,
  }), [user, login, register, logout, updateUser, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
