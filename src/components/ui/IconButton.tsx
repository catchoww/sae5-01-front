import type { ButtonHTMLAttributes, ReactNode } from 'react';

type IconButtonProps = {
  children: ReactNode;
  'aria-label': string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'>;

/**
 * Round 44px icon-only button. aria-label is required since there is no visible text.
 *
 * @example
 * <IconButton aria-label="Recentrer la carte" onClick={recenter}>
 *   <RecenterIcon />
 * </IconButton>
 */
export function IconButton({ children, className, ...props }: IconButtonProps) {
  const classes = [
    'grid size-11 shrink-0 place-items-center rounded-full border-3 border-ink bg-paper shadow-sticker-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-sticker-xs',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
