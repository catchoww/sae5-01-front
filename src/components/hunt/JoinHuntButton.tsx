import { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { ApiError } from '../../api/client';
import { joinHunt } from '../../api/hunts';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';

type JoinError = 'joined' | 'own-team' | 'server' | 'offline';

function joinError(error: unknown): JoinError {
  if (!(error instanceof ApiError)) {
    return 'offline';
  }
  if (error.status === 409) {
    return 'joined';
  }
  return error.status === 403 ? 'own-team' : 'server';
}

type JoinHuntButtonProps = {
  huntId: number;
  className?: string;
};

/**
 * « Embarquer » on the hunt detail: joins the hunt alone, then opens « Mes
 * chasses ». A refusal shows above the button.
 *
 * @example
 * <JoinHuntButton huntId={hunt.id} className="flex-1" />
 */
export function JoinHuntButton({ huntId, className }: JoinHuntButtonProps) {
  const [, navigate] = useLocation();
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<JoinError | null>(null);

  async function join() {
    if (joining) {
      return;
    }
    setJoining(true);
    setError(null);
    try {
      await joinHunt(huntId);
      // TODO: open /hunts/{id}/ready once that screen reads the participation from the API
      navigate('/my-hunts');
    } catch (caught) {
      setError(joinError(caught));
      setJoining(false);
    }
  }

  return (
    <div className={['flex flex-col gap-3', className].filter(Boolean).join(' ')}>
      {error && (
        <Notice variant="error" role="alert">
          {error === 'joined' && (
            <>
              Tu participes déjà à cette chasse.{' '}
              <Link href="/my-hunts" className="font-semibold underline underline-offset-2">
                Voir Mes chasses
              </Link>
            </>
          )}
          {error === 'own-team' && 'Tu ne peux pas jouer une chasse de ton équipe.'}
          {error === 'server' && 'Le serveur a rencontré un problème. Réessaie dans un instant.'}
          {error === 'offline' &&
            'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.'}
        </Notice>
      )}
      <Button variant="primary" onClick={join} aria-disabled={joining}>
        {joining ? 'Embarquement…' : 'Embarquer pour cette chasse !'}
      </Button>
    </div>
  );
}
