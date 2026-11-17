const NAME_MAX_LENGTH = 50;

/** Checks a crew name before sending it, with the API's rules. */
export function crewNameError(name: string): string | undefined {
  if (name.trim() === '') {
    return 'Donne un nom à ton équipage.';
  }
  return name.trim().length > NAME_MAX_LENGTH
    ? `Le nom d'un équipage fait au plus ${NAME_MAX_LENGTH} caractères.`
    : undefined;
}
