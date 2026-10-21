"use client";

import { Box, Typography } from "@mui/material";
import { useState, type ReactNode } from "react";
import ModernAlert from "@/components/ModernAlert";
import ModernPanel from "@/components/ModernPanel";
import { PageHeading } from "@/features/shell/RouteGuard";

export interface LevelFeedback {
  tone: "info" | "success" | "error";
  text: string;
}

interface LevelShellProps {
  title: string;
  step: number;
  total: number;
  errors: number;
  hints: number;
  /**
   * Feedback message displayed in the live region.
   * Passing a new object reference triggers re-announcement for screen readers.
   * Do NOT construct object literals inline on every render.
   */
  feedback: LevelFeedback | null;
  actions: ReactNode;
  children: ReactNode;
}

/** Common frame for every level: heading, counters, live feedback region, actions. */
export default function LevelShell({
  title,
  step,
  total,
  errors,
  hints,
  feedback,
  actions,
  children,
}: LevelShellProps) {
  const [prevFeedback, setPrevFeedback] = useState<LevelFeedback | null>(feedback);
  const [key, setKey] = useState<number>(0);

  if (prevFeedback !== feedback) {
    setPrevFeedback(feedback);
    if (feedback !== null) {
      setKey((k) => k + 1);
    }
  }

  return (
    <ModernPanel>
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 2,
          mb: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            variant="overline"
            sx={{ color: "var(--lh-blood-red)", fontWeight: 700, letterSpacing: "0.08em" }}
          >
            {`NHIỆM VỤ ${step} / ${total}`}
          </Typography>
          <PageHeading sx={{ fontSize: { xs: "1.75rem", sm: "2.25rem" } }}>{title}</PageHeading>
        </Box>
        <Typography sx={{ flexShrink: 0, fontWeight: 700 }}>
          {`Lỗi: ${errors} · Gợi ý: ${hints}`}
        </Typography>
      </Box>

      {children}

      <Box role="status" aria-live="polite" sx={{ mt: 2, minHeight: feedback ? undefined : 0 }}>
        {feedback && (
          <ModernAlert key={key} severity={feedback.tone} role="none">
            {feedback.text}
          </ModernAlert>
        )}
      </Box>

      {actions && <Box sx={{ mt: 2, display: "flex", gap: 1.5, flexWrap: "wrap" }}>{actions}</Box>}
    </ModernPanel>
  );
}
