import type { SVGAttributes } from 'react';

const waveLine = `M-64 10q16-12 32 0${'t32 0'.repeat(122)}`;

/**
 * Wavy ink line along the edge of a sea area. The sea itself is cut along the
 * same waves with `wave-edge-bottom` (or `wave-edge-top`), so the paper shows
 * between them instead of a flat band of cream.
 *
 * @example
 * <header className="relative surface-sea wave-edge-bottom">
 *   <Wave className="absolute inset-x-0 bottom-0 h-5.5 w-full" />
 * </header>
 */
export function Wave(props: SVGAttributes<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 3840 22" preserveAspectRatio="xMinYMax slice" aria-hidden="true" {...props}>
      <path d={waveLine} fill="none" className="stroke-ink" strokeWidth={3} />
    </svg>
  );
}
