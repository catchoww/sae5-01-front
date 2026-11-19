import { useEffect, useState } from 'react';
import { useParams } from 'wouter';
import { ApiError } from '../api/client';
import { fetchHunt } from '../api/hunts';
import { fetchLeaderboard } from '../api/leaderboard';
import crownEmblemImg from '../assets/illustrations/emblem-crown.webp';
import { APP_NAME } from '../brand';
import { CrewIcon } from '../components/icons/CrewIcon';
import { Podium } from '../components/leaderboard/Podium';
import { lineTime } from '../components/leaderboard/lineTime';
import { AppLayout } from '../components/layout/AppLayout';
import { BackLink } from '../components/layout/BackLink';
import { Button } from '../components/ui/Button';
import { Notice } from '../components/ui/Notice';
import { Tag } from '../components/ui/Tag';
import { formatDuration, shortName } from '../lib/exports';
import type {
  LeaderboardCrewLine,
  LeaderboardLine,
  LeaderboardPlayerLine,
  PublishedHunt,
} from '../types/exports';
import { NotFoundPage } from './NotFoundPage';

type LeaderboardState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error' }
  | { status: 'not-joined'; hunt: PublishedHunt }
  | { status: 'ready'; hunt: PublishedHunt; lines: LeaderboardLine[] };

function hasStatus(error: unknown, status: number): boolean {
  return error instanceof ApiError && error.status === status;
}

/** Loads the hunt and its leaderboard together: the page needs the hunt's name. */
async function loadLeaderboard(huntId: number, signal: AbortSignal): Promise<LeaderboardState> {
  const [hunt, leaderboard] = await Promise.allSettled([
    fetchHunt(huntId, signal),
    fetchLeaderboard(huntId, signal),
  ]);
  if (hunt.status === 'rejected') {
    return { status: hasStatus(hunt.reason, 404) ? 'not-found' : 'error' };
  }
  if (leaderboard.status === 'rejected') {
    // 403: the leaderboard is for the players who joined the hunt.
    if (hasStatus(leaderboard.reason, 403)) {
      return { status: 'not-joined', hunt: hunt.value };
    }
    return { status: hasStatus(leaderboard.reason, 404) ? 'not-found' : 'error' };
  }
  return { status: 'ready', hunt: hunt.value, lines: leaderboard.value.lines };
}

/**
 * Time leaderboard of a hunt, from the API, players and crews in one list:
 * the podium for the first three players, then a list where the player's own
 * rows stand out, even below the top 10. A crew line shows the average of its
 * members who finished. When the player is 4th, a line says how much time they
 * missed the podium by. The page draws its own frame, so an unknown id gets the full-screen
 * not-found page instead.
 *
 * @example
 * <Route path="/hunts/:id/leaderboard" component={LeaderboardPage} />
 */
export function LeaderboardPage() {
  const { id } = useParams<'/hunts/:id/leaderboard'>();
  const huntId = /^\d+$/.test(id) ? Number(id) : null;
  const [state, setState] = useState<LeaderboardState>({ status: 'loading' });
  // Bumped by "Réessayer" to run the loading effect again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (huntId === null) {
      return;
    }
    const controller = new AbortController();
    loadLeaderboard(huntId, controller.signal).then((next) => {
      if (!controller.signal.aborted) {
        setState(next);
      }
    });
    return () => controller.abort();
  }, [huntId, attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  if (huntId === null || state.status === 'not-found') {
    return <NotFoundPage />;
  }

  const hunt = state.status === 'ready' || state.status === 'not-joined' ? state.hunt : null;

  return (
    <AppLayout hideTabBarOnPhones>
      <div className="flex flex-col gap-8">
        <title>
          {hunt ? `Classement · ${hunt.name} · ${APP_NAME}` : `Classement · ${APP_NAME}`}
        </title>

        <div className="flex flex-wrap items-center gap-3 md:gap-x-4">
          <div className="md:basis-full">
            <BackLink href={`/hunts/${huntId}`}>{hunt?.name ?? 'La chasse'}</BackLink>
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <h1 className="font-display text-[28px] leading-tight text-burgundy md:text-4xl lg:text-5xl">
              Classement
            </h1>
            {hunt && (
              <p className="truncate text-sm font-semibold text-ink-soft">
                {hunt.name} · {hunt.stats.finishers} {hunt.stats.finishers > 1 ? 'ont' : 'a'} fini
              </p>
            )}
          </div>
          <img
            src={crownEmblemImg}
            alt=""
            width={152}
            height={152}
            draggable={false}
            className="size-12 shrink-0 select-none md:size-16"
          />
        </div>

        <section aria-label="Classement" aria-busy={state.status === 'loading'}>
          {state.status === 'loading' && <p role="status">Chargement du classement…</p>}

          {state.status === 'error' && (
            <div className="flex flex-col gap-4 md:max-w-xl">
              <Notice variant="error" role="alert">
                Impossible de charger le classement. Vérifie ta connexion et réessaie.
              </Notice>
              <Button variant="paper" onClick={retry} className="md:w-fit">
                Réessayer
              </Button>
            </div>
          )}

          {state.status === 'not-joined' && (
            <div className="flex flex-col gap-4 md:max-w-xl">
              <Notice variant="info">
                Rejoins cette chasse pour voir son classement : il est réservé à ses joueurs.
              </Notice>
              <Button variant="primary" href={`/hunts/${huntId}`} className="md:w-fit">
                Voir la chasse
              </Button>
            </div>
          )}

          {state.status === 'ready' && <Ranking lines={state.lines} />}
        </section>
      </div>
    </AppLayout>
  );
}

