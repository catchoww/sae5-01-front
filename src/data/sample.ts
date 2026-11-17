import anchorEmblem from '../assets/illustrations/emblem-anchor.webp';
import bookEmblem from '../assets/illustrations/emblem-book.webp';
import lighthouseEmblem from '../assets/illustrations/emblem-lighthouse.webp';
import towerEmblem from '../assets/illustrations/emblem-tower.webp';
import type {
  Attempt,
  ChoiceRiddle,
  FreeTextRiddle,
  GeoRiddle,
  HuntWithDisplay,
  LeaderboardEntry,
  Participation,
  Player,
  QrCodeRiddle,
  Riddle,
  RiddleProgress,
} from '../types/exports';

/* -------------------------------------------------------------------------- */
/* Current player                                                             */
/* -------------------------------------------------------------------------- */

export const currentPlayer: Player = {
  id: 1,
  firstName: 'Ethan',
  lastName: 'Serville',
};

/* -------------------------------------------------------------------------- */
/* Hunts ("Chasses ouvertes" / "Mes chasses")                               */
/* -------------------------------------------------------------------------- */

export const hunts: HuntWithDisplay[] = [
  {
    id: 1,
    teamId: 1,
    creatorId: 2,
    name: 'Le trésor du bâtiment M',
    description:
      'Sept haltes entre le hall et les ateliers, sur les traces du bâtiment ainsi oublié.',
    status: 'published',
    publishedAt: '2026-09-01T08:00:00.000Z',
    stats: { riddlesCount: 7, players: 24, finishers: 9, record: 1265 },
    emblem: towerEmblem,
    difficulty: 'medium',
    area: 'Reims centre',
  },
  {
    id: 2,
    teamId: 1,
    creatorId: 2,
    name: 'Les secrets de la BU',
    description: 'À la BU, chaque rayonnage garde un secret bien rangé.',
    status: 'published',
    publishedAt: '2026-08-20T08:00:00.000Z',
    stats: { riddlesCount: 5, players: 11, finishers: 11, record: 1420 },
    emblem: bookEmblem,
    difficulty: 'easy',
    area: 'Campus Moulin',
  },
  {
    id: 3,
    teamId: 1,
    creatorId: 3,
    name: 'Sur les pas de Colbert',
    description: "Choisis et file, sur les traces du grand commis de l'État.",
    status: 'published',
    publishedAt: '2026-07-15T08:00:00.000Z',
    stats: { riddlesCount: 6, players: 28, finishers: 10, record: 1580 },
    emblem: anchorEmblem,
    difficulty: 'hard',
    area: 'Reims centre',
  },
  {
    id: 4,
    teamId: 1,
    creatorId: 3,
    name: 'La relève de la Vigie',
    description: 'Une chasse courte et vive dans le quartier Croix-Rouge.',
    status: 'published',
    publishedAt: '2026-09-20T08:00:00.000Z',
    stats: { riddlesCount: 6, players: 3, finishers: 0, record: null },
    emblem: lighthouseEmblem,
    difficulty: 'medium',
    area: 'Croix-Rouge',
  },
];

export const [batimentM, secretsBU, pasDeColbert, releveVigie] = hunts;

/* -------------------------------------------------------------------------- */
/* Riddles — detailed for "Le trésor du bâtiment M" (sole hunt for which we see the whole process). */
/* -------------------------------------------------------------------------- */

const batimentMRiddle1: FreeTextRiddle = {
  id: 101,
  huntId: batimentM.id,
  order: 1,
  type: 'free_text',
  question: "Quel est le nombre gravé au-dessus du porche d'entrée ?",
  penaltySeconds: 30,
  timeLimitSeconds: null,
  placeName: 'Hall du bâtiment M',
  placeImagePath: '/assets/places/batiment-m-hall.jpg',
  placeLatitude: 49.2583,
  placeLongitude: 4.0317,
  caseSensitive: false,
  accentSensitive: false,
};

