import { useState } from 'react';
import { ApiError } from '../../api/client';
import { leaveCrew } from '../../api/crews';
import type { Crew } from '../../types/exports';
import { LogoutIcon } from '../icons/LogoutIcon';
import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';
import { crewErrorMessage } from './crewErrorMessage';

type LeaveCrewProps = {
  crew: Crew;
  onLeft: (crewId: number) => void;
  className?: string;
};

/**
 * « Quitter l'équipage », confirmed in place: a notice and the two buttons
 * take its spot, on a row of their own.
 *
 * @example
 * <LeaveCrew crew={crew} onLeft={removeCrew} />
 */
export function LeaveCrew({ crew, onLeft, className }: LeaveCrewProps) {
  const [confirming, setConfirming] = useState(false);
  // After "Annuler", the focus goes back to the button that opened the confirmation.
  const [focusLeave, setFocusLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [leaveError, setLeaveError] = useState<string | null>(null);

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

  if (!confirming) {
    return (
      <div className={className}>
        <Button
          variant="danger"
          onClick={() => setConfirming(true)}
          autoFocus={focusLeave}
          className="w-fit"
        >
          <LogoutIcon className="size-5" />
          Quitter l'équipage
        </Button>
      </div>
    );
  }

  return (
    <div className={['flex basis-full flex-col gap-3', className].filter(Boolean).join(' ')}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Notice variant="info" className="md:flex-1">
          Quitter « {crew.name} » ? Tes scores déjà faits avec l'équipage restent.
        </Notice>
        <div className="flex flex-wrap gap-3">
          <Button variant="danger" onClick={confirmLeave} aria-disabled={leaving} className="grow">
            {leaving ? 'Départ…' : "Quitter l'équipage"}
          </Button>
          <Button variant="paper" onClick={cancelLeave} autoFocus className="grow">
            Annuler
          </Button>
        </div>
      </div>
      {leaveError && (
        <Notice variant="error" role="alert">
          {leaveError}
        </Notice>
      )}
    </div>
  );
}
