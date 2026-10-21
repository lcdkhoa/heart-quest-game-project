"use client";

import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { Box, Typography } from "@mui/material";
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface TapOrDragItem {
  id: string;
  label: string;
  /** Optional icon rendered inside <span aria-hidden="true"> before label. */
  icon?: ReactNode;
  /** Small secondary text, e.g. "✓ Đã ghép". */
  note?: string;
}

export interface TapOrDragTarget {
  id: string;
  label: string;
  /** What is currently placed here (shown under the label and part of the accessible name). */
  filled?: string;
  /** Optional icon rendered inside <span aria-hidden="true"> before filled. */
  filledIcon?: ReactNode;
  state?: "ok" | "bad";
}

interface TapOrDragProps {
  items: readonly TapOrDragItem[];
  targets: readonly TapOrDragTarget[];
  onPlace(itemId: string, targetId: string): void;
  disabled?: boolean;
  /** Keep the picked item selected after a placement (default: false). */
  keepSelection?: boolean;
  /** Called when a target is tapped while no item is picked (default: no-op). */
  onTargetWithoutPick?(targetId: string): void;
  itemsTitle?: string;
  targetsTitle?: string;
}

const ITEM_PREFIX = "item:";
const TARGET_PREFIX = "target:";

const INSTRUCTIONS =
  "Nhấn Space để chọn thẻ, dùng phím mũi tên để chuyển tới vị trí rồi nhấn Space để đặt. Nhấn Escape để hủy.";

const baseButtonSx = {
  display: "block",
  width: "100%",
  minHeight: 44,
  textAlign: "left",
  font: "inherit",
  color: "text.primary",
  bgcolor: "background.paper",
  border: "2px solid var(--lh-border-subtle)",
  borderRadius: 2,
  px: 1.5,
  py: 1,
  cursor: "pointer",
  "&:focus-visible": { outline: "3px solid var(--lh-action-primary)", outlineOffset: 2 },
  "&:disabled": { cursor: "default", opacity: 0.7 },
} as const;

function DraggableItem({
  item,
  picked,
  disabled,
  onPick,
}: {
  item: TapOrDragItem;
  picked: boolean;
  disabled: boolean;
  onPick(): void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: ITEM_PREFIX + item.id,
    disabled,
  });
  return (
    <Box
      component="button"
      type="button"
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      aria-pressed={picked}
      aria-disabled={undefined}
      disabled={disabled}
      onClick={onPick}
      sx={{
        ...baseButtonSx,
        touchAction: "none",
        transform: CSS.Translate.toString(transform),
        position: "relative",
        zIndex: isDragging ? 2 : undefined,
        borderColor: picked ? "var(--lh-action-primary)" : "var(--lh-border-subtle)",
        bgcolor: picked ? "var(--lh-selection-bg)" : "background.paper",
      }}
    >
      {item.icon ? (
        <span
          aria-hidden="true"
          style={{
            display: "inline-flex",
            flexShrink: 0,
            marginRight: 8,
            verticalAlign: "middle",
          }}
        >
          {item.icon}
        </span>
      ) : null}
      {item.label}
      {item.note ? (
        <Typography component="span" variant="caption" sx={{ ml: 1 }}>
          {item.note}
        </Typography>
      ) : null}
    </Box>
  );
}

function DropTarget({
  target,
  disabled,
  buttonRef,
  onTap,
}: {
  target: TapOrDragTarget;
  disabled: boolean;
  buttonRef(el: HTMLButtonElement | null): void;
  onTap(): void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: TARGET_PREFIX + target.id, disabled });
  const accent =
    target.state === "bad"
      ? "var(--lh-blood-red)"
      : target.state === "ok"
        ? "var(--lh-action-primary)"
        : isOver
          ? "var(--lh-action-primary)"
          : "var(--lh-border-subtle)";
  return (
    <Box
      component="button"
      type="button"
      ref={(el: HTMLButtonElement | null) => {
        setNodeRef(el);
        buttonRef(el);
      }}
      data-state={target.state}
      disabled={disabled}
      onClick={onTap}
      sx={{
        ...baseButtonSx,
        borderColor: accent,
        bgcolor: isOver ? "var(--lh-selection-bg)" : "background.paper",
      }}
    >
      <strong>{target.label}</strong>
      {target.filled ? (
        <Typography component="span" sx={{ display: "block", fontWeight: 700 }}>
          {target.filledIcon ? (
            <span
              aria-hidden="true"
              style={{
                display: "inline-flex",
                flexShrink: 0,
                marginRight: 8,
                verticalAlign: "middle",
              }}
            >
              {target.filledIcon}
            </span>
          ) : null}
          {target.filled}
        </Typography>
      ) : null}
    </Box>
  );
}