const batimentMRiddle2: ChoiceRiddle = {
  id: 102,
  huntId: batimentM.id,
  order: 2,
  type: 'choice',
  question: 'Quelle couleur domine la fresque du couloir A ?',
  penaltySeconds: 20,
  timeLimitSeconds: 120,
  placeName: 'Couloir A',
  placeImagePath: '/assets/places/batiment-m-couloir-a.jpg',
  placeLatitude: 49.2585,
  placeLongitude: 4.032,
  choices: [
    { id: 'a', label: 'Bleu' },
    { id: 'b', label: 'Rouge' },
    { id: 'c', label: 'Vert' },
  ],
  multipleAnswers: false,
};

const batimentMRiddle3: QrCodeRiddle = {
  id: 103,
  huntId: batimentM.id,
  order: 3,
  type: 'qr_code',
  question: 'Scanne le code caché près du distributeur.',
  penaltySeconds: 15,
  timeLimitSeconds: null,
  placeName: 'Cafétéria',
  placeImagePath: '/assets/places/batiment-m-cafeteria.jpg',
  placeLatitude: 49.258,
  placeLongitude: 4.0325,
};

/** Halte IV : corresponding to screen "Halte en cours" / "Halte IV débloquée" from models. */
const batimentMRiddle4: FreeTextRiddle = {
  id: 104,
  huntId: batimentM.id,
  order: 4,
  type: 'free_text',
  question: "Quel est le millésime gravé sur la pierre d'angle ?",
  penaltySeconds: 30,
  timeLimitSeconds: null,
  placeName: 'Terra Incognita',
  placeImagePath: '/assets/places/batiment-m-terra-incognita.jpg',
  placeLatitude: 49.259,
  placeLongitude: 4.033,
  caseSensitive: false,
  accentSensitive: false,
};

const batimentMRiddle5: GeoRiddle = {
  id: 105,
  huntId: batimentM.id,
  order: 5,
  type: 'geo',
  question: 'Rends-toi au point marqué sur la carte pour débloquer la suite.',
  penaltySeconds: 30,
  timeLimitSeconds: null,
  placeName: 'Jardin intérieur',
  placeImagePath: '/assets/places/batiment-m-jardin.jpg',
  placeLatitude: 49.2595,
  placeLongitude: 4.0335,
  radiusMeter: 25,
  latitude: 49.2596,
  longitude: 4.0336,
};

const batimentMRiddle6: ChoiceRiddle = {
  id: 106,
  huntId: batimentM.id,
  order: 6,
  type: 'choice',
  question: 'Quels animaux sont sculptés sur la façade sud ?',
  penaltySeconds: 20,
  timeLimitSeconds: 90,
  placeName: 'Façade sud',
  placeImagePath: '/assets/places/batiment-m-facade-sud.jpg',
  placeLatitude: 49.2598,
  placeLongitude: 4.0338,
  choices: [
    { id: 'a', label: 'Un lion' },
    { id: 'b', label: 'Un aigle' },
    { id: 'c', label: 'Un dauphin' },
    { id: 'd', label: 'Un cerf' },
  ],
  multipleAnswers: true,
};

const batimentMRiddle7: FreeTextRiddle = {
  id: 107,
  huntId: batimentM.id,
  order: 7,
  type: 'free_text',
  question: 'Quel mot complète la devise gravée au fronton ?',
  penaltySeconds: 30,
  timeLimitSeconds: null,
  placeName: 'Fronton',
  placeImagePath: '/assets/places/batiment-m-fronton.jpg',
  placeLatitude: 49.26,
  placeLongitude: 4.034,
  caseSensitive: false,
  accentSensitive: false,
};

export const batimentMRiddles: Riddle[] = [
  batimentMRiddle1,
  batimentMRiddle2,
  batimentMRiddle3,
  batimentMRiddle4,
  batimentMRiddle5,
  batimentMRiddle6,
  batimentMRiddle7,
];

