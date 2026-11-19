import { useEffect, useState } from 'react';
import { Redirect, useParams } from 'wouter';
import { fetchMyParticipations, fetchMyRanks } from '../api/participations';
import type { MyRanks } from '../api/participations';
import chestOpenImg from '../assets/illustrations/chest-open.webp';
import { APP_NAME } from '../brand';
import { BagObjectImage } from '../components/game/BagObjectImage';
import { IslandMap } from '../components/game/IslandMap';
import { Seal } from '../components/game/Seal';
import { Slot } from '../components/game/Slot';
import { CrewIcon } from '../components/icons/CrewIcon';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Notice';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { bagObject, formatDuration, sealLetter } from '../lib/exports';
import type { MyParticipation } from '../types/exports';

type ResultState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'missing' }
  | { status: 'ready'; participation: MyParticipation; ranks: MyRanks };

const noRanks: MyRanks = { player: null, crew: null };

/**
 * Reward at the end of a hunt, from the API: the player's participation in
 * the hunt, then their rank and their crew's once it is finished. A hunt not joined goes to its
 * page, a hunt still in progress to its ready screen.
 *
 * @example
 * <Route path="/hunts/:id/result" component={ResultPage} />
 */
export function ResultPage() {
  const { id } = useParams<'/hunts/:id/result'>();
  const huntId = Number(id);
  const [state, setState] = useState<ResultState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      const participations = await fetchMyParticipations(controller.signal);
      const participation = participations.find(
        (candidate) => candidate.treasureHunt.id === huntId,
      );
      if (!participation) {
        setState({ status: 'missing' });
        return;
      }

      const ranks =
        participation.status === 'finished'
          ? await fetchMyRanks(huntId, controller.signal).catch(() => noRanks)
          : noRanks;
      if (!controller.signal.aborted) {
        setState({ status: 'ready', participation, ranks });
      }
    }

    load().catch(() => {
      if (!controller.signal.aborted) {
        setState({ status: 'error' });
      }
    });

    return () => controller.abort();
  }, [huntId, attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  if (state.status === 'missing') {
    return <Redirect to={`/hunts/${huntId}`} replace />;
  }

  if (state.status === 'ready') {
    if (state.participation.status !== 'finished') {
      return <Redirect to={`/hunts/${huntId}/ready`} replace />;
    }
    return <ResultView participation={state.participation} ranks={state.ranks} />;
  }

  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-4 bg-sea px-4">
      <title>{`Trésor trouvé · ${APP_NAME}`}</title>
      {state.status === 'loading' ? (
        <p role="status" className="font-hand text-2xl text-paper">
          Ouverture du coffre…
        </p>
      ) : (
        <div className="flex w-full max-w-md flex-col gap-4">
          <Notice variant="error" role="alert">
            Impossible de charger ton résultat. Vérifie ta connexion et réessaie.
          </Notice>
          <Button variant="paper" onClick={retry}>
            Réessayer
          </Button>
        </div>
      )}
    </main>
  );
}

/** A rank in a gold frame: « 1re », « 4e »… then what it ranks. */
function RankBadge({
  rank,
  label,
  small = false,
}: {
  rank: number;
  label: string;
  small?: boolean;
}) {
  const suffix = rank === 1 ? 're' : 'e';

  return (
    <p
      className={`flex shrink-0 flex-col items-center rounded-field border-3 border-ink bg-gold leading-none ${
        small ? 'px-2 py-1' : 'px-3 py-1.5'
      }`}
    >
      <span aria-hidden="true" className={`font-display ${small ? 'text-xl' : 'text-3xl'}`}>
        {rank}
        <sup className={small ? 'text-xs' : 'text-base'}>{suffix}</sup>
      </span>
      <span aria-hidden="true" className="mt-1 text-xs font-bold">
        {label}
      </span>
      <span className="sr-only">
        {rank}
        {suffix} {label}
      </span>
    </p>
  );
}

/**
 * The open chest over the whole island, then the seal, the total time with
 * its penalties, the rank, the crew's score and rank when it was played with
 * one, and the full bag.
 */
