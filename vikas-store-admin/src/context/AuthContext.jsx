import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { checkIsOwner } from '../lib/api';

const IDLE_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes
const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 60 * 1000; // 60 seconds
const THROTTLE_KEY = 'vsa_login_throttle_v1';

const AuthContext = createContext(null);

function loadThrottle() {
  try {
    return JSON.parse(localStorage.getItem(THROTTLE_KEY) || '{"fails":0,"lockedUntil":0}');
  } catch {
    return { fails: 0, lockedUntil: 0 };
  }
}

function saveThrottle(data) {
  try {
    localStorage.setItem(THROTTLE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isOwner, setIsOwner] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [idleSignedOut, setIdleSignedOut] = useState(false);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(0);

  const idleTimerRef = useRef(null);

  const refreshLockCountdown = useCallback(() => {
    const { lockedUntil } = loadThrottle();
    const left = Math.max(0, Math.ceil((lockedUntil - Date.now()) / 1000));
    setLockSecondsLeft(left);
    return left;
  }, []);

  useEffect(() => {
    refreshLockCountdown();
    const iv = setInterval(refreshLockCountdown, 1000);
    return () => clearInterval(iv);
  }, [refreshLockCountdown]);

  const recordFailure = useCallback(() => {
    const cur = loadThrottle();
    const fails = cur.fails + 1;
    const lockedUntil = fails >= MAX_ATTEMPTS ? Date.now() + LOCK_DURATION_MS : 0;
    saveThrottle({ fails: lockedUntil ? 0 : fails, lockedUntil });
    refreshLockCountdown();
  }, [refreshLockCountdown]);

  const clearThrottle = useCallback(() => {
    saveThrottle({ fails: 0, lockedUntil: 0 });
    setLockSecondsLeft(0);
  }, []);

  const signOut = useCallback(async (reason = null) => {
    setUser(null);
    setIsOwner(false);
    if (reason === 'idle') setIdleSignedOut(true);
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
  }, []);

  const hydrateSession = useCallback(
    async (session) => {
      if (!session?.user) {
        setUser(null);
        setIsOwner(false);
        setIsLoading(false);
        return;
      }

      const ownerOk = await checkIsOwner(session.user.id);
      if (!ownerOk) {
        await signOut();
        setIsLoading(false);
        return;
      }

      setUser(session.user);
      setIsOwner(true);
      setIsLoading(false);
    },
    [signOut]
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      hydrateSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
        setIsOwner(false);
      } else if (event === 'TOKEN_REFRESHED' && session) {
        hydrateSession(session);
      }
    });

    return () => subscription.unsubscribe();
  }, [hydrateSession]);

  // 30-minute inactivity auto-logout
  useEffect(() => {
    if (!user || !isOwner) return;

    const resetIdleTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        signOut('idle');
      }, IDLE_TIMEOUT_MS);
    };

    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach((ev) => window.addEventListener(ev, resetIdleTimer, { passive: true }));
    resetIdleTimer();

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      events.forEach((ev) => window.removeEventListener(ev, resetIdleTimer));
    };
  }, [user, isOwner, signOut]);

  // Direct Email + Password login (with owner role check)
  const signIn = async (email, password) => {
    setIdleSignedOut(false);
    if (refreshLockCountdown() > 0) return { ok: false, locked: true };
    if (!isSupabaseConfigured || !supabase) return { ok: false, configError: true };

    const cleanEmail = String(email || '').trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: String(password || ''),
    });

    if (error || !data?.user) {
      recordFailure();
      return { ok: false };
    }

    const ownerOk = await checkIsOwner(data.user.id);
    if (!ownerOk) {
      await supabase.auth.signOut();
      recordFailure();
      return { ok: false };
    }

    clearThrottle();
    setUser(data.user);
    setIsOwner(true);
    return { ok: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && isOwner),
        isLoading,
        idleSignedOut,
        lockSecondsLeft,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
