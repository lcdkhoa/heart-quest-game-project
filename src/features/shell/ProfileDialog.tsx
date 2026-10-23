"use client";

import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { AudioToggles } from "@/audio/AudioProvider";
import { UserIcon } from "@/components/icons";
import ModernButton from "@/components/ModernButton";
import ModernDialog from "@/components/ModernDialog";
import ModernTextField from "@/components/ModernTextField";
import { MAX_CLASS_LENGTH, MAX_NAME_LENGTH, normalizeName, validatePlayer } from "@/domain/player";
import type { Player } from "@/domain/progress";
import { useProgress, useProgressDispatch } from "@/storage/ProgressProvider";

const FORM_ID = "hq-profile-form";
const NEW_PLAYER_TEXT =
  "Bắt đầu cho người chơi mới? Tiến độ hiện tại trên thiết bị sẽ được xóa. Hãy tải giấy chứng nhận và kết quả trước khi tiếp tục.";
const RENAME_TEXT =
  "Đổi tên sẽ tạo hồ sơ mới: tiến độ hiện tại trên thiết bị sẽ được xóa. Hãy tải giấy chứng nhận và kết quả trước khi tiếp tục.";

type Confirm = null | { kind: "rename"; player: Player } | { kind: "newPlayer" };

export default function ProfileDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const state = useProgress();
  const player = state.status === "ready" ? state.progress.player : null;
  if (player === null) return null;
  return <ProfileForm open={open} onClose={onClose} player={player} />;
}

function ProfileForm({
  open,
  onClose,
  player,
}: {
  open: boolean;
  onClose: () => void;
  player: Player;
}) {
  const router = useRouter();
  const dispatch = useProgressDispatch();
  const nameRef = useRef<HTMLInputElement>(null);
  const classRef = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<{ name?: string; className?: string }>({});
  const [confirm, setConfirm] = useState<Confirm>(null);

  async function save(next: Player) {
    await dispatch({ type: "setPlayer", player: next });
    onClose();
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const result = validatePlayer(nameRef.current?.value ?? "", classRef.current?.value ?? "");
    if (!result.ok) {
      setErrors({ [result.field]: result.message });
      (result.field === "name" ? nameRef : classRef).current?.focus();
      return;
    }
    setErrors({});
    if (normalizeName(result.value.name) !== normalizeName(player.name)) {
      setConfirm({ kind: "rename", player: result.value });
      return;
    }
    await save(result.value);
  }

  async function startNewPlayer() {
    setConfirm(null);
    await dispatch({ type: "reset" });
    onClose();
    router.replace("/");
  }

  return (
    <>
      <ModernDialog
        open={open}
        onClose={onClose}
        title="Hồ sơ nhà thám hiểm"
        icon={<UserIcon size={20} />}
        showClose
        footer={
          <>
            <ModernButton buttonVariant="ghost" onClick={onClose} sx={{ minHeight: 44 }}>
              Hủy
            </ModernButton>
            <ModernButton type="submit" form={FORM_ID} sx={{ minHeight: 44 }}>
              Lưu
            </ModernButton>
          </>
        }
      >
        <Box
          component="form"
          id={FORM_ID}
          noValidate
          onSubmit={onSubmit}
          sx={{ display: "grid", gap: 2 }}
        >
          <ModernTextField
            id="profileName"
            label="Tên nhà thám hiểm"
            defaultValue={player.name}
            required
            autoComplete="name"
            inputRef={nameRef}
            error={Boolean(errors.name)}
            helperText={errors.name}
            slotProps={{ htmlInput: { maxLength: MAX_NAME_LENGTH + 20 } }}
            fullWidth
          />
          <ModernTextField
            id="profileClass"
            label="Lớp"
            defaultValue={player.className}
            inputRef={classRef}
            error={Boolean(errors.className)}
            helperText={errors.className}
            slotProps={{ htmlInput: { maxLength: MAX_CLASS_LENGTH + 20 } }}
            fullWidth
          />
        </Box>
        {/* Sound switches live here below md (spec O20); shown at every width for simplicity. */}
        <Box sx={{ mt: 3, pt: 2, borderTop: "1px solid", borderColor: "divider" }}>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 1.5 }}>
            Âm thanh
          </Typography>
          <AudioToggles showLabels />
        </Box>
        <Box sx={{ mt: 3, pt: 2, borderTop: "1px solid", borderColor: "divider" }}>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 1.5 }}>
            Muốn nhường máy cho bạn khác? Tiến độ hiện tại sẽ bị xóa.
          </Typography>
          <ModernButton
            buttonVariant="secondary"
            startIcon={<UserIcon size={20} />}
            onClick={() => setConfirm({ kind: "newPlayer" })}
            sx={{ minHeight: 44 }}
          >
            Người chơi mới
          </ModernButton>
        </Box>
      </ModernDialog>

      <ModernDialog
        open={confirm?.kind === "rename"}
        onClose={() => setConfirm(null)}
        title="Đổi tên nhà thám hiểm?"
        footer={
          <>
            <ModernButton
              buttonVariant="ghost"
              onClick={() => setConfirm(null)}
              sx={{ minHeight: 44 }}
            >
              Giữ tên cũ
            </ModernButton>
            <ModernButton
              buttonVariant="danger"
              onClick={() => confirm?.kind === "rename" && void save(confirm.player)}
              sx={{ minHeight: 44 }}
            >
              Đổi tên và tạo hồ sơ mới
            </ModernButton>
          </>
        }
      >
        <Typography>{RENAME_TEXT}</Typography>
      </ModernDialog>

      <ModernDialog
        open={confirm?.kind === "newPlayer"}
        onClose={() => setConfirm(null)}
        title="Người chơi mới?"
        footer={
          <>
            <ModernButton
              buttonVariant="ghost"
              onClick={() => setConfirm(null)}
              sx={{ minHeight: 44 }}
            >
              Để sau
            </ModernButton>
            <ModernButton
              buttonVariant="danger"
              onClick={() => void startNewPlayer()}
              sx={{ minHeight: 44 }}
            >
              Bắt đầu lại
            </ModernButton>
          </>
        }
      >
        <Typography>{NEW_PLAYER_TEXT}</Typography>
      </ModernDialog>
    </>
  );
}
