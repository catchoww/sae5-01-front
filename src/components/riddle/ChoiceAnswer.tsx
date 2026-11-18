import { useState } from 'react';
import type { FormEvent } from 'react';
import type { RiddleAnswer, RunningChoiceRiddle } from '../../types/exports';
import { Button } from '../ui/Button';
import { ChoiceSticker } from '../ui/ChoiceSticker';

type ChoiceAnswerProps = {
  riddle: RunningChoiceRiddle;
  /** Resolves to false when the answer is refused. */
  onAnswer: (answer: RiddleAnswer) => Promise<boolean>;
};

/**
 * One sticker per choice: radio buttons when a single choice is right,
 * checkboxes when several are. The answer sent is the ids of the ticked
 * choices, unticked after a wrong answer.
 *
 * @example
 * <ChoiceAnswer riddle={riddle} onAnswer={submit} />
 */
export function ChoiceAnswer({ riddle, onAnswer }: ChoiceAnswerProps) {
  const [ticked, setTicked] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const multiple = riddle.multipleAnswers;

  function toggle(choiceId: string) {
    if (!multiple) {
      setTicked([choiceId]);
      return;
    }
    setTicked((current) =>
      current.includes(choiceId) ? current.filter((id) => id !== choiceId) : [...current, choiceId],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || ticked.length === 0) {
      return;
    }
    setSending(true);
    if (!(await onAnswer({ choiceIds: ticked }))) {
      setTicked([]);
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold text-ink-soft">
          {multiple ? 'Plusieurs réponses possibles' : 'Une seule réponse'}
        </legend>
        {riddle.choices.map((choice) => (
          <ChoiceSticker
            key={choice.id}
            type={multiple ? 'checkbox' : 'radio'}
            name={`riddle-${riddle.id}`}
            value={choice.id}
            checked={ticked.includes(choice.id)}
            onChange={() => toggle(choice.id)}
          >
            {choice.label}
          </ChoiceSticker>
        ))}
      </fieldset>
      <Button variant="primary" type="submit" aria-disabled={sending || ticked.length === 0}>
        Valider !
      </Button>
    </form>
  );
}
