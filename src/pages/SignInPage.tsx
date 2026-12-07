import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { Link, Redirect, useSearch } from 'wouter';
import ship from '../assets/illustrations/ship.webp';
import { nextPath } from '../auth/nextPath';
import { hasExpired, signIn } from '../auth/session';
import { signInErrorMessage } from '../auth/signInError';
import { useSession } from '../auth/useSession';
import { APP_NAME } from '../brand';
import { AuthLayout } from '../components/layout/AuthLayout';
import { Button } from '../components/ui/Button';
import { Field } from '../components/ui/Field';
import { Notice } from '../components/ui/Notice';
import {
  compactErrors,
  emailError,
  focusFirstError,
  requiredError,
  type FormErrors,
} from '../utils/validation';

type Values = { email: string; password: string };
type Name = keyof Values;

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL;
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD;

function validate(values: Values): FormErrors<Name> {
  return compactErrors({
    email: emailError(values.email),
    password: requiredError(values.password, 'Indique ton mot de passe.'),
  });
}

export function SignInPage() {
  const session = useSession();
  const search = useSearch();
  const [values, setValues] = useState<Values>({
    email: DEMO_EMAIL ?? '',
    password: DEMO_PASSWORD ?? '',
  });
  const [errors, setErrors] = useState<FormErrors<Name>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sessionExpired] = useState(hasExpired);

  // Already signed in, or just signed in: go where the player was heading.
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
    setFormError(null);
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(event.currentTarget, nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      await signIn(values.email.trim(), values.password);
      // The session update re-renders this page, which redirects.
    } catch (error) {
      setFormError(signInErrorMessage(error));
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Content de te revoir !"
      subtitle="ta chasse t'attend là où tu l'as laissée…"
      seaClassName="h-52 md:h-64"
      illustration={
        <img
          src={ship}
          alt=""
          width={768}
          height={788}
          draggable={false}
          className="absolute bottom-1 left-1/2 w-40 -translate-x-1/2 animate-bob select-none md:w-52 lg:static lg:w-sm lg:translate-x-0"
        />
      }
    >
      <title>{`Connexion · ${APP_NAME}`}</title>

      <form
        noValidate
        onSubmit={handleSubmit}
        aria-busy={submitting}
        className="mt-6 flex flex-col gap-4"
      >
        {sessionExpired && !formError && (
          <Notice variant="info" role="status">
            Ta session a expiré, reconnecte-toi.
          </Notice>
        )}

        {DEMO_EMAIL && (
          <Notice variant="info">
            Compte de démo, déjà rempli : <strong>{DEMO_EMAIL}</strong>, mot de passe{' '}
            <strong>{DEMO_PASSWORD}</strong>
          </Notice>
        )}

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
          autoComplete="current-password"
          required
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />

        {formError && (
          <Notice variant="error" role="alert">
            {formError}
          </Notice>
        )}

        <Button variant="primary" type="submit" aria-disabled={submitting}>
          {submitting ? 'Embarquement…' : 'Embarquer !'}
        </Button>
      </form>

      <p className="mt-5 text-center">
        Pas encore de compte ?{' '}
        <Link href="/signup" className="font-bold text-vermilion underline underline-offset-3">
          Crée-le
        </Link>
      </p>
    </AuthLayout>
  );
}
