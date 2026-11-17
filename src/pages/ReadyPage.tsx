import { useState } from 'react';
import { Link, Redirect, useLocation, useParams } from 'wouter';
import bagImg from '../assets/illustrations/bag.webp';
import { APP_NAME } from '../brand';
import { BagObjectImage } from '../components/game/BagObjectImage';
import { GameHeader } from '../components/game/GameHeader';
import { IslandMap } from '../components/game/IslandMap';
import { AbandonConfirm } from '../components/hunt/AbandonConfirm';
import { Button } from '../components/ui/Button';
import { hunts, participations, riddleProgress } from '../data/sample';
import { abandonSampleHunt } from '../data/samplePlay';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { bagObject, formatDuration, participationProgress, toRoman } from '../lib/exports';
import { NotFoundPage } from './NotFoundPage';

const notStarted = { stepCurrent: 1, solved: 0, elapsedSeconds: 0 };

/**
 * Pause between two haltes: the island with what has been crossed, and the
 * button that starts the next halte. The clock does not run here. From lg:
 * up the panel sits on the right of the whole island. « Abandonner la chasse »
 * asks for a confirmation in the panel first.
 *
 * @example
 * <Route path="/hunts/:id/ready" component={ReadyPage} />
 */
export function ReadyPage() {
  const { id } = useParams<'/hunts/:id/ready'>();
  const isTablet = useMediaQuery('(min-width: 48rem)');
  const isDesktop = useMediaQuery('(min-width: 64rem)');
  const [, navigate] = useLocation();
  const [confirmingAbandon, setConfirmingAbandon] = useState(false);
  const [focusAbandon, setFocusAbandon] = useState(false);
  const hunt = hunts.find((candidate) => candidate.id === Number(id));

  if (!hunt) {
    return <NotFoundPage />;
  }

  const participation = participations.find((candidate) => candidate.huntId === hunt.id);
  if (participation?.status === 'finished') {
    return <Redirect to={`/hunts/${hunt.id}/leaderboard`} replace />;
  }
  if (participation?.status === 'abandoned') {
    return <Redirect to="/my-hunts" replace />;
  }

  const { stepCurrent, solved, elapsedSeconds } = participation
    ? participationProgress(participation, riddleProgress)
    : notStarted;
  const halte = toRoman(stepCurrent);
  const total = hunt.stats.riddlesCount;

  async function abandon(huntId: number) {
    await abandonSampleHunt(huntId);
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
          time={formatDuration(elapsedSeconds)}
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
            onConfirm={() => abandon(hunt.id)}
            onCancel={cancelAbandon}
            className="mt-4 md:mt-6"
          />
        ) : (
          <>
            <Button variant="primary" href={`/hunts/${hunt.id}/play`} className="mt-4 md:mt-6">
              Démarrer la halte {halte}
            </Button>
            <div className="mt-1 flex flex-wrap justify-center gap-x-6">
              <Link
                href="/my-hunts"
                className="flex min-h-11 items-center text-sm font-semibold text-ink-soft"
              >
                Je reviendrai plus tard
              </Link>
              {participation && (
                <button
                  type="button"
                  onClick={() => setConfirmingAbandon(true)}
                  autoFocus={focusAbandon}
                  className="flex min-h-11 items-center text-sm font-semibold text-vermilion"
                >
                  Abandonner la chasse
                </button>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  );
}
