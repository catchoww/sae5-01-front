import type { SVGAttributes } from 'react';

export function UserIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M14 4.6a4.4 4.4 0 1 1 0 8.8a4.4 4.4 0 1 1 0-8.8Z" />
      <path d="M5.6 24c0-4.4 3.8-7.2 8.4-7.2s8.4 2.8 8.4 7.2" />
    </svg>
  );
}
