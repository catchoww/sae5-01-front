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
  /** Under the hunt's seal on the profile, where the full name does not fit. */
  shortTitle: string;
}

export type HuntWithDisplay = Hunt & HuntMockupExtras;
