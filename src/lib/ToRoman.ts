/**Dictionary of Roman Numbers */
const ROMAN_NUMERALS: [number, string][] = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/**
 * Convert an int in Roman.
 * Used for 'haltes' ex: 'Halte IV'
 */
export function toRoman(n: number): string {
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`toRoman: expected a positive integer, got ${n}`);
  }

  let remaining = n;
  let result = '';

  for (const [value, symbol] of ROMAN_NUMERALS) {
    while (remaining >= value) {
      result += symbol;
      remaining -= value;
    }
  }

  return result;
}
