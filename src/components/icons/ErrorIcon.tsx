import type { SVGAttributes } from 'react';

export function ErrorIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M14 5 L24.5 23 H3.5 Z" />
      <line x1="14" y1="12" x2="14" y2="17" />
      <line x1="14" y1="20.3" x2="14" y2="20.3" />
    </svg>
  );
}
