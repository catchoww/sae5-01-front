import type { ReactNode } from 'react';
import { Link } from 'wouter';
import seal from '../../assets/illustrations/seal.webp';
import { AppLogo } from './AppLogo';
import { TabBar } from './TabBar';
import { Wave } from './Wave';
import { SoundToggle } from '../ui/SoundToggle';
import { UserIcon } from '../icons/UserIcon';
import { APP_NAME } from '../../brand';
import { useProfile } from '../../auth/useProfile';
import { initials } from '../../lib/exports';

type AppLayoutProps = {
  children: ReactNode;
  /**
   * Phones only: drops the bottom tab bar and the floating sound toggle, for
   * screens that draw their own top row (hunt detail).
   */
  hideTabBarOnPhones?: boolean;
};

/**
 * Frame of every player screen. On phones the tab bar sticks to the bottom;
 * from md: up it moves into a sea header with the logo, the seal counter and
 * the profile badge.
 *
 * @example
 * <AppLayout hideTabBarOnPhones>
 *   <HuntDetailPage />
 * </AppLayout>
 */
export function AppLayout({ children, hideTabBarOnPhones = false }: AppLayoutProps) {
  const profileState = useProfile();
  const profile = profileState.status === 'ready' ? profileState.profile : null;
  // 0 and 1 take the singular in French.
  const singular = profile !== null && profile.sealCount <= 1;
  const sealWord = singular ? 'sceau' : 'sceaux';

  return (
    <div className="relative flex min-h-dvh flex-col surface-paper">
      <header className="relative hidden h-25 surface-sea wave-edge-bottom md:block lg:h-27">
        <div className="relative z-10 flex items-center gap-3.5 px-8 pt-5 lg:gap-4.5 lg:px-20 lg:pt-5.5">
          <Link
            href="/hunts"
            aria-label={`${APP_NAME}, retour aux chasses`}
            className="flex min-h-11 items-center"
          >
            <AppLogo className="h-auto w-37.5 lg:w-52.5" />
          </Link>
          <div className="ml-auto lg:ml-5">
            <TabBar />
          </div>
          <Link
            href="/profile"
            aria-label={
              profile
                ? `${profile.sealCount} ${sealWord} ${singular ? 'gagné' : 'gagnés'}`
                : 'Sceaux gagnés'
            }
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
            {/* Until the profile arrives, a hidden 0 keeps the counter at its size. */}
            <span className={profile ? undefined : 'invisible'}>{profile?.sealCount ?? 0}</span>
            <span className="hidden lg:inline">{sealWord}</span>
          </Link>
          <SoundToggle />
          <Link
            href="/profile"
            aria-label="Mon profil"
            title={profile ? `${profile.firstName} ${profile.lastName}` : undefined}
            className="grid size-12 place-items-center rounded-full border-3 border-ink bg-gold font-display text-lg shadow-sticker-sm"
          >
            {profile && initials(profile.firstName, profile.lastName)}
            {profileState.status === 'error' && <UserIcon className="size-6" />}
          </Link>
        </div>
        <Wave className="absolute inset-x-0 bottom-0 h-5.5 w-full" />
      </header>

      {!hideTabBarOnPhones && (
        <SoundToggle className="absolute top-[calc(env(safe-area-inset-top)+0.75rem)] right-4 z-10 md:hidden" />
      )}

      <main className="flex flex-1 flex-col px-4 pt-11 pb-6 md:px-10 md:pt-7.5 lg:px-20 lg:pt-8.5">
        {children}
      </main>

      {!hideTabBarOnPhones && (
        <div className="sticky bottom-0 z-10 px-4 pb-safe-4.5 md:hidden">
          <TabBar />
        </div>
      )}
    </div>
  );
}
