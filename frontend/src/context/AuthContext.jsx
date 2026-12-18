import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('pulse_token'));

  useEffect(() => {
    if (!localStorage.getItem('pulse_token')) return;
    api
      .get('/auth/me')
      .then((r) => setUser(r.data))
      .catch(() => localStorage.removeItem('pulse_token'))
      .finally(() => setLoading(false));
  }, []);

  // Apply theme whenever the user (or fallback) changes
  useEffect(() => {
    const theme = user?.preferences?.theme || localStorage.getItem('pulse_theme') || 'dark';
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('pulse_theme', theme);
  }, [user?.preferences?.theme]);

  const login = useCallback(async (identifier, password) => {
    const { data } = await api.post('/auth/login', { identifier, password });
    localStorage.setItem('pulse_token', data.token);
    setUser(data.user);
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('pulse_token', data.token);
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('pulse_token');
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (patch) => {
    const { data } = await api.put('/users/me', patch);
    setUser(data);
    return data;
  }, []);

  return (
    <AuthCtx.Provider value={{ user, loading, login, register, logout, updateProfile }}>{children}</AuthCtx.Provider>
  );
}
