import { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../services/apiClient';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ordeno_admin_user') || sessionStorage.getItem('ordeno_admin_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  const login = async (identifier, password, remember = true) => {
    setLoading(true);
    const cleanId = (identifier || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();

    try {
      const res = await apiClient.post('/auth/login', {
        identifier: cleanId,
        password: cleanPass,
      });

      if (res?.success && res?.data?.user && res?.data?.token) {
        const user = res.data.user;
        const token = res.data.token;
        if (remember) {
          localStorage.setItem('ordeno_admin_user', JSON.stringify(user));
        } else {
          sessionStorage.setItem('ordeno_admin_user', JSON.stringify(user));
        }
        localStorage.setItem('token', token);
        setAdminUser(user);
        return { success: true, user };
      }

      throw new Error(res?.message || 'Login failed');
    } catch (err) {
      const errMsg =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message || err?.message || 'Invalid username or password. Please try again!';
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('ordeno_admin_user');
    localStorage.removeItem('token');
    sessionStorage.removeItem('ordeno_admin_user');
    sessionStorage.removeItem('token');
    setAdminUser(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isAuthenticated: Boolean(adminUser),
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return ctx;
}
