import { sealLetter, shortName } from '../../lib/exports';
import type { LeaderboardLine } from '../../types/exports';
import { Seal } from '../game/Seal';
import { Tag } from '../ui/Tag';
import { lineTime } from './lineTime';

const places = {
  1: { order: 'order-2', step: 'h-31 md:h-58 lg:h-68', plaque: 'bg-gold', seal: 64 },
  2: { order: 'order-1', step: 'h-22 md:h-43 lg:h-50', plaque: 'bg-paper', seal: 52 },
  3: { order: 'order-3', step: 'h-16 md:h-32 lg:h-38', plaque: 'bg-copper', seal: 52 },
} as const;

type PodiumProps = {
  /** The first three lines, players or crews, in rank order. */
  entries: LeaderboardLine[];
  className?: string;
};

/** Name, seal letter and tag of a step: a crew gets « équipage », the player's own lines theirs. */
function stepLabels(entry: LeaderboardLine) {
  if (entry.kind === 'player') {
    const { firstName, lastNameInitial } = entry.player;
    return {
      name: shortName(firstName, lastNameInitial),
      letter: firstName.charAt(0).toUpperCase(),
      tag: entry.mine ? { label: 'toi', tone: 'sea' as const } : null,
    };
  }
  return {
    name: entry.name,
    letter: sealLetter(entry.name),
    tag: entry.mine
      ? { label: 'ton équipage', tone: 'sea' as const }
      : { label: 'équipage', tone: 'paper' as const },
  };
}

/**
 * Three wooden steps, the 1st in the middle and highest, each topped by the
 * seal, name and time of a player or a crew, with a tag on the player's own
 * step and on a crew's. The list stays in rank order for screen readers; only
 * the display puts the 2nd on the left.
 *
 * @example
 * <Podium entries={leaderboard.lines.slice(0, 3)} />
 */
export function Podium({ entries, className = '' }: PodiumProps) {
  return (
    <div className={className}>
      <ol aria-label="Podium" className="flex items-end gap-2 md:gap-3">
        {entries.map((entry, index) => {
          // The step follows the order of the lines, not the rank two of them may share.
          const step = (index + 1) as keyof typeof places;
          const place = places[step];
          const { name, letter, tag } = stepLabels(entry);
          const provisional = entry.kind === 'crew' && entry.provisional;
          return (
            <li
              key={entry.kind === 'player' ? entry.participationId : `crew-${entry.crewId}`}
              value={step}
              className={`flex min-w-0 flex-1 flex-col items-center ${place.order}`}
            >
              <span aria-hidden="true">
                <Seal size={place.seal} letter={letter} />
              </span>
              <span className="mt-1 max-w-full truncate text-sm font-bold md:text-base">
                {name}
              </span>
              <span className="mb-2 flex flex-col items-center gap-1">
                <span className="text-xs font-semibold text-ink-soft tabular-nums md:text-sm">
                  {lineTime(entry.totalTimeSeconds)}
                </span>
                {provisional && (
                  <span className="-mt-1 text-[10px] font-bold tracking-wider text-ink-soft uppercase">
                    provisoire
                  </span>
                )}
                {tag && <Tag tone={tag.tone}>{tag.label}</Tag>}
              </span>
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
