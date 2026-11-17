import { Link } from 'wouter';
import sealImg from '../assets/illustrations/seal.webp';
import { useProfile } from '../auth/useProfile';
import { APP_NAME } from '../brand';
import { WonObject } from '../components/game/Bag';
import { Chip } from '../components/game/Chip';
import { PageTitle } from '../components/game/PageTitle';
import { SegmentedProgress } from '../components/game/SegmentedProgress';
import { BackIcon } from '../components/icons/BackIcon';
import { Button } from '../components/ui/Button';
import { hunts, participations, riddleProgress } from '../data/sample';
import { formatDuration, participationProgress } from '../lib/exports';
import type { HuntWithDisplay, Participation } from '../types/exports';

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
  hunt: HuntWithDisplay;
  participation: Participation;
};

/**
 * The hunt in progress. On phones the whole card leads to the ready screen;
 * from md: a « Reprendre » button does, and from lg: the objects won show too.
 */
function ResumeCard({ hunt, participation }: ResumeCardProps) {
  const { stepCurrent, solved, elapsedSeconds } = participationProgress(
    participation,
    riddleProgress,
  );
  const total = hunt.stats.riddlesCount;
  const paused = participation.status === 'paused' ? ' · en pause' : '';
  const summary = `Halte ${stepCurrent} sur ${total} · ${formatDuration(elapsedSeconds)}${paused}`;
  const href = `/hunts/${hunt.id}/ready`;

  return (
    <>
      <Link
        href={href}
        className="flex flex-col gap-3.5 rounded-card border-3 border-ink bg-gold p-3.5 shadow-sticker md:hidden"
      >
        <span className="flex items-center gap-3">
          <Emblem src={hunt.emblem} className="size-12" />
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-display text-lg leading-tight">{hunt.name}</span>
            <span className="text-[13px] font-semibold">{summary}</span>
          </span>
          <BackIcon className="size-6 shrink-0 rotate-180" />
        </span>
        <SegmentedProgress total={total} current={stepCurrent} />
      </Link>

      <article className="hidden items-center gap-5 rounded-card border-3 border-ink bg-gold px-5 py-4 shadow-sticker md:flex">
        <Emblem src={hunt.emblem} className="size-16" />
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
 * First tab: the hunt to resume. Sample data until the screen loads its hunts from the API.
 *
 * @example
 * <Route path="/hunts" component={HuntsPage} />
 */
export function HuntsPage() {
  const inProgress = participations.find(
    (participation) => participation.status === 'in_progress' || participation.status === 'paused',
  );
  const resumedHunt = inProgress && hunts.find((hunt) => hunt.id === inProgress.huntId);

  return (
    <div className="flex flex-1 flex-col">
      <title>{`Chasses · ${APP_NAME}`}</title>
      <div className="mt-3 flex items-center justify-between gap-4 md:mt-0">
        <PageTitle>Chasses</PageTitle>
        <SealCounter />
      </div>

      {inProgress && resumedHunt && (
        <section className="mt-6 flex flex-col gap-3">
          <h2 className="text-label text-ink-soft uppercase">Tu reprends où ?</h2>
          <ResumeCard hunt={resumedHunt} participation={inProgress} />
        </section>
      )}
    </div>
  );
}
