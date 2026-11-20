import { useEffect, useId, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { fetchLeaderboard } from '../api/leaderboard';
import { fetchMyParticipations } from '../api/participations';
import { signOut } from '../auth/session';
import { useProfile } from '../auth/useProfile';
import { useSession } from '../auth/useSession';
import { APP_NAME } from '../brand';
import { Seal } from '../components/game/Seal';
import { BackIcon } from '../components/icons/BackIcon';
import { FlagIcon } from '../components/icons/FlagIcon';
import { LogoutIcon } from '../components/icons/LogoutIcon';
import { PencilIcon } from '../components/icons/PencilIcon';
import { UserIcon } from '../components/icons/UserIcon';
import { Wave } from '../components/layout/Wave';
import { ProfileForm } from '../components/profile/ProfileForm';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Notice } from '../components/ui/Notice';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { initials, sealLetter } from '../lib/exports';
import type { HuntLeaderboard, MyParticipation } from '../types/exports';

type HuntsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; participations: MyParticipation[] };

const CREATOR_URL = import.meta.env.VITE_CREATOR_URL;

const MIN_SEAL_SLOTS = 8;

const designerHint = 'crée ta première chasse, et tu deviens concepteur !';

const row =
  'flex min-h-12 w-full items-center gap-3 rounded-field border-3 bg-paper px-4 text-left text-base font-bold';

