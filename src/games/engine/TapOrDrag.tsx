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
import { Box, Typography, type SxProps, type Theme } from "@mui/material";
import {
  memo,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

export interface TapOrDragItem {
  id: string;
  label: string;
  /** Optional icon rendered inside <span aria-hidden="true"> before label. */
  icon?: ReactNode;
  /** Small secondary text, e.g. "Đã ghép". */
  note?: string;
  /** Optional icon rendered (aria-hidden) before the note text. */
  noteIcon?: ReactNode;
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

/** What a custom-rendered target needs to reflect the drag in its own art. */
export interface TapOrDragTargetState {
  /** A dragged item is over this target. */
  over: boolean;
  /** An item is picked or being dragged. */
  armed: boolean;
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
  /**
   * When true (default: true if items.length === targets.length > 0), pairs row i of items
   * with row i of targets in CSS grid so each item matches the height of its counterpart.
   */
  equalRowHeights?: boolean;
  /**
   * When true (default: true if isPaired), renders items frameless and centered in the cell
   * with tactile drag-and-drop styling.
   */
  framelessItems?: boolean;
  /**
   * "scene": a narrow column of icon tiles (one row of tiles on phones) next to a wide
   * target area, for targets drawn with `renderTarget`.
   */
  layout?: "list" | "scene";
  /**
   * Replaces a target's text body with custom art. The target stays one button whose
   * accessible name is `label` (plus `filled`), so tap, keyboard and tests are unchanged.
   */
  renderTarget?(target: TapOrDragTarget, state: TapOrDragTargetState): ReactNode;
}

const ITEM_PREFIX = "item:";
const TARGET_PREFIX = "target:";

const INSTRUCTIONS =
  "Nhấn Space để chọn thẻ, dùng phím mũi tên để chuyển tới vị trí rồi nhấn Space để đặt. Nhấn Escape để hủy.";

const baseButtonSx = {
  display: "block",
  width: "100%",
  minHeight: 48,
  textAlign: "left",
  font: "inherit",
  color: "text.primary",
  bgcolor: "background.paper",
  border: "2px solid var(--lh-border-subtle)",
  borderRadius: 2,
  px: 1.5,
  py: 1.25,
  cursor: "pointer",
  "&:focus-visible": { outline: "3px solid var(--lh-action-primary)", outlineOffset: 2 },
  "&:disabled": { cursor: "default", opacity: 0.8 },
} as const;

interface DraggableItemProps {
  item: TapOrDragItem;
  picked: boolean;
  disabled: boolean;
  onPick(): void;
  sx?: SxProps<Theme>;
  frameless?: boolean;
  /** Icon above label in a translucent-bordered tile (scene layout). */
  tile?: boolean;
  "data-row"?: number;
  "data-col"?: number;
}

const DraggableItem = memo(function DraggableItem({
  item,
  picked,
  disabled,
  onPick,
  sx,
  frameless = false,
  tile = false,
  "data-row": dataRow,
  "data-col": dataCol,
}: DraggableItemProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: ITEM_PREFIX + item.id,
    disabled,
  });

  const isMatched = Boolean(item.note);

  // CRITICAL PERFORMANCE (SA & Tech Lead):
  // 1. Apply transform directly via inline style instead of Emotion `sx` to bypass Emotion CSS class re-generation.
  // 2. Disable CSS transitions during dragging to eliminate 60fps coordinate lag and jitter.
  // 3. Promote dragging element to GPU compositor layer with willChange: transform.
  const transformStyle: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    touchAction: "none",
    willChange: isDragging ? "transform" : "auto",
  };

  return (
    <Box
      component="button"
      type="button"
      ref={setNodeRef}
      style={transformStyle}
      {...attributes}
      {...listeners}
      aria-pressed={picked}
      aria-disabled={undefined}
      disabled={disabled}
      onClick={onPick}
      data-row={dataRow}
      data-col={dataCol}
      sx={{
        ...baseButtonSx,
        position: "relative",
        zIndex: isDragging ? 1000 : undefined,
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        justifyContent: frameless ? "center" : "space-between",
        gap: 1.5,
        cursor: disabled ? "default" : isDragging ? "grabbing" : "grab",
        userSelect: "none",
        ...(tile && {
          flexDirection: "column",
          justifyContent: "center",
          gap: 0.5,
          minHeight: { xs: 84, sm: 100 },
          px: 1,
          borderRadius: 4,
          textAlign: "center",
          backdropFilter: "blur(6px)",
        }),
        borderColor: picked
          ? "var(--lh-action-primary)"
          : isMatched
            ? "var(--lh-quest-done-ring)"
            : tile
              ? "color-mix(in srgb, var(--lh-action-primary) 16%, transparent)"
              : frameless
                ? "transparent"
                : "var(--lh-border-subtle)",
        bgcolor: picked
          ? "var(--lh-selection-bg)"
          : isMatched
            ? "var(--lh-quest-done-soft)"
            : tile
              ? "color-mix(in srgb, var(--lh-surface-card) 55%, transparent)"
              : frameless
                ? "transparent"
                : "background.paper",
        boxShadow: isDragging
          ? "0 12px 28px rgba(0,0,0,0.22)"
          : isMatched
            ? "0 1px 3px rgba(35, 129, 75, 0.15)"
            : "none",
        transition: isDragging
          ? "none"
          : "border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          borderColor: picked
            ? "var(--lh-action-primary)"
            : isMatched
              ? "var(--lh-quest-done)"
              : "var(--lh-action-soft-border)",
          bgcolor: picked
            ? "var(--lh-selection-bg)"
            : isMatched
              ? "var(--lh-quest-done-soft)"
              : frameless
                ? "var(--lh-action-soft)"
                : "background.paper",
        },
        "&:active": {
          cursor: disabled ? "default" : "grabbing",
        },
        ...sx,
      }}
    >
      <Box
        component="span"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: frameless || tile ? "center" : "flex-start",
          flexDirection: tile ? "column" : "row",
          minWidth: 0,
          gap: tile ? 0.5 : 1.25,
        }}
      >
        {item.icon ? (
          <span
            aria-hidden="true"
            style={{
              display: "inline-flex",
              flexShrink: 0,
              verticalAlign: "middle",
            }}
          >
            {item.icon}
          </span>
        ) : null}
        <Typography
          component="span"
          sx={{
            fontWeight: 700,
            fontSize: tile ? { xs: "0.875rem", sm: "1rem" } : frameless ? "1.0625rem" : "0.9375rem",
            color: "text.primary",
            letterSpacing: "0.01em",
          }}
        >
          {item.label}
        </Typography>
      </Box>

      {item.note ? (
        <Box
          component="span"
          sx={{
            ml: frameless ? 0.5 : "auto",
            flexShrink: 0,
            display: "inline-flex",
            alignItems: "center",
            px: 1.25,
            py: 0.35,
            borderRadius: "999px",
            fontSize: "0.8125rem",
            fontWeight: 700,
            bgcolor: "var(--lh-quest-done)",
            color: "#FFFFFF",
            boxShadow: "0 1px 3px rgba(35, 129, 75, 0.35)",
            lineHeight: 1.2,
            whiteSpace: "nowrap",
          }}
        >
          {item.noteIcon ? (
            <span aria-hidden="true" style={{ display: "inline-flex", marginRight: 4 }}>
              {item.noteIcon}
            </span>
          ) : null}
          {item.note}
        </Box>
      ) : null}
    </Box>
  );
});

