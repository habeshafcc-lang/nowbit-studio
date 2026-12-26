/** NowBit 002 thumbnail: path-traced plate (blender/costco_thumb.py) + two words of type. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT, P, useFonts } from "../kit3d/core";

const line: React.CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, lineHeight: 0.9, paintOrder: "stroke fill", color: "#fff", WebkitTextStroke: "26px #040c26", textShadow: "0 12px 0 rgba(3,8,24,.8), 0 20px 46px rgba(0,0,0,.75)" };

export const Cover2: React.FC<{ plate: string }> = ({ plate }) => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{ background: P.night }}>
      <Img src={staticFile(plate)} style={{ width: 1080, height: 1920, filter: "contrast(1.06) saturate(1.1)" }} />
      <Img src={staticFile(plate)} style={{ position: "absolute", width: 1080, height: 1920, filter: "brightness(.62) contrast(2.4) blur(26px)", mixBlendMode: "screen", opacity: 0.16 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 78% 62% at 50% 54%, transparent 58%, rgba(2,5,18,.72) 100%)" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,26,.85) 0%, rgba(3,8,26,.35) 17%, transparent 26%)" }} />
      <div style={{ ...line, top: 92, fontSize: 132, letterSpacing: 2 }}>GUARDING</div>
      <div style={{ ...line, top: 212, fontSize: 184, letterSpacing: -4 }}>BILLIONS</div>
    </AbsoluteFill>
  );
};
