import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    api
      .get('/auth/me')
      .then((r) => setUser(r.data.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setExpired(true);
    };
    window.addEventListener('lifenest:unauthorized', onExpired);
    return () => window.removeEventListener('lifenest:unauthorized', onExpired);
  }, []);

  const login = useCallback(async (email, password) => {
    const r = await api.post('/auth/login', { email, password });
    setExpired(false);
    setUser(r.data.data);
  }, []);
  const register = useCallback(async (payload) => {
    const r = await api.post('/auth/register', payload);
    setExpired(false);
    setUser(r.data.data);
  }, []);
  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthCtx.Provider value={{ user, loading, expired, login, register, logout }}>{children}</AuthCtx.Provider>
  );
}
