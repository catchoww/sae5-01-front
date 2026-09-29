import type { SVGAttributes } from 'react';

export function RecenterIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <circle cx="14" cy="14" r="4.6" />
      <path d="M14 3v4.4M14 20.6V25M3 14h4.4M20.6 14H25" />
    </svg>
  );
}
