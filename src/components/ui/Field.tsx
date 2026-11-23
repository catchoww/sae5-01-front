import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

type FieldProps = {
  label: string;
  hint?: ReactNode;
  error?: string;
  /** Added to the classes of the input itself; `className` goes to the wrapper. */
  inputClassName?: string;
} & InputHTMLAttributes<HTMLInputElement>;

/**
 * Labelled text field with an optional hint and error message, both linked
 * to the input via aria-describedby.
 *
 * @example
 * <Field label="Adresse universitaire" type="email" />
 * <Field label="Mot de passe" type="password" error="Mot de passe incorrect." />
 * <Field label="Mot de passe" type="password" hint={<PasswordStrength password={password} />} />
 * <Field label="Code" inputClassName="font-mono tracking-widest" />
 */
export function Field({ label, hint, error, inputClassName, id, className, ...props }: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className={className}>
      <label htmlFor={inputId} className="text-label text-ink-soft uppercase">
        {label}
      </label>
      <input
        id={inputId}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : undefined}
        className={[
          'mt-1.5 min-h-13 w-full rounded-field border-3 border-ink bg-paper px-3.5 py-3 text-lg font-medium placeholder:text-ink-faint aria-[invalid=true]:border-vermilion',
          inputClassName,
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />
      {hint && (
        <div id={hintId} className="mt-2">
          {hint}
        </div>
      )}
      {error && (
        <p id={errorId} className="mt-1.5 text-vermilion">
          {error}
        </p>
      )}
    </div>
  );
}
