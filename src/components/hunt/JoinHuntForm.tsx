import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation } from 'wouter';
import { ApiError } from '../../api/client';
import { createCrew, fetchMyCrews } from '../../api/crews';
import { joinHunt } from '../../api/hunts';
import { violationsByField } from '../../api/violations';
import type { Crew } from '../../types/exports';
import { crewNameError } from '../crews/crewNameError';
import { Button } from '../ui/Button';
import { ChoiceSticker } from '../ui/ChoiceSticker';
import { Field } from '../ui/Field';
import { Notice } from '../ui/Notice';

type CrewsState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; crews: Crew[] };

type Choice = 'alone' | 'new' | number;

type JoinError = 'joined' | 'not-member' | 'own-team' | 'server' | 'offline';

function joinError(error: unknown, withCrew: boolean): JoinError {
  if (!(error instanceof ApiError)) {
    return 'offline';
  }
  if (error.status === 409) {
    return 'joined';
  }
  if (error.status === 403) {
    return withCrew ? 'not-member' : 'own-team';
  }
  return 'server';
}

function memberCount(count: number): string {
  return count <= 1 ? `${count} membre` : `${count} membres`;
}

type JoinHuntFormProps = {
  huntId: number;
  titleId: string;
  onCancel: () => void;
};

/**
 * Content of the « Embarquer » dialog: alone, one of the player's crews, or a
 * new crew created on the way. Each member plays on their own, so the choice
 * changes nothing else in the game. Opens « Mes chasses » once joined.
 *
 * @example
 * <JoinHuntForm huntId={hunt.id} titleId={titleId} onCancel={close} />
 */
export function JoinHuntForm({ huntId, titleId, onCancel }: JoinHuntFormProps) {
  const [, navigate] = useLocation();
  const [crews, setCrews] = useState<CrewsState>({ status: 'loading' });
  const [choice, setChoice] = useState<Choice>('alone');
  const [crewName, setCrewName] = useState('');
  const [nameError, setNameError] = useState<string>();
  const [createdCrewId, setCreatedCrewId] = useState<number | null>(null);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<JoinError | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetchMyCrews(controller.signal).then(
      (list) => setCrews({ status: 'ready', crews: list }),
      () => {
        if (!controller.signal.aborted) {
          setCrews({ status: 'error' });
        }
      },
    );
    return () => controller.abort();
  }, []);

  function pick(next: Choice) {
    setChoice(next);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (joining) {
      return;
    }
    const nameInput = event.currentTarget.elements.namedItem('crewName') as HTMLInputElement | null;
    setError(null);
    if (choice === 'new') {
      const localError = crewNameError(crewName);
      setNameError(localError);
      if (localError) {
        nameInput?.focus();
        return;
      }
    }

    setJoining(true);
    let crewId = typeof choice === 'number' ? choice : null;
    try {
      if (choice === 'new') {
        const crew = await createCrew(crewName.trim());
        crewId = crew.id;
        setCrews((current) => ({
          status: 'ready',
          crews: [...(current.status === 'ready' ? current.crews : []), crew],
        }));
        setChoice(crew.id);
        setCreatedCrewId(crew.id);
        setCrewName('');
      }
      await joinHunt(huntId, crewId);
      // Straight to the start of the hunt: the ready screen opens its first halte.
      navigate(`/hunts/${huntId}/ready`);
    } catch (caught) {
      const serverNameError = violationsByField(caught).name;
      if (serverNameError) {
        setNameError(serverNameError);
        nameInput?.focus();
      } else {
        setError(joinError(caught, crewId !== null));
      }
      setJoining(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} aria-busy={joining} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 id={titleId} className="font-display text-2xl leading-tight text-burgundy">
          Avec qui embarques-tu ?
        </h2>
        <p className="text-sm text-ink-soft">
          En équipage, chacun joue de son côté avec son propre chrono.
        </p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">Équipage</legend>
        <ChoiceSticker
          type="radio"
          name="crew"
          value="alone"
          checked={choice === 'alone'}
          onChange={() => pick('alone')}
        >
          Seul
        </ChoiceSticker>
        {crews.status === 'loading' && (
          <p role="status" className="px-1 text-sm text-ink-soft">
            Chargement de tes équipages…
          </p>
        )}
        {crews.status === 'ready' &&
          crews.crews.map((crew) => (
            <ChoiceSticker
              key={crew.id}
              type="radio"
              name="crew"
              value={crew.id}
              checked={choice === crew.id}
              onChange={() => pick(crew.id)}
              autoFocus={crew.id === createdCrewId}
            >
              <span className="block">{crew.name}</span>
              <span className="block text-sm font-medium">{memberCount(crew.members.length)}</span>
            </ChoiceSticker>
          ))}
        {crews.status === 'error' && (
          <Notice variant="error">
            Impossible de charger tes équipages. Tu peux embarquer seul ou en créer un nouveau.
          </Notice>
        )}
        <ChoiceSticker
          type="radio"
          name="crew"
          value="new"
          checked={choice === 'new'}
          onChange={() => pick('new')}
        >
          Nouvel équipage
        </ChoiceSticker>
        {choice === 'new' && (
          <Field
            label="Nom de l'équipage"
            name="crewName"
            autoComplete="off"
            required
            value={crewName}
            onChange={(event) => {
              setCrewName(event.target.value);
              if (nameError) {
                setNameError(crewNameError(event.target.value));
              }
            }}
            error={nameError}
            className="mt-1"
          />
        )}
      </fieldset>

      {error && (
        <Notice variant="error" role="alert">
          {error === 'joined' && (
            <>
              Tu as déjà fait cette chasse.{' '}
              <Link href="/my-hunts" className="font-semibold underline underline-offset-2">
                Voir Mes chasses
              </Link>
            </>
          )}
          {error === 'not-member' && 'Tu ne fais plus partie de cet équipage. Choisis-en un autre.'}
          {error === 'own-team' && 'Tu ne peux pas jouer une chasse de ton équipe.'}
          {error === 'server' && 'Le serveur a rencontré un problème. Réessaie dans un instant.'}
          {error === 'offline' &&
            'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.'}
        </Notice>
      )}

      <div className="flex flex-col gap-3 md:flex-row-reverse">
        <Button variant="primary" type="submit" aria-disabled={joining} className="md:flex-1">
          {joining ? 'Embarquement…' : 'Embarquer !'}
        </Button>
        <Button variant="paper" onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
}
