import { formatDuration } from '../../lib/exports';
import type { RiddleAnswer, RunningRiddle } from '../../types/exports';

export type WrongAnswer = {
  answer: RiddleAnswer;
  sentAt: Date;
};

function answerLabel(riddle: RunningRiddle, { answer, sentAt }: WrongAnswer): string {
  if ('choiceIds' in answer) {
    const choices = riddle.type === 'choice' ? riddle.choices : [];
    return answer.choiceIds
      .map((id) => choices.find((choice) => choice.id === id)?.label ?? id)
      .join(', ');
  }
  if ('latitude' in answer) {
    return `position de ${sentAt.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
  }
  return 'text' in answer ? answer.text : answer.token;
}

type WrongAnswersProps = {
  riddle: RunningRiddle;
  /** Sent from this screen. The ones sent before it opened are only counted by the API. */
  answers: WrongAnswer[];
};

/**
 * Wrong answers of the halte in the margin, struck through with their
 * penalty. Choices show their labels, positions the time they were sent. The
 * answers sent before the riddle was loaded fit on one line, with their count.
 *
 * @example
 * <WrongAnswers riddle={riddle} answers={wrongAnswers} />
 */
export function WrongAnswers({ riddle, answers }: WrongAnswersProps) {
  const earlier = riddle.progress.attemptCount;
  const penalty = formatDuration(riddle.penaltySeconds);

  return (
    <div aria-live="polite">
      {(earlier > 0 || answers.length > 0) && (
        <ol className="mt-3 flex flex-col gap-0.5 border-l-2 border-ink/25 pl-3 text-sm">
          {earlier > 0 && (
            <li className="text-ink-faint">
              {earlier} réponse{earlier > 1 ? 's' : ''} refusée{earlier > 1 ? 's' : ''} plus tôt{' '}
              <span className="font-bold text-burgundy">
                +{formatDuration(riddle.progress.penaltySeconds)}
              </span>
            </li>
          )}
          {answers.map((wrong) => (
            <li key={wrong.sentAt.getTime()} className="wrap-anywhere">
              <span className="sr-only">Réponse refusée : </span>
              <s className="text-ink-faint decoration-vermilion decoration-2">
                {answerLabel(riddle, wrong)}
              </s>{' '}
              <span className="font-bold text-burgundy">+{penalty}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
