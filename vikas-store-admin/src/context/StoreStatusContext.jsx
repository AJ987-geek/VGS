import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { fetchStoreSettings, updateStoreSettings } from '../lib/api';
import { useAuth } from './AuthContext';

const StoreStatusContext = createContext(null);

export function StoreStatusProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);

  const reloadSettings = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const data = await fetchStoreSettings();
      setSettings(data);
    } catch {
      /* handled by screens */
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      reloadSettings();
    } else {
      setSettings(null);
    }
  }, [isAuthenticated, reloadSettings]);

  const saveSettings = async (patch) => {
    const updated = await updateStoreSettings(patch);
    setSettings(updated);
    return updated;
  };

  const toggleStoreOpen = async () => {
    const prev = settings?.is_open ?? true;
    const next = !prev;
    setSettings((s) => (s ? { ...s, is_open: next } : { id: 1, is_open: next }));
    try {
      const updated = await updateStoreSettings({ is_open: next });
      setSettings(updated);
      return next;
    } catch (err) {
      setSettings((s) => (s ? { ...s, is_open: prev } : s));
      throw err;
    }
  };

  return (
    <StoreStatusContext.Provider
      value={{ settings, loading, reloadSettings, saveSettings, toggleStoreOpen }}
    >
      {children}
    </StoreStatusContext.Provider>
  );
}

export function useStoreStatus() {
  const ctx = useContext(StoreStatusContext);
  if (!ctx) throw new Error('useStoreStatus must be used within StoreStatusProvider');
  return ctx;
}