/** example riddle by hunt, for an illustrative use */
const secretsBURiddle1: FreeTextRiddle = {
  id: 201,
  huntId: secretsBU.id,
  order: 1,
  type: 'free_text',
  question: 'Quel est le numéro de la cote la plus ancienne du rayon histoire ?',
  penaltySeconds: 20,
  timeLimitSeconds: null,
  placeName: 'Rayon Histoire',
  placeImagePath: '/assets/places/bu-rayon-histoire.jpg',
  placeLatitude: 49.246,
  placeLongitude: 4.021,
  caseSensitive: false,
  accentSensitive: false,
};

const pasDeColbertRiddle1: ChoiceRiddle = {
  id: 301,
  huntId: pasDeColbert.id,
  order: 1,
  type: 'choice',
  question: 'En quelle année Colbert devient-il contrôleur général des finances ?',
  penaltySeconds: 25,
  timeLimitSeconds: 120,
  placeName: 'Place Royale',
  placeImagePath: '/assets/places/colbert-place-royale.jpg',
  placeLatitude: 49.251,
  placeLongitude: 4.036,
  choices: [
    { id: 'a', label: '1661' },
    { id: 'b', label: '1665' },
    { id: 'c', label: '1670' },
  ],
  multipleAnswers: false,
};

const releveVigieRiddle1: QrCodeRiddle = {
  id: 401,
  huntId: releveVigie.id,
  order: 1,
  type: 'qr_code',
  question: 'Scanne le code apposé sur le mât de la Vigie.',
  penaltySeconds: 15,
  timeLimitSeconds: null,
  placeName: 'La Vigie',
  placeImagePath: '/assets/places/vigie-mat.jpg',
  placeLatitude: 49.237,
  placeLongitude: 4.028,
};

export const riddlesByHunt: Record<number, Riddle[]> = {
  [batimentM.id]: batimentMRiddles,
  [secretsBU.id]: [secretsBURiddle1],
  [pasDeColbert.id]: [pasDeColbertRiddle1],
  [releveVigie.id]: [releveVigieRiddle1],
};

/* -------------------------------------------------------------------------- */
/* Participations — "Mes chasses" (ongoing, finished)                      */
/* -------------------------------------------------------------------------- */

/** Hunt ongoing, paused, on halte IV — screen "Mes chasses" / "Halte en cours". */
export const participationInProgress: Participation = {
  id: 1001,
  huntId: batimentM.id,
  playerId: currentPlayer.id,
  status: 'paused',
  startedAt: '2026-09-29T14:00:00.000Z',
  finishedAt: null,
  totalTimeSeconds: null,
  crew: null,
};

/** Hunt Finished — "Les secrets de la BU", 9e on 11, 28:52. */
export const participationSecretsBU: Participation = {
  id: 1002,
  huntId: secretsBU.id,
  playerId: currentPlayer.id,
  status: 'finished',
  startedAt: '2026-09-11T10:00:00.000Z',
  finishedAt: '2026-09-11T10:28:52.000Z',
  totalTimeSeconds: 1732, // 28:52
  crew: null,
};

/** Hunt finished — "Sur les pas de Colbert", 10e on 28, 47:18. */
export const participationColbert: Participation = {
  id: 1003,
  huntId: pasDeColbert.id,
  playerId: currentPlayer.id,
  status: 'finished',
  startedAt: '2026-08-28T09:00:00.000Z',
  finishedAt: '2026-08-28T09:47:18.000Z',
  totalTimeSeconds: 2838, // 47:18
  crew: null,
};

export const participations: Participation[] = [
  participationInProgress,
  participationSecretsBU,
  participationColbert,
];

/**
 * Place among the finishers and time penalties of each finished
 * participation. Not in the API yet.
 */
export const finishResults: Record<number, { rank?: number; penaltySeconds: number }> = {
  [participationSecretsBU.id]: { rank: 9, penaltySeconds: 180 },
  [participationColbert.id]: { rank: 10, penaltySeconds: 60 },
};

/* -------------------------------------------------------------------------- */
/* Progress — 4 first halts resolved on "Le trésor du bâtiment M"    */
/* -------------------------------------------------------------------------- */

