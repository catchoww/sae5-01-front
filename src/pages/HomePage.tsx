import { Link } from 'wouter';
import compass from '../assets/illustrations/compass.webp';
import island from '../assets/illustrations/island.webp';
import key from '../assets/illustrations/key.webp';
import seal from '../assets/illustrations/seal.webp';
import { APP_NAME } from '../brand';
import { TreasureTrail } from '../components/home/TreasureTrail';
import { AppLogo } from '../components/layout/AppLogo';
import { SeaBackground } from '../components/layout/SeaBackground';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { SoundToggle } from '../components/ui/SoundToggle';

const steps = [
  { label: 'Choisis une chasse', image: compass, href: '/hunts' },
  { label: 'Résous sur place', image: key, href: '/my-hunts' },
  { label: 'Gagne le sceau', image: seal, href: '/profile' },
];

/**
 * Landing screen for visitors without an account. Static: nothing here
 * calls the API.
 *
 * Phones and tablets: logo, then the island filling the remaining height
 * (only its top shows, the rest goes under the card), then the card that
 * overlaps it. From lg: up the whole island sits in the left column and the
 * logo and card are centred in the right one.
 */
export function HomePage() {
  return (
    <div className="relative min-h-dvh overflow-hidden surface-sea">
      <title>{`${APP_NAME} · IUT de Reims`}</title>
      <SeaBackground />
      <SoundToggle className="absolute top-[calc(env(safe-area-inset-top)+0.75rem)] right-4 z-20" />

      <main className="relative mx-auto flex min-h-dvh max-w-3xl flex-col items-center px-4 pt-[calc(env(safe-area-inset-top)+3.5rem)] pb-safe-5 md:px-10 md:pt-16 md:pb-safe-10 lg:grid lg:max-w-7xl lg:grid-cols-2 lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-12 lg:px-12 lg:py-3">
        <header className="flex flex-col items-center lg:col-start-2 lg:row-start-2">
          <h1>
            <span className="sr-only">{APP_NAME}</span>
            <AppLogo className="h-auto w-[21rem] md:w-[33rem] lg:w-[32rem]" />
          </h1>
          <p className="mt-1 font-hand text-xl text-paper md:text-2xl">
            IUT de Reims · édition 2026
          </p>
        </header>

        <div className="relative mt-3 min-h-64 w-full flex-1 lg:col-start-1 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:flex lg:min-h-0 lg:items-center lg:justify-center">
          {/* The picture and its trail share one box, so they move and crop together */}
          <div className="absolute inset-0 animate-float lg:relative lg:inset-auto lg:aspect-[720/1302] lg:h-[min(56rem,calc(100dvh-1.5rem))]">
            <img
              src={island}
              alt=""
              width={720}
              height={1302}
              draggable={false}
              className="size-full object-cover object-top select-none"
            />
            <TreasureTrail className="absolute inset-0 size-full" />
          </div>
        </div>

        <Card className="relative z-10 -mt-32 w-full px-5 pt-5 pb-4 [--focus-ring:var(--color-ink)] md:p-7 lg:col-start-2 lg:row-start-3 lg:mt-8 lg:max-w-[35rem] lg:justify-self-center lg:p-8">
          <p className="font-display text-lg leading-snug text-burgundy md:text-xl">
            Des énigmes semées en ville. Trouve-les dans l’ordre, plus vite que les autres.
          </p>

          <ol aria-label="Comment ça marche" className="mt-4 flex gap-2 md:mt-5">
            {steps.map(({ label, image, href }) => (
              <li key={label} className="flex-1">
                <Link
                  href={href}
                  className="group flex flex-col items-center gap-1.5 rounded-field p-1 text-center"
                >
                  <span className="grid size-12 place-items-center rounded-full border-3 border-ink bg-sand shadow-sticker-xs transition group-hover:-translate-y-0.5 group-hover:shadow-sticker-sm group-active:translate-y-0.5 group-active:shadow-none md:size-16">
                    <img
                      src={image}
                      alt=""
                      draggable={false}
                      className="size-8 object-contain select-none md:size-11"
                    />
                  </span>
                  <span className="text-xs leading-tight font-medium underline decoration-ink/30 underline-offset-2 group-hover:decoration-ink md:text-sm">
                    {label}
                  </span>
                </Link>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex flex-col gap-3 md:flex-row">
            <Button variant="primary" href="/login" className="md:flex-1">
              Embarquer !
            </Button>
            <Button variant="paper" href="/signup" className="md:flex-1">
              Créer un compte
            </Button>
          </div>

          <p className="mt-3 text-center text-xs text-ink-soft">
            Aucune chasse n’est visible sans compte.
          </p>
        </Card>
      </main>
    </div>
  );
}
