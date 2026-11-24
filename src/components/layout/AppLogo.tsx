import type { SVGAttributes } from 'react';
import coin from '../../assets/illustrations/aurum-coin.webp';
import { APP_NAME } from '../../brand';

/**
 * Logo of the app: the gold coin over a ribbon carrying its name. Decorative:
 * whoever uses it gives the name to screen readers (sr-only text or aria-label).
 */
export function AppLogo(props: SVGAttributes<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 420 120" aria-hidden="true" {...props}>
      <g className="stroke-ink" strokeWidth={3.2} strokeLinejoin="round">
        <path className="fill-vermilion" d="M60 35L412 29L392 62L412 95L60 89Z" />
        <path className="fill-burgundy" d="M412 29L392 62L412 95" />
      </g>
      <text x="262" y="78" textAnchor="middle" fontSize={48} className="fill-paper font-display">
        {APP_NAME}
      </text>
      <image href={coin} width="120" height="120" />
    </svg>
  );
}
