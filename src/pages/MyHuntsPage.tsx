import { APP_NAME } from '../brand';

export function MyHuntsPage() {
  return (
    <>
      <title>{`Mes chasses · ${APP_NAME}`}</title>
      <h1 className="font-display text-3xl text-burgundy md:text-4xl">Mes chasses</h1>
    </>
  );
}
