import type { SVGAttributes } from 'react';

export function CompassIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M14 3.6a10.4 10.4 0 1 1 0 20.8a10.4 10.4 0 1 1 0-20.8Z" />
      <path d="M14 7.6l3.1 6.4-3.1 6.4-3.1-6.4Z" />
    </svg>
  );
}
