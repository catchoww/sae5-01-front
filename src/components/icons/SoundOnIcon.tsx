import type { SVGAttributes } from 'react';

export function SoundOnIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M4.5 11h4l6-5v16l-6-5h-4z" />
      <path d="M18.5 10.5a5 5 0 0 1 0 7" />
      <path d="M21.5 7.5a9.5 9.5 0 0 1 0 13" />
    </svg>
  );
}
