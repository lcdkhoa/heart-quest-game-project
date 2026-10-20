"use client";

import { Box, Typography } from "@mui/material";
import ModernButton from "@/components/ModernButton";

interface ChoicesProps {
  title: string;
  question?: string;
  options: readonly string[];
  disabled?: boolean;
  onPick(index: number): void;
}

/** Multiple-choice block shown after the interactive part of a level. */
export default function Choices({ title, question, options, disabled, onPick }: ChoicesProps) {
  return (
    <Box sx={{ mt: 2 }}>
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
            {text}
          </ModernButton>
        ))}
      </Box>
    </Box>
  );
}
