/**
 * Derived a hunt's SealLetter from the first letter of the last word
 *
 * Exemples (models) :
 * - "Le trésor du bâtiment M" → "M"
 * - "Les secrets de la BU"    → "B"
 * - "Sur les pas de Colbert"  → "C"
 * - "La relève de la Vigie"   → "V"
 *
 *
 */
export function sealLetter(huntName: string): string {
  const words = huntName.trim().split(/\s+/);
  const lastWord = words[words.length - 1] ?? '';
  return lastWord.charAt(0).toUpperCase();
}
