"use client";

import { Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import ModernButton from "@/components/ModernButton";
import ModernDialog from "@/components/ModernDialog";

/**
 * Guards leaving a level that is in progress. `active` turns on the native
 * `beforeunload` prompt (reload / close tab); in-app navigation goes through
 * `confirmNavigate`, which opens a dialog. Browser Back is intentionally not blocked.
 */
export function useLeaveGuard(active: boolean): {
  confirmNavigate(href: string): void;
  dialog: ReactNode;
} {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [active]);

  const confirmNavigate = useCallback(
    (href: string) => {
      if (active) setPending(href);
      else router.push(href);
    },
    [active, router],
  );

  const dialog = (
    <ModernDialog
      open={pending !== null}
      onClose={() => setPending(null)}
      title="Thoát nhiệm vụ?"
      footer={
        <>
          <ModernButton buttonVariant="secondary" onClick={() => setPending(null)}>
            Ở lại
          </ModernButton>
          <ModernButton
            buttonVariant="danger"
            onClick={() => {
              const href = pending;
              setPending(null);
              if (href !== null) router.push(href);
            }}
          >
            Thoát
          </ModernButton>
        </>
      }
    >
      <Typography>
        Thoát chặng đang chơi? Tiến độ các nhiệm vụ trong chặng chưa hoàn thành có thể bị mất.
      </Typography>
    </ModernDialog>
  );

  return { confirmNavigate, dialog };
}
