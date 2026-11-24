import { authRequest, getSession, subscribeToSession } from './session';

/** The signed-in player, as GET /api/me returns them. */
export type Profile = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  sealCount: number;
  /** Haltes solved over every hunt the player joined. */
  riddlesSolved: number;
  /** Best place among the players of the hunts they finished, `null` before the first one. */
  bestRank: number | null;
  /** Counted time of the finished hunts, in seconds. */
  totalTimeSeconds: number;
};

export type ProfileState =
  { status: 'loading' } | { status: 'ready'; profile: Profile } | { status: 'error' };

/**
 * GET /api/me is loaded once per session and shared: the header and the
 * profile screen read the same answer. A new session (sign out, then another
 * player signs in) loads it again.
 */
const listeners = new Set<() => void>();
let state: ProfileState = { status: 'loading' };
let loadedToken: string | null = null;

function setState(next: ProfileState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

export function loadProfile(): void {
  const token = getSession()?.token ?? null;
  if (!token || token === loadedToken) {
    return;
  }
  loadedToken = token;
  setState({ status: 'loading' });

  authRequest<Profile>('/me').then(
    (profile) => {
      // The session may have changed while the request was running.
      if (loadedToken === token) {
        setState({ status: 'ready', profile });
      }
    },
    () => {
      if (loadedToken === token) {
        setState({ status: 'error' });
      }
    },
  );
}

subscribeToSession(() => {
  if (getSession()) {
    loadProfile();
  } else {
    loadedToken = null;
    setState({ status: 'loading' });
  }
});

/**
 * Renames the player. The header and the profile screen show the new name as
 * soon as the API accepts it, since they read the same state.
 */
export async function renameProfile(
  names: Pick<Profile, 'firstName' | 'lastName'>,
): Promise<Profile> {
  const token = getSession()?.token ?? null;
  const profile = await authRequest<Profile>('/me', {
    method: 'PATCH',
    body: names,
    contentType: 'application/merge-patch+json',
  });
  if (token !== null && token === loadedToken) {
    setState({ status: 'ready', profile });
  }
  return profile;
}

export function getProfileState(): ProfileState {
  return state;
}

export function subscribeToProfile(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
