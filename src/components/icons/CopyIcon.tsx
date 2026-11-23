import type { SVGAttributes } from 'react';

/** Two sheets, one over the other: copy. */
export function CopyIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <rect x="10" y="10" width="13" height="13" rx="2.5" />
      <path d="M18 10V7.5A2.5 2.5 0 0 0 15.5 5h-8A2.5 2.5 0 0 0 5 7.5v8A2.5 2.5 0 0 0 7.5 18H10" />
    </svg>
  );
}
