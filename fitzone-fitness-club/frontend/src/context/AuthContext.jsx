import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { fitzoneApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('fitzone_token'));
  const [loading, setLoading] = useState(true);

  const persistSession = (sessionToken, sessionUser) => {
    localStorage.setItem('fitzone_token', sessionToken);
    setToken(sessionToken);
    setUser(sessionUser);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('fitzone_token');
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const saved = localStorage.getItem('fitzone_token');
    if (!saved) {
      setLoading(false);
      return;
    }
    try {
      const profile = await fitzoneApi.me();
      setUser(profile);
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const res = await fitzoneApi.login(credentials);
    persistSession(res.token, res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await fitzoneApi.register(payload);
    persistSession(res.token, res.user);
    return res.user;
  };

  const isAdmin = Boolean(user?.roles?.includes('ROLE_ADMIN'));
  const isAuthenticated = Boolean(user && token);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        register,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
