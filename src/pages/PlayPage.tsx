import { useEffect, useRef, useState } from 'react';
import { Redirect, useLocation, useParams } from 'wouter';
import { ApiError } from '../api/client';
import { fetchHuntParticipation, fetchParticipation, sendAnswer } from '../api/participations';
import { APP_NAME } from '../brand';
import { GameHeader } from '../components/game/GameHeader';
import { GameLoadStatus } from '../components/game/GameLoadStatus';
import { LeaveHalteConfirm } from '../components/game/LeaveHalteConfirm';
import { RiddleMap } from '../components/game/RiddleMap';
import { ChoiceAnswer } from '../components/riddle/ChoiceAnswer';
import { FreeTextAnswer } from '../components/riddle/FreeTextAnswer';
import { GeoAnswer } from '../components/riddle/GeoAnswer';
import { QrCodeAnswer } from '../components/riddle/QrCodeAnswer';
import { WrongAnswers } from '../components/riddle/WrongAnswers';
import type { WrongAnswer } from '../components/riddle/WrongAnswers';
import { Notice } from '../components/ui/Notice';
import { formatDuration, toRoman } from '../lib/exports';
import type { ParticipationDetail, RiddleAnswer, RiddleType } from '../types/exports';

const typeLabels: Record<RiddleType, string> = {
  free_text: 'Saisie libre',
  choice: 'Choix',
  qr_code: 'QR code',
  geo: 'Position',
};

type PlayState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-joined' }
  | { status: 'ready'; huntName: string; detail: ParticipationDetail; loadedAt: number };

async function loadParticipation(huntId: number, signal: AbortSignal): Promise<PlayState> {
  const participation = await fetchHuntParticipation(huntId, signal);
  if (!participation) {
    return { status: 'not-joined' };
  }
  const detail = await fetchParticipation(participation.id, signal);
  return {
    status: 'ready',
    huntName: participation.treasureHunt.name,
    detail,
    loadedAt: Date.now(),
  };
}

/**
 * The halte being played, loaded from the API: its riddle, the way to answer
 * it for its type and the wrong answers piled up with their penalty. The next
 * halte is never named nor placed. Without a running riddle the player goes
 * back to the ready screen, or to the result once the hunt is over.
 *
 * The round button of the header leaves the halte, after a confirmation that
 * the clock keeps running.
 *
 * @example
 * <Route path="/hunts/:id/play" component={PlayPage} />
 */
