import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    const token = localStorage.getItem('briefready_token') || sessionStorage.getItem('briefready_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('briefready_token');
      sessionStorage.removeItem('briefready_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async ({ email, password, rememberMe = true }) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (rememberMe) {
      localStorage.setItem('briefready_token', data.token);
      sessionStorage.removeItem('briefready_token');
    } else {
      sessionStorage.setItem('briefready_token', data.token);
      localStorage.removeItem('briefready_token');
    }
    setUser(data.user);
    return data.user;
  };

  const register = async ({ name, email, password, role, company }) => {
    const { data } = await api.post('/auth/register', { name, email, password, role, company });
    localStorage.setItem('briefready_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (payload) => {
    const { data } = await api.put('/auth/me', payload);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('briefready_token');
    sessionStorage.removeItem('briefready_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, updateProfile, logout, refreshUser: loadUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
