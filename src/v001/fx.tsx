import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F } from "./theme";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Animated film grain + vignette, applied over everything. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.09 }) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f % 6);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ opacity, mixBlendMode: "overlay" }}>
        <filter id={`g${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${seed})`} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};

/** White/colored flash for cuts. */
export const Flash: React.FC<{ at: number; color?: string; dur?: number; max?: number }> = ({ at, color = "#fff", dur = 8, max = 0.85 }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + dur], [0, max, 0], clamp);
  return <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none" }} />;
};

/** Plays a pre-rendered JPG sequence, looping, with optional hold factor (frames per image). */
export const Seq: React.FC<{ dir: string; count: number; hold?: number; offset?: number; style?: React.CSSProperties; pingpong?: boolean }> = ({ dir, count, hold = 1, offset = 0, style, pingpong }) => {
  const f = useCurrentFrame();
  let i = Math.floor((f + offset) / hold);
  if (pingpong) {
    const p = i % (2 * count - 2);
    i = p < count ? p : 2 * count - 2 - p;
  } else i = i % count;
  return <Img src={staticFile(`renders/${dir}/${String(i + 1).padStart(4, "0")}.jpg`)} style={style} />;
};

/** Word/phrase that springs in. */
export const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; from?: "up" | "down" | "scale" | "left" | "right"; damping?: number }> = ({ at, children, style, from = "up", damping = 14 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at, fps, config: { damping, mass: 0.6 } });
  const o = interpolate(f - at, [0, 4], [0, 1], clamp);
  const tr =
    from === "up" ? `translateY(${(1 - s) * 60}px)` :
    from === "down" ? `translateY(${(s - 1) * 60}px)` :
    from === "left" ? `translateX(${(s - 1) * 120}px)` :
    from === "right" ? `translateX(${(1 - s) * 120}px)` :
    `scale(${0.4 + 0.6 * s})`;
  return <div style={{ opacity: f < at ? 0 : o, transform: tr, ...style }}>{children}</div>;
};

/** Number counter. */
export const Counter: React.FC<{ from: number; to: number; start: number; dur: number; format: (n: number) => string; style?: React.CSSProperties }> = ({ from, to, start, dur, format, style }) => {
  const f = useCurrentFrame();
  const v = interpolate(f, [start, start + dur], [from, to], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <div style={style}>{format(v)}</div>;
};

/** Camera: slow push + optional shake (in frames, relative to Sequence). */
export const Cam: React.FC<{ children: React.ReactNode; z0?: number; z1?: number; dur: number; x0?: number; x1?: number; y0?: number; y1?: number; shakeAt?: number[]; rot?: number }> = ({ children, z0 = 1, z1 = 1.12, dur, x0 = 0, x1 = 0, y0 = 0, y1 = 0, shakeAt = [], rot = 0 }) => {
  const f = useCurrentFrame();
  const e = Easing.inOut(Easing.sin);
  const z = interpolate(f, [0, dur], [z0, z1], { ...clamp, easing: e });
  const x = interpolate(f, [0, dur], [x0, x1], { ...clamp, easing: e });
  const y = interpolate(f, [0, dur], [y0, y1], { ...clamp, easing: e });
  let sx = 0, sy = 0;
  for (const s of shakeAt) {
    const d = f - s;
    if (d >= 0 && d < 10) {
      const a = (1 - d / 10) * 16;
      sx += (random(`x${s}${f}`) - 0.5) * a; sy += (random(`y${s}${f}`) - 0.5) * a;
    }
  }
  return <AbsoluteFill style={{ transform: `translate(${x + sx}px, ${y + sy}px) scale(${z}) rotate(${rot * (f / Math.max(1, dur))}deg)` }}>{children}</AbsoluteFill>;
};

/** Simple floating bokeh / dust particles. */
export const Dust: React.FC<{ n?: number; color?: string; size?: number; speed?: number; seed?: string; opacity?: number }> = ({ n = 40, color = C.gold, size = 6, speed = 1, seed = "d", opacity = 0.5 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {new Array(n).fill(0).map((_, i) => {
        const x = random(`${seed}x${i}`) * 1080;
        const y0 = random(`${seed}y${i}`) * 1920;
        const s = size * (0.4 + random(`${seed}s${i}`) * 1.6);
        const y = (y0 - f * speed * (0.5 + random(`${seed}v${i}`))) % 1920;
        const tw = 0.5 + 0.5 * Math.sin(f / 9 + i);
        return <div key={i} style={{ position: "absolute", left: x, top: (y + 1920) % 1920, width: s, height: s, borderRadius: "50%", background: color, opacity: opacity * tw, filter: `blur(${s / 3}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

export const Label: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 30, letterSpacing: 4, color: C.muted, textTransform: "uppercase", ...style }}>{children}</div>
);

/** Thin horizontal light-sweep transition. */
export const Sweep: React.FC<{ at: number; color?: string }> = ({ at, color = C.gold }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 10], [-0.3, 1.3], clamp);
  if (f < at || f > at + 10) return null;
  return <AbsoluteFill style={{ background: `linear-gradient(100deg, transparent ${p * 100 - 20}%, ${color}55 ${p * 100}%, transparent ${p * 100 + 20}%)`, mixBlendMode: "screen" }} />;
};
