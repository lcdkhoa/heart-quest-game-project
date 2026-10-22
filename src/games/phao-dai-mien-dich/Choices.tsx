"use client";

import { Box, Typography, type SxProps, type Theme } from "@mui/material";
import type { ReactNode } from "react";
import ModernButton from "@/components/ModernButton";

interface ChoicesProps {
  title: string;
  question?: ReactNode;
  options: readonly string[];
  disabled?: boolean;
  /** Prefix each option with A., B., C. (decorative: the accessible name stays the option text). */
  lettered?: boolean;
  sx?: SxProps<Theme>;
  onPick(index: number): void;
}

/** Multiple-choice block shown after the interactive part of a level. */
export default function Choices({
  title,
  question,
  options,
  disabled,
  lettered,
  sx,
  onPick,
}: ChoicesProps) {
  return (
    <Box sx={[{ mt: 2 }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography component="h2" sx={{ fontSize: "1.16rem", fontWeight: 900, mb: 0.5 }}>
        {title}
      </Typography>
      {question && <Typography sx={{ mb: 1 }}>{question}</Typography>}
      <Box sx={{ display: "grid", gap: 1 }}>
        {options.map((text, i) => (
          <ModernButton
            key={text}
            buttonVariant="secondary"
            disabled={disabled}
            onClick={() => onPick(i)}
            sx={{ justifyContent: "flex-start", textAlign: "left", whiteSpace: "normal" }}
          >
            {lettered && (
              <Box component="span" aria-hidden="true" sx={{ mr: 1, fontWeight: 900 }}>
                {`${String.fromCharCode(65 + i)}.`}
              </Box>
            )}
            {text}
          </ModernButton>
        ))}
      </Box>
    </Box>
  );
}
