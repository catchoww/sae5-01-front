import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { fetchHunts } from '../api/hunts';
import { fetchMyParticipations } from '../api/participations';
import sealImg from '../assets/illustrations/seal.webp';
import shipImg from '../assets/illustrations/ship.webp';
import { useProfile } from '../auth/useProfile';
import { APP_NAME } from '../brand';
import { WonObject } from '../components/game/Bag';
import { Chip } from '../components/game/Chip';
import { Difficulty } from '../components/game/Difficulty';
import { PageTitle } from '../components/game/PageTitle';
import { SegmentedProgress } from '../components/game/SegmentedProgress';
import { BackIcon } from '../components/icons/BackIcon';
import { Shore } from '../components/layout/Shore';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Notice';
import { Tag } from '../components/ui/Tag';
import { difficultyLevel, formatDuration, huntEmblem } from '../lib/exports';
import type { MyParticipation, PublishedHunt } from '../types/exports';

const caveatLine = 'choisis, et file !';

const joinedTags = {
  registered: { label: 'à commencer', tone: 'sea' },
  in_progress: { label: 'en cours', tone: 'sea' },
  paused: { label: 'en cours', tone: 'sea' },
  finished: { label: 'terminée', tone: 'paper' },
  abandoned: { label: 'abandonnée', tone: 'paper' },
} as const;

function plural(count: number, word: string): string {
  return `${count} ${word}${count > 1 ? 's' : ''}`;
}

function Emblem({ src, className }: { src: string; className: string }) {
  return (
    <img
      src={src}
      alt=""
      width={128}
      height={128}
      draggable={false}
      className={`shrink-0 rounded-full select-none ${className}`}
    />
  );
}

/**
 * Seals won, on phones only: from md: up, the header of the layout shows them.
 * Until the profile arrives, the count stays invisible but keeps the chip at its size.
 */
function SealCounter() {
  const profileState = useProfile();
  const profile = profileState.status === 'ready' ? profileState.profile : null;
  const count = profile?.sealCount ?? 0;
  const word = count <= 1 ? 'sceau' : 'sceaux';

  return (
    <Chip
      href="/profile"
      aria-label={profile ? `${count} ${word} ${count <= 1 ? 'gagné' : 'gagnés'}` : 'Sceaux gagnés'}
      className="shrink-0 self-end md:hidden"
    >
      <img
        src={sealImg}
        alt=""
        width={26}
        height={26}
        draggable={false}
        className="size-6.5 select-none"
      />
      <span className={profile ? undefined : 'invisible'}>
        {count} {word}
      </span>
    </Chip>
  );
}

type ResumeCardProps = {
  participation: MyParticipation;
  /** Illustration of the hunt's emblem: the participation does not send its key. */
  emblem: string;
};

/**
 * The hunt in progress. On phones the whole card leads to the ready screen;
 * from md: a « Reprendre » button does, and from lg: the objects won show too.
 */
function ResumeCard({ participation, emblem }: ResumeCardProps) {
  const { treasureHunt: hunt, totalRiddles: total } = participation;
  // Never past the last halte, even when the API's number runs ahead of the count.
  const stepCurrent = Math.min(participation.currentRiddleNumber, total);
  // The halte unlocked last may still be running: only the ones before it are surely solved.
  const solved = Math.max(stepCurrent - 1, 0);
  const paused = participation.status === 'paused' ? ' · en pause' : '';
  const summary =
    stepCurrent > 0
      ? `Halte ${stepCurrent} sur ${total} · ${formatDuration(participation.elapsedSeconds)}${paused}`
      : `${plural(total, 'halte')} · pas encore commencée`;
  const href = `/hunts/${hunt.id}/ready`;

  return (
    <>
      <Link
        href={href}
        className="flex flex-col gap-3.5 rounded-card border-3 border-ink bg-gold p-3.5 shadow-sticker md:hidden"
      >
        <span className="flex items-center gap-3">
          <Emblem src={emblem} className="size-12" />
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-display text-lg leading-tight">{hunt.name}</span>
            <span className="text-[13px] font-semibold">{summary}</span>
          </span>
          <BackIcon className="size-6 shrink-0 rotate-180" />
        </span>
        <SegmentedProgress total={total} current={stepCurrent} />
      </Link>

      <article className="hidden items-center gap-5 rounded-card border-3 border-ink bg-gold px-5 py-4 shadow-sticker md:flex">
        <Emblem src={emblem} className="size-16" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="font-display text-2xl leading-tight">{hunt.name}</h3>
          <p className="text-sm font-semibold">{summary}</p>
          <SegmentedProgress total={total} current={stepCurrent} className="mt-1.5 max-w-md" />
        </div>
        {solved > 0 && (
          <div className="hidden shrink-0 gap-2 lg:flex">
            {Array.from({ length: solved }, (_, index) => (
              <WonObject key={index + 1} halte={index + 1} />
            ))}
          </div>
        )}
        <Button variant="paper" href={href} className="shrink-0">
          Reprendre
          <BackIcon className="size-5 rotate-180" />
        </Button>
      </article>
    </>
  );
}

/**
 * An open hunt: a row on phones and tablets, a card of the grid from lg: up.
 * A tag under the details tells the hunts the player already joined.
 */
