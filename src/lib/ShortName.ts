/**
 * Name of a player in the leaderboard: first name and initial of the last
 * name, until the group settles on nicknames.
 *
 * Exemples :
 * - "Ethan", "Serville" → "Ethan S."
 * - "Léa", ""           → "Léa"
 */
export function shortName(firstName: string, lastName: string): string {
  const initial = lastName.trim().charAt(0).toUpperCase();
  return initial ? `${firstName.trim()} ${initial}.` : firstName.trim();
}
