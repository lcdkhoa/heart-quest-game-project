"use client";

import { Box, LinearProgress, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import { useAudio } from "@/audio/AudioProvider";
import ModernButton from "@/components/ModernButton";
import type { ChapterDef } from "@/content/types";
import { Mp4Adapter } from "./Mp4Adapter";
import type { PlayerAdapter, PlayerAdapterFactory } from "./PlayerAdapter";

export interface StoryVideoProps {
  chapter: ChapterDef;
  /** `first`: custom controls, no seeking ahead. `review`: native controls. */
  mode: "first" | "review";
  onEnded: () => void;
  /** Seam for Task 19's YouTube source; defaults to the mp4 element. */
  adapterFactory?: PlayerAdapterFactory;
}

const START_TEXT = "Nhấn ▶ để xem câu chuyện của Hồng Hồng.";
const END_TEXT = "Video đã kết thúc. Nhiệm vụ của Hồng Hồng đang chờ bạn!";
const SEEK_EPSILON = 0.5;

const defaultFactory: PlayerAdapterFactory = (video) => new Mp4Adapter(video);

export default function StoryVideo({
  chapter,
  mode,
  onEnded,
  adapterFactory = defaultFactory,
}: StoryVideoProps) {
  const { play: playSfx } = useAudio();
  const videoRef = useRef<HTMLVideoElement>(null);
  const adapterRef = useRef<PlayerAdapter | null>(null);
  const maxReached = useRef(0);
  const endedOnce = useRef(false);
  const onEndedRef = useRef(onEnded);
  const playSfxRef = useRef(playSfx);
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    onEndedRef.current = onEnded;
    playSfxRef.current = playSfx;
  });

  useEffect(() => {
    const video = videoRef.current;
    if (video === null) return;
    const adapter = adapterFactory(video);
    adapterRef.current = adapter;
    const offState = adapter.onStateChange(() => setPlaying(adapter.isPlaying()));
    const offEnded = adapter.onEnded(() => {
      if (endedOnce.current) return;
      endedOnce.current = true;
      setEnded(true);
      setPercent(100);
      if (mode === "first") playSfxRef.current("success");
      onEndedRef.current();
    });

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
      offState();
      offEnded();
      adapter.destroy();
      adapterRef.current = null;
    };
  }, [adapterFactory, mode]);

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
