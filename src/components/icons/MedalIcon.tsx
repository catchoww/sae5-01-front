import type { SVGAttributes } from 'react';

export function MedalIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M8.5 3.5l3.5 8.5M19.5 3.5L16 12" />
      <circle cx="14" cy="18" r="6.5" />
      <path d="M14 15l.71 2.03 2.14.04-1.71 1.3.62 2.06L14 19.2l-1.76 1.23.62-2.06-1.71-1.3 2.14-.04Z" />
    </svg>
  );
}
