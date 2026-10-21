"use client";

import { Box, LinearProgress, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import type { ChapterDef } from "@/content/types";
import { chooseSource } from "./chooseSource";
import { Mp4Adapter } from "./Mp4Adapter";
import type { PlayerAdapter, PlayerAdapterFactory, YouTubeAdapterFactory } from "./PlayerAdapter";
import { createYouTubeAdapter } from "./YouTubeAdapter";

export interface StoryVideoProps {
  chapter: ChapterDef;
  /** `first`: custom controls, no seeking ahead. `review`: native controls. */
  mode: "first" | "review";
  onEnded: () => void;
  /** Seam for the mp4 element; defaults to `Mp4Adapter`. */
  adapterFactory?: PlayerAdapterFactory;
  /** Seam for the YouTube iframe; defaults to `createYouTubeAdapter`. Only used when the chapter has a youtubeId. */
  youtubeAdapterFactory?: YouTubeAdapterFactory;
}

const START_TEXT = "Nhấn ▶ để xem câu chuyện của Hồng Hồng.";
const END_TEXT = "Video đã kết thúc. Nhiệm vụ của Hồng Hồng đang chờ bạn!";
const SEEK_EPSILON = 0.5;

const defaultFactory: PlayerAdapterFactory = (video) => new Mp4Adapter(video);
const POLL_MS = 500;

export default function StoryVideo({
  chapter,
  mode,
  onEnded,
  adapterFactory = defaultFactory,
  youtubeAdapterFactory = createYouTubeAdapter,
}: StoryVideoProps) {
  const { play: playSfx } = useAudio();
  const videoRef = useRef<HTMLVideoElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const adapterRef = useRef<PlayerAdapter | null>(null);
  const maxReached = useRef(0);
  const endedOnce = useRef(false);
  const onEndedRef = useRef(onEnded);
  const playSfxRef = useRef(playSfx);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [percent, setPercent] = useState(0);
  const [youtubeFailed, setYoutubeFailed] = useState(false);
  // Starts true so server and first client render agree; the real value is read once after mount.
  const [online, setOnline] = useState(true);
  const source = chooseSource({ youtubeId: chapter.youtubeId, online, youtubeFailed });
  // A recreated factory must not rebuild the player, so effects read the latest one through refs.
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
        const offErr = a.onError?.(() => setYoutubeFailed(true));
        const offWire = wire(a);
        const poll = setInterval(() => {
          const d = a.duration();
          if (d > 0 && !endedOnce.current) setPercent(Math.min(100, (100 * a.currentTime()) / d));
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
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- wire only touches refs and state setters
  }, [source, mode, chapter.youtubeId]);

  /** Subscribes UI state to an adapter's play/ended events. */
  function wire(adapter: PlayerAdapter): () => void {
    const offState = adapter.onStateChange(() => setPlaying(adapter.isPlaying()));
    const offEnded = adapter.onEnded(() => {
      if (endedOnce.current) return;
      endedOnce.current = true;
      setEnded(true);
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
    if (source !== "mp4") return;
    const video = videoRef.current;
    if (video === null) return;
    const adapter = mp4FactoryRef.current(video);
    adapterRef.current = adapter;
    const offWire = wire(adapter);

    const onTime = () => {
      const t = video.currentTime;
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

  const first = mode === "first";

  return (
    <Box>
      <Box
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
            {first && (
              // Transparent shield: first-watch viewers cannot click through to the iframe's own UI.
              <Box
                data-testid="youtube-overlay"
                sx={{ position: "absolute", inset: 0, backgroundColor: "transparent" }}
              />
            )}
          </>
        )}
      </Box>

      {first && (
        <>
          <LinearProgress
            variant="determinate"
            value={percent}
            aria-label="Tiến độ video"
            sx={{ mt: 1.5, height: 8, borderRadius: 4 }}
          />
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mt: 1.5 }}>
            <ModernButton
              onClick={() => {
                const a = adapterRef.current;
                if (!a) return;
                if (a.isPlaying()) a.pause();
                else a.play();
              }}
              sx={{ minHeight: 44, minWidth: 44 }}
            >
              {playing ? "Tạm dừng" : "Phát"}
            </ModernButton>
            <ModernButton
              buttonVariant="secondary"
              onClick={() => {
                const a = adapterRef.current;
                if (a) a.seekTo(Math.max(0, a.currentTime() - 10));
              }}
              sx={{ minHeight: 44, minWidth: 44 }}
            >
              Lùi 10 giây
            </ModernButton>
            <ModernButton
              buttonVariant="secondary"
              onClick={() => {
                const a = adapterRef.current;
                if (!a) return;
                a.seekTo(0);
                a.play();
              }}
              sx={{ minHeight: 44, minWidth: 44 }}
            >
              Xem lại từ đầu
            </ModernButton>
          </Box>
        </>
      )}

      <Typography role="status" sx={{ color: "text.secondary", mt: 1.5 }}>
        {ended ? END_TEXT : START_TEXT}
      </Typography>
    </Box>
  );
}
