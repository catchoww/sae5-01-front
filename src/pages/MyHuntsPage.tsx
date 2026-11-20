import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import bottleImg from '../assets/illustrations/bottle.webp';
import towerEmblemImg from '../assets/illustrations/tower-emblem.webp';
import { abandonParticipation, fetchMyParticipations } from '../api/participations';
import { APP_NAME } from '../brand';
import { Bag } from '../components/game/Bag';
import { Seal } from '../components/game/Seal';
import { AbandonConfirm } from '../components/hunt/AbandonConfirm';
import { BackIcon } from '../components/icons/BackIcon';
import { BagIcon } from '../components/icons/BagIcon';
import { StopwatchIcon } from '../components/icons/StopwatchIcon';
import { Shore } from '../components/layout/Shore';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Notice';
import { Pips } from '../components/ui/Pips';
import { Tag } from '../components/ui/Tag';
import { formatDuration, sealLetter } from '../lib/exports';
import type { MyParticipation } from '../types/exports';

type MyHuntsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; participations: MyParticipation[] };

const caveatLine = 'une chasse terminée ne se rejoue pas, ton temps reste gravé !';

/** Riddles solved so far: the running riddle is not, the last one of a paused hunt is. */
function solvedCount(participation: MyParticipation): number {
  if (participation.status === 'paused' || participation.status === 'finished') {
    return participation.currentRiddleNumber;
  }
  return Math.max(participation.currentRiddleNumber - 1, 0);
}

/**
 * The crew's score on the hunt, « provisoire » while one of its sailors plays,
 * or null before any of them finished.
 *
 * Exemples :
 * - 1450 seconds, a sailor still playing → "équipage 24:10 · provisoire"
 * - no sailor finished yet → null
 */
function crewScoreText(participation: MyParticipation): string | null {
  const seconds = participation.crewScore?.totalTimeSeconds;
  if (seconds === undefined || seconds === null) {
    return null;
  }
  const provisional = participation.crewScore?.provisional ? ' · provisoire' : '';
  return `équipage ${formatDuration(seconds)}${provisional}`;
}

function focusOnMount(element: HTMLElement | null) {
  element?.focus();
}

type InProgressCardProps = {
  participation: MyParticipation;
  onAbandoned: (participationId: number) => void;
};

function InProgressCard({ participation, onAbandoned }: InProgressCardProps) {
  const hunt = participation.treasureHunt;
  const solved = solvedCount(participation);
  const running = participation.status === 'in_progress';
  const notStarted = participation.status === 'registered';
  const crewScore = crewScoreText(participation);
  const [confirmingAbandon, setConfirmingAbandon] = useState(false);
  const [focusAbandon, setFocusAbandon] = useState(false);

  async function abandon() {
    await abandonParticipation(participation.id);
    onAbandoned(participation.id);
  }

  function cancelAbandon() {
    setConfirmingAbandon(false);
    setFocusAbandon(true);
  }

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
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="font-display text-lg leading-tight">{hunt.name}</h3>
            {participation.crew && <Tag tone="sea">avec {participation.crew.name}</Tag>}
          </div>
          <Pips total={participation.totalRiddles} current={solved + 1} />
        </div>
        <Button
          variant="paper"
          href={`/hunts/${hunt.id}/ready`}
          className="w-full md:w-auto md:shrink-0"
        >
          {notStarted ? 'Commencer' : 'Reprendre'}
        </Button>
      </div>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
        <span className="flex items-center gap-1.5">
          <StopwatchIcon running={running} className="size-5 text-ink" />
          <span className="tabular-nums">{formatDuration(participation.elapsedSeconds)}</span>
        </span>
        {notStarted && <span>· pas encore commencée ·</span>}
        {participation.status === 'paused' && <span>· en pause ·</span>}
        <span className="flex items-center gap-1.5">
          <BagIcon className="size-5 text-burgundy" />
          {solved} {solved > 1 ? 'objets' : 'objet'}
        </span>
        {crewScore && <span>· {crewScore}</span>}
      </p>
      <div className="hidden md:block">
        <Bag won={solved} total={participation.totalRiddles} />
      </div>
      {confirmingAbandon ? (
        <AbandonConfirm huntName={hunt.name} onConfirm={abandon} onCancel={cancelAbandon} />
      ) : (
        <button
          type="button"
          onClick={() => setConfirmingAbandon(true)}
          autoFocus={focusAbandon}
          className="-my-2 flex min-h-11 items-center self-end text-sm font-semibold text-burgundy underline underline-offset-2"
        >
          Abandonner la chasse
        </button>
      )}
    </article>
  );
}

