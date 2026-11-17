import { useEffect, useState } from 'react';
import { Redirect, useLocation, useParams } from 'wouter';
import { APP_NAME } from '../brand';
import { GameHeader } from '../components/game/GameHeader';
import { RiddleMap } from '../components/game/RiddleMap';
import { ChoiceAnswer } from '../components/riddle/ChoiceAnswer';
import { FreeTextAnswer } from '../components/riddle/FreeTextAnswer';
import { GeoAnswer } from '../components/riddle/GeoAnswer';
import { QrCodeAnswer } from '../components/riddle/QrCodeAnswer';
import { WrongAnswers } from '../components/riddle/WrongAnswers';
import { attempts, hunts, participations, riddleProgress, riddlesByHunt } from '../data/sample';
import { startSampleHalte, submitSampleAnswer } from '../data/samplePlay';
import { formatDuration, participationProgress, toRoman } from '../lib/exports';
import type { Attempt, RiddleType } from '../types/exports';
import { NotFoundPage } from './NotFoundPage';

const typeLabels: Record<RiddleType, string> = {
  free_text: 'Saisie libre',
  choice: 'Choix',
  qr_code: 'QR code',
  geo: 'Position',
};

/**
 * The halte being played: its riddle, the way to answer it for its type and
 * the wrong answers piled up with their penalty. The next halte is never
 * named nor placed.
 *
 * @example
 * <Route path="/hunts/:id/play" component={PlayPage} />
 */
export function PlayPage() {
  const { id } = useParams<'/hunts/:id/play'>();
  const [, navigate] = useLocation();
  const hunt = hunts.find((candidate) => candidate.id === Number(id));
  const riddles = hunt ? [...(riddlesByHunt[hunt.id] ?? [])].sort((a, b) => a.order - b.order) : [];
  const joined = participations.find((candidate) => candidate.huntId === hunt?.id);
  const solved = joined ? participationProgress(joined, riddleProgress).solved : 0;
  const over = joined?.status === 'finished' || joined?.status === 'abandoned';
  const riddle = over ? undefined : riddles[solved];

  const [halte] = useState(() => (hunt && riddle ? startSampleHalte(hunt.id, riddle) : null));
  const [openedAt] = useState(() => Date.now());
  const [now, setNow] = useState(openedAt);
  const [wrongAnswers, setWrongAnswers] = useState<Attempt[]>(() =>
    attempts.filter(
      (attempt) => attempt.riddleProgressId === halte?.progress.id && !attempt.correct,
    ),
  );

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!hunt) {
    return <NotFoundPage />;
  }
  if (joined?.status === 'abandoned') {
    return <Redirect to="/my-hunts" replace />;
  }
  if (!riddle || !halte) {
    return <Redirect to={`/hunts/${hunt.id}/result`} replace />;
  }

  const isLast = solved === riddles.length - 1;
  const numeral = toRoman(solved + 1);
  const spentSeconds = Math.floor((now - openedAt) / 1000);
  const elapsedSeconds =
    participationProgress(halte.participation, riddleProgress).elapsedSeconds + spentSeconds;

  function submit(answer: string): boolean {
    if (!halte || !riddle) {
      return false;
    }
    const correct = submitSampleAnswer(
      halte,
      riddle,
      answer,
      Math.floor((Date.now() - openedAt) / 1000),
      isLast,
    );
    if (correct) {
      navigate(`/hunts/${hunt?.id}/${isLast ? 'result' : 'ready'}`);
    } else {
      setWrongAnswers(
        attempts.filter(
          (attempt) => attempt.riddleProgressId === halte.progress.id && !attempt.correct,
        ),
      );
    }
    return correct;
  }

  return (
    <main className="relative h-dvh overflow-hidden surface-paper">
      <title>{`Halte ${numeral} · ${hunt.name} · ${APP_NAME}`}</title>

      <RiddleMap
        current={{
          order: riddle.order,
          latitude: riddle.placeLatitude,
          longitude: riddle.placeLongitude,
        }}
        found={riddles.slice(0, solved).map((foundRiddle) => ({
          order: foundRiddle.order,
          latitude: foundRiddle.placeLatitude,
          longitude: foundRiddle.placeLongitude,
        }))}
      />

      <div className="absolute inset-x-4 top-[calc(env(safe-area-inset-top)+1rem)] z-10 md:inset-x-8 md:top-8 lg:right-auto lg:left-10 lg:w-120">
        <GameHeader
          huntName={hunt.name}
          stepsTotal={riddles.length}
          stepCurrent={solved + 1}
          bagCount={solved}
          time={formatDuration(elapsedSeconds)}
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

        {riddle.type === 'free_text' && <FreeTextAnswer onAnswer={submit} />}
        {riddle.type === 'choice' && <ChoiceAnswer riddle={riddle} onAnswer={submit} />}
        {riddle.type === 'qr_code' && <QrCodeAnswer onAnswer={submit} />}
        {riddle.type === 'geo' && <GeoAnswer riddle={riddle} onAnswer={submit} />}

        <WrongAnswers riddle={riddle} attempts={wrongAnswers} />
      </section>
    </main>
  );
}
