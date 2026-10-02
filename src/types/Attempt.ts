/** A submiddion of result, whether right or wrong */
export interface Attempt {
  id: number;
  riddleProgressId: number;
  submittedAnswer: string;
  correct: boolean;
  submittedAt: string;
}
