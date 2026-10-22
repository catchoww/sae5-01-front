/**
 * A crew (« équipage ») of players, as GET /api/me/crews returns it to its members.
 * Anyone holding the join code can join it, so it is only shown to its members.
 */
export interface Crew {
  id: number;
  name: string;
  joinCode: string;
  /** Oldest member first. */
  members: CrewMember[];
}

/** A member as the other members see them: no email, only the initial of the last name. */
export interface CrewMember {
  id: number;
  firstName: string;
  lastNameInitial: string;
  joinedAt: string;
}
