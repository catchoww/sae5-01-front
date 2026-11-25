import { useState } from 'react';
import type { RiddleAnswer, RunningGeoRiddle } from '../../types/exports';
import { FlagIcon } from '../icons/FlagIcon';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';

type Status = 'idle' | 'locating' | 'timeout' | 'denied' | 'unavailable';

type GeoAnswerProps = {
  riddle: RunningGeoRiddle;
  /** Resolves to false when the answer is refused. */
  onAnswer: (answer: RiddleAnswer) => Promise<boolean>;
};

/**
 * « Je suis arrivé ! » sends the current position; the server checks that it
 * is within the radius of the halte.
 *
 * @example
 * <GeoAnswer riddle={riddle} onAnswer={submit} />
 */
export function GeoAnswer({ riddle, onAnswer }: GeoAnswerProps) {
  const [status, setStatus] = useState<Status>('idle');

  function handleArrived() {
    if (status === 'locating') {
      return;
    }
    if (!('geolocation' in navigator)) {
      setStatus('unavailable');
      return;
    }
    setStatus('locating');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        if (!(await onAnswer({ latitude: coords.latitude, longitude: coords.longitude }))) {
          setStatus('idle');
        }
      },
      (error) => {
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
