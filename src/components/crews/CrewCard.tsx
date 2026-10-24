import { useEffect, useState } from 'react';
import { ApiError } from '../../api/client';
import { leaveCrew } from '../../api/crews';
import type { Crew } from '../../types/exports';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Notice } from '../ui/Notice';
import { crewErrorMessage } from './crewErrorMessage';

type CopyState = 'idle' | 'copied' | 'failed';

function memberCount(count: number): string {
  return count <= 1 ? `${count} membre` : `${count} membres`;
}

/** One crew of the player: its name, its members, and what they can do with it. */
export function CrewCard({ crew, onLeft }: { crew: Crew; onLeft: (crewId: number) => void }) {
  const [copy, setCopy] = useState<CopyState>('idle');
  const [confirming, setConfirming] = useState(false);
  // After "Annuler", the focus goes back to the button that opened the confirmation.
  const [focusLeave, setFocusLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState<string | null>(null);

  // The "copied" message fades out on its own.
  useEffect(() => {
    if (copy !== 'copied') {
      return;
    }
    const timer = window.setTimeout(() => setCopy('idle'), 2500);
    return () => window.clearTimeout(timer);
  }, [copy]);

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(crew.joinCode);
      setCopy('copied');
    } catch {
      // No clipboard access (blocked, or an insecure origin): the code stays readable above.
      setCopy('failed');
    }
  }

  function cancelLeave() {
    setConfirming(false);
    setFocusLeave(true);
  }

  async function confirmLeave() {
    if (leaving) {
      return;
    }
    setLeaving(true);
    setLeaveError(null);
    try {
      await leaveCrew(crew.id);
      onLeft(crew.id);
    } catch (error) {
      // 404: the player already left, from another tab for instance.
      if (error instanceof ApiError && error.status === 404) {
        onLeft(crew.id);
        return;
      }
      setLeaveError(crewErrorMessage(error));
      setLeaving(false);
    }
  }

  return (
    <Card className="p-4 md:p-5">
      <h2 className="font-display text-2xl text-burgundy">{crew.name}</h2>
      <p className="mt-1 text-sm font-semibold text-ink-soft">{memberCount(crew.members.length)}</p>
      <p className="mt-2">
        {crew.members.map((member) => `${member.firstName} ${member.lastNameInitial}.`).join(', ')}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <p>
          Code : <strong className="font-mono text-lg tracking-widest">{crew.joinCode}</strong>
        </p>
        <Button variant="paper" onClick={copyCode}>
          Copier le code
        </Button>
      </div>
      <p role="status" className="mt-2 min-h-6 text-sm font-semibold">
        {copy === 'copied' && 'Code copié !'}
        {copy === 'failed' && 'Copie impossible : note le code à la main.'}
      </p>

      {confirming ? (
        <div className="mt-2 flex flex-col gap-3">
          <Notice variant="info">
            Quitter « {crew.name} » ? Tes scores déjà faits avec l'équipage restent.
          </Notice>
          {leaveError && (
            <Notice variant="error" role="alert">
              {leaveError}
            </Notice>
          )}
          <div className="flex flex-wrap gap-3">
            <Button variant="danger" onClick={confirmLeave} aria-disabled={leaving}>
              {leaving ? 'Départ…' : "Quitter l'équipage"}
            </Button>
            <Button variant="paper" onClick={cancelLeave} autoFocus>
              Annuler
            </Button>
          </div>
        </div>
      ) : (
        <Button
          variant="danger"
          onClick={() => setConfirming(true)}
          autoFocus={focusLeave}
          className="mt-2"
        >
          Quitter l'équipage
        </Button>
      )}
    </Card>
  );
}
