import type { SVGAttributes } from 'react';

/** Two sailors side by side, drawn like `UserIcon`: a crew. */
export function CrewIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M10.5 6.2a3.7 3.7 0 1 1 0 7.4a3.7 3.7 0 1 1 0-7.4Z" />
      <path d="M3.4 23c0-3.8 3.2-6.2 7.1-6.2s7.1 2.4 7.1 6.2" />
      <path d="M18.6 6.8a3.3 3.3 0 0 1 0 6.4" />
      <path d="M20.6 16.9c2.4.6 4 2.6 4 5.3" />
    </svg>
  );
}
