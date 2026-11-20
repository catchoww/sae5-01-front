import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { ApiError } from '../../api/client';
import { violationsByField } from '../../api/violations';
import { renameProfile } from '../../auth/profile';
import type { Profile } from '../../auth/profile';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Notice } from '../ui/Notice';

type Names = Pick<Profile, 'firstName' | 'lastName'>;
type NameErrors = Record<keyof Names, string | undefined>;

const FIELDS = ['firstName', 'lastName'] as const;

const BLANK_MESSAGES: Record<keyof Names, string> = {
  firstName: 'Indique ton prénom.',
  lastName: 'Indique ton nom.',
};

/** The same messages as the API, so a blank name does not wait for the server. */
function blankErrors(names: Names): NameErrors {
  return {
    firstName: names.firstName.trim() === '' ? BLANK_MESSAGES.firstName : undefined,
    lastName: names.lastName.trim() === '' ? BLANK_MESSAGES.lastName : undefined,
  };
}

function saveErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return 'Le serveur a rencontré un problème. Réessaie dans un instant.';
  }
  return 'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.';
}

type ProfileFormProps = {
  id: string;
  profile: Profile;
};

/**
 * « Mes informations »: the first and last name the other players see. The
 * address stays the one of the account.
 */
export function ProfileForm({ id, profile }: ProfileFormProps) {
  const [names, setNames] = useState<Names>({
    firstName: profile.firstName,
    lastName: profile.lastName,
  });
  const [errors, setErrors] = useState<NameErrors>({ firstName: undefined, lastName: undefined });
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const field = event.target.name as keyof Names;
    const next = { ...names, [field]: event.target.value };
    setNames(next);
    setSaved(false);
    if (errors[field]) {
      setErrors({ ...errors, [field]: blankErrors(next)[field] });
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }
    const form = event.currentTarget;
    const focusFirstInvalid = (found: NameErrors) => {
      const field = FIELDS.find((name) => found[name]);
      if (field) {
        (form.elements.namedItem(field) as HTMLInputElement).focus();
      }
      return field !== undefined;
    };

    setFormError(null);
    setSaved(false);
    const localErrors = blankErrors(names);
    setErrors(localErrors);
    if (focusFirstInvalid(localErrors)) {
      return;
    }

    setSubmitting(true);
    try {
      const renamed = await renameProfile({
        firstName: names.firstName.trim(),
        lastName: names.lastName.trim(),
      });
      setNames({ firstName: renamed.firstName, lastName: renamed.lastName });
      setSaved(true);
    } catch (caught) {
      const violations = violationsByField(caught);
      const serverErrors = { firstName: violations.firstName, lastName: violations.lastName };
      setErrors(serverErrors);
      if (!focusFirstInvalid(serverErrors)) {
        setFormError(saveErrorMessage(caught));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card flat id={id} className="p-4 md:p-5">
      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={submitting}
        aria-label="Mes informations"
        className="flex flex-col gap-4"
      >
        <Field
          label="Prénom"
          name="firstName"
          autoComplete="given-name"
          required
          value={names.firstName}
          onChange={handleChange}
          error={errors.firstName}
        />
        <Field
          label="Nom"
          name="lastName"
          autoComplete="family-name"
          required
          value={names.lastName}
          onChange={handleChange}
          error={errors.lastName}
        />
        <p className="text-sm text-ink-soft">
          Adresse universitaire : <span className="font-semibold text-ink">{profile.email}</span>
        </p>
        {formError && (
          <Notice variant="error" role="alert">
            {formError}
          </Notice>
        )}
        <div role="status">
          {saved && <Notice variant="info">C’est enregistré, ton nom est à jour.</Notice>}
        </div>
        <Button variant="primary" type="submit" aria-disabled={submitting}>
          {submitting ? 'Enregistrement…' : 'Enregistrer'}
        </Button>
      </form>
    </Card>
  );
}
