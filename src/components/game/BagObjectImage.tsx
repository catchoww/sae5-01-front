import anchorImg from '../../assets/illustrations/anchor.webp';
import compassImg from '../../assets/illustrations/compass.webp';
import featherImg from '../../assets/illustrations/feather.webp';
import keyImg from '../../assets/illustrations/key.webp';
import lanternImg from '../../assets/illustrations/lantern.webp';
import medalImg from '../../assets/illustrations/medal.webp';
import vialImg from '../../assets/illustrations/vial.webp';
import type { BagObject } from '../../lib/exports';

const objects: Record<BagObject, { src: string; name: string }> = {
  key: { src: keyImg, name: 'Clé' },
  compass: { src: compassImg, name: 'Boussole' },
  vial: { src: vialImg, name: 'Fiole' },
  medal: { src: medalImg, name: 'Médaille' },
  feather: { src: featherImg, name: 'Plume' },
  lantern: { src: lanternImg, name: 'Lanterne' },
  anchor: { src: anchorImg, name: 'Ancre' },
};

type BagObjectImageProps = {
  object: BagObject;
  className?: string;
};

/**
 * Drawing of an object of the bag, named for screen readers.
 *
 * @example
 * <BagObjectImage object={bagObject(3)} className="h-10 w-auto" />
 */
export function BagObjectImage({ object, className = '' }: BagObjectImageProps) {
  const { src, name } = objects[object];
  return <img src={src} alt={name} draggable={false} className={`select-none ${className}`} />;
}
