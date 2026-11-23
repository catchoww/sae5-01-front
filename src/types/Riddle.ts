export type RiddleType = 'free_text' | 'choice' | 'qr_code' | 'geo';

export interface RiddleChoice {
  id: string;
  label: string;
}
