'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';

const INACTIVITY_TIMEOUT = 5 * 60 * 1000; // 5 minutes

interface AdminContextType {
  isAdmin: boolean;
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  login: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AdminContext = createContext<AdminContextType>({
  isAdmin: false,
  editMode: false,
  setEditMode: () => {},
  login: async () => false,
  logout: async () => {},
});

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Persist edit mode preference
  const EDIT_MODE_KEY = 'hf_edit_mode';
  const toggleEditMode = useCallback((v: boolean) => {
    setEditMode(v);
    localStorage.setItem(EDIT_MODE_KEY, v ? 'true' : 'false');
  }, []);

  // Verify session on mount
  useEffect(() => {
    const check = async () => {
      try {
        const res = await fetch('/api/admin/me');
        if (res.ok) {
          setIsAdmin(true);
          // Restore edit mode from localStorage if it was active
          const saved = localStorage.getItem(EDIT_MODE_KEY);
          if (saved === 'true') {
            setEditMode(true);
          }
          resetTimer();
        }
      } catch {
        // Not authenticated
      } finally {
        setInitialized(true);
      }
    };
    check();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Reset inactivity timer
  const resetTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setIsAdmin(false);
      toggleEditMode(false);
    }, INACTIVITY_TIMEOUT);
  }, [toggleEditMode]);

  // Track user activity
  useEffect(() => {
    if (!isAdmin) return;

    const events = ['mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    const handler = () => resetTimer();

    events.forEach((ev) => window.addEventListener(ev, handler));
    resetTimer();

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, handler));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isAdmin, resetTimer]);

  const login = useCallback(async (password: string): Promise<boolean> => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setIsAdmin(true);
        toggleEditMode(true);
        resetTimer();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [resetTimer, toggleEditMode]);

  const logout = useCallback(async () => {
    setIsAdmin(false);
    toggleEditMode(false);
    localStorage.removeItem(EDIT_MODE_KEY);
    if (timerRef.current) clearTimeout(timerRef.current);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {}
  }, [toggleEditMode]);

  // Don't render children until auth check completes
  // to prevent flash of unauthenticated content
  if (!initialized) {
    return <>{children}</>;
  }

  return (
    <AdminContext.Provider value={{ isAdmin, editMode, setEditMode: toggleEditMode, login, logout }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  return useContext(AdminContext);
}
