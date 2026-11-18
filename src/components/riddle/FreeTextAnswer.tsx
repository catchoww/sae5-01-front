import { useState } from 'react';
import type { FormEvent } from 'react';
import type { RiddleAnswer } from '../../types/exports';
import { Button } from '../ui/Button';

type FreeTextAnswerProps = {
  /** Resolves to false when the answer is refused. */
  onAnswer: (answer: RiddleAnswer) => Promise<boolean>;
};

/**
 * Answer field of a free-text halte, emptied after a wrong answer.
 *
 * @example
 * <FreeTextAnswer onAnswer={submit} />
 */
export function FreeTextAnswer({ onAnswer }: FreeTextAnswerProps) {
  const [answer, setAnswer] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || answer.trim() === '') {
      return;
    }
    setSending(true);
    if (!(await onAnswer({ text: answer }))) {
      setAnswer('');
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
      <input
        aria-label="Ta réponse"
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
        autoComplete="off"
        className="min-h-13 min-w-0 flex-1 rounded-field border-3 border-ink bg-paper px-3.5 py-3 text-lg font-medium"
      />
      <Button variant="primary" type="submit" aria-disabled={sending} className="shrink-0">
        Valider !
      </Button>
    </form>
  );
}
