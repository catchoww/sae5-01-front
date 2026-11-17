import keyImg from '../../assets/illustrations/key.webp';
import compassImg from '../../assets/illustrations/compass.webp';
import vialImg from '../../assets/illustrations/vial.webp';
import { bagObject } from '../../lib/exports';
import type { BagObject } from '../../lib/exports';
import { Slot } from './Slot';

const objectNames: Record<BagObject, string> = {
  key: 'Clé',
  compass: 'Boussole',
  vial: 'Fiole',
  medal: 'Médaille',
  feather: 'Plume',
  lantern: 'Lanterne',
  anchor: 'Ancre',
};

/** Objects with an illustration. The others show as empty slots until drawn. */
const illustrations: Partial<Record<BagObject, string>> = {
  key: keyImg,
  compass: compassImg,
  vial: vialImg,
};

/**
 * The object won at a halte, in its round slot.
 *
 * @example
 * <WonObject halte={2} />
 */
export function WonObject({ halte }: { halte: number }) {
  const object = bagObject(halte);
  const image = illustrations[object];
  return (
    <Slot label={objectNames[object]}>
      {image && <img src={image} alt="" draggable={false} className="select-none" />}
    </Slot>
  );
}

type BagProps = {
  /** Objects won so far, one per halte solved. */
  won: number;
  /** Halte count of the hunt: one slot per halte. */
  total: number;
  className?: string;
};

/**
 * Ta besace: one slot per halte, filled with the object won at that halte.
 *
 * @example
 * <Bag won={3} total={7} />
 */
export function Bag({ won, total, className = '' }: BagProps) {
  return (
    <div
      className={`flex flex-col gap-2.5 rounded-field border-3 border-ink bg-sand px-3.5 py-3 ${className}`}
    >
      <div className="flex items-center gap-3">
        <span className="text-label text-ink-soft uppercase">Ta besace</span>
        <span aria-hidden="true" className="h-0.5 flex-1 rounded-full bg-ink/25" />
        <span className="text-sm font-bold text-burgundy tabular-nums">
          {won} / {total}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2">
        {Array.from({ length: total }, (_, index) => {
          const halte = index + 1;
          return halte > won ? <Slot key={halte} /> : <WonObject key={halte} halte={halte} />;
        })}
      </div>
    </div>
  );
}
