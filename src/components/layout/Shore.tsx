import type { ReactNode } from 'react';
import { Wave } from './Wave';

type ShoreProps = {
  /** Drawn picture on the sea, on the left of the line. */
  illustration: ReactNode;
  children: ReactNode;
  /** Placement from the caller: the shore is full width, so the page sets its margins. */
  className?: string;
};

/**
 * Sea band that closes a short list, with a picture and a handwritten line.
 * Shown from md: up only; on phones the line sits under the list.
 *
 * @example
 * <Shore illustration={<img src={bottle} alt="" />}>une chasse terminée…</Shore>
 */
export function Shore({ illustration, children, className = '' }: ShoreProps) {
  return (
    <div className={`hidden md:block ${className}`}>
      <div className="relative flex items-center justify-center gap-10 surface-sea wave-edge-top px-10 pt-7.5 pb-10 lg:px-20">
        <Wave className="absolute inset-x-0 top-0 h-5.5 w-full" />
        {illustration}
        <p className="max-w-md font-hand text-3xl text-cream">{children}</p>
      </div>
    </div>
  );
}
