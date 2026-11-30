import * as SecureStore from 'expo-secure-store';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { api, ApiError, setAuth, type User } from './api';
import type { Niche } from './theme';

const TOKEN_KEY = 'pe_token';
const USER_KEY = 'pe_user';

type Auth = {
  ready: boolean;
  user: User | null;
  signIn: (email: string, password: string, niche: Niche) => Promise<void>;
  signOut: () => Promise<void>;
  rename: (name: string) => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

// Only what the app shows; SecureStore values should stay small
function slim({ id, name, email, account_type, business_name, business_category }: User): User {
  return {
    id,
    name,
    email,
    account_type,
    business_name,
    business_category: business_category && { name: business_category.name, slug: business_category.slug },
  };
}

async function clearSession() {
  setAuth(null);
  await SecureStore.deleteItemAsync(TOKEN_KEY);
  await SecureStore.deleteItemAsync(USER_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // Restore the saved session when the app opens
  useEffect(() => {
    const expired = () => {
      clearSession().catch(() => {});
      setUser(null);
    };
    (async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        setAuth(token, expired);
        if (!token) return;
        try {
          const me = await api<{ user: User }>('/auth/me', { token });
          setUser(slim(me.user));
        } catch (e) {
          if (e instanceof ApiError && e.status === 401) await clearSession();
          else {
            // Offline: keep the last known user
            const saved = await SecureStore.getItemAsync(USER_KEY);
            if (saved) setUser(JSON.parse(saved));
          }
        }
      } catch {
        // Unreadable storage: fall back to the login screen
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const signIn: Auth['signIn'] = async (email, password, niche) => {
    const res = await api<{ token: string; user: User }>('/auth/login', {
      body: { email, password, portal: 'user', account_type: niche, client: 'app' },
    });
    const saved = slim(res.user);
    await SecureStore.setItemAsync(TOKEN_KEY, res.token);
    setAuth(res.token);
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(saved));
    setUser(saved);
  };

  const signOut = async () => {
    const token = await SecureStore.getItemAsync(TOKEN_KEY);
    await clearSession();
    setUser(null);
    if (token) api('/auth/logout', { token, method: 'POST' }).catch(() => {});
  };

  const rename = async (name: string) => {
    const res = await api<{ user?: User }>('/profile', { method: 'PUT', body: { name } });
    if (!user) return;
    const saved = { ...user, name: res.user?.name ?? name };
    await SecureStore.setItemAsync(USER_KEY, JSON.stringify(saved));
    setUser(saved);
  };

  return <AuthContext.Provider value={{ ready, user, signIn, signOut, rename }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
