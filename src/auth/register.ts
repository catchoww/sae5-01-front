import { apiRequest } from '../api/client';

export type Registration = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

/**
 * Creates a player account (POST /api/register, public). Throws an ApiError
 * with status 422 and the violations when the back refuses a field.
 */
export async function register(registration: Registration): Promise<void> {
  await apiRequest<null>('/register', { method: 'POST', body: registration });
}
