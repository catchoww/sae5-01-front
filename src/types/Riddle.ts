export type RiddleType = 'free_text' | 'choice' | 'qr_code' | 'geo';

/**
 * Fields common for every Riddle
 *
 * `placeName` / `placeImagePath` / `placeLatitude` / `placeLongitude`
 * locate the spot for navigation || Not the same as validationLocation in 'GeoRiddle'
 */
export interface BaseRiddle {
  id: number;
  huntId: number;
  /** Position in hunt's parcours */
  order: number;
  type: RiddleType;
  question: string;
  penaltySeconds: number;
  timeLimitSeconds: number | null;
  placeName: string;
  placeImagePath: string;
  placeLatitude: number;
  placeLongitude: number;
}

export interface FreeTextRiddle extends BaseRiddle {
  type: 'free_text';
  caseSensitive: boolean;
  accentSensitive: boolean;
  // `accepted_answers` not shown client side, check is made server side and never exposed
}

export interface RiddleChoice {
  id: string;
  label: string;
}

export interface ChoiceRiddle extends BaseRiddle {
  type: 'choice';
  // proposed choices
  choices: RiddleChoice[];
  /** More than one choice is correct, so the player can tick several. Not sent by the API yet. */
  multipleAnswers: boolean;
  // Correct choice is hidden because checked server side, not client
}

export interface QrCodeRiddle extends BaseRiddle {
  type: 'qr_code';
  // No more fields, code is checked server side and  not exposed to client
}

export interface GeoRiddle extends BaseRiddle {
  type: 'geo';
  radiusMeter: number;
  // shows the user where to go
  latitude: number;
  longitude: number;
}

export type Riddle = FreeTextRiddle | ChoiceRiddle | QrCodeRiddle | GeoRiddle;
