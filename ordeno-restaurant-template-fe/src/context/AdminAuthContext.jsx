import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiClient, {
  getStoredAdminToken,
  isJwtExpired,
  clearAdminSessionAndRedirect,
} from '../services/apiClient';

const AdminAuthContext = createContext(null);

function getJwtExpMs(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const payload = JSON.parse(atob(padded));
    return payload.exp ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const token = getStoredAdminToken();
      const saved = localStorage.getItem('ordeno_admin_user');
      if (!token || !saved || isJwtExpired(token)) {
        localStorage.removeItem('token');
        localStorage.removeItem('ordeno_admin_user');
        return null;
      }
      return JSON.parse(saved);
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  const logout = useCallback(() => {
    localStorage.removeItem('ordeno_admin_user');
    localStorage.removeItem('token');
    setAdminUser(null);
  }, []);

  // Lắng nghe sự kiện 401/hết hạn từ apiClient và hẹn giờ tự động đăng xuất đúng lúc JWT hết hạn
  useEffect(() => {
    const handleUnauthorized = () => {
      setAdminUser(null);
    };
    window.addEventListener('ordeno:admin-unauthorized', handleUnauthorized);

    let expiryTimer = null;
    if (adminUser) {
      const token = getStoredAdminToken();
      if (!token || isJwtExpired(token)) {
        clearAdminSessionAndRedirect();
      } else {
        const expMs = getJwtExpMs(token);
        if (expMs) {
          const remaining = expMs - Date.now();
          if (remaining <= 0) {
            clearAdminSessionAndRedirect();
          } else if (remaining < 2147483647) {
            expiryTimer = setTimeout(() => {
              clearAdminSessionAndRedirect();
            }, remaining);
          }
        }
      }
    }

    return () => {
      window.removeEventListener('ordeno:admin-unauthorized', handleUnauthorized);
      if (expiryTimer) clearTimeout(expiryTimer);
    };
  }, [adminUser]);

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
        localStorage.setItem('ordeno_admin_user', JSON.stringify(user));
        localStorage.setItem('token', token);
        setAdminUser(user);
        return { success: true, user };
      }

      throw new Error(res?.message || 'Logowanie nie powiodło się.');
    } catch (err) {
      const errMsg =
        typeof err === 'string'
          ? err
          : err?.response?.data?.message || err?.message || 'Nieprawidłowa nazwa użytkownika lub hasło. Spróbuj ponownie.';
      throw new Error(errMsg);
    } finally {
      setLoading(false);
    }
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
