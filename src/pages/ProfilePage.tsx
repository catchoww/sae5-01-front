import { Link, useLocation } from 'wouter';
import { signOut } from '../auth/session';
import { useProfile } from '../auth/useProfile';
import { APP_NAME } from '../brand';
import { Seal } from '../components/game/Seal';
import { BackIcon } from '../components/icons/BackIcon';
import { FlagIcon } from '../components/icons/FlagIcon';
import { LogoutIcon } from '../components/icons/LogoutIcon';
import { PencilIcon } from '../components/icons/PencilIcon';
import { UserIcon } from '../components/icons/UserIcon';
import { Wave } from '../components/layout/Wave';
import { Card } from '../components/ui/Card';
import { finishResults, hunts, participations, riddleProgress } from '../data/sample';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { initials, participationProgress, sealLetter } from '../lib/exports';

const designerHint = 'crée ta première chasse, et tu deviens concepteur !';

const row =
  'flex min-h-12 w-full items-center gap-3 rounded-field border-3 bg-paper px-4 text-left text-base font-bold';

/** "1:32" for 1 h 32 min: the time spent hunting reads in hours, not seconds. */
function formatHours(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

/**
 * The player and the seals they won. On phones the sea header runs to the
 * screen edges; from md: it becomes a card with the stats inside, and from
 * lg: the seals move to a second column.
 *
 * The hunts and their results still come from the sample data, only the
 * name comes from GET /api/me.
 */
export function ProfilePage() {
  const [, navigate] = useLocation();
  const profileState = useProfile();
  const isTablet = useMediaQuery('(min-width: 48rem)');
  const profile = profileState.status === 'ready' ? profileState.profile : null;

  const finished = participations.filter((participation) => participation.status === 'finished');
  const wonHuntIds = new Set(finished.map((participation) => participation.huntId));
  const seals = hunts
    .filter((hunt) => hunt.status === 'published')
    .toSorted((a, b) => Number(wonHuntIds.has(b.id)) - Number(wonHuntIds.has(a.id)));

  let haltes = 0;
  let huntingSeconds = 0;
  for (const participation of participations) {
    if (participation.status === 'finished') {
      haltes += hunts.find((hunt) => hunt.id === participation.huntId)?.stats.riddlesCount ?? 0;
      huntingSeconds += participation.totalTimeSeconds ?? 0;
    } else {
      const progress = participationProgress(participation, riddleProgress);
      haltes += progress.solved;
      huntingSeconds += progress.elapsedSeconds;
    }
  }
  const ranks = finished.flatMap((participation) => finishResults[participation.id]?.rank ?? []);
  const bestRank = ranks.length > 0 ? `${Math.min(...ranks)}e` : '—';
  const finishedLabel =
    finished.length > 1
      ? `${finished.length} chasses terminées`
      : `${finished.length} chasse terminée`;

  const stats = [
    { value: haltes, label: 'haltes' },
    { value: bestRank, label: 'meilleur rang' },
    { value: formatHours(huntingSeconds), label: 'de chasse' },
  ];

  function handleSignOut() {
    // Leave the protected pages first, otherwise the guard would add ?next=/profile.
    navigate('/login', { replace: true });
    signOut();
  }

  return (
    <div className="-mx-4 -mt-11 md:mx-0 md:mt-0 lg:grid lg:grid-cols-[26.25rem_1fr] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-12 lg:gap-y-4">
      <title>{`Profil · ${APP_NAME}`}</title>

      <section
        aria-label="Ton profil"
        className="md:overflow-hidden md:rounded-card md:border-3 md:border-ink md:bg-cream md:shadow-sticker"
      >
        <header className="relative flex items-center gap-3.5 surface-sea px-4 pt-[calc(env(safe-area-inset-top)+3rem)] pr-16 pb-12 md:gap-5 md:px-6 md:pt-8 md:pb-13">
          <span className="grid size-18.5 shrink-0 place-items-center rounded-full border-3 border-ink bg-gold font-display text-3xl shadow-sticker md:size-23 md:text-4xl">
            {profile && initials(profile.firstName, profile.lastName)}
            {profileState.status === 'error' && <UserIcon className="size-9" />}
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h1 className="font-display text-[26px] leading-tight text-paper text-shadow-[2px_2px_0_var(--color-ink)] md:text-4xl">
              {profile ? `${profile.firstName} ${profile.lastName}` : 'Profil'}
            </h1>
            <p className="text-[15px] font-semibold text-foam md:text-lg">
              Joueur · {finishedLabel}
            </p>
          </div>
          <Wave className="absolute inset-x-0 -bottom-px h-5.5 w-full" />
        </header>

        <ul className="mt-5.5 flex gap-2.5 px-4 md:mt-2.5 md:gap-3.5 md:pb-4">
          {stats.map(({ value, label }) => (
            <li key={label} className="flex-1">
              <Card flat className="flex flex-col items-center px-1 py-2 text-center md:py-2.5">
                <span className="font-display text-[22px] leading-tight text-burgundy md:text-[26px]">
                  {value}
                </span>
                <span className="text-[13px] font-bold text-ink-soft md:text-sm">{label}</span>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="seals-title"
        className="mt-6 px-4 md:mt-8 md:px-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0"
      >
        <div className="flex items-center gap-3">
          <h2 id="seals-title" className="text-label text-ink-soft uppercase">
            Mes sceaux
          </h2>
          <span aria-hidden="true" className="h-0.5 flex-1 rounded-full bg-ink/25" />
          <p className="text-sm font-bold text-burgundy tabular-nums">
            <span className="sr-only">Sceaux gagnés : </span>
            {finished.length}
          </p>
        </div>
        <Card className="mt-3 p-4 md:p-6">
          <ul className="grid grid-cols-4 gap-y-3 md:gap-y-6">
            {seals.map((hunt) => {
              const won = wonHuntIds.has(hunt.id);
              return (
                <li key={hunt.id} className="flex flex-col items-center gap-1.5">
                  {won ? (
                    <Seal size={isTablet ? 84 : 56} letter={sealLetter(hunt.name)} />
                  ) : (
                    <Seal size={isTablet ? 68 : 46} empty className="m-1.25 md:m-2" />
                  )}
                  <span
                    className={`sr-only text-center text-[15px] md:not-sr-only ${won ? 'font-bold' : 'font-semibold text-ink-faint'}`}
                  >
                    {won ? hunt.shortTitle : 'à gagner'}
                  </span>
                </li>
              );
            })}
          </ul>
        </Card>
        {/* Under the seals from lg: up; on smaller screens it closes the page instead. */}
        <p className="mt-5 hidden font-hand text-xl text-sea lg:block">{designerHint}</p>
      </section>

      <div className="mt-6 flex flex-col gap-3 px-4 md:mt-8 md:px-0 lg:col-start-1 lg:row-start-2 lg:mt-0">
        <Link href="/crews" className={`${row} border-ink`}>
          <FlagIcon className="size-5.5 shrink-0" />
          Mes équipages
          <BackIcon className="ml-auto size-5 shrink-0 rotate-180" />
        </Link>
        <button type="button" className={`${row} border-ink`}>
          <PencilIcon className="size-5.5 shrink-0" />
          Mes informations
          <BackIcon className="ml-auto size-5 shrink-0 rotate-180" />
        </button>
        <button
          type="button"
          onClick={handleSignOut}
          className={`${row} border-vermilion text-vermilion [--focus-ring:var(--color-vermilion)]`}
        >
          <LogoutIcon className="size-5.5 shrink-0" />
          Se déconnecter
        </button>
      </div>

      <p className="mt-5 px-4 text-center font-hand text-xl text-sea md:mt-6 md:px-0 lg:hidden">
        {designerHint}
      </p>
    </div>
  );
}