function OpenHuntCard({ hunt }: { hunt: PublishedHunt }) {
  const joined = hunt.participationStatus ? joinedTags[hunt.participationStatus] : null;
  const level = difficultyLevel(hunt.difficulty);
  // The hunts created before the back had an area send it empty: its part stays out.
  const details = [
    plural(hunt.stats.riddlesCount, 'halte'),
    hunt.area,
    plural(hunt.stats.players, 'joueur'),
  ]
    .filter((part) => part !== '')
    .join(' · ');

  return (
    <Link
      href={`/hunts/${hunt.id}`}
      className="flex h-full items-center gap-3 rounded-card border-3 border-ink bg-paper px-3.5 py-3 shadow-sticker md:gap-4 md:px-4 md:py-3.5 lg:flex-col lg:items-stretch lg:p-5"
    >
      <span className="flex shrink-0 items-start justify-between">
        <Emblem src={huntEmblem(hunt.emblem)} className="size-12 md:size-14 lg:size-16" />
        <span className="hidden lg:block">
          <Difficulty level={level} />
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-display text-[17px] leading-tight md:text-lg lg:text-xl">
          {hunt.name}
        </span>
        <span className="text-xs text-ink-soft md:text-sm">{details}</span>
        {joined && (
          <Tag tone={joined.tone} className="mt-0.5 self-start">
            {joined.label}
          </Tag>
        )}
        <span className="mt-2 hidden items-center gap-1 text-sm font-bold text-vermilion lg:flex">
          Voir la chasse
          <BackIcon className="size-4 rotate-180" />
        </span>
      </span>
      <span className="shrink-0 lg:hidden">
        <Difficulty level={level} />
      </span>
      <BackIcon className="hidden size-6 shrink-0 rotate-180 md:block lg:hidden" />
    </Link>
  );
}

type HuntsState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; hunts: PublishedHunt[]; inProgress: MyParticipation | null };

/** Loads the open hunts and the player's participations together. */
async function loadHunts(signal: AbortSignal): Promise<HuntsState> {
  const [hunts, participations] = await Promise.allSettled([
    fetchHunts(signal),
    fetchMyParticipations(signal),
  ]);
  if (hunts.status === 'rejected') {
    return { status: 'error' };
  }
  // Without the participations the list still shows, only « Tu reprends où ? » is missing.
  const inProgress =
    participations.status === 'fulfilled'
      ? (participations.value.find(
          (participation) =>
            participation.status === 'in_progress' || participation.status === 'paused',
        ) ?? null)
      : null;
  return { status: 'ready', hunts: hunts.value, inProgress };
}

/**
 * First tab, from the API: the hunt to resume, then the open hunts.
 *
 * @example
 * <Route path="/hunts" component={HuntsPage} />
 */
export function HuntsPage() {
  const [state, setState] = useState<HuntsState>({ status: 'loading' });
  // Bumped by « Réessayer » to run the loading effect again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    loadHunts(controller.signal).then((next) => {
      if (!controller.signal.aborted) {
        setState(next);
      }
    });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  const inProgress = state.status === 'ready' ? state.inProgress : null;
  // The API only lists published hunts; the one to resume already has its card.
  const openHunts =
    state.status === 'ready'
      ? state.hunts.filter((hunt) => hunt.id !== inProgress?.treasureHunt.id)
      : [];
  const resumedHunt =
    state.status === 'ready'
      ? state.hunts.find((hunt) => hunt.id === inProgress?.treasureHunt.id)
      : undefined;

  return (
    <div className="flex flex-1 flex-col">
      <title>{`Chasses · ${APP_NAME}`}</title>
      <div className="mt-3 flex items-center justify-between gap-4 md:mt-0">
        <PageTitle>Chasses</PageTitle>
        <SealCounter />
      </div>

      {inProgress && (
        <section className="mt-6 flex flex-col gap-3">
          <h2 className="text-label text-ink-soft uppercase">Tu reprends où ?</h2>
          <ResumeCard participation={inProgress} emblem={huntEmblem(resumedHunt?.emblem)} />
        </section>
      )}

      <section aria-busy={state.status === 'loading'} className="mt-8 flex flex-col gap-3">
        <h2 className="text-label text-ink-soft uppercase">À découvrir</h2>
        {state.status === 'loading' && <p role="status">Chargement des chasses…</p>}
        {state.status === 'error' && (
          <div className="flex flex-col gap-4 md:max-w-xl">
            <Notice variant="error" role="alert">
              Impossible de charger les chasses. Vérifie ta connexion et réessaie.
            </Notice>
            <Button variant="paper" onClick={retry} className="md:w-fit">
              Réessayer
            </Button>
          </div>
        )}
        {state.status === 'ready' && openHunts.length > 0 && (
          <>
            <ul className="flex flex-col gap-4 lg:grid lg:grid-cols-3 lg:gap-6">
              {openHunts.map((hunt) => (
                <li key={hunt.id}>
                  <OpenHuntCard hunt={hunt} />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-center font-hand text-2xl text-sea md:hidden">{caveatLine}</p>
          </>
        )}
        {state.status === 'ready' && openHunts.length === 0 && (
          <p className="rounded-field border-3 border-dashed border-ink/32 px-4 py-5 text-ink-soft">
            Pas une voile à l'horizon : aucune chasse n'est ouverte pour l'instant. Reviens bientôt,
            d'autres cartes sont en train de se dessiner.
          </p>
        )}
      </section>

      {openHunts.length > 0 && (
        <Shore
          illustration={
            <img
              src={shipImg}
              alt=""
              width={768}
              height={788}
              draggable={false}
              className="h-44 w-auto select-none"
            />
          }
          className="-mx-10 mt-auto -mb-6 pt-12 lg:-mx-20"
        >
          {caveatLine}
        </Shore>
      )}
    </div>
  );
}
