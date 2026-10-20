export interface LevelOutcome {
  raw: number;
  max: number;
  errors: number;
  hints: number;
}

export interface LevelProps {
  onComplete(outcome: LevelOutcome): void;
  rng?: () => number;
}
