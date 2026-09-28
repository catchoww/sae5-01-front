import type { HTMLAttributes } from 'react';

const stateClasses = {
  done: 'size-2.75 border-ink bg-gold',
  current: 'size-3.75 border-ink bg-vermilion',
  upcoming: 'size-2.75 border-ink/28',
} as const;

type PipsProps = {
  total: number;
  current: number;
} & HTMLAttributes<HTMLDivElement>;

/**
 * Hunt progress row: done pips filled gold, the current one bigger and
 * vermilion, the rest a faint outline.
 *
 * @example
 * <Pips total={7} current={4} />
 */
export function Pips({ total, current, className, ...props }: PipsProps) {
  const classes = ['flex items-center gap-1.5', className].filter(Boolean).join(' ');

  return (
    <div className={classes} role="img" aria-label={`Halte ${current} sur ${total}`} {...props}>
      {Array.from({ length: total }, (_, index) => {
        const step = index + 1;
        const state = step < current ? 'done' : step === current ? 'current' : 'upcoming';
        return (
          <span
            key={step}
            aria-hidden="true"
            className={`rounded-full border-2 ${stateClasses[state]}`}
          />
        );
      })}
    </div>
  );
}
