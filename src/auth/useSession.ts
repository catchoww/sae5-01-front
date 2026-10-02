import { useSyncExternalStore } from 'react';
import { getSession, subscribeToSession } from './session';
import type { Session } from './session';

/** The signed-in player, or null. Re-renders on sign in, sign out and expiry. */
export function useSession(): Session | null {
  return useSyncExternalStore(subscribeToSession, getSession);
}
