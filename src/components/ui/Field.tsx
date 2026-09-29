import { useId } from 'react';
import type { InputHTMLAttributes } from 'react';

type FieldProps = {
  label: string;
  error?: string;
} & InputHTMLAttributes<HTMLInputElement>;

/**
 * Labelled text field with an optional error message, linked via aria-describedby.
 *
 * @example
 * <Field label="Adresse universitaire" type="email" />
 * <Field label="Mot de passe" type="password" error="Mot de passe incorrect." />
 */
export function Field({ label, error, id, className, ...props }: FieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className={className}>
      <label htmlFor={inputId} className="text-label uppercase text-ink-soft">
        {label}
      </label>
      <input
        id={inputId}
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? true : undefined}
        className="mt-1.5 min-h-13 w-full rounded-field border-3 border-ink bg-paper px-3.5 py-3 text-lg font-medium placeholder:text-ink-faint"
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-1.5 text-vermilion">
          {error}
        </p>
      )}
    </div>
  );
}
