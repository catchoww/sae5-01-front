import { Link } from 'wouter';
import { BackIcon } from '../icons/BackIcon';
import { IconButton } from '../ui/IconButton';

type BackLinkProps = {
  href: string;
  children: string;
};

/**
 * Way back to a list. A round button on phones, a text link with a chevron
 * from md: up. Only the one that is shown reaches the accessibility tree.
 *
 * @example
 * <BackLink href="/hunts">Toutes les chasses</BackLink>
 */
export function BackLink({ href, children }: BackLinkProps) {
  return (
    <>
      <IconButton href={href} aria-label={`Retour : ${children}`} className="md:hidden">
        <BackIcon className="size-6" />
      </IconButton>
      <Link
        href={href}
        className="hidden min-h-11 items-center gap-1.5 text-base font-semibold md:inline-flex"
      >
        <BackIcon className="size-4" />
        {children}
      </Link>
    </>
  );
}
