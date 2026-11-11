import { useSyncExternalStore } from 'react';

/**
 * Whether a media query matches, re-rendering as the window is resized.
 * For the few cases CSS cannot cover, such as an SVG attribute that depends
 * on the screen size.
 *
 * @example
 * const isDesktop = useMediaQuery('(min-width: 64rem)');
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
  );
}
