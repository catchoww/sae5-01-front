import { describe, expect, it } from 'vitest';
import { formatDuration } from './FormatDuration';

describe('formatDuration', () => {
  it('writes minutes and seconds under an hour', () => {
    expect(formatDuration(0)).toBe('0:00');
    expect(formatDuration(5)).toBe('0:05');
    expect(formatDuration(90)).toBe('1:30');
    expect(formatDuration(3599)).toBe('59:59');
  });

  it('adds the hours from an hour on', () => {
    expect(formatDuration(3600)).toBe('1:00:00');
    expect(formatDuration(3661)).toBe('1:01:01');
    expect(formatDuration(100 * 3600 + 5)).toBe('100:00:05');
  });

  it('rounds to the nearest second', () => {
    expect(formatDuration(59.4)).toBe('0:59');
    expect(formatDuration(59.5)).toBe('1:00');
  });

  it('never goes below zero', () => {
    expect(formatDuration(-1)).toBe('0:00');
    expect(formatDuration(-3600)).toBe('0:00');
  });
});
