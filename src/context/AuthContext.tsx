import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';

interface AuthContextValue {
  isAdmin: boolean;
  adminConfigured: boolean;
  adminEmailHint: string;
  checkingAuth: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState(true);
  const [adminEmailHint, setAdminEmailHint] = useState('admin@candyblushromas.com');
  const [checkingAuth, setCheckingAuth] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      const res = await api.adminMe();
      setIsAdmin(res.authenticated);
      if (typeof res.configured === 'boolean') {
        setAdminConfigured(res.configured);
      }
      if (res.admin_email) {
        setAdminEmailHint(res.admin_email);
      }
    } catch {
      setIsAdmin(false);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    void refreshAuth();
  }, [refreshAuth]);

  const login = useCallback(async (email: string, password: string) => {
    await api.adminLogin(email, password);
    setIsAdmin(true);
    setAdminConfigured(true);
  }, []);

  const logout = useCallback(async () => {
    await api.adminLogout();
    setIsAdmin(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isAdmin,
        adminConfigured,
        adminEmailHint,
        checkingAuth,
        login,
        logout,
        refreshAuth,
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
