import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const REFRESH_TOKEN_KEY = 'refresh_token';

interface AuthState {
  accessToken: string | null;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  login: (accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  getAccessToken: () => string | null;
  setAccessToken: (token: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

async function storeRefreshToken(token: string) {
  if (Platform.OS === 'web') {
    // On web, use localStorage as SecureStore is not available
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

  useEffect(() => {
    // On mount, check if there's a stored refresh token to restore session
    getStoredRefreshToken().then((token) => {
      if (!token) setIsLoading(false);
      else {
        // Try to refresh silently on app start
        fetch(`${process.env.EXPO_PUBLIC_API_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: token }),
        })
          .then((r) => (r.ok ? r.json() : Promise.reject()))
          .then((data) => {
            setAccessToken(data.accessToken);
            storeRefreshToken(data.refreshToken);
          })
          .catch(() => deleteRefreshToken())
          .finally(() => setIsLoading(false));
      }
    });
  }, []);

  const login = useCallback(async (access: string, refresh: string) => {
    setAccessToken(access);
    await storeRefreshToken(refresh);
  }, []);

  const logout = useCallback(async () => {
    setAccessToken(null);
    await deleteRefreshToken();
  }, []);

  const getAccessToken = useCallback(() => accessToken, [accessToken]);

  return React.createElement(
    AuthContext.Provider,
    { value: { accessToken, isLoading, login, logout, getAccessToken, setAccessToken } },
    children,
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
