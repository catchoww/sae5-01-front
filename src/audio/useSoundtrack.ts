import { useSyncExternalStore } from 'react';
import { isSoundtrackOn, setSoundtrackOn, subscribeToSoundtrack } from './soundtrack';

/** Current soundtrack state and its setter, kept in sync across components. */
export function useSoundtrack(): [on: boolean, setOn: (on: boolean) => void] {
  const on = useSyncExternalStore(subscribeToSoundtrack, isSoundtrackOn);
  return [on, setSoundtrackOn];
}
