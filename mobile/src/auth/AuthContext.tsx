import React, { createContext, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { authorize, refresh, logout } from 'react-native-app-auth';
import { authConfig } from './authConfig';
import { tokenStorage } from './tokenStorage';
import { requestNotificationPermissions, getPushToken } from '../notifications/setup';
import { useRegisterDevice, useUnregisterDevice } from '../api/hooks/useDevices';

interface AuthUser {
  sub: string;
  email: string;
  preferred_username: string;
  tenant: string;
}

interface AuthContextType {
  isLoading: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  getValidAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextType | null>(null);

function decodeJwtPayload(token: string): Record<string, unknown> {
  const payload = token.split('.')[1];
  return JSON.parse(
    atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
  );
}

function isTokenExpiringSoon(token: string): boolean {
  try {
    const payload = decodeJwtPayload(token) as { exp?: number };
    const exp = payload.exp;
    if (!exp) return true;
    return Date.now() / 1000 > exp - 30;
  } catch {
    return true;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [currentPushToken, setCurrentPushToken] = useState<string | null>(null);
  const registerDevice = useRegisterDevice();
  const unregisterDevice = useUnregisterDevice();

  useEffect(() => {
    (async () => {
      const token = await tokenStorage.getAccessToken();
      if (token && !isTokenExpiringSoon(token)) {
        setUser(decodeJwtPayload(token) as unknown as AuthUser);
        setIsAuthenticated(true);
      } else if (token) {
        await silentRefresh();
      }
      setIsLoading(false);
    })();
  }, []);

  async function silentRefresh() {
    const refreshToken = await tokenStorage.getRefreshToken();
    if (!refreshToken) {
      setIsAuthenticated(false);
      return;
    }
    try {
      const result = await refresh(authConfig, { refreshToken });
      await tokenStorage.saveTokens(
        result.accessToken,
        result.refreshToken ?? refreshToken,
        result.idToken ?? ''
      );
      setUser(decodeJwtPayload(result.accessToken) as unknown as AuthUser);
      setIsAuthenticated(true);
    } catch {
      await tokenStorage.clearTokens();
      setIsAuthenticated(false);
    }
  }

  async function signIn() {
    const result = await authorize(authConfig);
    await tokenStorage.saveTokens(
      result.accessToken,
      result.refreshToken,
      result.idToken
    );
    setUser(decodeJwtPayload(result.accessToken) as unknown as AuthUser);
    setIsAuthenticated(true);

    // Register device for push notifications
    try {
      console.info('[AuthContext] Requesting notification permissions...');
      const granted = await requestNotificationPermissions();
      if (granted) {
        console.info('[AuthContext] Notification permissions granted');
        const token = await getPushToken();
        if (token) {
          setCurrentPushToken(token);
          await registerDevice.mutateAsync({
            pushToken: token,
            platform: Platform.OS === 'ios' ? 'IOS' : 'ANDROID',
          });
          console.info('[AuthContext] Device registered for push notifications');
        }
      } else {
        console.warn('[AuthContext] Notification permissions denied');
      }
    } catch (error) {
      console.warn(
        '[AuthContext] Notification setup failed:',
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  async function signOut() {
    // Retrieve token while auth is still valid (before any logout operations)
    const token = currentPushToken || (await getPushToken());
    const idToken = await tokenStorage.getIdToken();

    try {
      // Unregister device for push notifications before clearing tokens
      if (token) {
        try {
          await unregisterDevice.mutateAsync(token);
          console.info('[AuthContext] Device unregistered from push notifications');
        } catch (error) {
          console.warn(
            '[AuthContext] Device unregistration failed:',
            error instanceof Error ? error.message : String(error)
          );
        }
      }

      // Then perform logout
      if (idToken) {
        await logout(authConfig, {
          idToken,
          postLogoutRedirectUrl: 'tra.reminders://oauthredirect',
        });
      }
    } finally {
      await tokenStorage.clearTokens();
      setIsAuthenticated(false);
      setUser(null);
      setCurrentPushToken(null);
    }
  }

  async function getValidAccessToken(): Promise<string | null> {
    const token = await tokenStorage.getAccessToken();
    if (!token) return null;
    if (isTokenExpiringSoon(token)) {
      await silentRefresh();
      return tokenStorage.getAccessToken();
    }
    return token;
  }

  return (
    <AuthContext.Provider
      value={{
        isLoading,
        isAuthenticated,
        user,
        signIn,
        signOut,
        getValidAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
}