function FinishedCard({ participation }: { participation: MyParticipation }) {
  const hunt = participation.treasureHunt;
  const seconds = participation.totalTimeSeconds ?? participation.elapsedSeconds;
  const crewScore = crewScoreText(participation);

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
          {participation.crew && ` · avec ${participation.crew.name}`}
          {crewScore && ` · ${crewScore}`}
        </span>
      </span>
      <BackIcon className="size-6 shrink-0 rotate-180" />
    </Link>
  );
}

type AbandonedCardProps = {
  participation: MyParticipation;
  focused: boolean;
};

/** An abandoned hunt: no « Reprendre » and no time, since none of them count. */
function AbandonedCard({ participation, focused }: AbandonedCardProps) {
  return (
    <article
      ref={focused ? focusOnMount : undefined}
      tabIndex={focused ? -1 : undefined}
      className="flex h-full flex-col gap-1 rounded-field border-3 border-ink bg-sand px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 className="font-display text-lg leading-tight">{participation.treasureHunt.name}</h3>
        <Tag>Abandonnée</Tag>
      </div>
      {participation.crew && (
        <p className="text-sm text-ink-soft">avec {participation.crew.name}</p>
      )}
    </article>
  );
}

/**
 * The player's hunts, from the API: the ones to start or resume, which can
 * be abandoned after a confirmation, the finished ones, which cannot be played
 * again, and the abandoned ones.
 *
 * @example
 * <Route path="/my-hunts" component={MyHuntsPage} />
 */
export function MyHuntsPage() {
  const [state, setState] = useState<MyHuntsState>({ status: 'loading' });
  // Bumped by "Réessayer" to run the loading effect again.
  const [attempt, setAttempt] = useState(0);
  const [abandonedId, setAbandonedId] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyParticipations(controller.signal).then(
      (participations) => setState({ status: 'ready', participations }),
      () => {
        if (!controller.signal.aborted) {
          setState({ status: 'error' });
        }
      },
    );
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  function markAbandoned(participationId: number) {
    setState((current) =>
      current.status === 'ready'
        ? {
            status: 'ready',
            participations: current.participations.map((participation) =>
              participation.id === participationId
                ? { ...participation, status: 'abandoned' }
                : participation,
            ),
          }
        : current,
    );
    setAbandonedId(participationId);
  }

  const participations = state.status === 'ready' ? state.participations : [];
  const inProgress = participations.filter((p) =>
    ['registered', 'in_progress', 'paused'].includes(p.status),
  );
  const finished = participations.filter((p) => p.status === 'finished');
  const abandoned = participations.filter((p) => p.status === 'abandoned');
  const nothing = state.status === 'ready' && participations.length === 0;

  return (
    <div className="flex flex-1 flex-col">
      <title>{`Mes chasses · ${APP_NAME}`}</title>
      <h1 className="font-display text-3xl text-burgundy md:text-4xl">Mes chasses</h1>

      {state.status === 'loading' && (
        <p role="status" className="mt-6">
          Chargement de tes chasses…
        </p>
      )}

      {state.status === 'error' && (
        <div className="mt-6 flex flex-col gap-4 md:max-w-xl">
          <Notice variant="error" role="alert">
            Impossible de charger tes chasses. Vérifie ta connexion et réessaie.
          </Notice>
          <Button variant="paper" onClick={retry} className="md:w-fit">
            Réessayer
          </Button>
        </div>
      )}

      {nothing && (
        <div className="mt-8 flex flex-col items-start gap-4 rounded-card border-3 border-ink bg-paper p-5 shadow-sticker">
          <p className="text-lg">Tu n'as encore embarqué dans aucune chasse.</p>
          <Button variant="gold" href="/hunts" className="w-full md:w-fit">
            Voir les chasses
          </Button>
        </div>
      )}

      {state.status === 'ready' && !nothing && (
        <>
          <div className="mt-6 flex flex-col gap-8 lg:flex-row lg:gap-12">
            <section className="flex flex-col gap-3 lg:w-1/2">
              <h2 className="text-label text-ink-soft uppercase">En cours</h2>
              {inProgress.length > 0 ? (
                inProgress.map((participation) => (
                  <InProgressCard
                    key={participation.id}
                    participation={participation}
                    onAbandoned={markAbandoned}
                  />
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
                    {finished.map((participation) => (
                      <li key={participation.id} className="md:flex-1">
                        <FinishedCard participation={participation} />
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

              {abandoned.length > 0 && (
                <>
                  <h2 className="mt-5 text-label text-ink-soft uppercase">Abandonnées</h2>
                  <ul className="flex flex-col gap-3 md:flex-row md:flex-wrap lg:flex-col">
                    {abandoned.map((participation) => (
                      <li key={participation.id} className="md:flex-1">
                        <AbandonedCard
                          participation={participation}
                          focused={participation.id === abandonedId}
                        />
                      </li>
                    ))}
                  </ul>
                </>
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
