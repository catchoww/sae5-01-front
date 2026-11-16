import { formatDuration } from '../../lib/exports';
import type { Attempt, Riddle } from '../../types/exports';

function attemptLabel(riddle: Riddle, attempt: Attempt): string {
  switch (riddle.type) {
    case 'choice':
      return attempt.submittedAnswer
        .split(',')
        .map((id) => riddle.choices.find((choice) => choice.id === id)?.label ?? id)
        .join(', ');
    case 'geo':
      return `position de ${new Date(attempt.submittedAt).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })}`;
    default:
      return attempt.submittedAnswer;
  }
}

type WrongAnswersProps = {
  riddle: Riddle;
  attempts: Attempt[];
};

/**
 * Wrong answers of the halte in the margin, struck through with their
 * penalty. Choices show their labels, positions the time they were sent.
 *
 * @example
 * <WrongAnswers riddle={riddle} attempts={wrongAnswers} />
 */
export function WrongAnswers({ riddle, attempts }: WrongAnswersProps) {
  return (
    <div aria-live="polite">
      {attempts.length > 0 && (
        <ol className="mt-3 flex flex-col gap-0.5 border-l-2 border-ink/25 pl-3 text-sm">
          {attempts.map((attempt) => (
            <li key={attempt.id} className="wrap-anywhere">
              <span className="sr-only">Réponse refusée : </span>
              <s className="text-ink-faint decoration-vermilion decoration-2">
                {attemptLabel(riddle, attempt)}
              </s>{' '}
              <span className="font-bold text-burgundy">
                +{formatDuration(riddle.penaltySeconds)}
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
