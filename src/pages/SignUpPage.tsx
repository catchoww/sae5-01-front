import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { Link } from 'wouter';
import compassEmblem from '../assets/illustrations/compass-emblem.webp';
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
import { APP_NAME } from '../brand';

type Values = { firstName: string; lastName: string; email: string; password: string };
type Name = keyof Values;

function validate(values: Values): FormErrors<Name> {
  return compactErrors({
    firstName: requiredError(values.firstName, 'Indique ton prénom.'),
    lastName: requiredError(values.lastName, 'Indique ton nom.'),
    email: emailError(values.email),
    password: passwordLengthError(values.password),
  });
}

export function SignUpPage() {
  const [values, setValues] = useState<Values>({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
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
    // TODO: call the API here (next ticket). On a 422 for the email, show the notice:
    // setFormError('Un compte existe déjà avec cette adresse.');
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

      <form noValidate onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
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

        <Button variant="primary" type="submit">
          Créer mon compte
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
