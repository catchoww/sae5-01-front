import type { SVGAttributes } from 'react';

type StopwatchIconProps = SVGAttributes<SVGSVGElement> & {
  running?: boolean;
};

/** The chrono. The hand turns while `running`, and stays still on pause. */
export function StopwatchIcon({ running = false, ...props }: StopwatchIconProps) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="text-ink"
      {...props}
    >
      <path d="M8 2h4M10 2v2.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="10" cy="11.5" r="6.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M10 8.5v3l2 1.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={running ? 'origin-[10px_11.5px] animate-turn' : ''}
      />
    </svg>
  );
}
