import type { Hunt } from './Hunt';

/**
 * Visible fields in mockups but absent from the MCD: emblem,
 * difficulty, geographic area
 *
 * Grouped separately to not pollute the type `Hunt`.
 */
export interface HuntMockupExtras {
  /** URL of the round emblem image */
  emblem: string;
  difficulty: 'easy' | 'medium' | 'hard';
  /** zoned shown for the hunt's location */
  area: string;
}

export type HuntWithDisplay = Hunt & HuntMockupExtras;
