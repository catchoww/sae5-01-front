import type { ReactNode } from 'react';

type SlotProps = {
  children?: ReactNode;
  label?: string;
  className?: string;
};

export function Slot({ children, label, className = '' }: SlotProps) {
  const size = 'grid size-11 shrink-0 place-items-center rounded-full';
  if (children) {
    return (
      <span
        role={label ? 'img' : undefined}
        aria-label={label}
        className={`${size} border-2 border-ink bg-paper shadow-[2px_2px_0_var(--color-ink)] ${className}`}
      >
        <span className="grid size-7 place-items-center *:max-h-full *:max-w-full">
          {children}
        </span>
      </span>
    );
  }
  return (
    <span
      role="img"
      aria-label={label ?? 'Emplacement vide'}
      className={`${size} border-2 border-dashed border-ink/32 ${className}`}
    />
  );
}
