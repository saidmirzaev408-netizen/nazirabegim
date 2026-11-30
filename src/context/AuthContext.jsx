import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { clearSession, getSession, loginUser, registerUser } from '../services/authService';

const AuthContext = createContext(null);

/** Provides the current user and auth actions to the whole app */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession());

  const login = useCallback(async (credentials) => {
    const loggedIn = await loginUser(credentials);
    setUser(loggedIn);
    return loggedIn;
  }, []);

  const register = useCallback(async (data) => {
    const created = await registerUser(data);
    setUser(created);
    return created;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, login, register, logout }), [user, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}

