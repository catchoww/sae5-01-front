import type { SVGAttributes } from 'react';

export function BagIcon(props: SVGAttributes<SVGSVGElement>) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 22 22"
      fill="none"
      aria-hidden="true"
      className="text-burgundy"
      {...props}
    >
      <path
        d="M7 8V6.5a4 4 0 0 1 8 0V8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M4 8.5h14l1.5 10a1 1 0 0 1-1 1.2h-15a1 1 0 0 1-1-1.2l1.5-10Z"
        fill="currentColor"
        stroke="var(--color-ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="14.5" r="1.4" fill="var(--color-gold)" />
    </svg>
  );
}
