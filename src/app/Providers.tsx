"use client";

import CssBaseline from "@mui/material/CssBaseline";
import { ThemeProvider } from "@mui/material/styles";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { useState, type ReactNode } from "react";
import { AudioProvider } from "@/audio/AudioProvider";
import { SnackbarProvider } from "@/contexts/SnackbarContext";
import { StageClockProvider } from "@/features/clock/StageClockProvider";
import { ProgressProvider } from "@/storage/ProgressProvider";
import { createAppTheme } from "@/styles/theme";

export default function Providers({ children }: { children: ReactNode }) {
  const [theme] = useState(createAppTheme);
  return (
    <AppRouterCacheProvider options={{ key: "mui" }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <ProgressProvider>
          <StageClockProvider>
            <AudioProvider>
              <SnackbarProvider>{children}</SnackbarProvider>
            </AudioProvider>
          </StageClockProvider>
        </ProgressProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
