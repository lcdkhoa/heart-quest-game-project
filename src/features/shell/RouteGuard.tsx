"use client";

import { Box, Skeleton, Typography, type TypographyProps } from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import PageContainer from "@/components/PageContainer";
import { canAccess, type AppRoute } from "@/domain/progression";
import { useProgress } from "@/storage/ProgressProvider";

/**
 * Gate for every page behind the welcome screen. While the store is loading, or
 * while access is denied, children are never rendered (not even for one frame);
 * a denied route is left with `replace` so Back never loops.
 */
export default function RouteGuard({ route, children }: { route: AppRoute; children: ReactNode }) {
  const router = useRouter();
  const state = useProgress();
  const access = state.status === "ready" ? canAccess(state.progress, route) : null;
  const redirect = access !== null && !access.ok ? access.redirect : null;

  useEffect(() => {
    if (redirect !== null) router.replace(redirect);
  }, [redirect, router]);

  if (access === null || !access.ok) return <GuardSkeleton route={route} />;
  return <>{children}</>;
}

/** Same column as the page it stands in for: the map and the gate are `stage`, everything else `focus`. */
function GuardSkeleton({ route }: { route: AppRoute }) {
  const tier = route.kind === "map" || route.kind === "gate" ? "stage" : "focus";
  return (
    <PageContainer tier={tier} component="div">
      <Box role="status" aria-busy="true" aria-label="Đang tải">
        <Skeleton variant="text" width="40%" height={28} />
        <Skeleton variant="text" width="70%" height={56} />
        <Skeleton variant="rounded" height={220} sx={{ mt: 2 }} />
      </Box>
    </PageContainer>
  );
}

/** Page `h1`; takes focus when the page appears so route changes are announced (not on text-less renders). */
export function PageHeading(props: TypographyProps<"h1">) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <Typography
      {...props}
      ref={ref}
      component="h1"
      tabIndex={-1}
      sx={[
        {
          fontFamily: "var(--font-display)",
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: "-0.01em",
          overflowWrap: "anywhere",
          outline: "none",
        },
        ...(Array.isArray(props.sx) ? props.sx : props.sx ? [props.sx] : []),
      ]}
    />
  );
}
