import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AUTH_STORAGE_KEY, UNAUTHORIZED_EVENT } from '../services/apiClient';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function getDashboardPathForRole(role) {
  switch (String(role || '').toUpperCase()) {
    case 'RECRUITER':
      return '/recruiter/dashboard';
    case 'ADMIN':
      return '/admin/dashboard';
    case 'CANDIDATE':
    default:
      return '/candidate/dashboard';
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!saved) {
        return { token: null, user: null };
      }
      const parsed = JSON.parse(saved);
      if (parsed?.token && parsed?.user) {
        return parsed;
      }
      return { token: null, user: null };
    } catch {
      return { token: null, user: null };
    }
  });
  const [initializing, setInitializing] = useState(() => Boolean(auth.token));

  useEffect(() => {
    try {
      if (auth?.token && auth?.user) {
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(auth));
      } else {
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [auth]);

  useEffect(() => {
    let active = true;
    if (!auth.token) {
      setInitializing(false);
      return undefined;
    }

    authService
      .fetchCurrentUser()
      .then((user) => {
        if (!active) return;
        setAuth((prev) => ({ ...prev, user }));
      })
      .catch((error) => {
        if (!active) return;
        const status = error?.response?.status;
        if (status === 401 || status === 403) {
          setAuth({ token: null, user: null });
        }
      })
      .finally(() => {
        if (active) setInitializing(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setAuth({ token: null, user: null });
    };
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const setSession = useCallback((token, user) => {
    setAuth({ token, user });
  }, []);

  const logout = useCallback(async () => {
    try {
      if (auth.token) {
        await authService.logout();
      }
    } catch {
      // Always clear local session even if token was already expired or backend unreachable
    } finally {
      setAuth({ token: null, user: null });
    }
  }, [auth.token]);

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        initializing,
        isAuthenticated: Boolean(auth.token && auth.user),
        setSession,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
