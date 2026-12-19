import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import words from "../data/words.json";
import { C, F } from "./theme";

type W = { text: string; startMs: number; endMs: number };
const fix = (t: string) => (t === "The" ? "the" : t);

const chunks: W[][] = (() => {
  const out: W[][] = [];
  let cur: W[] = [];
  (words as W[]).forEach((w, i) => {
    cur.push({ ...w, text: fix(w.text).replace(/"/g, "") });
    const end = /[.,?!]$/.test(w.text) || cur.length >= 4;
    const next = (words as W[])[i + 1];
    const gap = next ? next.startMs - w.endMs > 350 : true;
    if (end || gap) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
})();

const RED = /(apart|weak|huge|cut|\$6\.8|billion\.|isn't|fake)/i;
const GOLD = /(1947|forever|\$5\.1|40%|2011|advertising|diamond)/i;
const BLUE = /(lab|61%|lab-made|real|scientists)/i;
const BIG = /(\$180|10%)/;

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tMs = (f / fps) * 1000;
  const idx = chunks.findIndex((c, i) => tMs >= c[0].startMs - 60 && (i === chunks.length - 1 || tMs < chunks[i + 1][0].startMs - 60));
  if (idx < 0) return null;
  const c = chunks[idx];
  const startF = ((c[0].startMs - 60) / 1000) * fps;
  const s = spring({ frame: f - startF, fps, config: { damping: 16, mass: 0.5 } });
  const lastEnd = c[c.length - 1].endMs;
  const fadeOut = interpolate(tMs, [lastEnd + 400, lastEnd + 700], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: 1330 }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 18px", maxWidth: 920, opacity: fadeOut, transform: `translateY(${(1 - s) * 24}px) scale(${0.92 + 0.08 * s})` }}>
        {c.map((w, i) => {
          const active = tMs >= w.startMs - 40;
          const col = BIG.test(w.text) ? C.red : RED.test(w.text) ? C.red : BLUE.test(w.text) ? C.lab : GOLD.test(w.text) ? C.gold : C.ivory;
          return (
            <span key={i} style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 64, lineHeight: 1.15, textTransform: "uppercase", color: active ? col : "rgba(244,239,230,0.35)", textShadow: "0 4px 18px rgba(0,0,0,0.9), 0 0 2px #000", WebkitTextStroke: "1.5px rgba(0,0,0,0.6)", transform: active && tMs < w.endMs ? "scale(1.06)" : "scale(1)", display: "inline-block" }}>
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
