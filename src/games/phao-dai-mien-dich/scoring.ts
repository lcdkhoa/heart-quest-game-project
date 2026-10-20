/** Chapter-2 per-level score (g2:29): 100 minus 15 per error, at most 65 off, floor 35. */
export function immuneLevelScore(errors: number): number {
  return Math.max(35, 100 - Math.min(65, errors * 15));
}
