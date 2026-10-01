import type { SVGAttributes } from 'react';

export function SoundOffIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M18.5 11l5.5 6M24 11l-5.5 6" />
    </svg>
  );
}
