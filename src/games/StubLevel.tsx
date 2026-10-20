"use client";

// Test-only level: never import this from production code.
import type { LevelProps } from "./engine/types";

export default function StubLevel({ onComplete }: LevelProps) {
  return (
    <button type="button" onClick={() => onComplete({ raw: 5, max: 10, errors: 1, hints: 0 })}>
      Hoàn thành giả
    </button>
  );
}
