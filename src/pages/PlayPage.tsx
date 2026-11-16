import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Redirect, useLocation, useParams } from 'wouter';
import { APP_NAME } from '../brand';
import { GameHeader } from '../components/game/GameHeader';
import { Button } from '../components/ui/Button';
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
 * The halte being played: its riddle, the answer field and the wrong answers
 * piled up with their penalty. The next halte is never named nor placed.
 * Only free-text riddles can be answered here for now.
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
  const riddle = joined?.status === 'finished' ? undefined : riddles[solved];

  const [halte] = useState(() => (hunt && riddle ? startSampleHalte(hunt.id, riddle) : null));
  const [openedAt] = useState(() => Date.now());
  const [now, setNow] = useState(openedAt);
  const [answer, setAnswer] = useState('');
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
  if (!riddle || !halte) {
    return <Redirect to={`/hunts/${hunt.id}/result`} replace />;
  }

  const isLast = solved === riddles.length - 1;
  const numeral = toRoman(solved + 1);
  const spentSeconds = Math.floor((now - openedAt) / 1000);
  const elapsedSeconds =
    participationProgress(halte.participation, riddleProgress).elapsedSeconds + spentSeconds;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!halte || riddle?.type !== 'free_text' || answer.trim() === '') {
      return;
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
      return;
    }
    setWrongAnswers(
      attempts.filter(
        (attempt) => attempt.riddleProgressId === halte.progress.id && !attempt.correct,
      ),
    );
    setAnswer('');
  }

  return (
    <main className="relative h-dvh overflow-hidden surface-paper">
      <title>{`Halte ${numeral} · ${hunt.name} · ${APP_NAME}`}</title>

      <p className="absolute inset-x-0 top-1/3 px-4 text-center font-hand text-2xl text-ink-soft lg:left-1/3">
        la carte réelle arrive bientôt
      </p>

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

        {riddle.type === 'free_text' ? (
          <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
            <input
              aria-label="Ta réponse"
              value={answer}
              onChange={(event) => setAnswer(event.target.value)}
              autoComplete="off"
              className="min-h-13 min-w-0 flex-1 rounded-field border-3 border-ink bg-paper px-3.5 py-3 text-lg font-medium"
            />
            <Button variant="primary" type="submit" className="shrink-0">
              Valider !
            </Button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-ink-soft">Ce type de halte ne se joue pas encore ici.</p>
        )}

        <div aria-live="polite">
          {wrongAnswers.length > 0 && (
            <ol className="mt-3 flex flex-col gap-0.5 border-l-2 border-ink/25 pl-3 text-sm">
              {wrongAnswers.map((attempt) => (
                <li key={attempt.id}>
                  <span className="sr-only">Réponse refusée : </span>
                  <s className="text-ink-faint decoration-vermilion decoration-2">
                    {attempt.submittedAnswer}
                  </s>{' '}
                  <span className="font-bold text-burgundy">
                    +{formatDuration(riddle.penaltySeconds)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </main>
  );
}
