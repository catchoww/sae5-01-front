import { ApiError } from './client';

type Violation = { propertyPath: string; message: string };

/**
 * Field messages of an API Platform 422 answer, keyed by property path, the
 * first message of each field only. Empty for any other error.
 *
 * @example
 * violationsByField(error); // { email: 'Un compte existe déjà avec cette adresse.' }
 */
export function violationsByField(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError) || error.status !== 422) {
    return {};
  }
  const violations = (error.body as { violations?: Violation[] } | null)?.violations ?? [];
  const messages: Record<string, string> = {};
  for (const { propertyPath, message } of violations) {
    messages[propertyPath] ??= message;
  }
  return messages;
}
