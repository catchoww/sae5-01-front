import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { ApiError } from '../../api/client';
import { joinCrew } from '../../api/crews';
import { violationsByField } from '../../api/violations';
import type { Crew } from '../../types/exports';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Notice } from '../ui/Notice';
import { crewErrorMessage } from './crewErrorMessage';

const CODE_LENGTH = 8;

function codeError(code: string): string | undefined {
  if (code === '') {
    return "Indique le code de l'équipage.";
  }
  return code.length !== CODE_LENGTH
    ? `Un code d'équipage fait ${CODE_LENGTH} caractères.`
    : undefined;
}

/** The API answers for which the field itself explains what went wrong. */
function codeErrorFromApi(error: unknown): string | undefined {
  if (error instanceof ApiError && error.status === 404) {
    return 'Aucun équipage ne porte ce code.';
  }
  if (error instanceof ApiError && error.status === 409) {
    return 'Tu fais déjà partie de cet équipage.';
  }
  return violationsByField(error).code;
}

export function JoinCrewForm({ onJoined }: { onJoined: (crew: Crew) => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [formError, setFormError] = useState<string | null>(null);
  const [joined, setJoined] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    // Codes are upper case; a pasted code may come with spaces around or inside it.
    const next = event.target.value.replace(/\s+/g, '').toUpperCase().slice(0, CODE_LENGTH);
    setCode(next);
    setJoined(null);
    if (error) {
      setError(codeError(next));
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }
    const input = event.currentTarget.elements.namedItem('code') as HTMLInputElement;
    setFormError(null);
    setJoined(null);
    const localError = codeError(code);
    setError(localError);
    if (localError) {
      input.focus();
      return;
    }

    setSubmitting(true);
    try {
      const crew = await joinCrew(code);
      setCode('');
      setJoined(crew.name);
      onJoined(crew);
    } catch (caught) {
      const fieldError = codeErrorFromApi(caught);
      if (fieldError) {
        setError(fieldError);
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
      <h2 className="font-display text-2xl text-burgundy">Rejoindre un équipage</h2>
      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={submitting}
        className="mt-4 flex flex-col gap-4"
      >
        <Field
          label="Code de l'équipage"
          name="code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="8 caractères"
          inputClassName="font-mono tracking-widest"
          required
          value={code}
          onChange={handleChange}
          error={error}
        />
        {formError && (
          <Notice variant="error" role="alert">
            {formError}
          </Notice>
        )}
        <p role="status" className={joined ? 'font-semibold' : 'sr-only'}>
          {joined && `Bienvenue à bord de « ${joined} » !`}
        </p>
        <Button variant="sea" type="submit" aria-disabled={submitting}>
          {submitting ? 'Embarquement…' : 'Rejoindre'}
        </Button>
      </form>
    </Card>
  );
}
