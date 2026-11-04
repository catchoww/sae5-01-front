import { Link } from 'wouter';
import { APP_NAME } from '../brand';
import bottleImg from '../assets/illustrations/bottle.webp';
import towerEmblemImg from '../assets/illustrations/tower-emblem.webp';
import { Bag } from '../components/game/Bag';
import { Seal } from '../components/game/Seal';
import { BackIcon } from '../components/icons/BackIcon';
import { BagIcon } from '../components/icons/BagIcon';
import { StopwatchIcon } from '../components/icons/StopwatchIcon';
import { Shore } from '../components/layout/Shore';
import { Button } from '../components/ui/Button';
import { Pips } from '../components/ui/Pips';
import { finishRanks, hunts, participations, riddleProgress } from '../data/sample';
import { formatDuration, participationProgress, sealLetter } from '../lib/exports';
import type { HuntWithDisplay, Participation } from '../types/exports';

type Entry = {
  participation: Participation;
  hunt: HuntWithDisplay;
};

const entries: Entry[] = participations.flatMap((participation) => {
  const hunt = hunts.find((candidate) => candidate.id === participation.huntId);
  return hunt ? [{ participation, hunt }] : [];
});

const inProgress = entries.filter(({ participation }) => participation.status !== 'finished');
const finished = entries.filter(({ participation }) => participation.status === 'finished');

const caveatLine = 'une chasse terminée ne se rejoue pas — ton temps reste gravé !';

function rankLabel(rank: number): string {
  return rank === 1 ? '1re' : `${rank}e`;
}

function InProgressCard({ hunt, participation }: Entry) {
  const { stepCurrent, solved, elapsedSeconds } = participationProgress(
    participation,
    riddleProgress,
  );
  const paused = participation.status === 'paused';

  return (
    <article className="flex flex-col gap-4 rounded-card border-3 border-ink bg-gold p-4 shadow-sticker">
      <div className="flex flex-wrap items-center gap-4">
        <img
          src={towerEmblemImg}
          alt=""
          width={268}
          height={268}
          draggable={false}
          className="size-14 shrink-0 select-none"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h3 className="font-display text-lg leading-tight">{hunt.name}</h3>
          <Pips total={hunt.stats.riddlesCount} current={stepCurrent} />
        </div>
        <Button
          variant="paper"
          href={`/hunts/${hunt.id}/ready`}
          className="w-full md:w-auto md:shrink-0"
        >
          Reprendre
        </Button>
      </div>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
        <span className="flex items-center gap-1.5">
          <StopwatchIcon running={!paused} className="size-5 text-ink" />
          <span className="tabular-nums">{formatDuration(elapsedSeconds)}</span>
        </span>
        {paused && <span>· en pause ·</span>}
        <span className="flex items-center gap-1.5">
          <BagIcon className="size-5 text-burgundy" />
          {solved} {solved > 1 ? 'objets' : 'objet'}
        </span>
      </p>
      <div className="hidden md:block">
        <Bag won={solved} total={hunt.stats.riddlesCount} />
      </div>
    </article>
  );
}

function FinishedCard({ hunt, participation }: Entry) {
  const seconds = participation.totalTimeSeconds ?? 0;
  const rank = finishRanks[participation.id];
  const place = rank === undefined ? '' : ` · ${rankLabel(rank)} sur ${hunt.stats.players}`;

  return (
    <Link
      href={`/hunts/${hunt.id}/result`}
      className="flex items-center gap-4 rounded-card border-3 border-ink bg-paper px-4 py-3 shadow-sticker"
    >
      <Seal size={56} letter={sealLetter(hunt.name)} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-display text-lg leading-tight">{hunt.name}</span>
        <span className="text-sm text-ink-soft">
          {formatDuration(seconds)}
          {place}
        </span>
      </span>
      <BackIcon className="size-6 shrink-0 rotate-180" />
    </Link>
  );
}

/**
 * The player's hunts: the one in progress, to resume, and the finished ones,
 * which cannot be played again.
 *
 * @example
 * <Route path="/my-hunts" component={MyHuntsPage} />
 */
export function MyHuntsPage() {
  const nothing = inProgress.length === 0 && finished.length === 0;

  return (
    <div className="flex flex-1 flex-col">
      <title>{`Mes chasses · ${APP_NAME}`}</title>
      <h1 className="font-display text-3xl text-burgundy md:text-4xl">Mes chasses</h1>

      {nothing ? (
        <div className="mt-8 flex flex-col items-start gap-4 rounded-card border-3 border-ink bg-paper p-5 shadow-sticker">
          <p className="text-lg">Tu n'as encore embarqué dans aucune chasse.</p>
          <Button variant="gold" href="/hunts" className="w-full md:w-fit">
            Voir les chasses
          </Button>
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:gap-12">
            <section className="flex flex-col gap-3 lg:w-1/2">
              <h2 className="text-label text-ink-soft uppercase">En cours</h2>
              {inProgress.length > 0 ? (
                inProgress.map((entry) => (
                  <InProgressCard key={entry.participation.id} {...entry} />
                ))
              ) : (
                <p className="rounded-field border-3 border-dashed border-ink/32 px-4 py-5 text-ink-soft">
                  Aucune chasse en cours. Choisis-en une dans Chasses.
                </p>
              )}
            </section>

            <section className="flex flex-1 flex-col gap-3">
              <h2 className="text-label text-ink-soft uppercase">Terminées</h2>
              {finished.length > 0 ? (
                <>
                  <ul className="flex flex-col gap-4 md:flex-row lg:flex-col">
                    {finished.map((entry) => (
                      <li key={entry.participation.id} className="md:flex-1">
                        <FinishedCard {...entry} />
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 font-hand text-xl text-sea md:hidden">{caveatLine}</p>
                </>
              ) : (
                <p className="rounded-field border-3 border-dashed border-ink/32 px-4 py-5 text-ink-soft">
                  Aucune chasse terminée pour l'instant.
                </p>
              )}
            </section>
          </div>

          {finished.length > 0 && (
            <Shore
              illustration={
                <img
                  src={bottleImg}
                  alt=""
                  width={200}
                  height={183}
                  draggable={false}
                  className="h-40 w-auto select-none"
                />
              }
              className="-mx-10 mt-auto -mb-6 lg:-mx-20"
            >
              {caveatLine}
            </Shore>
          )}
        </>
      )}
    </div>
  );
}