export const riddleProgress: RiddleProgress[] = [
  {
    id: 9001,
    participationId: participationInProgress.id,
    riddleId: batimentMRiddle1.id,
    unlockedAt: '2026-09-29T14:00:00.000Z',
    solvedAt: '2026-09-29T14:03:12.000Z',
    attemptCount: 1,
    penaltySeconds: 0,
  },
  {
    id: 9002,
    participationId: participationInProgress.id,
    riddleId: batimentMRiddle2.id,
    unlockedAt: '2026-09-29T14:03:12.000Z',
    solvedAt: '2026-09-29T14:07:40.000Z',
    attemptCount: 2,
    penaltySeconds: 20,
  },
  {
    id: 9003,
    participationId: participationInProgress.id,
    riddleId: batimentMRiddle3.id,
    unlockedAt: '2026-09-29T14:07:40.000Z',
    solvedAt: '2026-09-29T14:12:05.000Z',
    attemptCount: 1,
    penaltySeconds: 0,
  },
  {
    id: 9004,
    participationId: participationInProgress.id,
    riddleId: batimentMRiddle4.id,
    // "Halte IV débloquée" : unlocked but unresolved (solvedAt: null).
    unlockedAt: '2026-09-29T14:16:07.000Z',
    solvedAt: null,
    attemptCount: 0,
    penaltySeconds: 0,
  },
];

/* -------------------------------------------------------------------------- */
/* Try — example for 'halte IV' ("1742" entered on model)   */
/* -------------------------------------------------------------------------- */

export const attempts: Attempt[] = [
  {
    id: 50001,
    riddleProgressId: riddleProgress[3].id, // halte IV, ongoing
    submittedAnswer: '1742',
    correct: false,
    submittedAt: '2026-09-29T14:18:30.000Z',
  },
];

/* -------------------------------------------------------------------------- */
/* Leaderboard — "Le trésor du bâtiment M", 9 sur 11 terminé                   */

/**
 * The mockups show crew nicknames (Les Écumeurs, Quart de Nuit…), which the
 * MCD does not have: players are shown as first name and last-name initial.
 * The current player is 4th, just off the podium.
 */
const leaderboardPlayers: Player[] = [
  { id: 101, firstName: 'Léa', lastName: 'Fournier' },
  { id: 102, firstName: 'Hugo', lastName: 'Bernard' },
  { id: 103, firstName: 'Inès', lastName: 'Moreau' },
  currentPlayer,
  { id: 105, firstName: 'Chloé', lastName: 'Lambert' },
  { id: 106, firstName: 'Louis', lastName: 'Garnier' },
  { id: 107, firstName: 'Manon', lastName: 'Petit' },
];

export const leaderboardBatimentM: LeaderboardEntry[] = [
  {
    rank: 1,
    huntId: batimentM.id,
    participationId: 2001,
    player: leaderboardPlayers[0],
    totalTimeSeconds: 1265,
  }, // 21:05
  {
    rank: 2,
    huntId: batimentM.id,
    participationId: 2002,
    player: leaderboardPlayers[1],
    totalTimeSeconds: 1311,
  }, // 21:51
  {
    rank: 3,
    huntId: batimentM.id,
    participationId: 2003,
    player: leaderboardPlayers[2],
    totalTimeSeconds: 1459,
  }, // 24:19
  {
    rank: 4,
    huntId: batimentM.id,
    participationId: 2004,
    player: leaderboardPlayers[3],
    totalTimeSeconds: 1852,
  }, // 30:52
  {
    rank: 5,
    huntId: batimentM.id,
    participationId: 2005,
    player: leaderboardPlayers[4],
    totalTimeSeconds: 2020,
  }, // 33:40
  {
    rank: 6,
    huntId: batimentM.id,
    participationId: 2006,
    player: leaderboardPlayers[5],
    totalTimeSeconds: 2291,
  }, // 38:11
  {
    rank: 7,
    huntId: batimentM.id,
    participationId: 2007,
    player: leaderboardPlayers[6],
    totalTimeSeconds: 2945,
  }, // 49:05
];

export const leaderboardsByHunt: Record<number, LeaderboardEntry[]> = {
  [batimentM.id]: leaderboardBatimentM,
};
