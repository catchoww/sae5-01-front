import type { FoundRiddle } from '../types/exports';

/**
 * The found haltes the map can pin: those whose designer placed them. A halte
 * without coordinates is left out, so the trail links the placed ones only.
 *
 * Example: haltes I (placed), II (no place) and III (placed) → I and III.
 */
export function placedHaltes(
  found: FoundRiddle[],
): { order: number; latitude: number; longitude: number }[] {
  return found.flatMap(({ order, placeLatitude, placeLongitude }) =>
    placeLatitude === null || placeLongitude === null
      ? []
      : [{ order, latitude: placeLatitude, longitude: placeLongitude }],
  );
}
