import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, F } from "./theme";

// Shorts cover: 1080x1920. Text kept inside the central safe area.
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 52%, #2a1a10 0%, ${C.ink} 55%)` }}>
    <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center" }}>
      <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 112, lineHeight: 1.02, color: C.gold, textShadow: "0 0 40px rgba(233,196,106,0.45)" }}>
        A DIAMOND<br />IS FOREVER.
      </div>
    </div>
    <div style={{ position: "absolute", top: 470, left: 0, width: 1080, height: 1080 }}>
      <div style={{ width: 1080, height: 1080, mixBlendMode: "screen", maskImage: "radial-gradient(circle, #000 45%, transparent 70%)", WebkitMaskImage: "radial-gradient(circle, #000 45%, transparent 70%)", filter: "drop-shadow(8px 0 0 rgba(255,0,0,0.35)) drop-shadow(-8px 0 0 rgba(0,180,255,0.35))" }}>
        <Img src={staticFile("renders/diamond_hero/0001.jpg")} style={{ width: 1080, height: 1080 }} />
      </div>
      <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>
        <filter id="cg"><feGaussianBlur stdDeviation="8" /></filter>
        <g transform="translate(540 560) scale(0.82) translate(-540 -540)">{["380,300 470,460 430,560 560,650 610,800", "560,650 700,620 780,700", "470,460 330,520"].map((p, i) => (
          <g key={i}>
            <polyline points={p} fill="none" stroke={C.red} strokeWidth={14} filter="url(#cg)" />
            <polyline points={p} fill="none" stroke="#ffd6d6" strokeWidth={4} />
          </g>
        ))}</g>
      </svg>
    </div>
    <div style={{ position: "absolute", top: 1330, width: "100%", textAlign: "center", fontFamily: F.display, fontSize: 158, lineHeight: 1, color: C.red, textShadow: "0 0 50px rgba(255,40,40,0.6), 0 6px 0 #000" }}>
      DE BEERS ISN'T.
    </div>
    <div style={{ position: "absolute", top: 150, width: "100%", display: "flex", justifyContent: "center" }}>
      <div style={{ width: 110, height: 110, borderRadius: "50%", background: "radial-gradient(circle at 40% 35%, #1f3a8a, #0b1640)", border: `4px solid ${C.goldDeep}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.sans, fontWeight: 900, fontSize: 26, color: C.gold }}>NOWBIT</div>
    </div>
  </AbsoluteFill>
);
