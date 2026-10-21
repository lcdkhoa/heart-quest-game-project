import { z } from "zod";
import type { Progress } from "@/domain/progress";

const count = z.number().int().min(0);

const levelResultSchema = z
  .object({
    raw: count,
    max: count,
    errors: count,
    hints: count,
    completedAt: z.string(),
    elapsedMs: count.default(0),
  })
  .refine((l) => l.raw <= l.max, { message: "raw must not exceed max" });

const chapterSchema = z.object({
  videoWatchedAt: z.string().nullable(),
  levels: z.record(z.string().regex(/^\d+$/), levelResultSchema),
  clearedAt: z.string().nullable(),
  pendingMs: z.record(z.string().regex(/^\d+$/), count).default({}),
});

export const progressSchema = z.object({
  player: z.object({ name: z.string(), className: z.string() }).nullable(),
  chapters: z.object({
    "vuong-quoc-mau": chapterSchema,
    "phao-dai-mien-dich": chapterSchema,
    "me-cung-trai-tim": chapterSchema,
  }),
  gateSolvedAt: z.string().nullable(),
  certificateIssuedAt: z.string().nullable(),
  gateElapsedMs: count.default(0),
  gatePendingMs: count.default(0),
  clockCoveredUntil: count.default(0),
});

/** Returns validated progress, or null when the data is malformed. */
export function parseProgress(value: unknown): Progress | null {
  const result = progressSchema.safeParse(value);
  return result.success ? (result.data as unknown as Progress) : null;
}
