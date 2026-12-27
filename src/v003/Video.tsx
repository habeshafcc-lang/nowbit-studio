import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { FONT, P, cl, eo, mix, shk, sp, useFonts } from "../kit3d/core";
import { Captions } from "./Captions";
import { Film, SHOTS, shotAt } from "./scenes";
import { A, TOTAL, W, Z } from "./time";

const edge = "0 6px 0 rgba(3,8,24,.55), 0 14px 34px rgba(0,0,0,.55)";
/** Headline that pops on at frame `at` and leaves at `to` */
const Big: React.FC<{ f: number; at: number; to: number; y: number; size: number; c?: string; children: React.ReactNode; rot?: number; stroke?: string }> = ({ f, at, to, y, size, c = "#fff", children, rot = 0, stroke = "#071230" }) => {
  if (f < at || f >= to) return null; const s = sp(f, at, 0.5, 1.2);
  return <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -2, wordSpacing: "0.14em", color: c, WebkitTextStroke: `${Math.round(size * 0.13)}px ${stroke}`, paintOrder: "stroke fill", textShadow: edge, transform: `scale(${mix(0.4, 1, s)}) rotate(${rot}deg)`, opacity: cl((f - at + 1) / 3) * cl((to - f) / 4), fontVariantNumeric: "tabular-nums" }}>{children}</div>;
};
const Src: React.FC<{ f: number; at: number; to: number; children: React.ReactNode }> = ({ f, at, to, children }) => (f < at || f >= to ? null : <div style={{ position: "absolute", top: 1496, left: 20, right: 20, textAlign: "center", fontFamily: FONT, fontWeight: 700, fontSize: 33, whiteSpace: "nowrap", letterSpacing: -0.3, color: "#e2ebff", opacity: 0.95 * cl((f - at) / 8) * cl((to - f) / 5), textShadow: "0 2px 8px #000" }}>{children}</div>);

