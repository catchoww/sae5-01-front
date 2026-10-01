import { PASSWORD_MIN_LENGTH } from './validation';

export type PasswordScore = 0 | 1 | 2 | 3 | 4;

export const PASSWORD_SCORE_LABELS: Record<PasswordScore, string> = {
  0: 'aucun',
  1: 'trop court',
  2: 'correct',
  3: 'solide',
  4: 'excellent',
};

/**
 * Rough score from 0 to 4: under the minimum length it stays at 1, then it
 * grows with the number of character kinds (lower case, upper case, digits,
 * symbols) and with extra length.
 */
export function passwordStrength(password: string): PasswordScore {
  if (password === '') {
    return 0;
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return 1;
  }

  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z\d]/].filter((pattern) =>
    pattern.test(password),
  ).length;

  if (kinds >= 3 && password.length >= 16) {
    return 4;
  }
  return kinds >= 3 ? 3 : 2;
}
