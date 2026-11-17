import type { SVGAttributes } from 'react';

export function PencilIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M5 18.5 18.5 5a3.2 3.2 0 0 1 4.5 4.5L9.5 23H5Z" />
      <path d="m15.5 8 4.5 4.5" />
    </svg>
  );
}
