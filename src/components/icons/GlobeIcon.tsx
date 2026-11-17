import type { SVGAttributes } from 'react';

export function GlobeIcon(props: SVGAttributes<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <circle cx="14" cy="14" r="10.5" />
      <path d="M3.5 14h21" />
      <path d="M14 3.5c-3.4 3.7-3.4 17.3 0 21M14 3.5c3.4 3.7 3.4 17.3 0 21" />
    </svg>
  );
}
