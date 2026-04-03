import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1';

let _accessToken: string | null = null;
let _setAccessToken: ((t: string) => void) | null = null;

export function initApiStore(
  accessToken: string | null,
  setAccessToken: (t: string) => void,
) {
  _accessToken = accessToken;
  _setAccessToken = setAccessToken;
}

async function getRefreshToken(): Promise<string | null> {
  if (Platform.OS === 'web') return localStorage.getItem('refresh_token');
  return SecureStore.getItemAsync('refresh_token');
}

async function tryRefresh(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;
  const res = await fetch(`${BASE_URL}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (_setAccessToken) _setAccessToken(data.accessToken);
  if (Platform.OS === 'web') {
    localStorage.setItem('refresh_token', data.refreshToken);
  } else {
    await SecureStore.setItemAsync('refresh_token', data.refreshToken);
  }
  return data.accessToken as string;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (_accessToken) headers['Authorization'] = `Bearer ${_accessToken}`;

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  } catch (networkErr) {
    const err = new Error('Connection error. Check your server is running.') as Error & { status: number; body: unknown; isNetworkError: boolean };
    err.status = 0;
    err.body = null;
    err.isNetworkError = true;
    throw err;
  }

  if (res.status === 401) {
    const newToken = await tryRefresh();
    if (newToken) {
      headers['Authorization'] = `Bearer ${newToken}`;
      try {
        res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
      } catch {
        const err = new Error('Connection error. Check your server is running.') as Error & { status: number; body: unknown; isNetworkError: boolean };
        err.status = 0;
        err.body = null;
        err.isNetworkError = true;
        throw err;
      }
    }
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(body?.message ?? `HTTP ${res.status}`) as Error & { status: number; body: unknown };
    err.status = res.status;
    err.body = body;
    throw err;
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
