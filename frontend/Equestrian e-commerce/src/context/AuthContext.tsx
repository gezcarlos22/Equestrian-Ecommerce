import {
  createContext, useContext, useEffect, useState, useCallback,
  type ReactNode,
} from 'react';
import { api } from '../lib/api';

// ── Types ─────────────────────────────────────────────────────

export type UserRole = 'client' | 'admin';

export interface User {
  id: string;
  role: UserRole;
  first_name: string;
  last_name: string;
  // Convenience aliases kept for backward-compat with existing components
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  postalCode: string;
  country: string;
}

export interface RegisterPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface AuthActionResult {
  ok: boolean;
  user?: User;
  message?: string;
}

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthActionResult>;
  loginWithProvider: (provider: 'google' | 'apple' | 'facebook') => Promise<User>;
  register: (payload: RegisterPayload) => Promise<AuthActionResult>;
  updateProfile: (updates: Partial<Omit<User, 'id' | 'role'>>) => Promise<AuthActionResult>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<AuthActionResult>;
  logout: () => void;
  // Legacy sync shims used by existing components (no-op when backend is live)
  customers: User[];
}

// ── Helpers ───────────────────────────────────────────────────

const TOKEN_KEY = 'eq_token';
const USER_KEY  = 'eq_user';

function normalise(raw: Record<string, unknown>): User {
  return {
    id:          String(raw.id ?? ''),
    role:        (raw.role === 'admin' ? 'admin' : 'client') as UserRole,
    first_name:  String(raw.first_name ?? raw.firstName ?? ''),
    last_name:   String(raw.last_name  ?? raw.lastName  ?? ''),
    firstName:   String(raw.first_name ?? raw.firstName ?? ''),
    lastName:    String(raw.last_name  ?? raw.lastName  ?? ''),
    email:       String(raw.email      ?? ''),
    phone:       String(raw.phone      ?? ''),
    address:     String(raw.address    ?? ''),
    city:        String(raw.city       ?? ''),
    postal_code: String(raw.postal_code ?? raw.postalCode ?? ''),
    postalCode:  String(raw.postal_code ?? raw.postalCode ?? ''),
    country:     String(raw.country    ?? ''),
  };
}

function loadUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    return normalise(JSON.parse(raw) as Record<string, unknown>);
  } catch { return null; }
}

// ── Context ───────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<User | null>(loadUser);
  const [isLoading, setLoading] = useState(false);

  // On mount: if we have a token, re-validate it against /auth/me
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    setLoading(true);
    api.get<Record<string, unknown>>('/auth/me')
      .then(raw => {
        const u = normalise(raw);
        setUser(u);
        localStorage.setItem(USER_KEY, JSON.stringify(u));
      })
      .catch(() => {
        // Token expired or invalid — clear session but keep cart
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const persist = useCallback((token: string, u: User) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setUser(u);
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    try {
      const res = await api.post<{ token: string; user: Record<string, unknown> }>(
        '/auth/login', { email, password }
      );
      const u = normalise(res.user);
      persist(res.token, u);
      return { ok: true, user: u };
    } catch (err) {
      return { ok: false, message: (err as Error).message };
    }
  }, [persist]);

  // Social login: creates a demo account via register then logs in
  const loginWithProvider = useCallback(async (
    provider: 'google' | 'apple' | 'facebook'
  ): Promise<User> => {
    const providerEmail = `${provider}.rider@equestrian.com`;
    const payload = {
      firstName: provider.charAt(0).toUpperCase() + provider.slice(1),
      lastName: 'Rider',
      email: providerEmail,
      password: `Provider_${provider}_123!`,
    };
    try {
      const res = await api.post<{ token: string; user: Record<string, unknown> }>(
        '/auth/register', payload
      );
      const u = normalise(res.user);
      persist(res.token, u);
      return u;
    } catch {
      // Already registered — just login
      const res = await api.post<{ token: string; user: Record<string, unknown> }>(
        '/auth/login', { email: providerEmail, password: payload.password }
      );
      const u = normalise(res.user);
      persist(res.token, u);
      return u;
    }
  }, [persist]);

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthActionResult> => {
    try {
      const res = await api.post<{ token: string; user: Record<string, unknown> }>(
        '/auth/register', payload
      );
      const u = normalise(res.user);
      persist(res.token, u);
      return { ok: true, user: u };
    } catch (err) {
      return { ok: false, message: (err as Error).message };
    }
  }, [persist]);

  const updateProfile = useCallback(async (
    updates: Partial<Omit<User, 'id' | 'role'>>
  ): Promise<AuthActionResult> => {
    try {
      const raw = await api.patch<Record<string, unknown>>('/auth/me', {
        firstName:  updates.firstName  ?? updates.first_name,
        lastName:   updates.lastName   ?? updates.last_name,
        phone:      updates.phone,
        address:    updates.address,
        city:       updates.city,
        postalCode: updates.postalCode ?? updates.postal_code,
        country:    updates.country,
      });
      const u = normalise(raw);
      localStorage.setItem(USER_KEY, JSON.stringify(u));
      setUser(u);
      return { ok: true, user: u, message: 'Your profile details have been saved.' };
    } catch (err) {
      return { ok: false, message: (err as Error).message };
    }
  }, []);

  const changePassword = useCallback(async (
    currentPassword: string, newPassword: string
  ): Promise<AuthActionResult> => {
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      return { ok: true, message: 'Password updated successfully.' };
    } catch (err) {
      return { ok: false, message: (err as Error).message };
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    // Cart keys are intentionally NOT removed — cart survives logout
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === 'admin',
      isLoading,
      login,
      loginWithProvider,
      register,
      updateProfile,
      changePassword,
      logout,
      customers: [], // populated by admin routes directly
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
