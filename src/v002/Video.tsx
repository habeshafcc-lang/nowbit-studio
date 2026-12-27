import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { FONT, P, cl, eo, ez, mix, shk, sp, useFonts } from "../kit3d/core";
import { Captions } from "./Captions";
import { Film, SHOTS, shotAt } from "./scenes";
import { A, W, Z } from "./time";

const edge = "0 6px 0 rgba(3,8,24,.55), 0 14px 34px rgba(0,0,0,.55)";
/** Headline that pops on at frame `at` and leaves at `to` */
const Big: React.FC<{ f: number; at: number; to: number; y: number; size: number; c?: string; children: React.ReactNode; rot?: number; stroke?: string }> = ({ f, at, to, y, size, c = "#fff", children, rot = 0, stroke = "#071230" }) => {
  if (f < at || f >= to) return null; const s = sp(f, at, 0.5, 1.2);
  return <div style={{ position: "absolute", top: y, left: 40, right: 40, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -2, wordSpacing: "0.14em", color: c, WebkitTextStroke: `${Math.round(size * 0.13)}px ${stroke}`, paintOrder: "stroke fill", textShadow: edge, transform: `scale(${mix(0.4, 1, s)}) rotate(${rot}deg)`, opacity: cl((f - at + 1) / 3) * cl((to - f) / 4), fontVariantNumeric: "tabular-nums" }}>{children}</div>;
};
const Src: React.FC<{ f: number; at: number; to: number; children: React.ReactNode }> = ({ f, at, to, children }) => (f < at || f >= to ? null : <div style={{ position: "absolute", top: 1512, left: 60, right: 60, textAlign: "center", fontFamily: FONT, fontWeight: 600, fontSize: 25, color: "#c3d2f2", opacity: 0.9 * cl((f - at) / 8) * cl((to - f) / 5), textShadow: "0 2px 8px #000" }}>{children}</div>);

