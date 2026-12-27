import React from "react";
import { FONT, P, cl, mix, sp } from "../kit3d/core";
import { FPS, words } from "./time";
type Wd = (typeof words)[number];
/** Short phrases (max 4 words / 20 characters), never crossing a narration line. */
const groups: Wd[][] = (() => {
  const out: Wd[][] = []; let cur: Wd[] = [];
  words.forEach((w, i) => { const len = cur.reduce((a, b) => a + b.t.length + 1, 0) + w.t.length; if (cur.length && (cur[0].line !== w.line || cur.length >= 4 || len > 19)) { out.push(cur); cur = []; } cur.push(w); if (/[.?!]"?$/.test(w.t) && !/\d\.$/.test(w.t) && words[i + 1]?.line !== w.line) { out.push(cur); cur = []; } });
  if (cur.length) out.push(cur); return out;
})();
const GOLD = /(\$|245|MILLION|BILLION|HALF|7|65|9|10|price|hot|dog|trust|\bEVER\b|everything|factory|valuable|cheapest|job)/i;
const RED = /(KILL|losing|REAR|ENDS)/i;
export const Captions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS + 0.04; let gi = -1; groups.forEach((g, i) => { if (t >= g[0].s) gi = i; }); if (gi < 0) gi = 0;
  const g = groups[gi], end = g[g.length - 1].e, nx = groups[gi + 1]?.[0].s ?? 1e9; if (t > Math.min(end + 0.45, nx)) return null;
  const chars = g.reduce((a, b) => a + b.t.length + 1, 0); const size = Math.min(84, (84 * 17.5) / chars);
  const s = sp(f, Math.floor(g[0].s * FPS) - 1, 0.45, 1.4); const spk = g[0].spk; const base = spk === "f" ? "#ff5a5a" : spk === "e" ? "#ffd45e" : "#ffffff";
  return (
    <div style={{ position: "absolute", top: 1300, left: 70, right: 70, height: 200, display: "flex", alignItems: "center", justifyContent: "center", flexWrap: "wrap", alignContent: "center", columnGap: 30, rowGap: 0, transform: `scale(${mix(0.82, 1, s)})` }}>
      {g.map((w, i) => { const on = t >= w.s - 0.02, act = on && t < (g[i + 1]?.s ?? end + 0.2); const c = RED.test(w.t) ? "#ff4646" : spk === "n" && (GOLD.test(w.t) || w.line === "this") ? P.gold : base;
        return <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.08, letterSpacing: -1.5, textTransform: "uppercase", color: on ? c : "rgba(255,255,255,.5)", WebkitTextStroke: "14px #050c22", paintOrder: "stroke fill", textShadow: "0 8px 22px rgba(0,0,0,.6)", transform: `translateY(${act ? -5 : 0}px) scale(${act ? 1.07 : 1})`, opacity: cl(on ? 1 : 0.9), display: "inline-block" }}>{w.t.replace(/"/g, "").replace(/[,.]$/, "")}</span>; })}
    </div>
  );
};
