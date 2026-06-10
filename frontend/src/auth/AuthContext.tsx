import { createContext, useState, useCallback } from 'react';
import { getAccessToken, setAccessToken, SESSION_STORAGE_KEY } from './tokenStore';

export interface DecodedToken {
  sub: string;
  tenant: string;
  iat: number;
  exp: number;
  [key: string]: any;
}

export interface AuthContextType {
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string) => void;
  logout: () => void;
  getCurrentUser: () => DecodedToken | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Initialize from sessionStorage so a same-tab reload survives, but keep the
// token in memory thereafter. sessionStorage is cleared when the tab closes,
// unlike localStorage which persists indefinitely and is trivially read by an
// XSS payload.
const readSessionToken = (): string | null => {
  try {
    return sessionStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
};

// Synchronously update the in-memory store and the sessionStorage mirror.
// Done synchronously (not in an effect) so the axios client never reads a stale
// token between a state change and the next render's passive effects.
const persistToken = (token: string | null): void => {
  setAccessToken(token);
  try {
    if (token) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // sessionStorage unavailable (e.g. privacy mode); in-memory store still works.
  }
};

const initialToken = (): string | null => {
  const stored = readSessionToken();
  // Prime the in-memory store synchronously so the axios client has the token
  // even on the very first request after a reload.
  setAccessToken(stored);
  return stored;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(initialToken);
  const [isLoading] = useState(false);

  const login = useCallback((newToken: string) => {
    persistToken(newToken);
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    persistToken(null);
    setToken(null);
  }, []);

  const getCurrentUser = useCallback((): DecodedToken | null => {
    if (!token) return null;
    try {
      const payload = token.split('.')[1];
      if (!payload) return null;
      const decoded = JSON.parse(atob(payload));
      return decoded;
    } catch {
      return null;
    }
  }, [token]);

  return (
    <AuthContext.Provider
      value={{
        token,
        isAuthenticated: !!token,
        isLoading,
        login,
        logout,
        getCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Re-export so the token getter is importable from the auth module.
export { getAccessToken };
