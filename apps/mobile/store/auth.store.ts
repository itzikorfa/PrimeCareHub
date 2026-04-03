import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const REFRESH_TOKEN_KEY = 'refresh_token';

interface UserInfo {
  userId: string;
  email: string;
  role: string;
  timezone?: string;
  language?: string;
  emailNotifications?: boolean;
}

interface AuthState {
  accessToken: string | null;
  isLoading: boolean;
  user: UserInfo | null;
}

interface AuthContextValue extends AuthState {
  login: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  getAccessToken: () => string | null;
  setAccessToken: (token: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeJwtPayload(token: string): UserInfo | null {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    const payload = JSON.parse(json);
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      timezone: payload.timezone,
      language: payload.language,
      emailNotifications: payload.emailNotifications,
    };
  } catch {
    return null;
  }
}

async function storeRefreshToken(token: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  } else {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token);
  }
}

async function getStoredRefreshToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  }
  return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
}

async function deleteRefreshToken() {
  if (Platform.OS === 'web') {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } else {
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<UserInfo | null>(null);

  const updateToken = useCallback((token: string) => {
    setAccessToken(token);
    setUser(decodeJwtPayload(token));
  }, []);

  useEffect(() => {
    getStoredRefreshToken().then((token) => {
      if (!token) setIsLoading(false);
      else {
        fetch(`${process.env.EXPO_PUBLIC_API_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: token }),
        })
          .then((r) => (r.ok ? r.json() : Promise.reject()))
          .then((data) => {
            updateToken(data.accessToken);
            storeRefreshToken(data.refreshToken);
          })
          .catch(() => deleteRefreshToken())
          .finally(() => setIsLoading(false));
      }
    });
  }, [updateToken]);

  const login = useCallback(async (access: string, refresh: string) => {
    updateToken(access);
    await storeRefreshToken(refresh);
  }, [updateToken]);

  const logout = useCallback(async () => {
    setAccessToken(null);
    setUser(null);
    await deleteRefreshToken();
  }, []);

  const getAccessToken = useCallback(() => accessToken, [accessToken]);

  // Expose updateToken as setAccessToken for the API refresh flow
  return React.createElement(
    AuthContext.Provider,
    { value: { accessToken, isLoading, user, login, logout, getAccessToken, setAccessToken: updateToken } },
    children,
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

// Re-export for backward compatibility
export const useAuthStore = useAuth;
