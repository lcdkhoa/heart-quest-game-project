"use client";

import { Box, ButtonBase, CircularProgress, LinearProgress, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import CheckIcon from "@/components/icons/CheckIcon";
import { useReducedMotion } from "@/components/icons/useReducedMotion";
import LockIcon from "@/components/icons/LockIcon";
import PauseIcon from "@/components/icons/PauseIcon";
import PlayIcon from "@/components/icons/PlayIcon";
import ReplayIcon from "@/components/icons/ReplayIcon";
import RestartIcon from "@/components/icons/RestartIcon";
import Rewind10Icon from "@/components/icons/Rewind10Icon";
import ModernButton from "@/components/ModernButton";
import type { ChapterDef } from "@/content/types";
import QuestCtaButton from "@/features/shell/QuestCtaButton";
import { visuallyHiddenSx } from "@/styles/visuallyHidden";
import { chooseSource } from "./chooseSource";
import { Mp4Adapter } from "./Mp4Adapter";
import type { PlayerAdapter, PlayerAdapterFactory, YouTubeAdapterFactory } from "./PlayerAdapter";
import { createYouTubeAdapter } from "./YouTubeAdapter";

export interface StoryVideoProps {
  chapter: ChapterDef;
  /** `first`: custom controls, no seeking ahead. `review`: native controls. */
  mode: "first" | "review";
  onEnded: () => void;
  onAdvance?: () => void;
  /** Seam for the mp4 element; defaults to `Mp4Adapter`. */
  adapterFactory?: PlayerAdapterFactory;
  /** Seam for the YouTube iframe; defaults to `createYouTubeAdapter`. Only used when the chapter has a youtubeId. */
  youtubeAdapterFactory?: YouTubeAdapterFactory;
}

const SEEK_EPSILON = 0.5;
const POLL_MS = 500;
const defaultFactory: PlayerAdapterFactory = (video) => new Mp4Adapter(video);

function formatMmSs(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function StoryVideo({
  chapter,
  mode,
  onEnded,
  onAdvance,
  adapterFactory = defaultFactory,
  youtubeAdapterFactory = createYouTubeAdapter,
}: StoryVideoProps) {
  const router = useRouter();
  const { play: playSfx } = useAudio();
  const videoRef = useRef<HTMLVideoElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const adapterRef = useRef<PlayerAdapter | null>(null);
  const maxReached = useRef(0);
  const endedOnce = useRef(false);
  const onEndedRef = useRef(onEnded);
  const playSfxRef = useRef(playSfx);
  const endcardCtaRef = useRef<HTMLButtonElement>(null);

  const [hasStarted, setHasStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [showEndCard, setShowEndCard] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [percent, setPercent] = useState(0);
  const [youtubeFailed, setYoutubeFailed] = useState(false);
  // YouTube path only: true once the player resolved, so controls and poster can react to it.
  const [ytReady, setYtReady] = useState(false);
  const reducedMotion = useReducedMotion();
  // Starts true so server and first client render agree; the real value is read once after mount.
  const [online, setOnline] = useState(true);
  const source = chooseSource({ youtubeId: chapter.youtubeId, online, youtubeFailed });

  const mp4FactoryRef = useRef(adapterFactory);
  const ytFactoryRef = useRef(youtubeAdapterFactory);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value, read once after mount
    setOnline(navigator.onLine);
  }, []);

  useEffect(() => {
    onEndedRef.current = onEnded;
    playSfxRef.current = playSfx;
    mp4FactoryRef.current = adapterFactory;
    ytFactoryRef.current = youtubeAdapterFactory;
  });

  const handleAdvance = () => {
    if (onAdvance) {
      onAdvance();
    } else {
      router.push(`/${chapter.slug}/nhiem-vu`);
    }
  };

  /** Focus endcard CTA button when endcard appears (AC-B4) */
  useEffect(() => {
    if (showEndCard && endcardCtaRef.current) {
      endcardCtaRef.current.focus();
    }
  }, [showEndCard]);

  /** Subscribes UI state to an adapter's play/ended events. */
  function wire(adapter: PlayerAdapter): () => void {
    const offState = adapter.onStateChange(() => {
      const isPlay = adapter.isPlaying();
      setPlaying(isPlay);
      if (isPlay) {
        setHasStarted(true);
      }
    });
    const offEnded = adapter.onEnded(() => {
      if (endedOnce.current) return;
      endedOnce.current = true;
      setEnded(true);
      setShowEndCard(true);
      setPercent(100);
      if (mode === "first") playSfxRef.current("success");
      onEndedRef.current();
    });
    return () => {
      offState();
      offEnded();
    };
  }

  useEffect(() => {
    if (source !== "youtube") return;
    const host = hostRef.current;
    if (host === null || chapter.youtubeId === null) return;
    let cancelled = false;
    let detach: (() => void) | null = null;
    let adapter: PlayerAdapter | null = null;
    ytFactoryRef
      .current(host, chapter.youtubeId, mode)
      .then((a) => {
        if (cancelled) {
          a.destroy();
          return;
        }
        adapter = a;
        adapterRef.current = a;
        setYtReady(true);
        const offErr = a.onError?.(() => setYoutubeFailed(true));
        const offWire = wire(a);
        const poll = setInterval(() => {
          const d = a.duration();
          const cur = a.currentTime();
          setCurrentTime(cur);
          if (d > 0) {
            setDuration(d);
            if (!endedOnce.current) {
              setPercent(Math.min(100, (100 * cur) / d));
            }
          }
        }, POLL_MS);
        detach = () => {
          clearInterval(poll);
          offErr?.();
          offWire();
        };
      })
      .catch(() => {
        if (!cancelled) setYoutubeFailed(true);
      });
    return () => {
      cancelled = true;
      detach?.();
      adapter?.destroy();
      adapterRef.current = null;
      setPlaying(false);
      setYtReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- wire only touches refs and state setters
  }, [source, mode, chapter.youtubeId]);

  useEffect(() => {
    if (source !== "mp4") return;
    const video = videoRef.current;
    if (video === null) return;
    const adapter = mp4FactoryRef.current(video);
    adapterRef.current = adapter;
    const offWire = wire(adapter);

    const onTime = () => {
      const t = video.currentTime;
      setCurrentTime(t);
      if (video.duration && !Number.isNaN(video.duration)) {
        setDuration(video.duration);
      }
      if (t > maxReached.current) maxReached.current = t;
      setPercent(video.duration ? Math.min(100, (100 * t) / video.duration) : 0);
    };
    const onSeeking = () => {
      if (mode === "first" && video.currentTime > maxReached.current + SEEK_EPSILON) {
        video.currentTime = maxReached.current;
      }
    };
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("seeking", onSeeking);

    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("seeking", onSeeking);
      offWire();
      adapter.destroy();
      adapterRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- wire only touches refs and state setters
  }, [source, mode]);

  const handlePlayToggle = () => {
    const a = adapterRef.current;
    if (!a) return;
    setHasStarted(true);
    if (a.isPlaying()) {
      a.pause();
    } else {
      a.play();
    }
  };

  const handleRewind10 = () => {
    const a = adapterRef.current;
    if (a) a.seekTo(Math.max(0, a.currentTime() - 10));
  };

  const handleRestart = () => {
    const a = adapterRef.current;
    if (!a) return;
    setHasStarted(true);
    a.seekTo(0);
    a.play();
  };

  const handleReplayVideo = () => {
    setShowEndCard(false);
    const a = adapterRef.current;
    if (!a) return;
    setHasStarted(true);
    a.seekTo(0);
    a.play();
  };

  const first = mode === "first";
  const loading = source === "youtube" && !ytReady;
  const bigPlayShown = first && !hasStarted && !ended;
  const durationLabel = duration > 0 ? formatMmSs(duration) : chapter.durationLabel;

  return (
    <Box>
      <Box
        aria-busy={source === "youtube" ? loading : undefined}
        sx={{
          position: "relative",
          aspectRatio: "16 / 9",
          borderRadius: 3,
          overflow: "hidden",
          border: "2px solid var(--lh-relic-gold)",
          backgroundColor: "common.black",
        }}
      >
        {source === "mp4" ? (
          <video
            ref={videoRef}
            src={chapter.mp4}
            poster={chapter.image}
            playsInline
            preload="metadata"
            crossOrigin="anonymous"
            controls={!first}
            aria-label={`Video ${chapter.name}`}
            style={{ width: "100%", height: "100%", display: "block", objectFit: "contain" }}
          />
        ) : (
          <>
            <Box
              ref={hostRef}
              data-testid="youtube-host"
              sx={{ position: "absolute", inset: 0, "& iframe": { width: "100%", height: "100%" } }}
            />
            {/* Poster stands in for the black frame until the player is ready (fades out, instant if reduced motion). */}
            <Box
              component="img"
              data-testid="youtube-poster"
              src={chapter.image}
              alt=""
              aria-hidden="true"
              sx={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "contain",
                pointerEvents: "none",
                opacity: loading ? 1 : 0,
                transition: reducedMotion ? "none" : "opacity 0.2s ease",
              }}
            />
            {first && (
              // Transparent shield: first-watch viewers cannot click through to the iframe's own UI.
              <Box
                data-testid="youtube-overlay"
                sx={{ position: "absolute", inset: 0, backgroundColor: "transparent" }}
              />
            )}
          </>
        )}

        {loading && (
          <Box
            role="status"
            data-testid="youtube-loading"
            sx={{
              position: "absolute",
              left: "50%",
              top: bigPlayShown ? "calc(50% + 52px)" : "50%",
              transform: bigPlayShown ? "translateX(-50%)" : "translate(-50%, -50%)",
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              px: 1.5,
              py: 0.75,
              borderRadius: "999px",
              backgroundColor: "var(--lh-hud-glass)",
              color: "var(--lh-text-primary)",
              fontWeight: 700,
              fontSize: "0.85rem",
              whiteSpace: "nowrap",
              pointerEvents: "none",
            }}
          >
            <CircularProgress
              size={18}
              thickness={5}
              aria-hidden="true"
              sx={{
                color: "var(--lh-blood-red)",
                ...(reducedMotion && {
                  animation: "none",
                  "& .MuiCircularProgress-circle": { animation: "none" },
                }),
              }}
            />
            <span>Đang tải video…</span>
          </Box>
        )}

        {/* AC-B2: Big Play button before first play */}
        {bigPlayShown && (
          <ButtonBase
            disabled={loading}
            aria-label="Phát video câu chuyện của Hồng Hồng"
            onClick={handlePlayToggle}
            sx={{
              position: "absolute",
              inset: 0,
              margin: "auto",
              width: 76,
              height: 76,
              borderRadius: "50%",
              backgroundColor: "var(--lh-on-media-strong)",
              color: "var(--lh-blood-red)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
              boxShadow: "0 8px 24px rgba(var(--lh-shadow-rgb), 0.35)",
              transition: "transform 0.15s ease, background-color 0.15s ease",
              "&.Mui-disabled": { opacity: 0.5, cursor: "default" },
              "&:hover": {
                transform: "scale(1.05)",
                backgroundColor: "var(--lh-on-media)",
              },
              "&:focus-visible": {
                outline: "3px solid var(--lh-relic-gold)",
                outlineOffset: "2px",
              },
            }}
          >
            <PlayIcon size={34} sx={{ ml: 0.5 }} />
          </ButtonBase>
        )}

        {/* AC-B4, AC-B5, AC-B8: End-card overlay */}
        {first && showEndCard && (
          <Box
            data-testid="video-endcard"
            sx={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              p: 2,
              background: "var(--lh-scrim-endcard)",
              color: "var(--lh-on-media)",
              zIndex: 2,
            }}
          >
            <Box sx={{ display: "grid", justifyItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  display: { xs: "none", sm: "inline-flex" },
                  alignItems: "center",
                  gap: 0.5,
                  fontWeight: 800,
                  fontSize: "0.75rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  backgroundColor: "var(--lh-relic-gold)",
                  color: "var(--lh-text-primary)",
                  px: 1.5,
                  py: 0.5,
                  borderRadius: "999px",
                }}
              >
                <CheckIcon size={14} />
                Đã xem hết câu chuyện
              </Box>

              <Typography
                component="h4"
                sx={{
                  display: { xs: "none", sm: "block" },
                  m: 0,
                  fontWeight: 800,
                  fontFamily: "var(--font-display)",
                  fontSize: { sm: "1.4rem", md: "1.7rem" },
                  lineHeight: 1.2,
                }}
              >
                Nhiệm vụ của Hồng Hồng đang chờ bạn!
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1.5,
                  justifyContent: "center",
                  alignItems: "center",
                  mt: 0.5,
                }}
              >
                <QuestCtaButton ref={endcardCtaRef} compact onClick={handleAdvance}>
                  BƯỚC VÀO NHIỆM VỤ
                </QuestCtaButton>

                <ButtonBase
                  aria-label="Xem lại video"
                  onClick={handleReplayVideo}
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 1,
                    minHeight: { xs: 40, sm: 44 },
                    px: { xs: 1, sm: 2 },
                    width: { xs: 40, sm: "auto" },
                    borderRadius: 2,
                    fontWeight: 700,
                    fontSize: "0.9rem",
                    border: "1.5px solid var(--lh-on-media-outline)",
                    backgroundColor: "transparent",
                    color: "var(--lh-on-media)",
                    cursor: "pointer",
                    position: { xs: "absolute", sm: "static" },
                    top: { xs: 8, sm: "auto" },
                    right: { xs: 8, sm: "auto" },
                    "&:hover": {
                      backgroundColor: "var(--lh-on-media-chip-bg)",
                    },
                    "&:focus-visible": {
                      outline: "3px solid var(--lh-relic-gold)",
                      outlineOffset: "2px",
                    },
                  }}
                >
                  <ReplayIcon size={18} />
                  <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
                    Xem lại video
                  </Box>
                </ButtonBase>
              </Box>
            </Box>
          </Box>
        )}
      </Box>

      {/* Control bar in first-watch mode */}
      {first && (
        <>
          <LinearProgress
            variant="determinate"
            value={percent}
            aria-label="Tiến độ video"
            sx={{
              mt: 1.5,
              height: 10,
              borderRadius: 3,
              backgroundColor: "var(--lh-surface-raised)",
              "& .MuiLinearProgress-bar": {
                borderRadius: 3,
                backgroundImage:
                  "linear-gradient(90deg, var(--lh-blood-red), var(--lh-blood-bright))",
                backgroundColor: "var(--lh-blood-red)",
              },
            }}
          />
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 1,
              mt: 1.5,
            }}
          >
            <ModernButton
              buttonVariant="primary"
              aria-label={playing ? "Tạm dừng video" : "Phát video"}
              onClick={handlePlayToggle}
              disabled={loading}
              sx={{ minHeight: 44, minWidth: 44, gap: 1 }}
            >
              {playing ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
              <span>{playing ? "Tạm dừng" : "Phát"}</span>
            </ModernButton>

            <ModernButton
              buttonVariant="secondary"
              aria-label="Lùi 10 giây"
              onClick={handleRewind10}
              disabled={loading}
              sx={{ minHeight: 44, minWidth: 44, gap: 1 }}
            >
              <Rewind10Icon size={18} />
              <span>Lùi 10 giây</span>
            </ModernButton>

            <ModernButton
              buttonVariant="secondary"
              aria-label="Xem lại từ đầu"
              onClick={handleRestart}
              disabled={loading}
              sx={{ minHeight: 44, minWidth: 44, gap: 1 }}
            >
              <RestartIcon size={18} />
              <span>Xem lại từ đầu</span>
            </ModernButton>

            {/* AC-B3: mm:ss / mm:ss at right */}
            <Typography
              component="span"
              sx={{
                ml: "auto",
                fontWeight: 700,
                fontSize: "0.9rem",
                fontVariantNumeric: "tabular-nums",
                color: "text.secondary",
                userSelect: "none",
              }}
            >
              {formatMmSs(currentTime)} / {durationLabel}
            </Typography>
          </Box>
        </>
      )}

      {/* AC-B5, AC-B6: Fixed bottom slot (minHeight 76px) */}
      {first && (
        <Box sx={{ mt: 1.5 }}>
          {!ended ? (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                minHeight: 76,
                px: 2,
                py: 1.5,
                borderRadius: 2,
                backgroundColor: "var(--lh-surface-page)",
                border: "1px dashed var(--lh-border-subtle)",
                color: "text.secondary",
                fontSize: "0.88rem",
              }}
            >
              <LockIcon size={18} />
              <span>Xem hết video để mở khóa nhiệm vụ của chương.</span>
            </Box>
          ) : (
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1.5,
                minHeight: 76,
                px: 2,
                py: 1.5,
                borderRadius: 2,
                backgroundColor: "var(--lh-action-soft)",
                border: "1px solid var(--lh-action-soft-border)",
              }}
            >
              <Typography
                sx={{
                  m: 0,
                  fontWeight: 600,
                  color: "primary.main",
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                }}
              >
                <CheckIcon size={16} />
                Bạn đã xem xong câu chuyện.
              </Typography>
              {/* AC-B5, O11: ONLY rendered here when end-card is hidden */}
              {!showEndCard && (
                <QuestCtaButton fullWidthOnMobile onClick={handleAdvance}>
                  BƯỚC VÀO NHIỆM VỤ
                </QuestCtaButton>
              )}
            </Box>
          )}
        </Box>
      )}

      {/* Screen reader status for unlock */}
      <Box role="status" sx={visuallyHiddenSx}>
        {ended ? "Đã mở khóa nhiệm vụ!" : ""}
      </Box>
    </Box>
  );
}