export function PlayPage() {
  const { id } = useParams<'/hunts/:id/play'>();
  const huntId = Number(id);
  const [, navigate] = useLocation();
  const [state, setState] = useState<PlayState>({ status: 'loading' });
  // Bumped by "Réessayer", and after a 409, to run the loading effect again.
  const [attempt, setAttempt] = useState(0);
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([]);
  const [addedPenalties, setAddedPenalties] = useState(0);
  const [sendFailed, setSendFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [confirmingLeave, setConfirmingLeave] = useState(false);
  const leaveButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    loadParticipation(huntId, controller.signal).then(setState, () => {
      if (!controller.signal.aborted) {
        setState({ status: 'error' });
      }
    });
    return () => controller.abort();
  }, [huntId, attempt]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  function reload() {
    setState({ status: 'loading' });
    setWrongAnswers([]);
    setAddedPenalties(0);
    setSendFailed(false);
    setAttempt((current) => current + 1);
  }

  function cancelLeave() {
    setConfirmingLeave(false);
    leaveButton.current?.focus();
  }

  if (state.status === 'loading' || state.status === 'error') {
    return (
      <GameLoadStatus
        failed={state.status === 'error'}
        onRetry={reload}
        className="surface-paper"
      />
    );
  }
  if (state.status === 'not-joined') {
    return <Redirect to={`/hunts/${huntId}`} replace />;
  }

  const { huntName, detail, loadedAt } = state;
  if (detail.status === 'abandoned') {
    return <Redirect to="/my-hunts" replace />;
  }
  if (detail.status === 'finished') {
    return <Redirect to={`/hunts/${huntId}/result`} replace />;
  }
  const riddle = detail.currentRiddle;
  if (!riddle) {
    return <Redirect to={`/hunts/${huntId}/ready`} replace />;
  }

  const numeral = toRoman(riddle.order);
  // Counted from the API's reading rather than from unlockedAt: the phone's clock may be off.
  const elapsedSeconds =
    detail.elapsedSeconds + addedPenalties + Math.max(0, Math.floor((now - loadedAt) / 1000));

  async function submit(answer: RiddleAnswer): Promise<boolean> {
    setSendFailed(false);
    try {
      const result = await sendAnswer(detail.id, answer);
      if (result.correct) {
        navigate(`/hunts/${huntId}/${result.finished ? 'result' : 'ready'}`);
        return true;
      }
      setWrongAnswers((current) => [...current, { answer, sentAt: new Date() }]);
      setAddedPenalties((current) => current + result.penaltyAdded);
    } catch (error) {
      // No riddle runs any more, from another tab or device: the reload redirects.
      if (error instanceof ApiError && error.status === 409) {
        reload();
      } else {
        setSendFailed(true);
      }
    }
    return false;
  }

  return (
    <main className="relative h-dvh overflow-hidden surface-paper">
      <title>{`Halte ${numeral} · ${huntName} · ${APP_NAME}`}</title>

      {/* The API never sends the places of the solved riddles: only the running one is drawn. */}
      <RiddleMap
        current={
          riddle.zone === null
            ? null
            : {
                order: riddle.order,
                center: {
                  latitude: riddle.zone.centerLatitude,
                  longitude: riddle.zone.centerLongitude,
                },
                radiusMeter: riddle.zone.radiusMeter,
              }
        }
        found={[]}
      />

      <div className="absolute inset-x-4 top-[calc(env(safe-area-inset-top)+1rem)] z-10 md:inset-x-8 md:top-8 lg:right-auto lg:left-10 lg:w-120">
        <GameHeader
          huntName={huntName}
          stepsTotal={detail.totalRiddles}
          stepCurrent={riddle.order}
          bagCount={riddle.order - 1}
          time={formatDuration(elapsedSeconds)}
          onLeave={() => setConfirmingLeave(true)}
          leaveButtonRef={leaveButton}
        />
      </div>

      <section
        aria-labelledby="riddle-title"
        className="absolute inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-10 rounded-card border-3 border-ink bg-sand p-4 shadow-sticker md:inset-x-10 md:bottom-8 md:p-6 lg:right-auto lg:bottom-10 lg:left-10 lg:w-120"
      >
        <div className="flex items-baseline justify-between gap-3">
          <h1 id="riddle-title" className="font-display text-2xl text-burgundy">
            Halte {numeral}
          </h1>
          <p className="text-label text-ink-soft uppercase">{typeLabels[riddle.type]}</p>
        </div>
        <p className="mt-2 font-riddle text-lg leading-snug italic">{riddle.question}</p>

        {confirmingLeave && <LeaveHalteConfirm onCancel={cancelLeave} className="mt-4" />}

        {/* Hidden, not unmounted, while the player decides: a typed answer or a running scan is kept. */}
        <div hidden={confirmingLeave}>
          {riddle.type === 'free_text' && <FreeTextAnswer onAnswer={submit} />}
          {riddle.type === 'choice' && <ChoiceAnswer riddle={riddle} onAnswer={submit} />}
          {riddle.type === 'qr_code' && <QrCodeAnswer onAnswer={submit} />}
          {riddle.type === 'geo' && <GeoAnswer riddle={riddle} onAnswer={submit} />}

          {sendFailed && (
            <Notice variant="error" role="alert" className="mt-3">
              Ta réponse n’est pas partie. Vérifie ta connexion et réessaie.
            </Notice>
          )}

          <WrongAnswers riddle={riddle} answers={wrongAnswers} />
        </div>
      </section>
    </main>
  );
}
