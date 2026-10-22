/**
 * Initials of a player for the profile badge.
 *
 * Exemples :
 * - "Ethan", "Serville"        → "ES"
 * - "élodie", "de la Fontaine" → "ÉD"
 */
export function initials(firstName: string, lastName: string): string {
  return `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase();
}
