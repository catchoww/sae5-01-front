import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

const base =
  'flex min-h-12.5 items-center justify-center gap-2 rounded-button border-3 px-4.5 text-lg font-semibold shadow-sticker active:translate-x-0.5 active:translate-y-0.5 active:shadow-sticker-xs';

const variants = {
  primary: 'border-ink bg-vermilion text-paper',
  gold: 'border-ink bg-gold text-ink',
  paper: 'border-ink bg-paper text-ink',
  sea: 'border-ink bg-sea text-paper',
  danger: 'border-vermilion bg-paper text-vermilion shadow-vermilion',
} as const;

type Variant = keyof typeof variants;

type CommonProps = {
  variant: Variant;
  children: ReactNode;
  className?: string;
};

type ButtonAsButton = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = CommonProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

type ButtonProps = ButtonAsButton | ButtonAsLink;

/**
 * Sticker button. Renders a `<button>`, or an `<a>` when `href` is set.
 *
 * @example
 * <Button variant="primary">Valider</Button>
 * <Button variant="danger" onClick={handleDelete}>Supprimer</Button>
 * <Button variant="paper" href="/profil">Voir le profil</Button>
 */
export function Button({ variant, children, className, ...props }: ButtonProps) {
  const classes = [base, variants[variant], className].filter(Boolean).join(' ');

  if (props.href !== undefined) {
    const linkProps = props as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a className={classes} {...linkProps}>
        {children}
      </a>
    );
  }

  const buttonProps = props as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button type="button" className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
