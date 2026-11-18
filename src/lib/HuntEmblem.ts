import anchorEmblem from '../assets/illustrations/emblem-anchor.webp';
import bookEmblem from '../assets/illustrations/emblem-book.webp';
import compassEmblem from '../assets/illustrations/emblem-compass.webp';
import lighthouseEmblem from '../assets/illustrations/emblem-lighthouse.webp';
import towerEmblem from '../assets/illustrations/emblem-tower.webp';

// The crown stays out: it stands for the leaderboard.
const emblems = [anchorEmblem, bookEmblem, compassEmblem, lighthouseEmblem, towerEmblem];

/**
 * Emblem of a hunt, picked from its id until the API sends the one its
 * designers chose. A hunt always gets the same emblem.
 *
 * Exemples :
 * - 1 → the book
 * - 5 → the anchor
 */
export function huntEmblem(huntId: number): string {
  return emblems[huntId % emblems.length];
}
