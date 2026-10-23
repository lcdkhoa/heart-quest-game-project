"use client";

import {
  DndContext,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core";
import { Box, Tooltip, Typography } from "@mui/material";
import { ArrowIcon } from "@/components/icons";
import { memo, useId, useState, type CSSProperties } from "react";

export interface ReorderListItem {
  /** Stable key of the entry (not its position). */
  key: string;
  label: string;
}

interface ReorderListProps {
  items: readonly ReorderListItem[];
  /** Move the entry at `from` so it ends up at `to`. */
  onMove(from: number, to: number): void;
  disabled?: boolean;
}

const MOVES = [
  { id: "up", rotate: "-90deg", name: "Đưa lên", tip: "Đưa bước này lên trên một bậc", delta: -1 },
  {
    id: "down",
    rotate: "90deg",
    name: "Đưa xuống",
    tip: "Đưa bước này xuống dưới một bậc",
    delta: 1,
  },
] as const;

interface RowProps {
  item: ReorderListItem;
  index: number;
  count: number;
  disabled: boolean;
  /** Where the dragged row would land relative to this one. */
  dropMark: "before" | "after" | null;
  onMove(from: number, to: number): void;
}

const Row = memo(function Row({ item, index, count, disabled, dropMark, onMove }: RowProps) {
  const drag = useDraggable({ id: item.key, disabled });
  const drop = useDroppable({ id: item.key, disabled });
  const y = drag.transform?.y ?? 0;

  // Vertical-only follow, applied inline (no Emotion re-generation while dragging).
  const style: CSSProperties = {
    transform: drag.isDragging ? `translate3d(0, ${y}px, 0)` : undefined,
    touchAction: "manipulation",
  };

  return (
    <Box
      component="li"
      ref={(el: HTMLLIElement | null) => {
        drag.setNodeRef(el);
        drop.setNodeRef(el);
      }}
      style={style}
      {...drag.listeners}
      data-drop={dropMark ?? undefined}
      sx={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 1,
        border: "2px solid",
        borderColor: drag.isDragging ? "var(--lh-action-primary)" : "var(--lh-border-subtle)",
        borderRadius: 3,
        bgcolor: drag.isDragging ? "var(--lh-selection-bg)" : "background.paper",
        boxShadow: drag.isDragging ? "0 12px 28px rgba(0,0,0,0.18)" : "none",
        zIndex: drag.isDragging ? 10 : undefined,
        p: 1,
        pl: 0.5,
        cursor: disabled ? "default" : drag.isDragging ? "grabbing" : "grab",
        userSelect: "none",
        transition: drag.isDragging ? "none" : "border-color .15s ease, background-color .15s ease",
        "&:hover": disabled ? undefined : { borderColor: "var(--lh-action-soft-border)" },
        // insertion line where the dragged row will land
        "&[data-drop]::after": {
          content: '""',
          position: "absolute",
          left: 8,
          right: 8,
          height: 4,
          borderRadius: 2,
          bgcolor: "var(--lh-action-primary)",
        },
        "&[data-drop='before']::after": { top: -8 },
        "&[data-drop='after']::after": { bottom: -8 },
      }}
    >
      <Box
        component="span"
        aria-hidden="true"
        sx={{
          flexShrink: 0,
          width: 24,
          textAlign: "center",
          color: "text.secondary",
          fontSize: "1.1rem",
          lineHeight: 1,
          opacity: disabled ? 0.3 : 0.7,
        }}
      >
        <svg viewBox="0 0 12 18" width="12" height="18" fill="currentColor" focusable="false">
          {[3, 9].flatMap((cx) =>
            [3, 9, 15].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.6" />),
          )}
        </svg>
      </Box>
      <Typography sx={{ flex: 1, minWidth: 0 }}>
        <b>{index + 1}.</b> {item.label}
      </Typography>
      {MOVES.map((m) => {
        const off = disabled || index + m.delta < 0 || index + m.delta >= count;
        return (
          <Tooltip key={m.id} title={m.tip} describeChild arrow placement="top">
            {/* span keeps the tooltip working while the button is disabled */}
            <Box component="span" sx={{ display: "inline-flex", flexShrink: 0 }}>
              <Box
                component="button"
                type="button"
                aria-label={`${m.name}: ${item.label}`}
                disabled={off}
                onPointerDown={(e) => e.stopPropagation()}
                onMouseDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={() => onMove(index, index + m.delta)}
                sx={{
                  minWidth: 44,
                  minHeight: 44,
                  font: "inherit",
                  fontSize: "1.1rem",
                  color: "var(--lh-action-primary)",
                  bgcolor: "background.paper",
                  border: "2px solid var(--lh-border-subtle)",
                  borderRadius: "50%",
                  cursor: "pointer",
                  transition: "border-color .15s ease, background-color .15s ease",
                  "&:hover:not(:disabled)": {
                    borderColor: "var(--lh-action-primary)",
                    bgcolor: "var(--lh-action-soft)",
                  },
                  "&:focus-visible": {
                    outline: "3px solid var(--lh-action-primary)",
                    outlineOffset: 2,
                  },
                  "&:disabled": { cursor: "default", opacity: 0.35, color: "text.secondary" },
                }}
              >
                <ArrowIcon size={20} sx={{ transform: `rotate(${m.rotate})` }} />
              </Box>
            </Box>
          </Tooltip>
        );
      })}
    </Box>
  );
});

/**
 * Ordered list the player rearranges by dragging a row up/down (mouse, or press-and-hold
 * on touch) or with the up/down arrow buttons, which carry a tooltip and an accessible name
 * "Đưa lên: …" / "Đưa xuống: …" and are the keyboard path.
 */
export default function ReorderList({ items, onMove, disabled = false }: ReorderListProps) {
  const dndId = useId();
  const [active, setActive] = useState<string | null>(null);
  const [overKey, setOverKey] = useState<string | null>(null);

  // MouseSensor (not PointerSensor) so a finger swipe still scrolls the page;
  // touch drags start after a short press instead.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 6 } }),
  );

  const indexOf = (key: string | null) =>
    key === null ? -1 : items.findIndex((x) => x.key === key);
  const from = indexOf(active);
  const to = indexOf(overKey);

  const reset = () => {
    setActive(null);
    setOverKey(null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    const a = indexOf(String(e.active.id));
    const b = e.over ? indexOf(String(e.over.id)) : -1;
    reset();
    if (!disabled && a !== -1 && b !== -1 && a !== b) onMove(a, b);
  };

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      onDragStart={(e) => setActive(String(e.active.id))}
      onDragOver={(e: DragOverEvent) => setOverKey(e.over ? String(e.over.id) : null)}
      onDragEnd={onDragEnd}
      onDragCancel={reset}
      accessibility={{
        announcements: {
          onDragStart: () => "Đã nhấc bước.",
          onDragOver: () => undefined,
          onDragEnd: () => "Đã thả bước.",
          onDragCancel: () => "Đã hủy kéo bước.",
        },
      }}
    >
      <Box component="ol" sx={{ listStyle: "none", p: 0, m: 0, display: "grid", gap: 1.5 }}>
        {items.map((item, i) => (
          <Row
            key={item.key}
            item={item}
            index={i}
            count={items.length}
            disabled={disabled}
            dropMark={
              from !== -1 && to === i && from !== to ? (from > to ? "before" : "after") : null
            }
            onMove={onMove}
          />
        ))}
      </Box>
    </DndContext>
  );
}
