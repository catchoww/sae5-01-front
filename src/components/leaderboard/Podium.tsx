import { shortName } from '../../lib/exports';
import type { LeaderboardPlayerLine } from '../../types/exports';
import { Seal } from '../game/Seal';
import { Tag } from '../ui/Tag';
import { lineTime } from './lineTime';

const places = {
  1: { order: 'order-2', step: 'h-31 md:h-58 lg:h-68', plaque: 'bg-gold', seal: 64 },
  2: { order: 'order-1', step: 'h-22 md:h-43 lg:h-50', plaque: 'bg-paper', seal: 52 },
  3: { order: 'order-3', step: 'h-16 md:h-32 lg:h-38', plaque: 'bg-copper', seal: 52 },
} as const;

type PodiumProps = {
  /** The first three players, in rank order. Their API ranks may skip a crew. */
  entries: LeaderboardPlayerLine[];
  className?: string;
};

/**
 * Three wooden steps, the 1st in the middle and highest, each topped by the
 * player's seal, name and time, with a "toi" tag on the player's own step.
 * The list stays in rank order for screen readers; only the display puts the
 * 2nd on the left.
 *
 * @example
 * <Podium entries={leaderboard.slice(0, 3)} />
 */
export function Podium({ entries, className = '' }: PodiumProps) {
  return (
    <div className={className}>
      <ol aria-label="Podium" className="flex items-end gap-2 md:gap-3">
        {entries.map((entry, index) => {
          // The step follows the order of the players, not the rank shared with the crews.
          const step = (index + 1) as keyof typeof places;
          const place = places[step];
          const { firstName, lastNameInitial } = entry.player;
          return (
            <li
              key={entry.participationId}
              value={step}
              className={`flex min-w-0 flex-1 flex-col items-center ${place.order}`}
            >
              <span aria-hidden="true">
                <Seal size={place.seal} letter={firstName.charAt(0).toUpperCase()} />
              </span>
              <span className="mt-1 max-w-full truncate text-sm font-bold md:text-base">
                {shortName(firstName, lastNameInitial)}
              </span>
              <span
                className={`text-xs font-semibold text-ink-soft tabular-nums md:text-sm ${entry.mine ? 'mb-1' : 'mb-2'}`}
              >
                {lineTime(entry.totalTimeSeconds)}
              </span>
              {entry.mine && (
                <Tag tone="sea" className="mb-2">
                  toi
                </Tag>
              )}
              <div
                className={`grid w-full place-items-center rounded-t-tab border-3 border-b-0 border-ink surface-wood inset-shadow-podium ${place.step}`}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-11 place-items-center rounded-full border-2 border-ink font-display text-xl shadow-sticker-xs md:size-13 md:text-2xl ${place.plaque}`}
                >
                  {step}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
      <div aria-hidden="true" className="-mx-1 h-2 rounded-full bg-ink" />
    </div>
  );
}