/** "1:32" for 1 h 32 min: the time spent hunting reads in hours, not seconds. */
function formatHours(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

/**
 * The running riddle is not solved yet, the last one of a paused hunt is.
 * Capped at the hunt's riddles: `currentRiddleNumber` is the riddle's
 * `orderInHunt`, which does not always count from 1.
 */
function solvedRiddles(participation: MyParticipation): number {
  const { status, currentRiddleNumber, totalRiddles } = participation;
  if (status === 'finished') {
    return totalRiddles;
  }
  const solved = status === 'paused' ? currentRiddleNumber : currentRiddleNumber - 1;
  return Math.min(Math.max(solved, 0), totalRiddles);
}

/**
 * The player's place among the players only: `rank` counts the crews too, so
 * a faster crew would push the player down one place.
 */
function individualRank(leaderboard: HuntLeaderboard): number | null {
  const own = leaderboard.lines.find((line) => line.kind === 'player' && line.mine);
  if (!own) {
    return null;
  }
  const above = leaderboard.lines.filter((line) => line.rank < own.rank);
  // Below the top 10 the lines in between are not sent: keep the back's rank,
  // never better than the real one.
  if (above.length < own.rank - 1) {
    return own.rank;
  }
  return above.filter((line) => line.kind === 'player').length + 1;
}

/**
 * The player's individual place in each hunt they finished, the best one kept.
 * A leaderboard that fails (an archived hunt, ...) is left out of the best rank.
 */
async function bestRankOf(
  participations: MyParticipation[],
  signal: AbortSignal,
): Promise<number | null> {
  const results = await Promise.allSettled(
    participations.map((participation) => fetchLeaderboard(participation.treasureHunt.id, signal)),
  );
  const ranks = results
    .map((result) => (result.status === 'fulfilled' ? individualRank(result.value) : null))
    .filter((rank): rank is number => rank !== null);
  return ranks.length > 0 ? Math.min(...ranks) : null;
}

/**
 * The player and the seals they won. On phones the sea header runs to the
 * screen edges; from md: it becomes a card with the stats inside, and from
 * lg: the seals move to a second column.
 *
 * Until the API answers, and if it fails, the counters stay at 0 and no seal
 * is shown.
 */
export function ProfilePage() {
  const [, navigate] = useLocation();
  const session = useSession();
  const isDesigner = session?.roles.includes('ROLE_CREATOR') ?? false;
  const creatorHintId = useId();
  const infoFormId = useId();
  const [editingInfo, setEditingInfo] = useState(false);
  const profileState = useProfile();
  const isTablet = useMediaQuery('(min-width: 48rem)');
  const [hunts, setHunts] = useState<HuntsState>({ status: 'loading' });
  const [bestRank, setBestRank] = useState<number | null>(null);
  const profile = profileState.status === 'ready' ? profileState.profile : null;

  useEffect(() => {
    const controller = new AbortController();
    fetchMyParticipations(controller.signal)
      .then(async (participations) => {
        setHunts({ status: 'ready', participations });
        const finished = participations.filter(({ status }) => status === 'finished');
        // The rank never takes the participations down with it, even on a malformed answer.
        const rank = await bestRankOf(finished, controller.signal).catch(() => null);
        if (!controller.signal.aborted) {
          setBestRank(rank);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHunts({ status: 'error' });
        }
      });
    return () => controller.abort();
  }, []);

  const participations = hunts.status === 'ready' ? hunts.participations : [];
  const finished = participations.filter(({ status }) => status === 'finished');
  const toFinish = participations.filter(
    ({ status }) => status !== 'finished' && status !== 'abandoned',
  ).length;
  // Whole rows of 4, and never fewer than the two rows of the mockup.
  const slots = Math.max(MIN_SEAL_SLOTS, Math.ceil((finished.length + toFinish) / 4) * 4);
  const sealCount = profile?.sealCount ?? 0;
  // A seal per finished hunt: the header and the seal counter read the same number.
  const finishedLabel =
    sealCount > 1 ? `${sealCount} chasses terminées` : `${sealCount} chasse terminée`;

  let haltes = 0;
  let seconds = 0;
  for (const participation of participations) {
    haltes += solvedRiddles(participation);
    // Only finished hunts count, as for the leaderboard: an abandoned one never stops its clock.
    if (participation.status === 'finished') {
      seconds += participation.elapsedSeconds;
    }
  }

  let rankLabel: ReactNode = (
    <>
      <span aria-hidden="true">—</span>
      <span className="sr-only">aucun</span>
    </>
  );
  if (bestRank !== null) {
    rankLabel = bestRank === 1 ? '1er' : `${bestRank}e`;
  }
  const emptySlots = slots - finished.length;

  const stats = [
    { value: haltes, label: 'haltes' },
    { value: rankLabel, label: 'meilleur rang' },
    { value: formatHours(seconds), label: 'de chasse' },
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
        <header className="relative flex items-center gap-3.5 surface-sea wave-edge-bottom px-4 pt-[calc(env(safe-area-inset-top)+3rem)] pr-16 pb-12 md:gap-5 md:px-6 md:pt-8 md:pb-13">
          <span
            aria-hidden="true"
            className="grid size-18.5 shrink-0 place-items-center rounded-full border-3 border-ink bg-gold font-display text-3xl shadow-sticker md:size-23 md:text-4xl"
          >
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
          <Wave className="absolute inset-x-0 bottom-0 h-5.5 w-full" />
        </header>

        <ul
          aria-busy={hunts.status === 'loading'}
          className="mt-5.5 flex gap-2.5 px-4 md:mt-2.5 md:gap-3.5 md:pb-4"
        >
          {stats.map(({ value, label }) => (
            <li key={label} className="flex-1">
              <Card flat className="flex flex-col items-center px-1 py-2 text-center md:py-2.5">
                <span className="font-display text-[22px] leading-none text-burgundy md:text-[26px]">
                  {value}
                </span>
                <span className="text-[13px] leading-tight font-bold text-ink-soft md:text-sm">
                  {label}
                </span>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="seals-title"
        className="mt-5 px-4 md:mt-8 md:px-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0"
      >
        <div className="flex items-center gap-3">
          <h2 id="seals-title" className="text-label text-ink-soft uppercase">
            Mes sceaux
          </h2>
          <span aria-hidden="true" className="h-0.5 flex-1 rounded-full bg-ink/25" />
          <p className="text-sm font-bold text-burgundy tabular-nums">
            <span className="sr-only">Sceaux gagnés : </span>
            {sealCount}
          </p>
        </div>
        {hunts.status === 'error' && (
          <Notice variant="error" role="alert" className="mt-3">
            Impossible de charger tes chasses. Vérifie ta connexion et réessaie.
          </Notice>
        )}
        <Card className="mt-3 p-4 md:p-6">
          <ul className="grid grid-cols-4 gap-y-3 md:gap-y-4 lg:gap-y-6">
            {finished.map((participation) => (
              <li key={participation.id} className="flex flex-col items-center gap-1.5">
                <Seal
                  size={isTablet ? 84 : 56}
                  letter={sealLetter(participation.treasureHunt.name)}
                />
                <span className="sr-only text-center text-[15px] font-bold md:not-sr-only md:line-clamp-2">
                  {participation.treasureHunt.name}
                </span>
              </li>
            ))}
            {Array.from({ length: emptySlots }, (_, index) => (
              <li key={index} aria-hidden="true" className="flex flex-col items-center gap-1.5">
                <Seal size={isTablet ? 68 : 46} empty className="m-1.25 md:m-2" />
                <span className="hidden text-center text-[15px] font-semibold text-ink-faint md:block">
                  à gagner
                </span>
              </li>
            ))}
          </ul>
          {/* Read once, instead of "à gagner" on every empty slot. */}
          {emptySlots > 0 && (
            <p className="sr-only">
              {emptySlots > 1 ? `${emptySlots} emplacements à gagner` : '1 emplacement à gagner'}
            </p>
          )}
        </Card>
        {/* Under the seals from lg: up; on smaller screens it closes the page instead. */}
        <p className="mt-8 hidden font-hand text-xl text-sea lg:block">{designerHint}</p>
      </section>

      <div className="mt-6 flex flex-col gap-3 px-4 md:mt-8 md:px-0 lg:col-start-1 lg:row-start-2 lg:mt-0">
        <Link href="/crews" className={`${row} border-ink`}>
          <FlagIcon className="size-5.5 shrink-0" />
          Mes équipages
          <BackIcon className="ml-auto size-5 shrink-0 rotate-180" />
        </Link>
        <button
          type="button"
          aria-expanded={editingInfo}
          aria-controls={editingInfo ? infoFormId : undefined}
          onClick={() => setEditingInfo(!editingInfo)}
          className={`${row} border-ink`}
        >
          <PencilIcon className="size-5.5 shrink-0" />
          Mes informations
          <BackIcon
            className={`ml-auto size-5 shrink-0 ${editingInfo ? '-rotate-90' : 'rotate-180'}`}
          />
        </button>
        {editingInfo && profile && <ProfileForm id={infoFormId} profile={profile} />}
        {editingInfo && profileState.status === 'error' && (
          <Notice variant="error" role="alert" id={infoFormId}>
            Impossible de charger ton profil. Vérifie ta connexion et réessaie.
          </Notice>
        )}
        <div className="flex flex-col gap-1.5">
          <Button variant="paper" href={CREATOR_URL} outsideApp aria-describedby={creatorHintId}>
            {isDesigner ? 'Espace concepteur' : 'Créer une chasse'}
          </Button>
          <p id={creatorHintId} className="text-sm text-ink-soft">
            L’espace concepteur te redemande de te connecter, avec la même adresse et le même mot de
            passe.
          </p>
        </div>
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
