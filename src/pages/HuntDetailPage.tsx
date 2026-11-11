import { useParams } from 'wouter';
import { Chip } from '../components/game/Chip';
import { Difficulty } from '../components/game/Difficulty';
import { Seal } from '../components/game/Seal';
import { HuntScene } from '../components/hunt/HuntScene';
import { FlagIcon } from '../components/icons/FlagIcon';
import { MapIcon } from '../components/icons/MapIcon';
import { MedalIcon } from '../components/icons/MedalIcon';
import { AppLayout } from '../components/layout/AppLayout';
import { BackLink } from '../components/layout/BackLink';
import { Wave } from '../components/layout/Wave';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Tag } from '../components/ui/Tag';
import { hunts } from '../data/sample';
import { formatDuration, sealLetter } from '../lib/exports';
import { NotFoundPage } from './NotFoundPage';

const difficultyLevels = { easy: 1, medium: 2, hard: 3 } as const;

/**
 * Presentation of a hunt before playing it. On phones the sea header holds
 * the chest and the « Classement » chip; from md: the chest sits on a sea
 * card and the actions close the screen. The page draws its own frame, so an
 * unknown id gets the full-screen not-found page instead.
 *
 * @example
 * <Route path="/hunts/:id" component={HuntDetailPage} />
 */
export function HuntDetailPage() {
  const { id } = useParams<'/hunts/:id'>();
  const hunt = hunts.find((candidate) => candidate.id === Number(id));

  if (!hunt) {
    return <NotFoundPage />;
  }

  const readyHref = `/hunts/${hunt.id}/ready`;
  const leaderboardHref = `/hunts/${hunt.id}/leaderboard`;
  const letter = sealLetter(hunt.name);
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
        <header className="relative h-56 surface-sea md:hidden">
          <div className="absolute inset-x-4 top-[calc(env(safe-area-inset-top)+1rem)] z-10 flex items-center justify-between">
            <BackLink href="/hunts">Toutes les chasses</BackLink>
            <Chip href={leaderboardHref}>
              <MedalIcon className="size-5.5" />
              Classement
            </Chip>
          </div>
          <HuntScene className="h-full" />
          <Wave className="absolute inset-x-0 -bottom-px h-5.5 w-full" />
        </header>

        <div className="hidden pb-5 md:block">
          <BackLink href="/hunts">Toutes les chasses</BackLink>
        </div>

        <div className="flex flex-1 flex-col gap-6 px-4 pt-6 md:px-0 md:pt-0 lg:flex-row lg:gap-13">
          <div className="hidden md:block md:h-90 lg:aspect-[5/6] lg:h-auto lg:w-[43%] lg:shrink-0">
            <HuntScene className="h-full rounded-card border-3 border-ink surface-sea shadow-sticker" />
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
                <Tag>
                  <MapIcon className="size-3.5" />
                  {hunt.area}
                </Tag>
                <Tag>
                  <Difficulty level={difficultyLevels[hunt.difficulty]} />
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

            <div className="mt-auto flex gap-3 pt-2">
              <Button variant="primary" href={readyHref} className="flex-1">
                Embarquer pour cette chasse !
              </Button>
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
