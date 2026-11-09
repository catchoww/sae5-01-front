import type { CSSProperties } from 'react';
import { Link, useLocation } from 'wouter';
import { CompassIcon } from '../icons/CompassIcon';
import { MapIcon } from '../icons/MapIcon';
import { UserIcon } from '../icons/UserIcon';

const tabs = [
  { href: '/hunts', label: 'Chasses', Icon: CompassIcon },
  { href: '/my-hunts', label: 'Mes chasses', Icon: MapIcon },
  { href: '/profile', label: 'Profil', Icon: UserIcon },
];

const inkFocusRing = { '--focus-ring': 'var(--color-ink)' } as CSSProperties;

const tabBase =
  'flex flex-1 flex-col items-center gap-0.5 rounded-tab border-2 py-1.75 text-xs md:min-h-11 md:flex-none md:flex-row md:gap-2 md:px-3 md:py-2 md:text-sm';
const tabActive = 'border-ink bg-gold font-bold';
const tabInactive = 'border-transparent font-medium';

/**
 * Main player navigation: a full-width bar with stacked tabs on phones, a
 * compact horizontal bar from md: up. Where it sits is up to the layout.
 */
export function TabBar() {
  const [location] = useLocation();

  return (
    <nav
      aria-label="Navigation principale"
      className="flex rounded-card border-3 border-ink bg-paper p-1.5 shadow-sticker md:gap-1.5"
      style={inkFocusRing}
    >
      {tabs.map(({ href, label, Icon }) => {
        const active = location === href || location.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`${tabBase} ${active ? tabActive : tabInactive}`}
          >
            <Icon className="size-5.5 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
