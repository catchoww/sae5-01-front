import bottleImg from '../assets/illustrations/bottle.webp';
import { APP_NAME } from '../brand';
import { SeaBackground } from '../components/layout/SeaBackground';
import { Button } from '../components/ui/Button';

/**
 * Full-screen sea with a drifting bottle, for an address that leads nowhere.
 * Shown by the catch-all route, and by any page that receives an unknown id.
 *
 * @example
 * if (!hunt) {
 *   return <NotFoundPage />;
 * }
 */
export function NotFoundPage() {
  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden surface-sea px-4 pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-safe-10">
      <title>{`Page introuvable · ${APP_NAME}`}</title>
      <SeaBackground />

      <div className="relative flex w-full max-w-sm flex-col items-center text-center md:max-w-xl">
        <img
          src={bottleImg}
          alt=""
          width={860}
          height={788}
          draggable={false}
          className="w-64 animate-bob select-none md:w-96 lg:w-108"
        />
        <h1 className="mt-4 font-display text-4xl text-paper text-shadow-ink md:text-5xl lg:text-6xl">
          Tu t’es égaré…
        </h1>
        <p className="mt-2 font-hand text-xl text-paper md:text-2xl">
          cette page n’existe pas, ou elle n’est pas pour toi.
        </p>
        <Button variant="gold" href="/hunts" className="mt-8 w-full md:w-80">
          Retour aux chasses
        </Button>
      </div>
    </main>
  );
}
