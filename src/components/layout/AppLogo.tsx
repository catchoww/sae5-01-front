import type { SVGAttributes } from 'react';
import { APP_NAME } from '../../brand';

/**
 * Logo of the app, for now a ribbon carrying its name. Decorative: whoever
 * uses it gives the name to screen readers (sr-only text or aria-label).
 * Replacing the logo means rewriting this file only.
 */
export function AppLogo(props: SVGAttributes<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 350 96" aria-hidden="true" {...props}>
      <g className="stroke-ink" strokeWidth={3.2} strokeLinejoin="round">
        <path className="fill-vermilion" d="M8 30L342 24L322 58L342 90L8 84L28 57Z" />
        <path className="fill-burgundy" d="M8 30L28 57L8 84" />
        <path className="fill-burgundy" d="M342 24L322 58L342 90" />
      </g>
      <text x="175" y="66" textAnchor="middle" fontSize={31} className="fill-paper font-display">
        {APP_NAME}
      </text>
    </svg>
  );
}
