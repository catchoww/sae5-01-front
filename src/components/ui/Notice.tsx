import type { HTMLAttributes, ReactNode } from 'react';
import { InfoIcon } from '../icons/InfoIcon';
import { ErrorIcon } from '../icons/ErrorIcon';

const icons = {
  info: InfoIcon,
  error: ErrorIcon,
};

type Variant = keyof typeof icons;

const variantClasses: Record<Variant, string> = {
  info: 'border-ink',
  error: 'border-vermilion shadow-sticker-sm shadow-vermilion',
};

type NoticeProps = {
  variant: Variant;
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>;

/**
 * Notice with a pictogram, for information or an error.
 *
 * @example
 * <Notice variant="info">La chasse reprend depuis le dernier point sauvegardé.</Notice>
 * <Notice variant="error">Adresse ou mot de passe incorrect.</Notice>
 */
export function Notice({ variant, children, className, ...props }: NoticeProps) {
  const Icon = icons[variant];
  const classes = [
    'flex items-start gap-2.5 rounded-field border-3 bg-paper px-3.5 py-3',
    variantClasses[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...props}>
      <Icon className="size-6 shrink-0" />
      <p>{children}</p>
    </div>
  );
}
