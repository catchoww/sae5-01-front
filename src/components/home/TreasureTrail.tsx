import type { SVGAttributes } from 'react';

/** From the boat to a clearing east of the windmill, in island.webp pixels. */
const TRAIL = 'M150 430 C 195 395, 205 360, 255 372 S 330 458, 414 442';
const MARK = { x: 434, y: 438 };
/** Only one trail per page, so a fixed id is enough. */
const MASK_ID = 'treasure-trail-reveal';

/**
 * Dotted trail drawn over island.webp, from the boat to a pulsing red cross.
 * Uses the image's own coordinates (720 × 1302): lay it exactly over the
 * picture. `xMidYMin slice` matches an image shown with object-cover and
 * object-top.
 */
export function TreasureTrail(props: SVGAttributes<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 720 1302" preserveAspectRatio="xMidYMin slice" aria-hidden="true" {...props}>
      <mask id={MASK_ID} maskUnits="userSpaceOnUse">
        {/* A solid stroke that grows along the trail and reveals the dots */}
        <path
          d={TRAIL}
          pathLength={1}
          fill="none"
          stroke="white"
          strokeWidth={16}
          strokeLinecap="round"
          strokeDasharray="1"
          className="animate-trail"
        />
      </mask>
      <path
        d={TRAIL}
        mask={`url(#${MASK_ID})`}
        fill="none"
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray="2 13"
        className="stroke-burgundy"
      />
      <g className="origin-center animate-mark [transform-box:fill-box]">
        <path
          d={`M${MARK.x - 16} ${MARK.y - 16}l32 32m0-32l-32 32`}
          strokeWidth={14}
          strokeLinecap="round"
          className="stroke-ink"
        />
        <path
          d={`M${MARK.x - 16} ${MARK.y - 16}l32 32m0-32l-32 32`}
          strokeWidth={8}
          strokeLinecap="round"
          className="stroke-vermilion"
        />
      </g>
    </svg>
  );
}
