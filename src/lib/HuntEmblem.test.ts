import { describe, expect, it } from 'vitest';
import type { HuntEmblem } from '../types/exports';
import { huntEmblem } from './HuntEmblem';

describe('huntEmblem', () => {
  it('gives the illustration of each emblem the back offers', () => {
    const keys: HuntEmblem[] = ['anchor', 'book', 'compass', 'crown', 'lighthouse', 'tower'];

    for (const key of keys) {
      expect(huntEmblem(key)).toContain(`emblem-${key}`);
    }
  });

  it('falls back on the compass, the back’s default', () => {
    expect(huntEmblem()).toContain('emblem-compass');
    expect(huntEmblem(undefined)).toContain('emblem-compass');
  });

  it('falls back on the compass for an emblem the app does not ship', () => {
    expect(huntEmblem('kraken' as HuntEmblem)).toContain('emblem-compass');
  });
});
