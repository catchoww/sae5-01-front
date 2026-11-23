import { useEffect, useState } from 'react';
import { fetchMyCrews } from '../api/crews';
import shipImg from '../assets/illustrations/ship.webp';
import { APP_NAME } from '../brand';
import { CreateCrewForm } from '../components/crews/CreateCrewForm';
import { CrewCard } from '../components/crews/CrewCard';
import { CrewsHeader } from '../components/crews/CrewsHeader';
import { JoinCrewForm } from '../components/crews/JoinCrewForm';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Notice } from '../components/ui/Notice';
import type { Crew } from '../types/exports';

type CrewsState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; crews: Crew[] };

const caveatLine = 'chacun joue à son rythme, avec son propre chrono !';

/**
 * The player's crews, then the forms to create or join one. On phones
 * everything stacks under a sea header; on tablets the two forms go side by
 * side; from lg: up the crews take two columns and the ship sails next to the
 * forms.
 */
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
    <div className="-mx-4 -mt-11 md:mx-0 md:mt-0">
      <title>{`Mes équipages · ${APP_NAME}`}</title>
      <CrewsHeader crews={state.status === 'ready' ? state.crews : null} caveatLine={caveatLine} />

      <section
        aria-label="Tes équipages"
        aria-busy={state.status === 'loading'}
        className="mt-5 px-4 md:mt-6 md:px-0"
      >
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
          <ul className="grid gap-4 lg:grid-cols-2 lg:gap-6">
            {state.crews.map((crew) => (
              <li key={crew.id}>
                <CrewCard crew={crew} onLeft={removeCrew} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mt-8 grid gap-4 px-4 md:grid-cols-2 md:gap-5 md:px-0 lg:grid-cols-3 lg:gap-6">
        <CreateCrewForm onCreated={addCrew} />
        <JoinCrewForm onJoined={addCrew} />
        <div className="hidden flex-col items-center justify-center gap-2 text-center lg:flex">
          <img
            src={shipImg}
            alt=""
            width={768}
            height={788}
            draggable={false}
            className="w-40 animate-bob select-none"
          />
          <p className="font-hand text-2xl text-balance text-sea">{caveatLine}</p>
        </div>
      </div>
    </div>
  );
}
