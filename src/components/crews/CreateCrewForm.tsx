import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { createCrew } from '../../api/crews';
import { violationsByField } from '../../api/violations';
import type { Crew } from '../../types/exports';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Notice } from '../ui/Notice';
import { crewErrorMessage } from './crewErrorMessage';

const NAME_MAX_LENGTH = 50;

function nameError(name: string): string | undefined {
  if (name.trim() === '') {
    return 'Donne un nom à ton équipage.';
  }
  return name.trim().length > NAME_MAX_LENGTH
    ? `Le nom d'un équipage fait au plus ${NAME_MAX_LENGTH} caractères.`
    : undefined;
}

export function CreateCrewForm({ onCreated }: { onCreated: (crew: Crew) => void }) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string | null>(null);
  const [created, setCreated] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setName(event.target.value);
    setCreated(null);
    if (error) {
      setError(nameError(event.target.value));
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }
    // React empties currentTarget once the handler yields, keep the input for after the await.
    const input = event.currentTarget.elements.namedItem('name') as HTMLInputElement;
    setFormError(null);
    setCreated(null);
    const localError = nameError(name);
    setError(localError);
    if (localError) {
      input.focus();
      return;
    }

    setSubmitting(true);
    try {
      const crew = await createCrew(name.trim());
      setName('');
      setCreated(crew.name);
      onCreated(crew);
    } catch (caught) {
      const serverError = violationsByField(caught).name;
      if (serverError) {
        setError(serverError);
        input.focus();
      } else {
        setFormError(crewErrorMessage(caught));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="p-4 md:p-5">
      <h2 className="font-display text-2xl text-burgundy">Créer un équipage</h2>
      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={submitting}
        className="mt-4 flex flex-col gap-4"
      >
        <Field
          label="Nom de l'équipage"
          name="name"
          autoComplete="off"
          required
          value={name}
          onChange={handleChange}
          error={error}
        />
        {formError && (
          <Notice variant="error" role="alert">
            {formError}
          </Notice>
        )}
        <p role="status" className={created ? 'font-semibold' : 'sr-only'}>
          {created && `L'équipage « ${created} » est prêt, partage son code !`}
        </p>
        <Button variant="primary" type="submit" aria-disabled={submitting}>
          {submitting ? 'Création…' : 'Créer'}
        </Button>
      </form>
    </Card>
  );
}
