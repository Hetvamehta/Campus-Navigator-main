import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_BASE, authFetch } from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('auth_token') || null);
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('auth_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(true);

  // Validate and restore session on mount
  useEffect(() => {
    const restoreSession = async () => {
      const storedToken = localStorage.getItem('auth_token');
      const storedUser = localStorage.getItem('auth_user');
      
      if (storedToken && storedUser) {
        try {
          const res = await authFetch(`${API_BASE}/auth/me`);
          if (res.ok) {
            const userData = await res.json();
            setUser(userData);
            localStorage.setItem('auth_user', JSON.stringify(userData));
          } else {
            // Token expired or invalid
            logout();
          }
        } catch {
          // Keep offline state if server is unreachable
        }
      }
      setAuthLoading(false);
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim(), password })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Login failed. Please check your credentials.');
    }

    // Save tokens and user
    localStorage.setItem('auth_token', data.token);
    localStorage.setItem('auth_user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);

    // Audit log
    try {
      await authFetch(`${API_BASE}/logs`, {
        method: 'POST',
        body: JSON.stringify({
          email: data.user.email,
          role: data.user.role.charAt(0).toUpperCase() + data.user.role.slice(1),
          timestamp: new Date().toISOString()
        })
      });
    } catch {
      // Non-blocking log error
    }

    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setToken(null);
    setUser(null);
  };

  const isAdmin = user?.role === 'admin';
  const isFaculty = user?.role === 'faculty';
  const isMaintenance = user?.role === 'maintenance';
  const isStudent = user?.role === 'student';
  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        role: user?.role || 'guest',
        isAdmin,
        isFaculty,
        isMaintenance,
        isStudent,
        isAuthenticated,
        authLoading,
        login,
        logout
      }}
    >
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