/** The API sends the top 10, then the player's own line when it is further down. */
const TOP = 10;

/** A "⋯" above a line out of the top 10, for the ranks the list skips. */
const FAR_DOWN =
  "relative mt-6 before:absolute before:inset-x-0 before:-top-8 before:text-center before:text-xl before:font-bold before:text-ink-soft before:content-['⋯']";

/** Name, crew and time of a player's row. */
function PlayerCells({ line }: { line: LeaderboardPlayerLine }) {
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex min-w-0 items-center gap-2 font-bold">
          <span className="truncate">
            {shortName(line.player.firstName, line.player.lastNameInitial)}
          </span>
          {line.mine && <Tag tone="sea">toi</Tag>}
        </span>
        {line.crew && (
          <span className="truncate text-xs font-semibold text-ink-soft">
            avec {line.crew.name}
          </span>
        )}
      </span>
      <span className="font-bold tabular-nums">{lineTime(line.totalTimeSeconds)}</span>
    </>
  );
}

/** Name, members counted and time of a crew's row, « provisoire » while one of them plays. */
function CrewCells({ line }: { line: LeaderboardCrewLine }) {
  const sailors = `${line.membersCounted} ${line.membersCounted > 1 ? 'matelots' : 'matelot'}`;

  return (
    <>
      <CrewIcon className="size-6 shrink-0 text-burgundy" />
      <span className="flex min-w-0 flex-1 flex-col">
        {/* On phones the tag goes under a long name rather than cutting it. */}
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 font-bold">
          <span className="max-w-full truncate">{line.name}</span>
          {line.mine && <Tag tone="sea">ton équipage</Tag>}
        </span>
        <span className="text-xs font-semibold text-ink-soft">équipage · moyenne de {sailors}</span>
      </span>
      <span className="flex shrink-0 flex-col items-end">
        <span className="font-bold tabular-nums">{lineTime(line.totalTimeSeconds)}</span>
        {line.provisional && (
          <span className="text-[10px] font-bold tracking-wider text-ink-soft uppercase">
            provisoire
          </span>
        )}
      </span>
    </>
  );
}

const rowColors = {
  player: 'border-ink bg-paper',
  crew: 'border-ink bg-sand',
  minePlayer: 'border-sea bg-foam shadow-sticker shadow-sea',
  mineCrew: 'border-sea bg-sand shadow-sticker shadow-sea',
} as const;

function rowColor(line: LeaderboardLine): string {
  if (line.kind === 'player') {
    return line.mine ? rowColors.minePlayer : rowColors.player;
  }
  return line.mine ? rowColors.mineCrew : rowColors.crew;
}

/** The podium and the list below it, or the empty state when nobody finished. */
function Ranking({ lines }: { lines: LeaderboardLine[] }) {
  if (lines.length === 0) {
    return (
      <p className="rounded-field border-3 border-dashed border-ink/32 px-4 py-5 text-ink-soft">
        Personne n'a encore fini cette chasse.
      </p>
    );
  }

  // The podium is the first three lines, players or crews, whatever their rank: two may share one.
  // A line further down than the top 10 is the player's own and never climbs on it.
  const topLines = lines.filter((line) => line.rank <= TOP);
  const podium = topLines.slice(0, 3);
  const others = lines.filter((line) => !podium.includes(line));
  const fourth = topLines.at(3);
  const myTime = fourth?.kind === 'player' && fourth.mine ? fourth.totalTimeSeconds : null;
  const thirdTime = podium.at(2)?.totalTimeSeconds ?? null;
  const missedBy = myTime !== null && thirdTime !== null ? myTime - thirdTime : null;
  // The player's crew, while one of its sailors still plays: its average may still move.
  const myProvisionalCrew = lines.find(
    (line): line is LeaderboardCrewLine => line.kind === 'crew' && line.mine && line.provisional,
  );

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-16">
      <Podium entries={podium} className="lg:w-1/2" />

      {(others.length > 0 || myProvisionalCrew) && (
        <div className="flex flex-1 flex-col gap-4">
          {others.length > 0 && (
            <ol className="flex flex-col gap-2.5">
              {others.map((line) => (
                <li
                  key={line.kind === 'player' ? line.participationId : `crew-${line.crewId}`}
                  value={line.rank}
                  className={`flex items-center gap-3 rounded-field border-3 px-4 py-2.5 md:gap-4 ${rowColor(line)} ${
                    line.rank > TOP ? FAR_DOWN : ''
                  }`}
                >
                  <span className="w-7 shrink-0 font-display text-xl text-ink-soft">
                    {line.rank}
                  </span>
                  {line.kind === 'player' ? <PlayerCells line={line} /> : <CrewCells line={line} />}
                </li>
              ))}
            </ol>
          )}
          {missedBy !== null && (
            <p className="text-center font-hand text-xl text-sea">
              plus que {formatDuration(missedBy)} et tu montais sur le podium !
            </p>
          )}
          {myProvisionalCrew && (
            <p className="text-center font-hand text-xl text-sea">
              un matelot de {myProvisionalCrew.name} joue encore : son score peut bouger !
            </p>
          )}
        </div>
      )}
    </div>
  );
}
