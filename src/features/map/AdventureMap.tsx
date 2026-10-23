"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useAudio, useMusicScene } from "@/audio/AudioProvider";
import PageContainer from "@/components/PageContainer";
import { PageHeading } from "@/features/shell/RouteGuard";
import { useProgress } from "@/storage/ProgressProvider";
import { tokens } from "@/styles/color";
import { glassSurfaceSx } from "@/styles/glass";
import { mapPalette } from "@/styles/mapPalette";
import HongHongSprite from "./HongHongSprite";
import { LANDSCAPE_VIEWBOX, PORTRAIT_VIEWBOX, buildWaypoints } from "./layout";
import { buildBeadModel, buildMapModel, milestone, restingWaypointFor } from "./mapModel";
import MapBeadButton from "./MapBeadButton";
import MapBottomSheet from "./MapBottomSheet";
import MapNodeButton from "./MapNodeButton";
import MapPreviewCard from "./MapPreviewCard";
import RelicBag from "./RelicBag";
import { useRevealAnimation } from "./useRevealAnimation";
import WorldArt from "./WorldArt";

const LANDSCAPE_WPS = buildWaypoints("landscape");
const PORTRAIT_WPS = buildWaypoints("portrait");

// Viewbox units -> CSS percentages of the map frame.
const pct = (v: number, size: number) => `${((v / size) * 100).toFixed(3)}%`;
const lx = (x: number) => pct(x, LANDSCAPE_VIEWBOX.width);
const ly = (y: number) => pct(y, LANDSCAPE_VIEWBOX.height);
const px = (x: number) => pct(x, PORTRAIT_VIEWBOX.width);
const py = (y: number) => pct(y, PORTRAIT_VIEWBOX.height);

