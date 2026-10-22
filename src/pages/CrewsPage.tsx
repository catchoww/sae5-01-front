import { Link } from 'wouter';
import { APP_NAME } from '../brand';
import { BackIcon } from '../components/icons/BackIcon';

export function CrewsPage() {
  return (
    <>
      <title>{`Mes équipages · ${APP_NAME}`}</title>
      <Link
        href="/profile"
        className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink-soft"
      >
        <BackIcon className="size-5" />
        Profil
      </Link>
      <h1 className="mt-2 font-display text-3xl text-burgundy md:text-4xl">Mes équipages</h1>
    </>
  );
}
