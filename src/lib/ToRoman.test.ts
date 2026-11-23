import { describe, expect, it } from 'vitest';
import { toRoman } from './ToRoman';

describe('toRoman', () => {
  it('writes the haltes of a hunt', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(toRoman)).toEqual([
      'I',
      'II',
      'III',
      'IV',
      'V',
      'VI',
      'VII',
      'VIII',
      'IX',
      'X',
    ]);
  });

  it('uses the subtractive pairs', () => {
    expect(toRoman(14)).toBe('XIV');
    expect(toRoman(40)).toBe('XL');
    expect(toRoman(90)).toBe('XC');
    expect(toRoman(400)).toBe('CD');
    expect(toRoman(900)).toBe('CM');
  });

  it('writes large numbers', () => {
    expect(toRoman(1994)).toBe('MCMXCIV');
    expect(toRoman(2026)).toBe('MMXXVI');
    expect(toRoman(3999)).toBe('MMMCMXCIX');
  });

  it('refuses zero, negative and decimal numbers', () => {
    expect(() => toRoman(0)).toThrow('positive integer');
    expect(() => toRoman(-4)).toThrow('positive integer');
    expect(() => toRoman(1.5)).toThrow('positive integer');
    expect(() => toRoman(Number.NaN)).toThrow('positive integer');
  });
});
