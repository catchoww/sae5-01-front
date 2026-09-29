import type { SVGAttributes } from 'react';

export function MapIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M4 7.4l6.6-2.8 6.8 2.8 6.6-2.8v16l-6.6 2.8-6.8-2.8L4 23.4Z" />
      <path d="M10.6 4.6v16" />
      <path d="M17.4 7.4v16" />
    </svg>
  );
}
