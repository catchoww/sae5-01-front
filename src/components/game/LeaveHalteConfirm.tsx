import { Button } from '../ui/Button';
import { Notice } from '../ui/Notice';

type LeaveHalteConfirmProps = {
  onCancel: () => void;
  className?: string;
};

/**
 * Confirmation before leaving the halte being played. Leaving does not pause
 * the hunt: the halte's time runs until it is solved, so the player is told
 * before going. The focus starts on « Rester », the harmless answer.
 *
 * @example
 * <LeaveHalteConfirm onCancel={closeConfirm} />
 */
export function LeaveHalteConfirm({ onCancel, className }: LeaveHalteConfirmProps) {
  return (
    <div className={['flex flex-col gap-3', className].filter(Boolean).join(' ')}>
      <Notice variant="info">
        Le chrono continue tant que la halte est ouverte. Tu pourras la reprendre depuis Mes
        chasses.
      </Notice>
      <div className="flex flex-col gap-3 md:flex-row">
        <Button variant="primary" href="/my-hunts" className="md:flex-1">
          Quitter
        </Button>
        <Button variant="paper" onClick={onCancel} autoFocus className="md:flex-1">
          Rester
        </Button>
      </div>
    </div>
  );
}