export const Costco: React.FC<{ captions?: boolean; audio?: boolean }> = ({ captions = true, audio = true }) => {
  const f = useCurrentFrame(); const ok = useFonts(); if (!ok) return null;
  const i = shotAt(f), [t0, , kind] = SHOTS[i]; const d = f - t0; const next = SHOTS[i + 1]; const toNext = next ? next[0] - f : 99; const nk = next?.[2];
  // whip = short directional blur + slide on both sides of the cut
  const inW = kind === "whip" && d < 5 ? 1 - d / 5 : 0, outW = nk === "whip" && toNext <= 3 ? 1 - (toNext - 1) / 3 : 0; const dir = i % 2 ? 1 : -1; const blur = Math.max(inW, outW * 0.8);
  const x = inW * inW * 260 * dir - outW * outW * 220 * dir;
  const flash = kind === "flash" ? cl(1 - d / 7) * 0.8 : kind === "smash" ? cl(1 - d / 4) * 0.55 : 0; const dark = kind === "dark" ? cl(1 - d / 6) * 0.7 : 0;
  const v2 = A("vol2"), cnt = Math.round(245.1e6 * eo(f, v2 - 4, W("vol2", 3) + 6)); const feeV = 5.907 * eo(f, A("fees") + 4, W("fees", 8) + 8);
  return (
    <AbsoluteFill style={{ background: P.night, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${1 + blur * 0.22})`, filter: blur > 0.02 ? `url(#whip)` : undefined }}>
        <svg width="0" height="0" style={{ position: "absolute" }}><filter id="whip" x="-10%" width="120%"><feGaussianBlur stdDeviation={`${blur * 46} 0`} /></filter></svg>
        <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }}><Film f={f} /></ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 44%, transparent 55%, rgba(2,5,16,.62) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,7,20,.35) 0%, transparent 14%, transparent 62%, rgba(3,7,20,.55) 86%, rgba(3,7,20,.75) 100%)" }} />

      <Big f={f} at={W("hook3", 2) - 2} to={A("combo1") - 4} y={300} size={150} c={P.gold}>OVER A<br />HOT DOG?!</Big>
      <Big f={f} at={A("infl1") + 6} to={A("exec1") - 4} y={140} size={62} c="#ffd0d0">IF IT ROSE LIKE OTHER PRICES</Big>
      <Big f={f} at={A("chg1") + 2} to={A("chg2") - 1} y={250} size={104}>CHANGE<br />EVERYTHING</Big>
      <Big f={f} at={A("chg2") - 1} to={A("supp") - 3} y={270} size={104} c={P.gold}>EXCEPT THIS</Big>
      <Big f={f} at={W("fact2", 1)} to={A("cola") - 4} y={270} size={170} c={P.gold}>×2</Big>
      {f >= v2 - 4 && f < A("vol3") - 3 ? <div style={{ position: "absolute", top: 128, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 142, letterSpacing: -5, color: P.gold, WebkitTextStroke: "18px #071230", paintOrder: "stroke fill", textShadow: edge, fontVariantNumeric: "tabular-nums", transform: `translate(${shk(f, W("vol2", 3), 14)}px,${shk(f, W("vol2", 3), 14, 12, "y")}px) scale(${1 + 0.08 * Math.max(0, 1 - Math.abs(f - W("vol2", 3) - 6) / 6)})` }}>{cnt.toLocaleString("en-US")}<div style={{ fontSize: 50, letterSpacing: 1, wordSpacing: "0.14em", color: "#fff", WebkitTextStroke: "10px #071230", marginTop: -8 }}>HOT DOG COMBOS IN ONE YEAR</div></div> : null}
      <Big f={f} at={W("vol3", 3)} to={A("why") - 4} y={185} size={120} c={P.gold}>7+ <span style={{ color: "#fff", fontSize: 80 }}>EVERY SECOND</span></Big>
      <Big f={f} at={W("why", 1)} to={A("not") - 2} y={260} size={210} c={P.gold}>WHY?</Big>
      {f >= A("fees") + 2 && f < A("half") - 4 ? <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 176, letterSpacing: -6, color: P.gold, WebkitTextStroke: "20px #071230", paintOrder: "stroke fill", textShadow: edge, fontVariantNumeric: "tabular-nums" }}>${feeV.toFixed(1)}B<div style={{ fontSize: 52, letterSpacing: 1, wordSpacing: "0.14em", color: "#fff", WebkitTextStroke: "10px #071230", marginTop: -14 }}>IN CARD FEES, EVERY YEAR</div></div> : null}
      <Big f={f} at={W("half", 3) - 1} to={A("trust") - 4} y={175} size={180} c={P.gold}>HALF</Big>
      <Big f={f} at={W("job", 5)} to={A("see") - 3} y={250} size={120} c={P.gold}>ITS REAL JOB</Big>
      <Big f={f} at={W("ren2", 2) - 2} to={A("prot") - 4} y={165} size={160} c={P.gold}>9 IN 10<div style={{ fontSize: 56, letterSpacing: 0, color: "#fff", WebkitTextStroke: "10px #071230" }}>PAY AGAIN</div></Big>

      <Src f={f} at={A("infl2")} to={A("exec1") - 4}>$1.50 in 1985 = about $4.68 today (US CPI, Nov 2026)</Src>
      <Src f={f} at={A("exec1") + 4} to={A("chg1") - 4}>Conversation as retold by ex-CEO Craig Jelinek, 2018. Dramatized.</Src>
      <Src f={f} at={A("fact1") + 4} to={A("cola") - 4}>Costco began making its own hot dogs in 2008</Src>
      <Src f={f} at={A("cola") + 4} to={A("vol1") - 4}>2013 to 2025. Costco has since switched back.</Src>
      <Src f={f} at={v2} to={A("why") - 4}>Costco fiscal 2025: 245.1 million combos worldwide</Src>
      <Src f={f} at={A("fees") + 6} to={A("trust") - 4}>Costco fiscal 2026: fees $5.9B, operating income $11.7B</Src>
      <Src f={f} at={A("ren1") + 4} to={A("prot") - 4}>US and Canada renewal rate: 92.3% (fiscal 2026)</Src>

      <AbsoluteFill style={{ background: "#fff", opacity: flash }} /><AbsoluteFill style={{ background: "#02040c", opacity: dark }} />
      <div style={{ position: "absolute", top: 76, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 30, letterSpacing: 7, color: P.gold, opacity: f >= A("mem1") - 2 && f < A("fees") - 3 || f >= A("prot") - 3 && f < A("ever") - 2 ? 0 : 0.85, textShadow: "0 2px 10px #000" }}>NOWBIT</div>
      {captions ? <Captions f={f} /> : null}
      {audio ? <Audio src={staticFile("audio/v002/mix.wav")} /> : null}
    </AbsoluteFill>
  );
};
export { ez, Z };
