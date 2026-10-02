import type { ReactNode } from 'react';
import { Redirect, useLocation, useSearch } from 'wouter';
import { useSession } from './useSession';

/**
 * Renders its children for a signed-in player only. Anyone else goes to the
 * sign-in screen, which brings them back here once signed in.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const session = useSession();
  const [location] = useLocation();
  const search = useSearch();

  if (!session) {
    const target = search ? `${location}?${search}` : location;
    return <Redirect to={`/login?next=${encodeURIComponent(target)}`} replace />;
  }
  return children;
}
