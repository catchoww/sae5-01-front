const BAG_OBJECTS = ['key', 'compass', 'vial', 'medal', 'feather', 'lantern', 'anchor'] as const;

export type BagObject = (typeof BAG_OBJECTS)[number];

/**
 * Derived object won for a halt, from its number
 * (1 → key, 2 → compass, ..., 7 → anchor ; cycle restart from there).
 */
export function bagObject(halteNumber: number): BagObject {
  if (!Number.isInteger(halteNumber) || halteNumber <= 0) {
    throw new Error(`bagObject: expected a positive integer, got ${halteNumber}`);
  }

  const index = (halteNumber - 1) % BAG_OBJECTS.length;
  return BAG_OBJECTS[index];
}
