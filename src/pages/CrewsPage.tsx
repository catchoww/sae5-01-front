import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { fetchMyCrews } from '../api/crews';
import { APP_NAME } from '../brand';
import { CreateCrewForm } from '../components/crews/CreateCrewForm';
import { CrewCard } from '../components/crews/CrewCard';
import { JoinCrewForm } from '../components/crews/JoinCrewForm';
import { BackIcon } from '../components/icons/BackIcon';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Notice } from '../components/ui/Notice';
import type { Crew } from '../types/exports';

type CrewsState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; crews: Crew[] };

export function CrewsPage() {
  const [state, setState] = useState<CrewsState>({ status: 'loading' });
  // Bumped by "Réessayer" to run the loading effect again.
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyCrews(controller.signal).then(
      (crews) => setState({ status: 'ready', crews }),
      () => {
        if (!controller.signal.aborted) {
          setState({ status: 'error' });
        }
      },
    );
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }

  function removeCrew(crewId: number) {
    if (state.status === 'ready') {
      setState({ status: 'ready', crews: state.crews.filter((crew) => crew.id !== crewId) });
    }
  }

  function addCrew(crew: Crew) {
    if (state.status === 'ready') {
      setState({ status: 'ready', crews: [...state.crews, crew] });
    } else {
      // The list never loaded: the API answers again, load it with the new crew.
      retry();
    }
  }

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

      <section aria-label="Tes équipages" aria-busy={state.status === 'loading'} className="mt-6">
        {state.status === 'loading' && <p role="status">Chargement de tes équipages…</p>}

        {state.status === 'error' && (
          <div className="flex flex-col gap-4 md:max-w-xl">
            <Notice variant="error" role="alert">
              Impossible de charger tes équipages. Vérifie ta connexion et réessaie.
            </Notice>
            <Button variant="paper" onClick={retry} className="md:w-fit">
              Réessayer
            </Button>
          </div>
        )}

        {state.status === 'ready' && state.crews.length === 0 && (
          <Card flat className="p-4 md:max-w-xl">
            <p className="font-semibold">Tu n'as pas encore d'équipage.</p>
            <p className="mt-1 text-ink-soft">
              Crée le tien ou rejoins celui d'un ami avec son code.
            </p>
          </Card>
        )}

        {state.status === 'ready' && state.crews.length > 0 && (
          <ul className="grid gap-4 lg:grid-cols-2">
            {state.crews.map((crew) => (
              <li key={crew.id}>
                <CrewCard crew={crew} onLeft={removeCrew} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:max-w-4xl">
        <CreateCrewForm onCreated={addCrew} />
        <JoinCrewForm onJoined={addCrew} />
      </div>
    </>
  );
}
