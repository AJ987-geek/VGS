import React, { createContext, useContext, useState } from 'react';

const SESSION_KEY = 'vgs_admin_session_v1';

// Simple local admin credentials (phone or email + password)
export const ADMIN_DEMO_CREDENTIALS = {
  email: 'admin@vikasstore.in',
  phone: '9736013704',
  password: 'vikas123',
};

const AdminAuthContext = createContext(null);

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(loadSession);

  const login = (identifier, password) => {
    const rawId = String(identifier || '').trim().toLowerCase();
    const digits = rawId.replace(/\D/g, '');
    const normalizedPhone = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;

    const validId =
      rawId === ADMIN_DEMO_CREDENTIALS.email ||
      normalizedPhone === ADMIN_DEMO_CREDENTIALS.phone;

    const validPass = String(password || '') === ADMIN_DEMO_CREDENTIALS.password;

    if (!validId || !validPass) {
      return { ok: false };
    }

    const session = {
      identifier: rawId,
      loggedInAt: Date.now(),
    };
    setAdmin(session);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      /* ignore */
    }
    return { ok: true };
  };

  const logout = () => {
    setAdmin(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  };

  return (
    <AdminAuthContext.Provider value={{ admin, isAuthenticated: Boolean(admin), login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  return ctx;
}
