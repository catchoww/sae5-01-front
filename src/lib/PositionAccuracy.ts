/**
 * Whether a position can be sent for a halte: its margin of error must fit in
 * the halte's radius, or the server may find the player outside while they
 * stand on the spot.
 *
 * Exemples, for a halte of 50 m :
 * - ±10 m  → true, sent
 * - ±300 m → false, the app waits for a better one
 */
export function isPreciseEnough(accuracyMeter: number, radiusMeter: number): boolean {
  return accuracyMeter <= radiusMeter;
}
