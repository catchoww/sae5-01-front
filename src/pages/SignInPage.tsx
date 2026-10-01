import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { Link } from 'wouter';
import ship from '../assets/illustrations/ship.webp';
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
import { APP_NAME } from '../brand';

type Values = { email: string; password: string };
type Name = keyof Values;

function validate(values: Values): FormErrors<Name> {
  return compactErrors({
    email: emailError(values.email),
    password: requiredError(values.password, 'Indique ton mot de passe.'),
  });
}

export function SignInPage() {
  const [values, setValues] = useState<Values>({ email: '', password: '' });
  const [errors, setErrors] = useState<FormErrors<Name>>({});
  const [formError, setFormError] = useState<string | null>(null);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const name = event.target.name as Name;
    const next = { ...values, [name]: event.target.value };
    setValues(next);
    // Once a field is flagged, its message follows the typing so it disappears as soon as it is fixed.
    if (errors[name]) {
      setErrors((current) => ({ ...current, [name]: validate(next)[name] }));
    }
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      focusFirstError(event.currentTarget, nextErrors);
      return;
    }
    // call the API here
    // setFormError('Adresse ou mot de passe incorrect.');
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

      <form noValidate onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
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

        <Button variant="primary" type="submit">
          Embarquer !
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
