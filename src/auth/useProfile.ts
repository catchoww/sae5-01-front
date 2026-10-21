import { useEffect, useSyncExternalStore } from 'react';
import { getProfileState, loadProfile, subscribeToProfile } from './profile';
import type { ProfileState } from './profile';

/** The signed-in player's profile, loaded on first use and shared between screens. */
export function useProfile(): ProfileState {
  useEffect(loadProfile, []);
  return useSyncExternalStore(subscribeToProfile, getProfileState);
}
