import { describe, expect, it } from 'vitest';
import type { FoundRiddle } from '../types/exports';
import { placedHaltes } from './FoundHaltes';

function found(order: number, latitude: number | null, longitude: number | null): FoundRiddle {
  return {
    order,
    placeName: null,
    placeLatitude: latitude,
    placeLongitude: longitude,
    solvedAt: '2026-11-26T10:00:00+00:00',
  };
}

describe('placedHaltes', () => {
  it('pins each found halte at its place', () => {
    expect(placedHaltes([found(1, 49.24, 4.06), found(2, 49.25, 4.07)])).toEqual([
      { order: 1, latitude: 49.24, longitude: 4.06 },
      { order: 2, latitude: 49.25, longitude: 4.07 },
    ]);
  });

  it('leaves out a halte without coordinates', () => {
    expect(
      placedHaltes([found(1, 49.24, 4.06), found(2, null, null), found(3, 49.25, null)]),
    ).toEqual([{ order: 1, latitude: 49.24, longitude: 4.06 }]);
  });

  it('pins nothing before the first halte is found', () => {
    expect(placedHaltes([])).toEqual([]);
  });
});
