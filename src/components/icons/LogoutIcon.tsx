import type { SVGAttributes } from 'react';

export function LogoutIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M16 9.5V5H5v18h11v-4.5" />
      <path d="M10 14h13M18.5 9.5 23 14l-4.5 4.5" />
    </svg>
  );
}
