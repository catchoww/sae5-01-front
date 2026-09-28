import type { SVGAttributes } from 'react';

export function InfoIcon(props: SVGAttributes<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="14" cy="14" r="10.5" />
      <line x1="14" y1="12.5" x2="14" y2="19" />
      <line x1="14" y1="9" x2="14" y2="9" />
    </svg>
  );
}
