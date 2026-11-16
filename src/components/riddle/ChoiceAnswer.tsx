import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ChoiceRiddle } from '../../types/exports';
import { Button } from '../ui/Button';

type ChoiceMarkProps = {
  multiple: boolean;
  checked: boolean;
};

function ChoiceMark({ multiple, checked }: ChoiceMarkProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0">
      {multiple ? (
        <rect
          x="1.5"
          y="1.5"
          width="21"
          height="21"
          rx="5"
          className="fill-paper stroke-ink"
          strokeWidth={3}
        />
      ) : (
        <circle cx="12" cy="12" r="10.5" className="fill-paper stroke-ink" strokeWidth={3} />
      )}
      {checked &&
        (multiple ? (
          <path
            d="M7 12.5l3.2 3.2L17 8.8"
            fill="none"
            className="stroke-ink"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : (
          <circle cx="12" cy="12" r="5" className="fill-ink" />
        ))}
    </svg>
  );
}

type ChoiceAnswerProps = {
  riddle: ChoiceRiddle;
  onAnswer: (answer: string) => boolean;
};

/**
 * One sticker per choice: radio buttons when a single choice is right,
 * checkboxes when several are. The answer sent is the sorted ids of the
 * ticked choices, unticked after a wrong answer.
 *
 * @example
 * <ChoiceAnswer riddle={riddle} onAnswer={submit} />
 */
export function ChoiceAnswer({ riddle, onAnswer }: ChoiceAnswerProps) {
  const [ticked, setTicked] = useState<string[]>([]);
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (ticked.length === 0) {
      return;
    }
    if (!onAnswer([...ticked].sort().join(','))) {
      setTicked([]);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold text-ink-soft">
          {multiple ? 'Plusieurs réponses possibles' : 'Une seule réponse'}
        </legend>
        {riddle.choices.map((choice) => {
          const checked = ticked.includes(choice.id);
          return (
            <label
              key={choice.id}
              className={[
                'flex min-h-12 cursor-pointer items-center gap-3 rounded-field border-3 border-ink px-3.5 py-2 text-lg font-semibold shadow-sticker-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-sticker-xs has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink',
                checked ? 'bg-gold' : 'bg-paper',
              ].join(' ')}
            >
              <input
                type={multiple ? 'checkbox' : 'radio'}
                name={`riddle-${riddle.id}`}
                value={choice.id}
                checked={checked}
                onChange={() => toggle(choice.id)}
                className="sr-only"
              />
              <ChoiceMark multiple={multiple} checked={checked} />
              {choice.label}
            </label>
          );
        })}
      </fieldset>
      <Button variant="primary" type="submit" aria-disabled={ticked.length === 0}>
        Valider !
      </Button>
    </form>
  );
}
