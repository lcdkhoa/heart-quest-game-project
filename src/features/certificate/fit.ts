/** Largest integer font size in [minSize, maxSize] whose measured width fits maxWidth. */
export function fitFontSize(
  measure: (sizePx: number) => number,
  maxWidth: number,
  maxSize = 97,
  minSize = 40,
): number {
  for (let s = maxSize; s > minSize; s--) {
    if (measure(s) <= maxWidth) return s;
  }
  return minSize;
}
