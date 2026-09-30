import {
  PASSWORD_SCORE_LABELS,
  passwordStrength,
  type PasswordScore,
} from '../../utils/passwordStrength';
import { PASSWORD_MIN_LENGTH } from '../../utils/validation';

const filledClasses: Record<PasswordScore, string> = {
  0: '',
  1: 'border-ink bg-vermilion',
  2: 'border-ink bg-gold',
  3: 'border-ink bg-verdigris',
  4: 'border-ink bg-verdigris',
};

const SEGMENTS = [1, 2, 3, 4];

function describe(password: string, score: PasswordScore): string {
  if (score === 0) {
    return `${PASSWORD_MIN_LENGTH} caractères au moins`;
  }
  if (score === 1) {
    const missing = PASSWORD_MIN_LENGTH - password.length;
    return `Encore ${missing} caractère${missing > 1 ? 's' : ''}`;
  }
  return `Robustesse : ${PASSWORD_SCORE_LABELS[score]}`;
}

/**
 * Four-segment meter under the password field. The text below the segments
 * says the same thing as the colours, so the meter never relies on colour alone.
 *
 * @example
 * <Field label="Mot de passe" type="password" hint={<PasswordStrength password={password} />} />
 */
export function PasswordStrength({ password }: { password: string }) {
  const score = passwordStrength(password);
  const text = describe(password, score);

  return (
    <div
      role="meter"
      aria-label="Robustesse du mot de passe"
      aria-valuemin={0}
      aria-valuemax={4}
      aria-valuenow={score}
      aria-valuetext={text}
    >
      <div className="flex gap-1.5" aria-hidden="true">
        {SEGMENTS.map((segment) => (
          <span
            key={segment}
            className={`h-2.5 flex-1 rounded-full border-2 ${
              segment <= score ? filledClasses[score] : 'border-ink/28'
            }`}
          />
        ))}
      </div>
      <p className="mt-1 text-sm text-ink-soft">{text}</p>
    </div>
  );
}
