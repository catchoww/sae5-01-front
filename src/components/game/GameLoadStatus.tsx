import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';

type GameLoadStatusProps = {
  failed: boolean;
  onRetry: () => void;
  className?: string;
};

/**
 * What a game screen shows while its participation loads, or when the API
 * could not be reached. `className` gives the screen's own background.
 *
 * @example
 * <GameLoadStatus failed={state.status === 'error'} onRetry={retry} className="bg-sea" />
 */
export function GameLoadStatus({ failed, onRetry, className = '' }: GameLoadStatusProps) {
  return (
    <main className={`grid h-dvh place-items-center px-4 ${className}`}>
      <div
        aria-busy={!failed}
        className="flex w-full max-w-sm flex-col gap-4 rounded-card border-3 border-ink bg-sand p-4 shadow-sticker"
      >
        {failed ? (
          <>
            <Notice variant="error" role="alert">
              Impossible de charger ta partie. Vérifie ta connexion et réessaie.
            </Notice>
            <Button variant="paper" onClick={onRetry}>
              Réessayer
            </Button>
          </>
        ) : (
          <p role="status">Chargement de ta partie…</p>
        )}
      </div>
    </main>
  );
}
