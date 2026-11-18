import { useEffect, useState } from 'react';
import { Link, Redirect, useLocation, useParams } from 'wouter';
import { ApiError } from '../api/client';
import {
  abandonParticipation,
  fetchHuntParticipation,
  startNextRiddle,
} from '../api/participations';
import bagImg from '../assets/illustrations/bag.webp';
import { APP_NAME } from '../brand';
import { BagObjectImage } from '../components/game/BagObjectImage';
import { GameHeader } from '../components/game/GameHeader';
import { GameLoadStatus } from '../components/game/GameLoadStatus';
import { IslandMap } from '../components/game/IslandMap';
import { AbandonConfirm } from '../components/hunt/AbandonConfirm';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Notice';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { bagObject, formatDuration, toRoman } from '../lib/exports';
import type { MyParticipation } from '../types/exports';

type ReadyState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; participation: MyParticipation | null };

/**
 * Pause between two haltes: the island with what has been crossed, and the
 * button that opens the next halte through the API. The clock does not run
 * here. From lg: up the panel sits on the right of the whole island.
 * « Abandonner la chasse » asks for a confirmation in the panel first.
 *
 * @example
 * <Route path="/hunts/:id/ready" component={ReadyPage} />
 */
export function ReadyPage() {
  const { id } = useParams<'/hunts/:id/ready'>();
  const huntId = Number(id);
  const isTablet = useMediaQuery('(min-width: 48rem)');
  const isDesktop = useMediaQuery('(min-width: 64rem)');
  const [, navigate] = useLocation();
  const [state, setState] = useState<ReadyState>({ status: 'loading' });
  // Bumped by "Réessayer" to run the loading effect again.
  const [attempt, setAttempt] = useState(0);
  const [starting, setStarting] = useState(false);
  const [startFailed, setStartFailed] = useState(false);
  const [confirmingAbandon, setConfirmingAbandon] = useState(false);
  const [focusAbandon, setFocusAbandon] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchHuntParticipation(huntId, controller.signal).then(
      (participation) => setState({ status: 'ready', participation }),
      () => {
        if (!controller.signal.aborted) {
          setState({ status: 'error' });
        }
      },
    );
    return () => controller.abort();
  }, [huntId, attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  if (state.status !== 'ready') {
    return <GameLoadStatus failed={state.status === 'error'} onRetry={retry} className="bg-sea" />;
  }

  const { participation } = state;
  if (!participation) {
    return <Redirect to={`/hunts/${huntId}`} replace />;
  }
  if (participation.status === 'finished') {
    return <Redirect to={`/hunts/${huntId}/leaderboard`} replace />;
  }
  if (participation.status === 'abandoned') {
    return <Redirect to="/my-hunts" replace />;
  }
  if (participation.status === 'in_progress') {
    return <Redirect to={`/hunts/${huntId}/play`} replace />;
  }

  const hunt = participation.treasureHunt;
  // Registered or paused: every riddle unlocked so far is solved.
  const solved = participation.currentRiddleNumber;
  const stepCurrent = solved + 1;
  const halte = toRoman(stepCurrent);
  const total = participation.totalRiddles;

  async function start(participationId: number) {
    if (starting) {
      return;
    }
    setStarting(true);
    setStartFailed(false);
    try {
      await startNextRiddle(participationId);
      navigate(`/hunts/${huntId}/play`);
    } catch (error) {
      // A riddle already runs, or the hunt is over: the riddle screen redirects to the right place.
      if (error instanceof ApiError && error.status === 409) {
        navigate(`/hunts/${huntId}/play`);
        return;
      }
      setStartFailed(true);
      setStarting(false);
    }
  }

  async function abandon(participationId: number) {
    await abandonParticipation(participationId);
    navigate('/my-hunts');
  }

  function cancelAbandon() {
    setConfirmingAbandon(false);
    setFocusAbandon(true);
  }

  return (
    <main className="relative h-dvh overflow-hidden bg-sea">
      <title>{`Halte ${halte} · ${hunt.name} · ${APP_NAME}`}</title>

      <IslandMap
        total={total}
        reached={solved}
        framing={isDesktop ? 'whole' : 'progress'}
        preserveAspectRatio={
          isDesktop ? 'xMidYMid meet' : isTablet ? 'xMidYMin meet' : 'xMidYMax slice'
        }
        className="absolute inset-y-0 left-0 h-full w-full lg:w-2/3"
      />

      <div className="absolute inset-x-4 top-[calc(env(safe-area-inset-top)+1rem)] z-10 md:inset-x-8 md:top-8 lg:right-auto lg:left-10 lg:w-120">
        <GameHeader
          huntName={hunt.name}
          stepsTotal={total}
          stepCurrent={stepCurrent}
          bagCount={solved}
          time={formatDuration(participation.elapsedSeconds)}
          paused
        />
      </div>

      <section
        aria-labelledby="ready-title"
        className="absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-10 rounded-card border-3 border-ink bg-sand p-4 shadow-sticker md:inset-x-10 md:bottom-8 md:p-6 lg:inset-x-auto lg:top-1/2 lg:right-20 lg:bottom-auto lg:w-120 lg:-translate-y-1/2"
      >
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-full border-3 border-ink bg-gold shadow-sticker-xs">
            {solved > 0 ? (
              <BagObjectImage object={bagObject(solved)} className="h-10 w-auto" />
            ) : (
              <img
                src={bagImg}
                alt="Besace encore vide"
                draggable={false}
                className="h-9 w-auto select-none"
              />
            )}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h1
              id="ready-title"
              className="font-display text-xl leading-tight text-burgundy md:text-2xl"
            >
              Halte {halte} débloquée
            </h1>
            <p className="text-sm md:text-base">
              Le chrono est en pause. Il ne repart que quand tu démarres.
            </p>
          </div>
        </div>
        {confirmingAbandon ? (
          <AbandonConfirm
            huntName={hunt.name}
            onConfirm={() => abandon(participation.id)}
            onCancel={cancelAbandon}
            className="mt-4 md:mt-6"
          />
        ) : (
          <>
            {startFailed && (
              <Notice variant="error" role="alert" className="mt-4 md:mt-6">
                Impossible d’ouvrir la halte. Vérifie ta connexion et réessaie.
              </Notice>
            )}
            <Button
              variant="primary"
              onClick={() => start(participation.id)}
              aria-disabled={starting}
              className="mt-4 md:mt-6"
            >
              {starting ? 'Ouverture…' : `Démarrer la halte ${halte}`}
            </Button>
            <div className="mt-1 flex flex-wrap justify-center gap-x-6">
              <Link
                href="/my-hunts"
                className="flex min-h-11 items-center text-sm font-semibold text-ink-soft"
              >
                Je reviendrai plus tard
              </Link>
              <button
                type="button"
                onClick={() => setConfirmingAbandon(true)}
                autoFocus={focusAbandon}
                className="flex min-h-11 items-center text-sm font-semibold text-vermilion"
              >
                Abandonner la chasse
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
