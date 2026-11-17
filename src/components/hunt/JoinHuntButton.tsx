import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '../ui/Button';
import { JoinHuntForm } from './JoinHuntForm';

type JoinHuntButtonProps = {
  huntId: number;
  className?: string;
};

/**
 * « Embarquer » on the hunt detail. Opens a modal dialog to pick alone or a
 * crew: the focus stays inside, Escape closes it and the focus goes back to
 * the button. A bottom sheet on phones, centered from md: up.
 *
 * @example
 * <JoinHuntButton huntId={hunt.id} className="flex-1" />
 */
export function JoinHuntButton({ huntId, className }: JoinHuntButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) {
      return;
    }
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>('input:checked')?.focus();
  }, [open]);

  function openDialog() {
    openerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setOpen(true);
  }

  function handleClose() {
    setOpen(false);
    openerRef.current?.focus();
  }

  return (
    <div className={className}>
      <Button variant="primary" onClick={openDialog} aria-haspopup="dialog" className="w-full">
        Embarquer pour cette chasse !
      </Button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={handleClose}
        className="mx-auto mt-auto mb-0 w-full max-w-none overflow-y-auto rounded-t-card border-3 border-b-0 border-ink bg-sand p-4 pb-safe-4 text-ink shadow-sticker backdrop:bg-abyss/60 md:m-auto md:max-w-lg md:rounded-card md:border-b-3 md:p-6"
      >
        {open && (
          <JoinHuntForm
            huntId={huntId}
            titleId={titleId}
            onCancel={() => dialogRef.current?.close()}
          />
        )}
      </dialog>
    </div>
  );
}
