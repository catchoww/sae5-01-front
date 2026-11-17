import { useCallback, useEffect, useRef, useState } from 'react';
import type { RiddleAnswer } from '../../types/exports';
import { createQrDetector } from '../../utils/qrDetector';
import { ScanIcon } from '../icons/ScanIcon';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';

type Status = 'idle' | 'starting' | 'scanning' | 'checking' | 'denied' | 'unavailable';

const SCAN_INTERVAL_MS = 250;

type QrCodeAnswerProps = {
  /** Resolves to false when the answer is refused. */
  onAnswer: (answer: RiddleAnswer) => Promise<boolean>;
};

/**
 * Scans the QR code of the halte with the back camera. The camera closes on
 * the first code read, so a wrong code costs one penalty, not one per frame.
 *
 * @example
 * <QrCodeAnswer onAnswer={submit} />
 */
export function QrCodeAnswer({ onAnswer }: QrCodeAnswerProps) {
  const [status, setStatus] = useState<Status>('idle');
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const sessionRef = useRef(0);

  const stopCamera = useCallback(() => {
    sessionRef.current += 1;
    window.clearTimeout(timerRef.current);
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  async function startScan() {
    const video = videoRef.current;
    if (!video || status === 'starting' || status === 'scanning' || status === 'checking') {
      return;
    }
    stopCamera();
    const session = sessionRef.current;
    const isCurrent = () => session === sessionRef.current;
    setStatus('starting');

    try {
      const detector = await createQrDetector();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      if (!isCurrent()) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();
      setStatus('scanning');

      const scanFrame = async () => {
        let codes;
        try {
          codes = await detector.detect(video);
        } catch {
          stopCamera();
          setStatus('unavailable');
          return;
        }
        if (!isCurrent()) {
          return;
        }
        const [code] = codes;
        if (!code) {
          timerRef.current = window.setTimeout(scanFrame, SCAN_INTERVAL_MS);
          return;
        }
        stopCamera();
        setStatus('checking');
        if (!(await onAnswer({ token: code.rawValue }))) {
          setStatus('idle');
        }
      };
      void scanFrame();
    } catch (error) {
      if (!isCurrent()) {
        return;
      }
      stopCamera();
      const denied =
        error instanceof DOMException &&
        (error.name === 'NotAllowedError' || error.name === 'SecurityError');
      setStatus(denied ? 'denied' : 'unavailable');
    }
  }

  function cancelScan() {
    stopCamera();
    setStatus('idle');
  }

  const cameraOpen = status === 'starting' || status === 'scanning';

  return (
    <div className="mt-4 flex flex-col gap-3">
      <div
        hidden={!cameraOpen}
        className="relative aspect-video overflow-hidden rounded-field border-3 border-ink bg-abyss"
      >
        <video
          ref={videoRef}
          muted
          playsInline
          aria-hidden="true"
          className="size-full object-cover"
        />
        <svg
          viewBox="0 0 100 100"
          aria-hidden="true"
          className="absolute inset-0 m-auto h-3/4 fill-none stroke-paper"
          strokeWidth={5}
          strokeLinecap="round"
        >
          <path d="M4 26V4h22M74 4h22v22M96 74v22H74M26 96H4V74" />
        </svg>
      </div>

      <p role="status" className="text-sm font-semibold text-ink-soft">
        {status === 'starting' && 'Ouverture de la caméra…'}
        {status === 'scanning' && 'Vise le code : il se lit tout seul.'}
        {status === 'checking' && 'Vérification du code…'}
        {(status === 'idle' || status === 'denied' || status === 'unavailable') &&
          'Le code est affiché sur le lieu de la halte.'}
      </p>

      {status === 'denied' && (
        <Notice variant="error" role="alert">
          La caméra est bloquée pour ce site. Autorise-la dans les réglages du navigateur (le
          cadenas près de l’adresse), puis réessaie.
        </Notice>
      )}
      {status === 'unavailable' && (
        <Notice variant="error" role="alert">
          Impossible d’ouvrir la caméra. Vérifie qu’aucune autre application ne l’utilise, puis
          réessaie.
        </Notice>
      )}

      {cameraOpen ? (
        <Button variant="paper" onClick={cancelScan}>
          Fermer la caméra
        </Button>
      ) : (
        <Button variant="primary" onClick={startScan} aria-disabled={status === 'checking'}>
          <ScanIcon className="size-6" />
          Scanner le code
        </Button>
      )}
    </div>
  );
}
