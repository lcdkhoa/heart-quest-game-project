import { useRouter } from "next/navigation";
import type { ReactElement } from "react";
import { vi } from "vitest";
import { AudioProvider } from "@/audio/AudioProvider";
import type { ChapterSlug } from "@/content/types";
import { emptyProgress, type Progress } from "@/domain/progress";
import { MemoryProgressRepository } from "@/storage/MemoryProgressRepository";
import type { ProgressRepository } from "@/storage/ProgressRepository";
import { ProgressProvider } from "@/storage/ProgressProvider";
import { renderWithProviders } from "../../../test/render";

const T = "2026-10-20T08:00:00.000Z";

export function withPlayer(name = "Lan", className = "8A1"): Progress {
  return { ...emptyProgress(), player: { name, className } };
}

export function withCleared(
  p: Progress,
  slug: ChapterSlug,
  levels: Record<number, number>,
  max: Record<number, number>,
): Progress {
  const done = Object.fromEntries(
    Object.entries(levels).map(([i, raw]) => [
      i,
      { raw, max: max[Number(i)], errors: 0, hints: 0, completedAt: T },
    ]),
  );
  return {
    ...p,
    chapters: {
      ...p.chapters,
      [slug]: { videoWatchedAt: T, levels: done, clearedAt: T },
    },
  };
}

/** Chapter 1 cleared with 67 / 75 raw, i.e. 89 / 100. */
export function withChapter1Cleared(p: Progress): Progress {
  return withCleared(p, "vuong-quoc-mau", { 1: 40, 2: 15, 3: 12 }, { 1: 40, 2: 15, 3: 20 });
}

/** All three chapters cleared with full marks. */
export function withAllCleared(p: Progress): Progress {
  const full = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, 1]));
  let out = p;
  out = withCleared(out, "vuong-quoc-mau", { 1: 40, 2: 15, 3: 20 }, { 1: 40, 2: 15, 3: 20 });
  out = withCleared(out, "phao-dai-mien-dich", mul(full(5), 100), mul(full(5), 100));
  out = withCleared(out, "me-cung-trai-tim", { 1: 20, 2: 50, 3: 30 }, { 1: 20, 2: 50, 3: 30 });
  return out;
}

function mul(o: Record<string, number>, k: number): Record<number, number> {
  return Object.fromEntries(Object.entries(o).map(([i, v]) => [i, v * k]));
}

export function mockRouter() {
  const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() };
  vi.mocked(useRouter).mockReturnValue(router as never);
  return router;
}

/** Render inside theme + progress store (seeded) + audio provider, with an inspectable router. */
export async function renderShell(
  ui: ReactElement,
  opts: { progress?: Progress | null; repo?: ProgressRepository } = {},
) {
  const repo = opts.repo ?? new MemoryProgressRepository();
  if (opts.progress) await repo.save(opts.progress);
  const router = mockRouter();
  const view = renderWithProviders(
    <ProgressProvider repo={repo}>
      <AudioProvider>{ui}</AudioProvider>
    </ProgressProvider>,
  );
  return { ...view, repo, router };
}
