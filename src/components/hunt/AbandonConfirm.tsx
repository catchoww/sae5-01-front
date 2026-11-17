import { useState } from 'react';
import { ApiError } from '../../api/client';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';

function abandonErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) {
    return 'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.';
  }
  return error.status === 409
    ? 'Cette chasse est déjà terminée ou abandonnée.'
    : 'Le serveur a rencontré un problème. Réessaie dans un instant.';
}

type AbandonConfirmProps = {
  huntName: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
  className?: string;
};

/**
 * Confirmation in the page before abandoning a hunt: it says the abandon is
 * final and that none of the times will count. The focus starts on « Continuer
 * la chasse », the harmless answer.
 *
 * @example
 * <AbandonConfirm huntName={hunt.name} onConfirm={abandon} onCancel={closeConfirm} />
 */
export function AbandonConfirm({ huntName, onConfirm, onCancel, className }: AbandonConfirmProps) {
  const [abandoning, setAbandoning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    if (abandoning) {
      return;
    }
    setAbandoning(true);
    setError(null);
    try {
      await onConfirm();
    } catch (caught) {
      setError(abandonErrorMessage(caught));
      setAbandoning(false);
    }
  }

  return (
    <div className={['flex flex-col gap-3', className].filter(Boolean).join(' ')}>
      <Notice variant="info">
        Abandonner « {huntName} » ? C’est définitif : aucun de tes temps ne comptera et tu ne
        pourras pas la reprendre.
      </Notice>
      {error && (
        <Notice variant="error" role="alert">
          {error}
        </Notice>
      )}
      <div className="flex flex-col gap-3 md:flex-row">
        <Button variant="danger" onClick={confirm} aria-disabled={abandoning} className="md:flex-1">
          {abandoning ? 'Abandon…' : 'Abandonner la chasse'}
        </Button>
        <Button variant="paper" onClick={onCancel} autoFocus className="md:flex-1">
          Continuer la chasse
        </Button>
      </div>
    </div>
  );
}
