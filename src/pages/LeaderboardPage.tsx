import { useParams } from 'wouter';
import crownEmblemImg from '../assets/illustrations/emblem-crown.webp';
import { APP_NAME } from '../brand';
import { Podium } from '../components/leaderboard/Podium';
import { AppLayout } from '../components/layout/AppLayout';
import { BackLink } from '../components/layout/BackLink';
import { Tag } from '../components/ui/Tag';
import { currentPlayer, hunts, leaderboardsByHunt } from '../data/sample';
import { formatDuration, shortName } from '../lib/exports';
import { NotFoundPage } from './NotFoundPage';

/**
 * Time leaderboard of a hunt: the podium for the first three, then a list
 * where the player's own row stands out. When the player is 4th, a line says
 * how much time they missed the podium by. The page draws its own frame, so
 * an unknown id gets the full-screen not-found page instead.
 *
 * @example
 * <Route path="/hunts/:id/leaderboard" component={LeaderboardPage} />
 */
export function LeaderboardPage() {
  const { id } = useParams<'/hunts/:id/leaderboard'>();
  const hunt = hunts.find((candidate) => candidate.id === Number(id));

  if (!hunt) {
    return <NotFoundPage />;
  }

  const entries = leaderboardsByHunt[hunt.id] ?? [];
  const podium = entries.filter((entry) => entry.rank <= 3);
  const others = entries.filter((entry) => entry.rank > 3);
  const mine = entries.find((entry) => entry.player.id === currentPlayer.id);
  const third = entries.find((entry) => entry.rank === 3);
  const missedBy =
    mine?.rank === 4 && third ? mine.totalTimeSeconds - third.totalTimeSeconds : null;

  return (
    <AppLayout hideTabBarOnPhones>
      <div className="flex flex-col gap-8">
        <title>{`Classement · ${hunt.name} · ${APP_NAME}`}</title>

        <div className="flex flex-wrap items-center gap-3 md:gap-x-4">
          <div className="md:basis-full">
            <BackLink href={`/hunts/${hunt.id}`}>{hunt.name}</BackLink>
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <h1 className="font-display text-[28px] leading-tight text-burgundy md:text-4xl lg:text-5xl">
              Classement
            </h1>
            <p className="truncate text-sm font-semibold text-ink-soft">
              {hunt.name} · {hunt.stats.finishers} ont fini
            </p>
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

        {entries.length === 0 ? (
          <p className="rounded-field border-3 border-dashed border-ink/32 px-4 py-5 text-ink-soft">
            Personne n'a encore fini cette chasse.
          </p>
        ) : (
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:gap-16">
            <Podium entries={podium} className="lg:w-1/2" />

            {others.length > 0 && (
              <div className="flex flex-1 flex-col gap-4">
                <ol start={4} className="flex flex-col gap-2.5">
                  {others.map((entry) => {
                    const isMine = entry.player.id === currentPlayer.id;
                    return (
                      <li
                        key={entry.participationId}
                        className={`flex items-center gap-4 rounded-field border-3 px-4 py-2.5 ${
                          isMine
                            ? 'border-sea bg-foam shadow-sticker shadow-sea'
                            : 'border-ink bg-paper'
                        }`}
                      >
                        <span className="w-5 font-display text-xl text-ink-soft">{entry.rank}</span>
                        <span className="flex min-w-0 flex-1 items-center gap-2 font-bold">
                          <span className="truncate">
                            {shortName(entry.player.firstName, entry.player.lastName)}
                          </span>
                          {isMine && <Tag tone="sea">toi</Tag>}
                        </span>
                        <span className="font-bold tabular-nums">
                          {formatDuration(entry.totalTimeSeconds)}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                {missedBy !== null && (
                  <p className="text-center font-hand text-xl text-sea">
                    plus que {formatDuration(missedBy)} et tu montais sur le podium !
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
