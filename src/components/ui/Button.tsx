import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'wouter';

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
    /** A page of the same address that the app does not serve, such as the back office. */
    outsideApp?: boolean;
  };

type ButtonProps = ButtonAsButton | ButtonAsLink;

/** Absolute URLs (https:, mailto:…) leave the app, everything else is a route. */
const EXTERNAL_URL = /^[a-z][a-z\d+.-]*:/i;

/**
 * Sticker button. Renders a `<button>`, or a link when `href` is set: a
 * router link for an app route, a plain `<a>` for an absolute URL or a page
 * outside the app, which the browser then loads in full.
 *
 * @example
 * <Button variant="primary">Valider</Button>
 * <Button variant="danger" onClick={handleDelete}>Supprimer</Button>
 * <Button variant="paper" href="/profile">Voir le profil</Button>
 * <Button variant="paper" href="/creator" outsideApp>Espace concepteur</Button>
 */
export function Button({ variant, children, className, ...props }: ButtonProps) {
  const classes = [base, variants[variant], className].filter(Boolean).join(' ');

  if (props.href !== undefined) {
    const { outsideApp, ...linkProps } = props as Omit<ButtonAsLink, keyof CommonProps>;
    if (outsideApp || EXTERNAL_URL.test(linkProps.href)) {
      return (
        <a className={classes} {...linkProps}>
          {children}
        </a>
      );
    }
    return (
      <Link className={classes} {...linkProps}>
        {children}
      </Link>
    );
  }

  const buttonProps = props as Omit<ButtonAsButton, keyof CommonProps>;
  return (
    <button type="button" className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