function ResultView({ participation, ranks }: { participation: MyParticipation; ranks: MyRanks }) {
  const isTablet = useMediaQuery('(min-width: 48rem)');
  const isDesktop = useMediaQuery('(min-width: 64rem)');
  const hunt = participation.treasureHunt;
  const total = participation.totalRiddles;
  const crew = participation.crew;
  const crewSeconds = participation.crewScore?.totalTimeSeconds ?? null;

  return (
    <main className="relative h-dvh overflow-hidden bg-sea">
      <title>{`Trésor trouvé · ${hunt.name} · ${APP_NAME}`}</title>

      <IslandMap
        total={total}
        reached={total}
        preserveAspectRatio={
          isDesktop ? 'xMidYMid meet' : isTablet ? 'xMidYMin meet' : 'xMidYMin slice'
        }
        className="absolute inset-y-0 left-0 h-full w-full lg:w-3/5"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-abyss/50" />

      <div className="absolute inset-x-0 top-[calc(env(safe-area-inset-top)+2rem)] flex flex-col items-center px-4 text-center md:top-16 lg:top-12 lg:right-2/5">
        <h1 className="font-display text-4xl text-paper [-webkit-text-stroke:2px_var(--color-ink)] [paint-order:stroke_fill] text-shadow-ink md:text-6xl">
          Trésor trouvé !
        </h1>
        <p className="mt-1 font-hand text-xl text-paper md:text-2xl">
          « {hunt.name} » : le trésor est à toi
        </p>
        <div className="relative mt-6 w-72 md:mt-10 md:w-104 lg:w-118">
          <div aria-hidden="true" className="absolute -inset-1/4 sunburst" />
          <img
            src={chestOpenImg}
            alt=""
            width={940}
            height={872}
            draggable={false}
            className="relative w-full animate-pop-in select-none"
          />
        </div>
      </div>

      <section
        aria-label="Ton résultat"
        className="absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] rounded-card border-3 border-ink bg-sand p-4 shadow-sticker md:inset-x-10 md:bottom-8 md:p-6 lg:inset-x-auto lg:top-1/2 lg:right-20 lg:bottom-auto lg:w-125 lg:-translate-y-1/2"
      >
        <div className="flex items-center gap-4">
          <Seal size={72} letter={sealLetter(hunt.name)} />
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-label text-ink-soft uppercase">Temps total</p>
            <p className="font-display text-4xl leading-tight tabular-nums">
              {formatDuration(participation.totalTimeSeconds ?? participation.elapsedSeconds)}
            </p>
            {participation.penalties > 0 ? (
              <p className="text-sm font-bold text-burgundy">
                dont +{formatDuration(participation.penalties)} de malus
              </p>
            ) : (
              <p className="text-sm font-semibold text-ink-soft">sans malus</p>
            )}
          </div>
          {ranks.player !== null && <RankBadge rank={ranks.player} label="au classement" />}
        </div>

        {crew && (
          <div className="mt-3 flex items-center gap-3 rounded-field border-2 border-ink/25 px-3 py-2">
            <CrewIcon className="size-6 shrink-0 text-burgundy" />
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-sm font-bold">avec {crew.name}</p>
              {/* The player finished, so the crew's average always counts them. */}
              {crewSeconds !== null && (
                <p className="text-sm font-semibold text-ink-soft">
                  équipage <span className="tabular-nums">{formatDuration(crewSeconds)}</span>
                  {participation.crewScore?.provisional && ' · provisoire'}
                </p>
              )}
            </div>
            {ranks.crew !== null && <RankBadge rank={ranks.crew} label="équipage" small />}
          </div>
        )}

        <div className="mt-4 flex items-center gap-3">
          <h2 className="text-label text-ink-soft uppercase">Ta besace est pleine</h2>
          <span aria-hidden="true" className="h-0.5 flex-1 rounded-full bg-ink/25" />
          <span className="text-sm font-bold text-burgundy tabular-nums">
            {total} / {total}
          </span>
        </div>
        <ul className="mt-2 flex flex-wrap justify-between gap-y-2">
          {Array.from({ length: total }, (_, index) => (
            <li key={index}>
              <Slot>
                <BagObjectImage object={bagObject(index + 1)} className="h-7 w-auto" />
              </Slot>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex gap-3 md:mt-6">
          <Button variant="gold" href={`/hunts/${hunt.id}/leaderboard`} className="flex-1">
            Voir le classement
          </Button>
          <Button variant="paper" href="/hunts" className="hidden md:flex">
            Autres chasses
          </Button>
        </div>
      </section>
    </main>
  );
}