export const Island003: React.FC<{ captions?: boolean; audio?: boolean }> = ({ captions = true, audio = true }) => {
  const f = useCurrentFrame(); const ok = useFonts(); if (!ok) return null;
  const i = shotAt(f), [t0, , kind] = SHOTS[i]; const d = f - t0; const next = SHOTS[i + 1]; const toNext = next ? next[0] - f : 99; const nk = next?.[2];
  // whip = short directional blur + slide on both sides of the cut
  const inW = kind === "whip" && d < 5 ? 1 - d / 5 : 0, outW = nk === "whip" && toNext <= 3 ? 1 - (toNext - 1) / 3 : 0; const dir = i % 2 ? 1 : -1; const blur = Math.max(inW, outW * 0.8);
  const x = inW * inW * 260 * dir - outW * outW * 220 * dir;
  const flash = kind === "flash" ? cl(1 - d / 7) * 0.8 : kind === "smash" ? cl(1 - d / 4) * 0.55 : 0; const dark = kind === "dark" ? cl(1 - d / 6) * 0.7 : 0;
  const count: React.CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, letterSpacing: -5, color: P.gold, WebkitTextStroke: "20px #071230", paintOrder: "stroke fill", textShadow: edge, fontVariantNumeric: "tabular-nums", lineHeight: 1 }; const small: React.CSSProperties = { fontSize: 58, letterSpacing: 1, wordSpacing: "0.14em", color: "#fff", WebkitTextStroke: "11px #071230", marginTop: 0 };
  return (
    <AbsoluteFill style={{ background: P.night, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${1 + blur * 0.22})`, filter: blur > 0.02 ? `url(#whip)` : undefined }}>
        <svg width="0" height="0" style={{ position: "absolute" }}><filter id="whip" x="-10%" width="120%"><feGaussianBlur stdDeviation={`${blur * 46} 0`} /></filter></svg>
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }}><Film f={f} /></ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 44%, transparent 55%, rgba(2,5,16,.62) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,7,20,.35) 0%, transparent 14%, transparent 62%, rgba(3,7,20,.55) 86%, rgba(3,7,20,.75) 100%)" }} />

      <Big f={f} at={-12} to={W("hook1", 4) - 3} y={128} size={118}>WHY PAY HIM?</Big>
      <Big f={f} at={W("hook1", 4) - 1} to={A("hook2") - 3} y={170} size={176} c={P.gold}>MILLIONS</Big>
      <Big f={f} at={W("what", 1)} to={A("two") - 2} y={200} size={190} c={P.gold}>FOR WHAT?</Big>
      <Big f={f} at={W("two", 1) - 2} to={A("every") - 4} y={190} size={140} c={P.gold}>2 LETTERS</Big>
      <Big f={f} at={W("ang", 4) - 2} to={A("dot") - 3} y={170} size={128}>ANGUILLA</Big>
      <Big f={f} at={W("dot", 13) - 1} to={A("crazy") - 3} y={330} size={190} c={P.gold}>PAID!</Big>
      <Big f={f} at={W("africa", 1)} to={A("free") - 3} y={170} size={128} c={P.gold}>AFRICA</Big>
      <Big f={f} at={A("free") + 4} to={W("free", 5) - 2} y={170} size={170} c={P.gold}>1977</Big>
      <Big f={f} at={W("newl", 2)} to={A("home") - 3} y={170} size={190} c={P.gold}>DJ!</Big>
      <Big f={f} at={A("home") + 4} to={A("eight") - 3} y={190} size={130}>NO HOME</Big>
      {f >= A("notice") - 2 && f < A("gpt") - 3 ? <div style={{ ...count, top: 170, fontSize: 170 }}>{Math.round(mix(1985, 2022, cl((f - A("notice")) / (Z("notice") - A("notice")))))}</div> : null}
      {f >= A("m80") && f < A("per") - 3 ? <div style={{ ...count, top: 140, fontSize: 158, transform: `translate(${shk(f, W("m80", 5), 14)}px,${shk(f, W("m80", 5), 14, 12, "y")}px)` }}>${Math.round(80e6 * eo(f, A("m80"), W("m80", 5) + 3)).toLocaleString("en-US")}<div style={small}>IN 7 MONTHS</div></div> : null}
      <Big f={f} at={W("per", 2) - 1} to={A("sept") - 3} y={150} size={176} c={P.gold}>$5,000<div style={small}>PER PERSON</div></Big>
      <Big f={f} at={A("super")} to={A("guess") - 3} y={170} size={118} c="#dfe8ff">SUPER<br />INTELLIGENCE</Big>
      <Big f={f} at={W("guess", 2)} to={A("slo") - 3} y={180} size={150} c={P.gold}>WHO?</Big>
      <Big f={f} at={A("slo") - 1} to={A("ran") - 3} y={170} size={140}>SLOVENIA!</Big>
      {f >= W("jump", 4) - 6 && f < A("over") - 3 ? <div style={{ ...count, color: "#fff", top: 150, fontSize: 176 }}>{(Math.round(mix(200000, 498500, eo(f, W("jump", 5), W("jump", 7) + 6)) / 500) * 500).toLocaleString("en-US")}<div style={{ ...small, color: P.gold }}>.SI NAMES</div></div> : null}
      <Big f={f} at={A("over") + 4} to={A("no") - 2} y={190} size={140} c="#ff6a6a">FINISHED?</Big>
      <Big f={f} at={A("no") - 1} to={A("crash") - 2} y={190} size={230} c={P.gold}>NO!</Big>
      <Big f={f} at={A("down") - 1} to={A("lost") - 3} y={150} size={210} c="#ff5050">−97%</Big>
      <Big f={f} at={W("lucky", 4) - 1} to={A("loop") - 2} y={170} size={180} c={P.gold}>LUCKY</Big>
      <Big f={f} at={W("loop", 7) - 1} to={A("end1") - 4} y={170} size={176} c={P.gold}>MILLIONS</Big>
      <Big f={f} at={W("end2", 3) - 2} to={TOTAL + 9} y={170} size={176} c={P.gold}>2 LETTERS</Big>

      <Src f={f} at={A("ang") + 6} to={A("crazy") - 4}>Anguilla: about 15,000 people. .ai costs $140+ for 2 years.</Src>
      <Src f={f} at={A("africa") + 2} to={A("newl") - 4}>Country codes: ISO 3166 list. AI = Afars and Issas until 1977.</Src>
      <Src f={f} at={A("eight") + 2} to={A("notice") - 4}>AI code assigned to Anguilla in 1985. Web address since 1995.</Src>
      <Src f={f} at={A("m80a") + 2} to={A("per") - 4}>.ai fees, Jan to Jul 2026: about US$80M (Premier of Anguilla)</Src>
      <Src f={f} at={A("per")} to={A("sept") - 4}>$80M ÷ about 15,000 people. Paid to the government.</Src>
      <Src f={f} at={A("sept") + 4} to={A("guess") - 4}>Order for US government documents, September 2026</Src>
      <Src f={f} at={A("jump")} to={A("over") - 4}>.si names registered: mid-Sept to late Nov 2026</Src>
      <Src f={f} at={A("crash") + 2} to={A("lost") - 4}>New .si names per day: Oct 5 peak vs Nov 22, 2026</Src>

      <AbsoluteFill style={{ background: "#fff", opacity: flash }} /><AbsoluteFill style={{ background: "#02040c", opacity: dark }} />
      <div style={{ position: "absolute", top: 76, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 7, color: P.gold, opacity: f < W("hook1", 4) - 3 || f >= A("dot") - 3 && f < A("crazy") - 3 ? 0 : 0.85, textShadow: "0 2px 10px #000" }}>NOWBIT</div>
      {captions ? <Captions f={f} /> : null}
      {audio ? <Audio src={staticFile("audio/v003/mix.wav")} /> : null}
    </AbsoluteFill>
  );
};
