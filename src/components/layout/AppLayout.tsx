import type { ReactNode } from 'react';
import { Link } from 'wouter';
import seal from '../../assets/illustrations/seal.webp';
import { RibbonLogo } from './RibbonLogo';
import { TabBar } from './TabBar';
import { Wave } from './Wave';
import { SoundToggle } from '../ui/SoundToggle';
import { APP_NAME } from '../../brand';

const placeholderPlayer = { initials: 'ES', seals: 3 };

/**
 * Frame of every player screen. On phones the tab bar sticks to the bottom;
 * from md: up it moves into a sea header with the logo, the seal counter and
 * the profile badge.
 */
export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col surface-paper">
      <header className="relative hidden h-25 surface-sea md:block lg:h-27">
        <div className="relative z-10 flex items-center gap-3.5 px-8 pt-5 lg:gap-4.5 lg:px-20 lg:pt-5.5">
          <Link
            href="/hunts"
            aria-label={`${APP_NAME}, retour aux chasses`}
            className="flex min-h-11 items-center"
          >
            <RibbonLogo className="h-auto w-37.5 lg:w-52.5" />
          </Link>
          <div className="ml-auto lg:ml-5">
            <TabBar />
          </div>
          <Link
            href="/profile"
            aria-label={`${placeholderPlayer.seals} sceaux gagnés`}
            className="flex items-center gap-1.75 rounded-field border-3 border-ink bg-paper px-2.75 py-1.75 text-sm font-bold shadow-sticker-sm lg:ml-auto"
          >
            <img
              src={seal}
              alt=""
              width={26}
              height={26}
              draggable={false}
              className="size-6.5 select-none"
            />
            {placeholderPlayer.seals}
            <span className="hidden lg:inline">sceaux</span>
          </Link>
          <SoundToggle />
          <Link
            href="/profile"
            aria-label="Mon profil"
            className="grid size-12 place-items-center rounded-full border-3 border-ink bg-gold font-display text-lg shadow-sticker-sm"
          >
            {placeholderPlayer.initials}
          </Link>
        </div>
        <Wave className="absolute inset-x-0 -bottom-px h-5.5 w-full" />
      </header>

      <SoundToggle className="absolute top-[calc(env(safe-area-inset-top)+0.75rem)] right-4 z-10 md:hidden" />

      <main className="flex-1 px-4 pt-11 pb-6 md:px-10 md:pt-7.5 lg:px-20 lg:pt-8.5">
        {children}
      </main>

      <div className="sticky bottom-0 z-10 px-4 pb-safe-4.5 md:hidden">
        <TabBar />
      </div>
    </div>
  );
}
