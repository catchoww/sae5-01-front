import anchorEmblem from '../assets/illustrations/emblem-anchor.webp';
import bookEmblem from '../assets/illustrations/emblem-book.webp';
import compassEmblem from '../assets/illustrations/emblem-compass.webp';
import crownEmblem from '../assets/illustrations/emblem-crown.webp';
import lighthouseEmblem from '../assets/illustrations/emblem-lighthouse.webp';
import towerEmblem from '../assets/illustrations/emblem-tower.webp';
import type { HuntEmblem } from '../types/exports';

const emblems: Record<HuntEmblem, string> = {
  anchor: anchorEmblem,
  book: bookEmblem,
  compass: compassEmblem,
  crown: crownEmblem,
  lighthouse: lighthouseEmblem,
  tower: towerEmblem,
};

/**
 * Illustration of the emblem the designers picked for a hunt. Without a key,
 * or with one the app does not ship, the compass: the back's default.
 *
 * Exemples :
 * - 'lighthouse' → the lighthouse
 * - undefined → the compass
 */
export function huntEmblem(emblem?: HuntEmblem): string {
  return (emblem && emblems[emblem]) || compassEmblem;
}
