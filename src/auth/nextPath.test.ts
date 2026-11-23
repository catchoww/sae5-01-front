import { describe, expect, it } from 'vitest';
import { nextPath } from './nextPath';

describe('nextPath', () => {
  it('goes to the hunts without a next page', () => {
    expect(nextPath('')).toBe('/hunts');
    expect(nextPath('?next=')).toBe('/hunts');
    expect(nextPath('?other=/profile')).toBe('/hunts');
  });

  it('goes back to the page of the app the player asked for', () => {
    expect(nextPath('?next=/my-hunts')).toBe('/my-hunts');
    expect(nextPath('?next=%2Fhunts%2F2%2Fleaderboard')).toBe('/hunts/2/leaderboard');
    expect(nextPath('?next=%2Fhunts%3Fpage%3D2%23top')).toBe('/hunts?page=2#top');
  });

  it('refuses a path that is not one of the app', () => {
    expect(nextPath('?next=profile')).toBe('/hunts');
    expect(nextPath('?next=https://example.com')).toBe('/hunts');
    expect(nextPath('?next=javascript:alert(1)')).toBe('/hunts');
  });

  it('refuses a link to another site', () => {
    expect(nextPath('?next=//example.com')).toBe('/hunts');
    expect(nextPath('?next=//example.com/hunts')).toBe('/hunts');
  });

  it('refuses the paths the browser reads as another site', () => {
    // "/\host" and "/<tab>/host" are "//host" for the browser.
    expect(nextPath('?next=/%5Cexample.com')).toBe('/hunts');
    expect(nextPath('?next=/%09/example.com')).toBe('/hunts');
  });

  it('refuses a path the browser cannot read', () => {
    expect(nextPath('?next=//%5B')).toBe('/hunts');
  });
});
