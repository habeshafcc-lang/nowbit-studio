import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { FONT, P, cl, mix, rnd, shk, sp, useFonts } from "../kit3d/core";
import { Captions } from "./Captions";
import { Film, SHOTS, shotAt, tapeT } from "./scenes";
import { A } from "./time";

const edge = "0 6px 0 rgba(3,8,24,.55), 0 14px 34px rgba(0,0,0,.55)";
const Big: React.FC<{ f: number; at: number; to: number; y: number; size: number; c?: string; children: React.ReactNode; rot?: number }> = ({ f, at, to, y, size, c = "#fff", children, rot = 0 }) => {
  if (f < at || f >= to) return null; const s = sp(f, at, 0.5, 1.2);
  return <div style={{ position: "absolute", top: y, left: 30, right: 30, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -2, color: c, WebkitTextStroke: `${Math.round(size * 0.13)}px #071230`, paintOrder: "stroke fill", textShadow: edge, transform: `scale(${mix(0.4, 1, s)}) rotate(${rot}deg)`, opacity: cl((f - at + 1) / 3) * cl((to - f) / 4) }}>{children}</div>;
};
const two = (n: number) => String(Math.floor(n)).padStart(2, "0");
/** The tape's own clock. It runs backwards, in plain sight, from the first frame. */
const clock = (T: number) => { const s = 42 * 60 + T * 37; return `TUE 11:${two(s / 60)}:${two(s % 60)} PM`; };
const mono: React.CSSProperties = { fontFamily: "'DejaVu Sans Mono', monospace", fontWeight: 700, color: "#eaf4ff", textShadow: "0 0 12px rgba(140,190,255,.9), 0 3px 6px #000" };

export const Tape004: React.FC<{ captions?: boolean; audio?: boolean }> = ({ captions = true, audio = true }) => {
  const f = useCurrentFrame(); const ok = useFonts(); if (!ok) return null;
  const i = shotAt(f), [t0, , kind, look] = SHOTS[i]; const d = f - t0; const next = SHOTS[i + 1]; const toNext = next ? next[0] - f : 99; const nk = next?.[2];
  const inW = kind === "whip" && d < 5 ? 1 - d / 5 : 0, outW = nk === "whip" && toNext <= 3 ? 1 - (toNext - 1) / 3 : 0; const dir = i % 2 ? 1 : -1; const blur = Math.max(inW, outW * 0.8);
  const gl = kind === "glitch" && d < 4 ? 1 - d / 4 : 0; const tape = look === "tape";
  const x = inW * inW * 260 * dir - outW * outW * 220 * dir + gl * (rnd(`g${f}`) - 0.5) * 120;
  const flash = kind === "flash" ? cl(1 - d / 9) * 0.85 : kind === "smash" ? cl(1 - d / 4) * 0.5 : 0; const dark = kind === "dark" ? cl(1 - d / 6) * 0.7 : 0;
  const k = A("guilty"), candle = tape && f > k;
  const filter = [blur > 0.02 ? "url(#whip)" : "", candle ? "saturate(.85) contrast(1.12) brightness(.9)" : tape ? "saturate(.42) contrast(1.16) brightness(1.02)" : look === "grey" ? "saturate(.42) contrast(1.05) brightness(.97)" : look === "warm" ? "saturate(1.12)" : ""].join(" ").trim() || undefined;
  return (
    <AbsoluteFill style={{ background: P.night, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${1 + blur * 0.22}) skewX(${gl * 4 * dir}deg)`, filter }}>
        <svg width="0" height="0" style={{ position: "absolute" }}><filter id="whip" x="-10%" width="120%"><feGaussianBlur stdDeviation={`${blur * 46} 0`} /></filter></svg>
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }}><Film f={f} /></ThreeCanvas>
      </AbsoluteFill>
      {tape ? <><AbsoluteFill style={{ background: "repeating-linear-gradient(180deg, rgba(6,14,34,.30) 0 3px, transparent 3px 7px)" }} /><AbsoluteFill style={{ background: "#2f6bff", opacity: 0.16 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: `${100 - ((f * 1.7) % 120)}%`, height: 130, background: "linear-gradient(180deg, transparent, rgba(200,225,255,.13), transparent)" }} />
        <div style={{ ...mono, position: "absolute", top: 1462, left: 0, right: 0, textAlign: "center", fontSize: 44, letterSpacing: 1, WebkitTextStroke: "6px #071230", paintOrder: "stroke fill" }}>{clock(tapeT(f))}</div></> : null}
      {gl > 0 ? [0, 1, 2, 3].map((n) => <div key={n} style={{ position: "absolute", left: 0, right: 0, top: `${rnd(`gy${f}${n}`) * 100}%`, height: 14 + rnd(`gh${f}${n}`) * 60, background: "rgba(215,232,255,.55)", opacity: gl }} />) : null}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 44%, transparent 55%, rgba(2,5,16,${tape ? 0.8 : 0.58}) 100%)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,7,20,.35) 0%, transparent 14%, transparent 62%, rgba(3,7,20,.55) 86%, rgba(3,7,20,.75) 100%)" }} />

      <Big f={f} at={-12} to={A("watch2") - 4} y={150} size={176} c="#ff4a42" rot={-3}>MONSTER?</Big>
      <div style={{ transform: `translate(${shk(f, k, 22)}px,${shk(f, k, 22, 12, "y")}px)` }}><Big f={f} at={k - 1} to={A("say") - 9} y={190} size={216} c="#ff3b36" rot={-5}>GUILTY</Big></div>
      <Big f={f} at={A("monday")} to={A("tues") - 4} y={170} size={150} c="#dfe8f6">MONDAY</Big>
      <Big f={f} at={A("tues")} to={A("did") - 5} y={170} size={150} c={P.gold}>TUESDAY</Big>
      <Big f={f} at={A("six1")} to={A("home") - 4} y={170} size={220}><span style={{ color: "#ff4a42" }}>6</span>{f >= A("six2") ? <> – <span style={{ color: "#4dff9a" }}>6</span></> : null}</Big>

      <AbsoluteFill style={{ background: look === "warm" ? "#fff0d0" : "#fff", opacity: flash }} /><AbsoluteFill style={{ background: "#02040c", opacity: dark }} />
      <div style={{ position: "absolute", top: 76, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 7, color: P.gold, opacity: 0.85, textShadow: "0 2px 10px #000" }}>NOWBIT{f < 75 ? <span style={{ color: "#dfe8ff", letterSpacing: 2, fontWeight: 700 }}> STORIES · FICTION</span> : null}</div>
      {captions ? <Captions f={f} /> : null}
      {audio ? <Audio src={staticFile("audio/v004/mix.wav")} /> : null}
    </AbsoluteFill>
  );
};
