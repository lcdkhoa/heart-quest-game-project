"use client";

import { useCallback, useEffect, useRef } from "react";
import { useReducedMotion } from "@/components/icons/useReducedMotion";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  r: number;
  color: string;
  star: boolean;
}

const GLINT = "#F6D27A";

interface Field {
  sparks: Spark[];
  frame: number;
}

/** One animation frame: advance and draw every spark, then reschedule while any remain. */
function step(cv: HTMLCanvasElement | null, field: Field) {
  const ctx = cv?.getContext("2d");
  if (!cv || !ctx) {
    field.frame = 0;
    return;
  }
  const w = window.innerWidth;
  const h = window.innerHeight;
  ctx.clearRect(0, 0, w, h);
  field.sparks = field.sparks.filter((p) => p.life > 0 && p.y < h + 30);
  for (const p of field.sparks) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.vx *= 0.98;
    p.life -= 0.022;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    ctx.fillStyle = p.color;
    ctx.beginPath();
    if (p.star) {
      for (let k = 0; k < 8; k++) {
        const rr = k % 2 ? p.r * 0.4 : p.r * 1.4;
        const a = (k * Math.PI) / 4;
        ctx.lineTo(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr);
      }
    } else {
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  field.frame = field.sparks.length ? requestAnimationFrame(() => step(cv, field)) : 0;
}

/**
 * A full-viewport canvas of short-lived sparks. `burst(x, y, color)` throws a ring of
 * dots and four-point stars from a viewport point. No-op under prefers-reduced-motion
 * or where canvas is unavailable (jsdom).
 */
export function useSparks() {
  const reduced = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const field = useRef<Field>({ sparks: [], frame: 0 });

  useEffect(() => {
    const f = field.current;
    return () => cancelAnimationFrame(f.frame);
  }, []);

  const burst = useCallback(
    (x: number, y: number, color: string, count = 34, spread = 1) => {
      const cv = canvasRef.current;
      if (reduced || !cv) return;
      let ctx: CanvasRenderingContext2D | null = null;
      try {
        ctx = cv.getContext("2d");
      } catch {
        return;
      }
      if (!ctx) return;
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = (2 + Math.random() * 5) * spread;
        field.current.sparks.push({
          x,
          y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - 1.5,
          life: 1,
          r: 2 + Math.random() * 4,
          color: Math.random() < 0.3 ? GLINT : color,
          star: Math.random() < 0.35,
        });
      }
      const f = field.current;
      if (!f.frame) f.frame = requestAnimationFrame(() => step(cv, f));
    },
    [reduced],
  );

  const canvas = (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 1300,
      }}
    />
  );

  return { canvas, burst };
}
