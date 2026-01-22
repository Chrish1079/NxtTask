import { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const t = localStorage.getItem('access_token');
      if (!t) {
        setLoading(false);
        return;
      }
      try {
        const u = await authApi.me();
        setUser(u);
      } catch (err) {
        console.error('Auth check failed:', err);
        localStorage.removeItem('access_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Listen for auth errors from API client
    // Only clear user if token is actually missing (not just any auth error)
    const handleAuthError = () => {
      const token = localStorage.getItem('access_token');
      if (!token) {
        // Token was removed, so clear user
        setUser(null);
      } else {
        // Token still exists, verify it's still valid
        authApi.me()
          .then((u) => setUser(u))
          .catch(() => {
            // Token exists but is invalid, clear everything
            localStorage.removeItem('access_token');
            setUser(null);
          });
      }
    };
    window.addEventListener('auth-error', handleAuthError);
    return () => window.removeEventListener('auth-error', handleAuthError);
  }, []);

  const login = async (username, password) => {
    const { user: u, access_token } = await authApi.login(username, password);
    console.log('Login successful. Token received:', access_token ? 'Yes' : 'No', 'Length:', access_token?.length);
    localStorage.setItem('access_token', access_token);
    setUser(u);
    return u;
  };

  const register = async (username, email, password) => {
    const { user: u, access_token } = await authApi.register(username, email, password);
    localStorage.setItem('access_token', access_token);
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

