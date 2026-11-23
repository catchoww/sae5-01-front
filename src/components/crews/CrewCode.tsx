import { useEffect, useState } from 'react';
import { CheckIcon } from '../icons/CheckIcon';
import { CopyIcon } from '../icons/CopyIcon';

type CopyState = 'idle' | 'copied' | 'failed';

/**
 * The join code of a crew on a dashed ticket, with the button that copies
 * it. The result of the copy is read out, and « Code copié ! » fades away.
 *
 * @example
 * <CrewCode code={crew.joinCode} />
 */
export function CrewCode({ code }: { code: string }) {
  const [copy, setCopy] = useState<CopyState>('idle');

  useEffect(() => {
    if (copy !== 'copied') {
      return;
    }
    const timer = window.setTimeout(() => setCopy('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [copy]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopy('copied');
    } catch {
      // No clipboard access (blocked, or an insecure origin): the code stays readable on the ticket.
      setCopy('failed');
    }
  }

  return (
    <div className="flex flex-col gap-1 md:flex-row md:items-center md:gap-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-field border-2 border-dashed border-ink/45 bg-sand px-3 py-2">
        <p className="flex flex-col">
          <span className="text-label text-ink-soft uppercase">Code à partager</span>
          <span className="font-mono text-lg font-bold tracking-[0.2em]">{code}</span>
        </p>
        <button
          type="button"
          onClick={copyCode}
          className="flex min-h-11 items-center gap-1.5 rounded-field border-2 border-ink bg-paper px-3 text-sm font-semibold shadow-sticker-xs active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          <CopyIcon className="size-4.5" />
          Copier le code
        </button>
      </div>
      <p role="status" className="min-h-5 text-sm font-semibold md:min-h-0">
        {copy === 'copied' && (
          <span className="flex items-center gap-1 text-verdigris">
            <CheckIcon className="size-4" />
            Code copié !
          </span>
        )}
        {copy === 'failed' && (
          <span className="text-vermilion">Copie impossible : note le code à la main.</span>
        )}
      </p>
    </div>
  );
}
