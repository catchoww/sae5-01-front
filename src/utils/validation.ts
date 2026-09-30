export const PASSWORD_MIN_LENGTH = 12;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Field name → error message. A missing key means the field is valid. */
export type FormErrors<Name extends string> = Partial<Record<Name, string>>;

export function requiredError(value: string, message: string): string | undefined {
  return value.trim() === '' ? message : undefined;
}

export function emailError(value: string): string | undefined {
  if (value.trim() === '') {
    return 'Indique ton adresse universitaire.';
  }
  return EMAIL_PATTERN.test(value.trim())
    ? undefined
    : 'Cette adresse ne ressemble pas à une adresse mail.';
}

export function passwordLengthError(value: string): string | undefined {
  if (value === '') {
    return 'Choisis un mot de passe.';
  }
  return value.length < PASSWORD_MIN_LENGTH
    ? `Ton mot de passe doit faire au moins ${PASSWORD_MIN_LENGTH} caractères.`
    : undefined;
}

/** Drops the valid fields so `Object.keys(errors).length` tells if the form is valid. */
export function compactErrors<Name extends string>(
  errors: Record<Name, string | undefined>,
): FormErrors<Name> {
  return Object.fromEntries(
    Object.entries(errors).filter(([, message]) => message !== undefined),
  ) as FormErrors<Name>;
}

/**
 * Moves the focus to the first field in error, in the order of the form, so
 * keyboard and screen reader users land on what needs fixing.
 */
export function focusFirstError<Name extends string>(
  form: HTMLFormElement,
  errors: FormErrors<Name>,
): void {
  const firstInvalid = Array.from(form.elements).find(
    (element): element is HTMLInputElement =>
      element instanceof HTMLInputElement && element.name in errors,
  );
  firstInvalid?.focus();
}
