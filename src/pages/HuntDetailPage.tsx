import { useEffect, useState } from 'react';
import { useParams } from 'wouter';
import { ApiError } from '../api/client';
import { fetchHunt } from '../api/hunts';
import { Chip } from '../components/game/Chip';
import { Difficulty } from '../components/game/Difficulty';
import { Seal } from '../components/game/Seal';
import { HuntScene } from '../components/hunt/HuntScene';
import { JoinHuntButton } from '../components/hunt/JoinHuntButton';
import { FlagIcon } from '../components/icons/FlagIcon';
import { MapIcon } from '../components/icons/MapIcon';
import { MedalIcon } from '../components/icons/MedalIcon';
import { AppLayout } from '../components/layout/AppLayout';
import { BackLink } from '../components/layout/BackLink';
import { Wave } from '../components/layout/Wave';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Notice } from '../components/ui/Notice';
import { Tag } from '../components/ui/Tag';
import { difficultyLevel, formatDuration, huntEmblem, sealLetter } from '../lib/exports';
import type { PublishedHunt } from '../types/exports';
import { NotFoundPage } from './NotFoundPage';

type HuntState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; hunt: PublishedHunt };

/**
 * Presentation of a hunt before playing it, loaded from the API. On phones
 * the sea header holds the chest and the « Classement » chip; from md: the
 * chest sits on a sea card and the actions close the screen. The page draws
 * its own frame, so a hunt the API does not serve gets the full-screen
 * not-found page instead.
 *
 * @example
 * <Route path="/hunts/:id" component={HuntDetailPage} />
 */
export function HuntDetailPage() {
  const { id } = useParams<'/hunts/:id'>();
  const [state, setState] = useState<HuntState>({ status: 'loading' });
  // Bumped by "Réessayer" to run the loading effect again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchHunt(Number(id), controller.signal).then(
      (hunt) => setState({ status: 'ready', hunt }),
      (error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        if (error instanceof ApiError && error.status === 404) {
          setState({ status: 'not-found' });
        } else {
          setState({ status: 'error' });
        }
      },
    );
    return () => controller.abort();
  }, [id, attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  if (state.status === 'not-found') {
    return <NotFoundPage />;
  }

  if (state.status !== 'ready') {
    return (
      <AppLayout hideTabBarOnPhones>
        <BackLink href="/hunts">Toutes les chasses</BackLink>
        <section aria-busy={state.status === 'loading'} className="mt-6 md:max-w-xl">
          {state.status === 'loading' && <p role="status">Chargement de la chasse…</p>}
          {state.status === 'error' && (
            <div className="flex flex-col gap-4">
              <Notice variant="error" role="alert">
                Impossible de charger cette chasse. Vérifie ta connexion et réessaie.
              </Notice>
              <Button variant="paper" onClick={retry} className="md:w-fit">
                Réessayer
              </Button>
            </div>
          )}
        </section>
      </AppLayout>
    );
  }

  const { hunt } = state;
  const leaderboardHref = `/hunts/${hunt.id}/leaderboard`;
  const letter = sealLetter(hunt.name);
  const emblem = huntEmblem(hunt.emblem);
  const haltesCount = hunt.stats.riddlesCount;
  const record = hunt.stats.record === null ? '—' : formatDuration(hunt.stats.record);
  const stats = [
    { value: hunt.stats.players, label: 'joueurs' },
    { value: hunt.stats.finishers, label: 'ont fini' },
    { value: record, label: 'record' },
  ];

  return (
    <AppLayout hideTabBarOnPhones>
      <div className="-mx-4 -mt-11 flex flex-1 flex-col md:mx-0 md:mt-0">
        <header className="relative h-56 surface-sea wave-edge-bottom md:hidden">
          <div className="absolute inset-x-4 top-[calc(env(safe-area-inset-top)+1rem)] z-10 flex items-center justify-between">
            <BackLink href="/hunts">Toutes les chasses</BackLink>
            <Chip href={leaderboardHref}>
              <MedalIcon className="size-5.5" />
              Classement
            </Chip>
          </div>
          <HuntScene emblem={emblem} className="h-full" />
          <Wave className="absolute inset-x-0 bottom-0 h-5.5 w-full" />
        </header>

        <div className="hidden pb-5 md:block">
          <BackLink href="/hunts">Toutes les chasses</BackLink>
        </div>

        <div className="flex flex-1 flex-col gap-6 px-4 pt-6 md:px-0 md:pt-0 lg:flex-row lg:gap-13">
          <div className="hidden md:block md:h-90 lg:aspect-[5/6] lg:h-auto lg:w-[43%] lg:shrink-0">
            <HuntScene
              emblem={emblem}
              className="h-full rounded-card border-3 border-ink surface-sea shadow-sticker"
            />
          </div>

          <div className="flex flex-1 flex-col gap-5 md:gap-6">
            <div className="flex flex-col gap-3">
              <h1 className="font-display text-[26px] leading-tight text-burgundy md:text-4xl">
                {hunt.name}
              </h1>
              <div className="flex flex-wrap gap-2">
                <Tag>
                  <FlagIcon className="size-3.5" />
                  {haltesCount} {haltesCount > 1 ? 'haltes' : 'halte'}
                </Tag>
                {/* The hunts created before the back had an area send it empty. */}
                {hunt.area !== '' && (
                  <Tag>
                    <MapIcon className="size-3.5" />
                    {hunt.area}
                  </Tag>
                )}
                <Tag>
                  <Difficulty level={difficultyLevel(hunt.difficulty)} />
                </Tag>
              </div>
              <p className="font-riddle text-lg leading-snug italic">{hunt.description}</p>
            </div>

            <ul className="flex gap-3">
              {stats.map(({ value, label }) => (
                <li key={label} className="flex-1">
                  <Card flat className="flex flex-col items-center gap-0.5 px-2 py-3 text-center">
                    <span className="font-display text-3xl leading-tight text-burgundy">
                      {value}
                    </span>
                    <span className="text-sm font-semibold text-ink-soft">{label}</span>
                  </Card>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-4 rounded-field border-3 border-ink bg-sand px-4 py-3">
              <Seal size={60} letter={letter} />
              <p className="text-base">
                <strong className="font-bold">À la clé :</strong> le sceau {letter}, et un objet
                pour ta besace à chaque halte.
              </p>
            </div>

            <p className="font-hand text-xl text-sea">
              le chrono ne tourne que pendant une halte — tu souffles entre deux !
            </p>

            <div className="mt-auto flex items-end gap-3 pt-2">
              <JoinHuntButton huntId={hunt.id} className="flex-1" />
              <Button variant="paper" href={leaderboardHref} className="hidden md:flex">
                Classement
              </Button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
