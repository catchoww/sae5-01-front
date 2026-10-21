import { ApiError, apiRequest } from '../api/client';
import type { RequestOptions } from '../api/client';

/**
 * JWT session of the player. The token from POST /api/login is kept in
 * localStorage so a reload keeps the player signed in, and dropped when it
 * expires, when the API rejects it, or on sign out. Other tabs follow along
 * through the `storage` event.
 */
export type Session = {
  token: string;
  email: string;
  roles: string[];
  expiresAt: number;
};

type Claims = { username: string; roles: string[]; exp: number };

const STORAGE_KEY = 'auth.token';

const listeners = new Set<() => void>();
const storedToken = readStoredToken();
let session: Session | null = toSession(storedToken);
let expired = false;
let expiryTimer: number | undefined;
// A token kept from an earlier visit that has expired since, or that cannot be read.
if (storedToken && !session) {
  storeToken(null);
  expired = decodeClaims(storedToken) !== null;
}
scheduleExpiry();

function decodeClaims(token: string): Claims | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const bytes = Uint8Array.from(atob(payload), (char) => char.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as Claims;
  } catch {
    return null;
  }
}

function toSession(token: string | null): Session | null {
  const claims = token ? decodeClaims(token) : null;
  if (!token || !claims || claims.exp * 1000 <= Date.now()) {
    return null;
  }
  return { token, email: claims.username, roles: claims.roles, expiresAt: claims.exp * 1000 };
}

function readStoredToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function storeToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(STORAGE_KEY, token);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Storage blocked (private mode): the session only lasts until the next reload.
  }
}

function scheduleExpiry(): void {
  window.clearTimeout(expiryTimer);
  if (session) {
    expiryTimer = window.setTimeout(expire, session.expiresAt - Date.now());
  }
}

function update(token: string | null): void {
  session = toSession(token);
  scheduleExpiry();
  listeners.forEach((listener) => listener());
}

/** The session ends on its own: the token expired, or the API no longer accepts it. */
function expire(): void {
  expired = true;
  storeToken(null);
  update(null);
}

window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY) {
    update(event.newValue);
  }
});

export function getSession(): Session | null {
  return session;
}

export function subscribeToSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Whether the last session expired, rather than ended by signing out. */
export function hasExpired(): boolean {
  return expired;
}

/** Throws an ApiError with status 401 for a wrong email or password. */
export async function signIn(email: string, password: string): Promise<void> {
  const { token } = await apiRequest<{ token: string }>('/login', {
    method: 'POST',
    body: { email, password },
  });
  expired = false;
  storeToken(token);
  update(token);
}

export function signOut(): void {
  expired = false;
  storeToken(null);
  update(null);
}

/**
 * apiRequest with the player's token. A 401 means the token is no longer
 * accepted: the session expires, and RequireAuth sends the player to sign in,
 * then back to the page they were on.
 */
export async function authRequest<T>(
  path: string,
  options: Omit<RequestOptions, 'token'> = {},
): Promise<T> {
  const token = session?.token;
  try {
    return await apiRequest<T>(path, { ...options, token });
  } catch (error) {
    // Only if that token is still the session's: the player may have signed in again meanwhile.
    if (token && token === session?.token && error instanceof ApiError && error.status === 401) {
      expire();
    }
    throw error;
  }
}
