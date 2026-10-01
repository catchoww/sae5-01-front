import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { Link, Redirect, useSearch } from 'wouter';
import { ApiError } from '../api/client';
import { violationsByField } from '../api/violations';
import compassEmblem from '../assets/illustrations/compass-emblem.webp';
import { nextPath } from '../auth/nextPath';
import { register } from '../auth/register';
import { signIn } from '../auth/session';
import { useSession } from '../auth/useSession';
import { APP_NAME } from '../brand';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Notice } from '../components/ui/Notice';
import { PasswordStrength } from '../components/ui/PasswordStrength';
import {
  compactErrors,
  emailError,
  focusFirstError,
  PASSWORD_MIN_LENGTH,
  passwordLengthError,
  requiredError,
  type FormErrors,
} from '../utils/validation';

type Values = { firstName: string; lastName: string; email: string; password: string };
type Name = keyof Values;

const NAMES: Name[] = ['firstName', 'lastName', 'email', 'password'];

function validate(values: Values): FormErrors<Name> {
  return compactErrors({
    firstName: requiredError(values.firstName, 'Indique ton prénom.'),
    lastName: requiredError(values.lastName, 'Indique ton nom.'),
    email: emailError(values.email),
    password: passwordLengthError(values.password),
  });
}

/** The back's 422 messages for the fields of this form, the others ignored. */
function serverErrors(error: unknown): FormErrors<Name> {
  const byField = violationsByField(error);
  return compactErrors(
    Object.fromEntries(NAMES.map((name) => [name, byField[name]])) as Record<
      Name,
      string | undefined
    >,
  );
}

function signUpErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return 'Le serveur a rencontré un problème. Réessaie dans un instant.';
  }
  return 'Impossible de joindre le serveur. Vérifie ta connexion et réessaie.';
}

export function SignUpPage() {
  const session = useSession();
  const search = useSearch();
  const [values, setValues] = useState<Values>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<FormErrors<Name>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Already signed in, or just signed in after creating the account.
  if (session) {
    return <Redirect to={nextPath(search)} replace />;
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.name as Name;
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    // Once a field is flagged, its message follows the typing so it disappears as soon as it is fixed.
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: validate(next)[name] }));
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }
    // React empties currentTarget once the handler yields, keep the form for after the await.
    const form = event.currentTarget;
    setFormError(null);
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(form, nextErrors);
      return;
    }

    const registration = {
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      password: values.password,
    };

    setSubmitting(true);
    try {
      await register(registration);
    } catch (error) {
      const fieldErrors = serverErrors(error);
      if (Object.keys(fieldErrors).length > 0) {
        setErrors(fieldErrors);
        focusFirstError(form, fieldErrors);
      } else {
        setFormError(signUpErrorMessage(error));
      }
      setSubmitting(false);
      return;
    }

    try {
      await signIn(registration.email, registration.password);
      // The session update re-renders this page, which redirects.
    } catch {
      setFormError('Ton compte est créé, mais la connexion a échoué. Connecte-toi pour embarquer.');
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Rejoins l'équipage"
      subtitle="trente secondes, et tu peux partir !"
      seaClassName="h-36 md:h-44"
      illustration={
        <img
          src={compassEmblem}
          alt=""
          width={768}
          height={768}
          draggable={false}
          className="absolute top-5 right-5 w-20 rotate-12 select-none md:top-6 md:right-10 md:w-28 lg:static lg:w-80 lg:rotate-0"
        />
      }
    >
      <title>{`Créer un compte · ${APP_NAME}`}</title>

      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={submitting}
        className="mt-6 flex flex-col gap-4"
      >
        <div className="flex gap-3">
          <Field
            label="Prénom"
            name="firstName"
            autoComplete="given-name"
            required
            value={values.firstName}
            onChange={handleChange}
            error={errors.firstName}
            className="min-w-0 flex-1"
          />
          <Field
            label="Nom"
            name="lastName"
            autoComplete="family-name"
            required
            value={values.lastName}
            onChange={handleChange}
            error={errors.lastName}
            className="min-w-0 flex-1"
          />
        </div>
        <Field
          label="Adresse universitaire"
          name="email"
          type="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="prenom.nom@etudiant.univ-reims.fr"
          required
          value={values.email}
          onChange={handleChange}
          error={errors.email}
        />
        <Field
          label="Mot de passe"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={PASSWORD_MIN_LENGTH}
          required
          value={values.password}
          onChange={handleChange}
          error={errors.password}
          hint={<PasswordStrength password={values.password} />}
        />

        {formError && (
          <Notice variant="error" role="alert">
            {formError}
          </Notice>
        )}

        <Button variant="primary" type="submit" aria-disabled={submitting}>
          {submitting ? 'Création du compte…' : 'Créer mon compte'}
        </Button>
      </form>

      <p className="mt-5 text-center">
        Déjà inscrit ?{' '}
        <Link href="/login" className="font-bold text-vermilion underline underline-offset-3">
          Connecte-toi
        </Link>
      </p>
    </AuthLayout>
  );
}