/**
 * Place items onto targets by dragging (@dnd-kit pointer/touch), by tapping an
 * item then a target, or with the keyboard (Space picks, arrows move between
 * targets, Space places, Escape cancels).
 */
export default function TapOrDrag({
  items,
  targets,
  onPlace,
  disabled = false,
  keepSelection = false,
  onTargetWithoutPick,
  itemsTitle,
  targetsTitle,
}: TapOrDragProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const targetEls = useRef<(HTMLButtonElement | null)[]>([]);
  const dndId = useId();

  // Keyboard placement is handled by our own pick/arrow/place model (below), so no KeyboardSensor.
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
  );

  const place = (itemId: string, targetId: string) => {
    if (disabled) return;
    if (!keepSelection) setPicked(null);
    onPlace(itemId, targetId);
  };

  const onDragEnd = (e: DragEndEvent) => {
    const from = String(e.active.id);
    const over = e.over ? String(e.over.id) : "";
    if (from.startsWith(ITEM_PREFIX) && over.startsWith(TARGET_PREFIX)) {
      place(from.slice(ITEM_PREFIX.length), over.slice(TARGET_PREFIX.length));
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (picked === null) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setPicked(null);
      return;
    }
    const dir =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? -1
          : 0;
    if (dir === 0) return;
    e.preventDefault();
    const els = targetEls.current.filter((x): x is HTMLButtonElement => x !== null);
    if (els.length === 0) return;
    const at = els.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      at === -1 ? (dir === 1 ? 0 : els.length - 1) : (at + dir + els.length) % els.length;
    els[next].focus();
  };

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      onDragStart={() => setPicked(null)}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: { draggable: INSTRUCTIONS },
        announcements: {
          onDragStart: () => "Đã nhấc thẻ.",
          onDragOver: () => undefined,
          onDragEnd: () => "Đã thả thẻ.",
          onDragCancel: () => "Đã hủy kéo thẻ.",
        },
      }}
    >
      <Box
        onKeyDown={onKeyDown}
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
          gap: 2,
        }}
      >
        <Box sx={{ display: "grid", gap: 1, alignContent: "start" }}>
          {itemsTitle ? (
            <Typography component="h3" sx={{ fontWeight: 800 }}>
              {itemsTitle}
            </Typography>
          ) : null}
          {items.map((item) => (
            <DraggableItem
              key={item.id}
              item={item}
              picked={picked === item.id}
              disabled={disabled}
              onPick={() => setPicked((p) => (p === item.id ? null : item.id))}
            />
          ))}
        </Box>
        <Box sx={{ display: "grid", gap: 1, alignContent: "start" }}>
          {targetsTitle ? (
            <Typography component="h3" sx={{ fontWeight: 800 }}>
              {targetsTitle}
            </Typography>
          ) : null}
          {targets.map((t, i) => (
            <DropTarget
              key={t.id}
              target={t}
              disabled={disabled}
              buttonRef={(el) => {
                targetEls.current[i] = el;
              }}
              onTap={() => {
                if (picked !== null) place(picked, t.id);
                else onTargetWithoutPick?.(t.id);
              }}
            />
          ))}
        </Box>
      </Box>
      <Typography role="status" sx={{ mt: 1, minHeight: "1.5em" }} color="text.secondary">
        {picked !== null
          ? `Đang chọn: ${items.find((x) => x.id === picked)?.label ?? ""} — chọn vị trí để đặt`
          : ""}
      </Typography>
    </DndContext>
  );
}
