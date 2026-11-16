import type { SVGAttributes } from 'react';

export function ScanIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M4 10V6.5A2.5 2.5 0 0 1 6.5 4H10" />
      <path d="M18 4h3.5A2.5 2.5 0 0 1 24 6.5V10" />
      <path d="M24 18v3.5a2.5 2.5 0 0 1-2.5 2.5H18" />
      <path d="M10 24H6.5A2.5 2.5 0 0 1 4 21.5V18" />
      <path d="M8 14h12" />
    </svg>
  );
}
