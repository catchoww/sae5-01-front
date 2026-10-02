/**
 * Player taking part in the treasure Hunt
 * derived from MCD. Only parts useful to the player part of the app (no login, email,...)
 */

export interface Player {
  id: number;
  firstName: string;
  lastName: string;
  // Leaderboard name should be firstname + lastname
  // or a nickname chosen by user, in which case:
  // nickname:string;
}
