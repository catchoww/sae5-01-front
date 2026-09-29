import type { SVGAttributes } from 'react';

export function ErrorIcon(props: SVGAttributes<SVGSVGElement>) {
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
      <path d="M14 4.2l10.6 19H3.4Z" />
      <path d="M14 11.2v5.6" />
      <path d="M14 20.2h.01" />
    </svg>
  );
}