export default function AdventureMap() {
  const router = useRouter();
  const state = useProgress();
  useMusicScene();
  const { play } = useAudio();

  const isReady = state.status === "ready";
  const progress = state.status === "ready" ? state.progress : null;
  const hasPlayer = Boolean(progress?.player);

  const currentMilestone = useMemo(() => (progress ? milestone(progress) : 0), [progress]);
  const restWaypoint = useMemo(
    () => (progress ? restingWaypointFor(progress, currentMilestone) : undefined),
    [progress, currentMilestone],
  );

  const playSfx = useCallback(
    (sfx: "success" | "error") => {
      play(sfx);
    },
    [play],
  );

  const {
    pos,
    facing,
    running,
    atNode,
    popKey,
    shakeKey,
    say,
    liveMessage,
    liveKey,
    durMs,
    revealedMilestone,
    nudgeLocked,
    fastForward,
  } = useRevealAnimation({
    milestone: currentMilestone,
    restWaypoint,
    ready: isReady,
    hasPlayer,
    playSfx,
  });

  const nodes = useMemo(
    () => (progress ? buildMapModel(progress, revealedMilestone) : []),
    [progress, revealedMilestone],
  );

  // Active desktop hover preview node
  const [activePreviewNodeId, setActivePreviewNodeId] = useState<string | null>(null);
  // Active mobile/touch bottom sheet node
  const [activeSheetNode, setActiveSheetNode] = useState<(typeof nodes)[0] | null>(null);

  const lastPointerTypeRef = useRef<string>("mouse");
  const cardHoverRef = useRef<boolean>(false);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (leaveTimerRef.current) {
        clearTimeout(leaveTimerRef.current);
      }
    };
  }, []);

  // Escape key closes hover card, focus remains on currently focused element.
  // The bottom sheet handles its own Escape (close + restore focus to its node): closing it
  // here too would re-render between the two window listeners and unregister the sheet's
  // listener before it runs, dropping focus to <body>.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActivePreviewNodeId(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handlePointerDown = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    lastPointerTypeRef.current = e.pointerType || "mouse";
  }, []);

  const handleTouchStart = useCallback(() => {
    lastPointerTypeRef.current = "touch";
  }, []);

  const handleNodeClick = useCallback(
    (node: (typeof nodes)[0]) => {
      if (running) {
        fastForward();
      }

      if (node.state === "locked") {
        nudgeLocked(node.id, node.lockedSay || "Chưa mở khóa!");
        return;
      }

      const isTouch =
        lastPointerTypeRef.current === "touch" || lastPointerTypeRef.current === "pen";

      if (isTouch) {
        if (activeSheetNode?.id === node.id) {
          // Second tap on the same node enters
          if (node.href) router.push(node.href);
        } else {
          // First tap opens bottom sheet
          setActiveSheetNode(node);
          setActivePreviewNodeId(null);
        }
      } else {
        // Mouse / keyboard click enters immediately
        if (node.href) router.push(node.href);
      }
    },
    [running, fastForward, activeSheetNode, nudgeLocked, router],
  );

  const handleNodeMouseEnter = useCallback((node: (typeof nodes)[0]) => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    if (lastPointerTypeRef.current === "mouse") {
      setActivePreviewNodeId(node.id);
    }
  }, []);

  const handleNodeMouseLeave = useCallback(() => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
    }
    leaveTimerRef.current = setTimeout(() => {
      if (!cardHoverRef.current) {
        setActivePreviewNodeId(null);
      }
    }, 80);
  }, []);

  const handleCardMouseEnter = useCallback(() => {
    cardHoverRef.current = true;
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  }, []);

  const handleCardMouseLeave = useCallback(() => {
    cardHoverRef.current = false;
    setActivePreviewNodeId(null);
  }, []);

  const handleSheetAction = useCallback(() => {
    if (activeSheetNode?.href) {
      router.push(activeSheetNode.href);
    }
  }, [activeSheetNode, router]);

  const handleCloseSheet = useCallback(() => {
    setActiveSheetNode(null);
  }, []);

  // Vessel fill level based on milestone/progress
  const vesselFill = useMemo(() => {
    if (!progress) return 0;
    if (progress.gateSolvedAt !== null) return 3;
    if (progress.chapters["me-cung-trai-tim"].clearedAt !== null) return 2.5;
    if (progress.chapters["phao-dai-mien-dich"].clearedAt !== null) return 2;
    if (progress.chapters["vuong-quoc-mau"].clearedAt !== null) return 1;
    return 0;
  }, [progress]);

  const islandsUnlocked = useMemo(() => {
    const m = revealedMilestone ?? currentMilestone;
    return {
      chapter1: true,
      chapter2: m >= 1,
      chapter3: m >= 2,
      gate: m >= 3,
      treasure: m >= 3,
    };
  }, [revealedMilestone, currentMilestone]);

  const beads = useMemo(
    () => (progress ? buildBeadModel(progress, revealedMilestone) : []),
    [progress, revealedMilestone],
  );

  const handleBeadClick = useCallback(
    (bead: (typeof beads)[0]) => {
      if (running) fastForward();
      if (bead.href === null) {
        nudgeLocked(bead.id, bead.lockedSay ?? "Chưa mở khóa!");
        return;
      }
      router.push(bead.href);
    },
    [running, fastForward, nudgeLocked, router],
  );

  if (!isReady || !progress || !progress.player) return null;

  const playerName = progress.player.name;
  const relicsCollected: [boolean, boolean, boolean] = [
    progress.chapters["vuong-quoc-mau"].clearedAt !== null,
    progress.chapters["phao-dai-mien-dich"].clearedAt !== null,
    progress.chapters["me-cung-trai-tim"].clearedAt !== null,
  ];

  const currentWpLand = LANDSCAPE_WPS[pos] ?? { x: 340, y: 560 };
  const currentWpPort = PORTRAIT_WPS[pos] ?? { x: 150, y: 830 };

  return (
    <PageContainer
      tier="stage"
      sx={{
        pb: { xs: 5, sm: 6 }, // 40 / 48: air under the map frame
      }}
    >
      {/* ─── Screen Reader Live Region ─── */}
      <Box
        component="div"
        aria-live="polite"
        aria-atomic="true"
        data-testid="map-live-region"
        data-key={liveKey}
        sx={{
          position: "absolute",
          width: "1px",
          height: "1px",
          p: 0,
          margin: "-1px",
          overflow: "hidden",
          clip: "rect(0, 0, 0, 0)",
          whiteSpace: "nowrap",
          border: 0,
        }}
      >
        <span key={liveKey}>{liveMessage}</span>
      </Box>

      {/* ─── Header: Page Heading, Greeting & Relic Bag (PT .head) ─── */}
      <Box
        className="head"
        sx={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: { xs: 2, sm: "16px 24px" },
          mb: { xs: 2, sm: "20px" },
          // Heading and greeting sit on the page, not on a card: give them a glass surface (spec O11).
          ...glassSurfaceSx,
          px: { xs: 2, sm: 3 },
          py: { xs: 1.5, sm: 2 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <PageHeading
            sx={{
              fontFamily: "'Baloo 2', sans-serif",
              fontWeight: 800,
              fontSize: { xs: "34px", sm: "46px" },
              lineHeight: 1.05,
              color: tokens.neutral[900],
              letterSpacing: "-0.01em",
              m: 0,
            }}
          >
            Bản đồ phiêu lưu
          </PageHeading>
          <Typography
            sx={{
              fontFamily: "'Be Vietnam Pro', sans-serif",
              fontSize: { xs: "16px", sm: "17px" },
              lineHeight: 1.5,
              color: tokens.neutral[700],
              maxWidth: "60ch",
              mt: "6px",
              mb: 0,
            }}
          >
            Xin chào {playerName}! Đưa Hồng Hồng đi qua ba vùng đất trong cơ thể và mang về đủ ba
            bảo vật.
          </Typography>
        </Box>

        <RelicBag relicsCollected={relicsCollected} />
      </Box>

      {/* ─── Main Map Board Frame (PT .frame) ─── */}
      <Box
        data-reveal={running ? "running" : "idle"}
        className="frame"
        sx={{
          position: "relative",
          width: "100%",
          maxWidth: { xs: 560, md: "100%" }, // md: fill the 1200 stage column
          aspectRatio: {
            xs: `${PORTRAIT_VIEWBOX.width} / ${PORTRAIT_VIEWBOX.height}`,
            md: `${LANDSCAPE_VIEWBOX.width} / ${LANDSCAPE_VIEWBOX.height}`,
          },
          mx: "auto",
          borderRadius: { xs: "22px", sm: "30px" },
          border: { xs: "4px solid #FFFFFF", sm: "6px solid #FFFFFF" },
          backgroundColor: tokens.premium[100], // #F6E7C6 PT frame ground
          boxShadow: {
            xs: `0 3px 0 ${tokens.neutral[200]}, 0 20px 40px -26px ${mapPalette.shadow.frame}`,
            sm: `0 3px 0 ${tokens.neutral[200]}, 0 22px 44px -26px ${mapPalette.shadow.frame}`,
          },
          overflow: "visible",
        }}
      >
        {/* Artwork Layer (Overflow hidden for the art) */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            borderRadius: "inherit",
            pointerEvents: "none",
          }}
        >
          <WorldArt vesselFill={vesselFill} islandsUnlocked={islandsUnlocked} />
        </Box>

        {/* Sea label: "Biển huyết tương" (PT .sea-label) */}
        <Box
          component="span"
          className="sea-label"
          aria-hidden="true"
          sx={{
            // The portrait illustration has no open sea big enough for the label.
            display: { xs: "none", md: "block" },
            position: "absolute",
            left: "3.5%",
            top: "37%",
            fontFamily: "'Be Vietnam Pro', sans-serif",
            fontStyle: "italic",
            fontWeight: 500,
            fontSize: { xs: "14px", md: "15px" },
            color: tokens.premium[700], // #82591D
            letterSpacing: "0.02em",
            textShadow: mapPalette.illustration.labelHalo,
            pointerEvents: "none",
            userSelect: "none",
            zIndex: 1,
          }}
        >
          Biển huyết tương
        </Box>

        {/* ─── Hong Hong Guide Character ─── */}
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            overflow: "clip",
            pointerEvents: "none",
            zIndex: 6,
          }}
        >
          <Box
            data-testid="hong-hong-guide"
            data-pos={pos}
            className={`hh-guide${running ? " running" : ""}${atNode ? " at-node" : ""}`}
            style={{
              transform: "translate(var(--hh-x), var(--hh-y))",
            }}
            sx={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              zIndex: 6,
              "--hh-x": {
                xs: px(currentWpPort.x),
                md: lx(currentWpLand.x),
              },
              "--hh-y": {
                xs: py(currentWpPort.y),
                md: ly(currentWpLand.y),
              },
              transitionProperty: "transform",
              transitionTimingFunction: "linear",
              transitionDuration: `${durMs}ms`,
              "& .hh": {
                left: 0,
                top: 0,
                width: { xs: "56px !important", md: "64px !important" },
                height: { xs: "66px !important", md: "76px !important" },
                transform: atNode
                  ? {
                      xs: "translate(calc(-50% - 50px), -72%) !important",
                      // Landscape art has background characters left of the nodes,
                      // so Hồng Hồng waits on the right-hand side there.
                      md: "translate(calc(-50% + 58px), -72%) !important",
                    }
                  : "translate(-50%, -92%) !important",
                "& .hh-shadow": {
                  width: { xs: "36px !important", md: "42px !important" },
                  height: { xs: "9px !important", md: "10px !important" },
                  ml: { xs: "-18px !important", md: "-21px !important" },
                },
              },
            }}
          >
            <Box sx={{ position: "absolute", left: 0, top: 0, width: 0, height: 0 }}>
              <HongHongSprite running={running} facing={facing} atNode={atNode} durMs={durMs} />

              {/* Hong Hong Speech Bubble */}
              {say && (
                <Box
                  className="say"
                  sx={{
                    position: "absolute",
                    left: atNode ? { xs: "-50px", md: "58px" } : "0px",
                    bottom: atNode ? { xs: "56px", md: "65px" } : { xs: "70px", md: "80px" },
                    transform: "translateX(-50%)",
                    width: "max-content",
                    maxWidth: 240,
                    px: 1.75,
                    py: 1,
                    borderRadius: 3.5,
                    backgroundColor: "background.paper",
                    color: "text.primary",
                    fontSize: "0.88rem",
                    fontWeight: 700,
                    lineHeight: 1.3,
                    textAlign: "center",
                    boxShadow: "0 10px 24px -10px rgba(33, 31, 27, 0.45)",
                    border: "1px solid",
                    borderColor: "divider",
                    animation: "say-pop 0.3s cubic-bezier(0.3, 1.6, 0.5, 1)",
                    zIndex: 8,
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      left: "50%",
                      top: "100%",
                      marginLeft: "-7px",
                      border: "7px solid transparent",
                      borderTopColor: "background.paper",
                    },
                    "@keyframes say-pop": {
                      "0%": { transform: "translate(-50%, 6px) scale(0.85)", opacity: 0 },
                      "100%": { transform: "translate(-50%, 0) scale(1)", opacity: 1 },
                    },
                  }}
                >
                  {say}
                </Box>
              )}
            </Box>
          </Box>
        </Box>

        {/* ─── Navigation of 5 Map Nodes ─── */}
        <Box
          component="nav"
          aria-label="Bản đồ phiêu lưu"
          sx={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <Box
            component="ol"
            sx={{
              listStyle: "none",
              m: 0,
              p: 0,
              width: "100%",
              height: "100%",
              position: "relative",
            }}
          >
            {nodes.map((node) => {
              const wpL = LANDSCAPE_WPS[node.waypoint] ?? { x: 0, y: 0 };
              const wpP = PORTRAIT_WPS[node.waypoint] ?? { x: 0, y: 0 };
              const xl = lx(wpL.x);
              const yl = ly(wpL.y);
              const xp = px(wpP.x);
              const yp = py(wpP.y);
              const isGate = node.kind === "gate";

              return (
                <Box
                  component="li"
                  key={node.id}
                  sx={{
                    listStyle: "none",
                    m: 0,
                    p: 0,
                    position: "absolute",
                    left: { xs: xp, md: xl },
                    top: { xs: yp, md: yl },
                    width: { xs: isGate ? 50 : 64, md: isGate ? 58 : 74 },
                    height: { xs: isGate ? 50 : 64, md: isGate ? 58 : 74 },
                    transform: "translate(-50%, -50%)",
                    pointerEvents: "none",
                    zIndex: activePreviewNodeId === node.id ? 10 : node.state === "current" ? 5 : 3,
                  }}
                >
                  <MapNodeButton
                    node={node}
                    isPop={popKey === node.id}
                    isShake={shakeKey === node.id}
                    hideBubble={!atNode && !running}
                    onPointerDown={handlePointerDown}
                    onTouchStart={handleTouchStart}
                    onClick={() => handleNodeClick(node)}
                    onMouseEnter={() => handleNodeMouseEnter(node)}
                    onMouseLeave={handleNodeMouseLeave}
                    onFocus={() => handleNodeMouseEnter(node)}
                    onBlur={handleNodeMouseLeave}
                  />

                  <MapPreviewCard
                    node={node}
                    visible={activePreviewNodeId === node.id}
                    onMouseEnter={handleCardMouseEnter}
                    onMouseLeave={handleCardMouseLeave}
                  />
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* ─── Level beads: clickable stops along the vessel route ─── */}
        <Box
          component="ul"
          aria-label="Nhiệm vụ trên đường đi"
          sx={{
            listStyle: "none",
            m: 0,
            p: 0,
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
          }}
        >
          {beads.map((bead) => {
            const bLand = LANDSCAPE_WPS[bead.waypoint];
            const bPort = PORTRAIT_WPS[bead.waypoint];
            return (
              <Box
                component="li"
                key={bead.id}
                sx={{
                  position: "absolute",
                  left: { xs: px(bPort.x), md: lx(bLand.x) },
                  top: { xs: py(bPort.y), md: ly(bLand.y) },
                  transform: "translate(-50%, -50%)",
                  zIndex: 2,
                  "&:hover, &:focus-within": { zIndex: 9 },
                }}
              >
                <MapBeadButton
                  bead={bead}
                  isShake={shakeKey === bead.id}
                  onClick={() => handleBeadClick(bead)}
                />
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* ─── Mobile/Touch Bottom Sheet ─── */}
      <MapBottomSheet
        node={activeSheetNode}
        open={activeSheetNode !== null}
        onClose={handleCloseSheet}
        onAction={handleSheetAction}
      />
    </PageContainer>
  );
}
