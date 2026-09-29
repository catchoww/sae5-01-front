import type { SVGAttributes } from 'react';

const wavePath = `M-64 22V10q16-12 32 0${'t32 0'.repeat(122)}V22Z`;

/** Wavy ink edge between a sea area and the paper below it. */
export function Wave(props: SVGAttributes<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 3840 22" preserveAspectRatio="xMinYMax slice" aria-hidden="true" {...props}>
      <path d={wavePath} className="fill-cream stroke-ink" strokeWidth={3} />
      <path d="M0 22h3840" className="stroke-cream" strokeWidth={6} />
    </svg>
  );
}