interface DropTargetProps {
  target: TapOrDragTarget;
  disabled: boolean;
  armed?: boolean;
  render?: TapOrDragProps["renderTarget"];
  buttonRef(el: HTMLButtonElement | null): void;
  onTap(): void;
  sx?: SxProps<Theme>;
  "data-row"?: number;
  "data-col"?: number;
}

const DropTarget = memo(function DropTarget({
  target,
  disabled,
  armed = false,
  render,
  buttonRef,
  onTap,
  sx,
  "data-row": dataRow,
  "data-col": dataCol,
}: DropTargetProps) {
  const { setNodeRef, isOver } = useDroppable({ id: TARGET_PREFIX + target.id, disabled });
  const isFilled = Boolean(target.filled && target.filled !== "Chưa ghép");
  const accent =
    target.state === "bad"
      ? "var(--lh-blood-red)"
      : target.state === "ok"
        ? "var(--lh-action-primary)"
        : isOver
          ? "var(--lh-action-primary)"
          : isFilled
            ? "var(--lh-quest-done-ring)"
            : "var(--lh-border-subtle)";

  if (render) {
    return (
      <Box
        component="button"
        type="button"
        ref={(el: HTMLButtonElement | null) => {
          setNodeRef(el);
          buttonRef(el);
        }}
        aria-label={target.filled ? `${target.label}, ${target.filled}` : target.label}
        data-state={target.state}
        disabled={disabled}
        onClick={onTap}
        sx={{
          display: "block",
          width: "100%",
          p: 0,
          m: 0,
          font: "inherit",
          border: 0,
          borderRadius: 3,
          bgcolor: "transparent",
          cursor: disabled ? "default" : "pointer",
          "&:focus-visible": { outline: "3px solid var(--lh-action-primary)", outlineOffset: 3 },
          ...sx,
        }}
      >
        {render(target, { over: isOver, armed })}
      </Box>
    );
  }

  const bg =
    target.state === "bad"
      ? "var(--lh-blood-soft)"
      : target.state === "ok"
        ? "var(--lh-quest-done-soft)"
        : isOver
          ? "var(--lh-selection-bg)"
          : isFilled
            ? "var(--lh-quest-done-soft)"
            : "background.paper";

  return (
    <Box
      component="button"
      type="button"
      ref={(el: HTMLButtonElement | null) => {
        setNodeRef(el);
        buttonRef(el);
      }}
      data-state={target.state}
      data-row={dataRow}
      data-col={dataCol}
      disabled={disabled}
      onClick={onTap}
      sx={{
        ...baseButtonSx,
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        borderColor: accent,
        bgcolor: bg,
        boxShadow: isFilled ? "0 1px 3px rgba(35, 129, 75, 0.12)" : "none",
        transition: "border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease",
        "&:hover": {
          borderColor:
            accent !== "var(--lh-border-subtle)" ? accent : "var(--lh-action-soft-border)",
        },
        ...sx,
      }}
    >
      <Box
        component="strong"
        sx={{
          display: "block",
          fontSize: "0.9375rem",
          fontWeight: 700,
          lineHeight: 1.35,
          color: "text.primary",
        }}
      >
        {target.label}
      </Box>
      {target.filled ? (
        <Typography
          component="span"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            fontWeight: isFilled ? 700 : 500,
            fontSize: "0.875rem",
            mt: 0.5,
            color: isFilled ? "var(--lh-quest-done)" : "text.secondary",
          }}
        >
          {target.filledIcon ? (
            <span
              aria-hidden="true"
              style={{
                display: "inline-flex",
                flexShrink: 0,
                marginRight: 6,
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
});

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
  equalRowHeights,
  framelessItems,
  layout = "list",
  renderTarget,
}: TapOrDragProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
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
    setDragging(false);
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

  const isScene = layout === "scene";
  const armed = !disabled && (dragging || picked !== null);
  const isPaired =
    !isScene && (equalRowHeights ?? (items.length > 0 && items.length === targets.length));
  const isFrameless = framelessItems ?? isPaired;
  const hasHeader = Boolean(itemsTitle || targetsTitle);
  const rowOffset = hasHeader ? 2 : 1;

  return (
    <DndContext
      id={dndId}
      sensors={sensors}
      onDragStart={() => {
        setPicked(null);
        setDragging(true);
      }}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragging(false)}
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
      {isPaired ? (
        <Box
          onKeyDown={onKeyDown}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
            columnGap: 2,
            rowGap: 1.5,
            alignItems: "stretch",
          }}
        >
          {itemsTitle ? (
            <Typography
              component="h3"
              sx={{
                fontWeight: 800,
                gridColumn: { xs: 1, sm: 1 },
                gridRow: { xs: "auto", sm: 1 },
                mb: { xs: 0, sm: 0.5 },
              }}
            >
              {itemsTitle}
            </Typography>
          ) : null}

          {items.map((item, i) => (
            <DraggableItem
              key={item.id}
              item={item}
              picked={picked === item.id}
              disabled={disabled}
              frameless={isFrameless}
              data-row={i + rowOffset}
              data-col={1}
              onPick={() => setPicked((p) => (p === item.id ? null : item.id))}
              sx={{
                gridColumn: { xs: 1, sm: 1 },
                gridRow: { xs: "auto", sm: i + rowOffset },
              }}
            />
          ))}

          {targetsTitle ? (
            <Typography
              component="h3"
              sx={{
                fontWeight: 800,
                gridColumn: { xs: 1, sm: 2 },
                gridRow: { xs: "auto", sm: 1 },
                mt: { xs: 1.5, sm: 0 },
                mb: { xs: 0, sm: 0.5 },
              }}
            >
              {targetsTitle}
            </Typography>
          ) : null}

          {targets.map((t, i) => (
            <DropTarget
              key={t.id}
              target={t}
              disabled={disabled}
              data-row={i + rowOffset}
              data-col={2}
              buttonRef={(el) => {
                targetEls.current[i] = el;
              }}
              onTap={() => {
                if (picked !== null) place(picked, t.id);
                else onTargetWithoutPick?.(t.id);
              }}
              sx={{
                gridColumn: { xs: 1, sm: 2 },
                gridRow: { xs: "auto", sm: i + rowOffset },
              }}
            />
          ))}
        </Box>
      ) : (
        <Box
          onKeyDown={onKeyDown}
          sx={{
            display: "grid",
            gridTemplateColumns: isScene
              ? { xs: "minmax(0, 1fr)", sm: "minmax(150px, 200px) minmax(0, 1fr)" }
              : { xs: "1fr", sm: "1fr 1fr" },
            gap: 2,
          }}
        >
          <Box
            sx={{
              display: "grid",
              gap: isScene ? 1.5 : 1,
              alignContent: "start",
              gridTemplateColumns: isScene
                ? { xs: "repeat(3, minmax(0, 1fr))", sm: "minmax(0, 1fr)" }
                : undefined,
            }}
          >
            {itemsTitle ? (
              <Typography component="h3" sx={{ fontWeight: 800, gridColumn: "1 / -1" }}>
                {itemsTitle}
              </Typography>
            ) : null}
            {items.map((item) => (
              <DraggableItem
                key={item.id}
                item={item}
                picked={picked === item.id}
                disabled={disabled}
                tile={isScene}
                onPick={() => setPicked((p) => (p === item.id ? null : item.id))}
              />
            ))}
          </Box>
          <Box sx={{ display: "grid", gap: 1, alignContent: "start", minWidth: 0 }}>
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
                armed={armed}
                render={renderTarget}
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
      )}
      <Typography role="status" sx={{ mt: 1, minHeight: "1.5em" }} color="text.secondary">
        {picked !== null
          ? `Đang chọn: ${items.find((x) => x.id === picked)?.label ?? ""} — chọn vị trí để đặt`
          : ""}
      </Typography>
    </DndContext>
  );
}
