import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { Link } from 'wouter';

type CommonProps = {
  children: ReactNode;
  'aria-label': string;
  className?: string;
};

type IconButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> & {
    href?: undefined;
    /** React 19 passes it as a prop: the caller can move the focus back to the button. */
    ref?: Ref<HTMLButtonElement>;
  };

type IconButtonAsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'aria-label' | 'href'> & {
    href: string;
  };

type IconButtonProps = IconButtonAsButton | IconButtonAsLink;

/**
 * Round 44px icon-only button. Renders a `<button>`, or a router link when
 * `href` is set. aria-label is required since there is no visible text.
 *
 * @example
 * <IconButton aria-label="Recentrer la carte" onClick={recenter}>
 *   <RecenterIcon />
 * </IconButton>
 * <IconButton aria-label="Retour à l'accueil" href="/">
 *   <BackIcon />
 * </IconButton>
 */
export function IconButton({ children, className, ...props }: IconButtonProps) {
  const classes = [
    'grid size-11 shrink-0 place-items-center rounded-full border-3 border-ink bg-paper shadow-sticker-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-sticker-xs',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (props.href !== undefined) {
    const linkProps = props as Omit<IconButtonAsLink, 'children' | 'className'>;
    return (
      <Link className={classes} {...linkProps}>
        {children}
      </Link>
    );
  }

  const buttonProps = props as Omit<IconButtonAsButton, 'children' | 'className'>;
  return (
    <button type="button" className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
