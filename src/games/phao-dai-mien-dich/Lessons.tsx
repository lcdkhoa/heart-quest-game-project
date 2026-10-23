"use client";

import { Box, Typography } from "@mui/material";
import { glassSurfaceSx } from "@/styles/glass";
import { LESSONS, LESSONS_TITLE } from "./content";

/** Reward-page panel summarising the chapter (g2:71 `end`, without game 2's own rank screen). */
export default function Lessons() {
  return (
    <Box component="section" sx={{ mt: 3, p: { xs: 2, sm: 2.5 }, ...glassSurfaceSx }}>
      <Typography component="h2" sx={{ fontSize: "1.16rem", fontWeight: 900, mb: 1 }}>
        {LESSONS_TITLE}
      </Typography>
      <Box component="ol" sx={{ m: 0, pl: 3, display: "grid", gap: 0.5 }}>
        {LESSONS.map((l) => (
          <li key={l}>{l}</li>
        ))}
      </Box>
    </Box>
  );
}
