import { ThemeProvider } from "@mui/material/styles";
import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { createAppTheme } from "@/styles/theme";

const theme = createAppTheme();

/**
 * Render a client component inside the app's MUI theme so `theme.palette.*`
 * etc. resolve for real. `next/navigation` is mocked globally in `test/setup.ts`.
 */
export function renderWithProviders(
  ui: ReactElement,
  options: Omit<RenderOptions, "wrapper"> = {},
) {
  function Wrapper({ children }: { children: ReactNode }) {
    return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
  }
  return render(ui, { wrapper: Wrapper, ...options });
}

// Re-export the rest of Testing Library so tests import everything from one place.
export * from "@testing-library/react";
export { default as userEvent } from "@testing-library/user-event";
