import type { SVGAttributes } from 'react';
import islandImg from '../../assets/illustrations/island.webp';
import islandMaskImg from '../../assets/illustrations/island-mask.webp';
import { toRoman } from '../../lib/exports';

type Point = { x: number; y: number };

const WIDTH = 720;
const HEIGHT = 1302;
const PROGRESS_HEIGHT = 1150;
const PHONE_RIGHT_EDGE = 626;
const LOWEST_TOP = 340;
const MASK_ID = 'island-map-land';

const ROUTE: Point[] = [
  { x: 474, y: 1110 },
  { x: 407, y: 933 },
  { x: 487, y: 802 },
  { x: 405, y: 645 },
  { x: 345, y: 511 },
  { x: 429, y: 431 },
  { x: 372, y: 246 },
];

const round = (value: number) => Math.round(value * 10) / 10;

function haltePoints(count: number): Point[] {
  const last = ROUTE.length - 1;
  return Array.from({ length: count }, (_, index) => {
    const position = count === 1 ? 0 : (index * last) / (count - 1);
    const from = ROUTE[Math.floor(position)];
    const to = ROUTE[Math.ceil(position)];
    const ratio = position - Math.floor(position);
    return {
      x: round(from.x + (to.x - from.x) * ratio),
      y: round(from.y + (to.y - from.y) * ratio),
    };
  });
}

function curves(points: Point[]): string[] {
  return points.slice(1).map((end, index) => {
    const start = points[index];
    const before = points[index - 1] ?? start;
    const after = points[index + 2] ?? end;
    const c1 = {
      x: round(start.x + (end.x - before.x) / 6),
      y: round(start.y + (end.y - before.y) / 6),
    };
    const c2 = {
      x: round(end.x - (after.x - start.x) / 6),
      y: round(end.y - (after.y - start.y) / 6),
    };
    return `C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${end.x} ${end.y}`;
  });
}

const scallops = 'q-20 18-40 0'.repeat(WIDTH / 40);

type IslandMapProps = {
  total: number;
  reached: number;
  framing?: 'whole' | 'progress';
} & SVGAttributes<SVGSVGElement>;

export function IslandMap({ total, reached, framing = 'whole', ...props }: IslandMapProps) {
  const points = haltePoints(total);
  const next = reached < total ? points[reached] : null;
  const fogEdge = next ? round(next.y - 55) : 0;
  const zoomed = framing === 'progress' && next !== null;
  const top = zoomed ? Math.min(LOWEST_TOP, Math.max(0, Math.round(fogEdge - 250))) : 0;
  const viewHeight = zoomed ? PROGRESS_HEIGHT : HEIGHT;
  const segments = curves(points.slice(0, next ? reached + 1 : total));
  const crossed = segments.slice(0, next ? reached - 1 : undefined);
  const lastStep = next && reached > 0 ? segments[reached - 1] : null;
  const labelOnLeft = next !== null && next.x + 206 > PHONE_RIGHT_EDGE;

  const crossedLabel =
    reached === 0
      ? 'aucune halte franchie'
      : `${reached} halte${reached > 1 ? 's' : ''} franchie${reached > 1 ? 's' : ''}`;
  const label = next
    ? `Carte de l’île : ${crossedLabel}, prochaine halte ${toRoman(reached + 1)}`
    : `Carte de l’île : toutes les haltes franchies`;

  return (
    <svg viewBox={`0 ${top} ${WIDTH} ${viewHeight}`} role="img" aria-label={label} {...props}>
      <defs>
        <mask id={MASK_ID} maskUnits="userSpaceOnUse" x="0" y="0" width={WIDTH} height={HEIGHT}>
          <image href={islandMaskImg} width={WIDTH} height={HEIGHT} />
        </mask>
      </defs>

      <image href={islandImg} width={WIDTH} height={HEIGHT} />

      {next && (
        <g mask={`url(#${MASK_ID})`}>
          <path
            d={`M0 0H${WIDTH}V${fogEdge}${scallops}Z`}
            opacity={0.92}
            className="fill-parchment"
          />
          <text
            x={WIDTH / 2}
            y={fogEdge - 70}
            textAnchor="middle"
            fontSize={26}
            opacity={0.8}
            transform={`rotate(-4 ${WIDTH / 2} ${fogEdge - 70})`}
            className="fill-ink font-display"
          >
            TERRA INCOGNITA
          </text>
          <path
            d={`M${WIDTH} ${fogEdge}${scallops}`}
            fill="none"
            strokeWidth={4}
            className="stroke-ink"
          />
        </g>
      )}

      {crossed.length > 0 && (
        <path
          d={`M${points[0].x} ${points[0].y}${crossed.join('')}`}
          fill="none"
          strokeWidth={11}
          strokeLinecap="round"
          strokeDasharray="0 22"
          className="stroke-vermilion"
        />
      )}
      {lastStep && (
        <g fill="none" strokeLinecap="round" strokeDasharray="0 22">
          <path
            d={`M${points[reached - 1].x} ${points[reached - 1].y}${lastStep}`}
            strokeWidth={15}
            className="stroke-ink"
          />
          <path
            d={`M${points[reached - 1].x} ${points[reached - 1].y}${lastStep}`}
            strokeWidth={9}
            className="stroke-paper"
          />
        </g>
      )}

      {points.slice(0, next ? reached + 1 : total).map((point, index) => {
        const isNext = index === reached;
        return (
          <g key={index}>
            {isNext &&
              [0, 0.9].map((delay) => (
                <circle
                  key={delay}
                  cx={point.x}
                  cy={point.y}
                  r={28}
                  fill="none"
                  strokeWidth={4}
                  style={{ animationDelay: `${delay}s` }}
                  className="origin-center animate-ripple stroke-vermilion [transform-box:fill-box]"
                />
              ))}
            <circle
              cx={point.x}
              cy={point.y}
              r={24}
              strokeWidth={4}
              className={`stroke-ink ${isNext ? 'fill-vermilion' : 'fill-gold'}`}
            />
            <text
              x={point.x}
              y={point.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={20}
              className={`font-display ${isNext ? 'fill-paper' : 'fill-ink'}`}
            >
              {toRoman(index + 1)}
            </text>
          </g>
        );
      })}

      {next && (
        <text
          x={labelOnLeft ? next.x - 36 : next.x + 36}
          y={next.y}
          textAnchor={labelOnLeft ? 'end' : 'start'}
          dominantBaseline="central"
          fontSize={24}
          strokeWidth={6}
          paintOrder="stroke"
          className="fill-paper stroke-ink font-hand"
        >
          prochaine halte
        </text>
      )}
    </svg>
  );
}
