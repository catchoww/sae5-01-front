/** Base URL of the Symfony API, `/api` included (see VITE_API_URL). */
const API_URL = import.meta.env.VITE_API_URL.replace(/\/+$/, '');

/** The API answered with an error status. `body` holds its JSON answer, if any. */
export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown) {
    super(`API request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** The JSON flavour of the body: a PATCH only takes `application/merge-patch+json`. */
  contentType?: 'application/json' | 'application/merge-patch+json';
  token?: string | null;
  signal?: AbortSignal;
};

/**
 * Calls the API with JSON in and out. Throws an ApiError for a 4xx/5xx
 * answer, and lets fetch throw a TypeError when the server cannot be reached.
 *
 * @example
 * const { token } = await apiRequest<{ token: string }>('/login', {
 *   method: 'POST',
 *   body: { email, password },
 * });
 */
export async function apiRequest<T>(
  path: string,
  { method = 'GET', body, contentType = 'application/json', token, signal }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = contentType;
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  const data: unknown = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(response.status, data);
  }
  return data as T;
}
