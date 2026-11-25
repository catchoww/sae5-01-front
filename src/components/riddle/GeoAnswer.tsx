import { useCallback, useEffect, useRef, useState } from 'react';
import { isPreciseEnough } from '../../lib/exports';
import type { RiddleAnswer, RunningGeoRiddle } from '../../types/exports';
import { FlagIcon } from '../icons/FlagIcon';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';

type Status = 'idle' | 'locating' | 'imprecise' | 'timeout' | 'denied' | 'unavailable';

/** Time a position too vague is given to get sharper before the player is told. */
const SHARPER_FIX_WAIT_MS = 10_000;

type GeoAnswerProps = {
  riddle: RunningGeoRiddle;
  /** Resolves to false when the answer is refused. */
  onAnswer: (answer: RiddleAnswer) => Promise<boolean>;
};

/**
 * « Je suis arrivé ! » sends the current position; the server checks that it
 * is within the radius of the halte. A position whose margin of error is wider
 * than the radius is never sent: the app waits a few seconds for a sharper
 * one, then tells the player how precise it is.
 *
 * @example
 * <GeoAnswer riddle={riddle} onAnswer={submit} />
 */
export function GeoAnswer({ riddle, onAnswer }: GeoAnswerProps) {
  const [status, setStatus] = useState<Status>('idle');
  const [accuracy, setAccuracy] = useState(0);
  const watchRef = useRef<number | null>(null);
  const timerRef = useRef<number | undefined>(undefined);

  const stopLocating = useCallback(() => {
    window.clearTimeout(timerRef.current);
    timerRef.current = undefined;
    if (watchRef.current !== null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
  }, []);

  useEffect(() => stopLocating, [stopLocating]);

  function handleArrived() {
    if (status === 'locating') {
      return;
    }
    if (!('geolocation' in navigator)) {
      setStatus('unavailable');
      return;
    }
    setStatus('locating');

    // The first position is often a network estimate; the GPS sharpens the next ones.
    let bestAccuracy = Infinity;
    watchRef.current = navigator.geolocation.watchPosition(
      async ({ coords }) => {
        if (!isPreciseEnough(coords.accuracy, riddle.radiusMeter)) {
          bestAccuracy = Math.min(bestAccuracy, coords.accuracy);
          if (timerRef.current === undefined) {
            timerRef.current = window.setTimeout(() => {
              stopLocating();
              setAccuracy(Math.round(bestAccuracy));
              setStatus('imprecise');
            }, SHARPER_FIX_WAIT_MS);
          }
          return;
        }
        stopLocating();
        if (!(await onAnswer({ latitude: coords.latitude, longitude: coords.longitude }))) {
          setStatus('idle');
        }
      },
      (error) => {
        stopLocating();
        if (error.code === error.PERMISSION_DENIED) {
          setStatus('denied');
        } else if (error.code === error.TIMEOUT) {
          setStatus('timeout');
        } else {
          setStatus('unavailable');
        }
      },
      { enableHighAccuracy: true, timeout: 20_000, maximumAge: 0 },
    );
  }

  return (
    <div className="mt-4 flex flex-col gap-3">
      <p className="text-sm font-semibold text-ink-soft">
        Valide quand tu es à moins de {riddle.radiusMeter} m du lieu.
      </p>
      {status === 'imprecise' && (
        <Notice variant="error" role="alert">
          Ta position n’est précise qu’à ±{accuracy} m, trop peu pour une halte de{' '}
          {riddle.radiusMeter} m. Mets-toi à découvert, loin des murs et des arbres, puis réessaie.
        </Notice>
      )}
      {status === 'timeout' && (
        <Notice variant="error" role="alert">
          Ta position met trop de temps à arriver. Mets-toi à découvert, puis réessaie.
        </Notice>
      )}
      {status === 'denied' && (
        <Notice variant="error" role="alert">
          Ta position est bloquée pour ce site. Autorise la localisation dans les réglages du
          navigateur (le cadenas près de l’adresse), puis réessaie.
        </Notice>
      )}
      {status === 'unavailable' && (
        <Notice variant="error" role="alert">
          Impossible de te localiser. Vérifie que la localisation de l’appareil est activée, puis
          réessaie.
        </Notice>
      )}
      <Button variant="primary" onClick={handleArrived} aria-disabled={status === 'locating'}>
        <FlagIcon className="size-6" />
        {status === 'locating' ? 'Je te localise…' : 'Je suis arrivé !'}
      </Button>
    </div>
  );
}
