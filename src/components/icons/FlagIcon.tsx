import type { SVGAttributes } from 'react';

export function FlagIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M6 24.5V4" />
      <path d="M6 5h15l-3.5 5 3.5 5H6" />
    </svg>
  );
}
