import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on load via HttpOnly cookie
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await api.get('/admin/auth/me');
        if (res.data?.success && res.data?.data) {
          setAdmin(res.data.data);
        }
      } catch (err) {
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/admin/auth/login', { email, password });
    if (res.data?.success && res.data?.data) {
      setAdmin(res.data.data);
      return res.data;
    }
  };

  const logout = async () => {
    try {
      await api.post('/admin/auth/logout');
    } finally {
      setAdmin(null);
    }
  };

  const isOwner = admin?.role === 'owner';

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, isOwner }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
