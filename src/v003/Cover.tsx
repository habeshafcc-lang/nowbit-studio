/** NowBit 003 thumbnail: path-traced plate (blender/island_thumb.py) + two words of type. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT, P, useFonts } from "../kit3d/core";

export const Cover3: React.FC<{ plate: string }> = ({ plate }) => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{ background: P.night }}>
      <Img src={staticFile(plate)} style={{ width: 1080, height: 1920, filter: "contrast(1.05) saturate(1.08)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 54%, transparent 60%, rgba(2,8,40,.6) 100%)" }} />
      <div style={{ position: "absolute", top: 120, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 232, letterSpacing: -7, wordSpacing: "0.08em", lineHeight: 0.9, color: "#fff", WebkitTextStroke: "34px #06133c", paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(3,8,24,.8), 0 24px 50px rgba(0,0,0,.6)" }}>WHY <span style={{ color: P.gold }}>HIM?</span></div>
    </AbsoluteFill>
  );
};

/** Night version: plate from blender/island_thumb_night.py. Glow is a blurred, brightened copy of the plate. */
export const CoverNight3: React.FC<{ plate: string }> = ({ plate }) => {
  if (!useFonts()) return null;
  const img: React.CSSProperties = { position: "absolute", width: 1080, height: 1920 };
  return (
    <AbsoluteFill style={{ background: "#040b2a" }}>
      <Img src={staticFile(plate)} style={{ ...img, filter: "contrast(1.1) saturate(1.1)" }} />
      <Img src={staticFile(plate)} style={{ ...img, filter: "brightness(.62) contrast(2.4) blur(26px)", mixBlendMode: "screen", opacity: 0.42 }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,8,34,.82) 0%, rgba(3,8,34,.25) 24%, transparent 36%, transparent 78%, rgba(3,8,34,.6) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 62% at 50% 56%, transparent 62%, rgba(2,6,28,.72) 100%)" }} />
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 196, letterSpacing: -6, whiteSpace: "nowrap", wordSpacing: "0.02em", lineHeight: 1, color: "#fff", WebkitTextStroke: "34px #040b2a", paintOrder: "stroke fill", textShadow: "0 14px 0 rgba(3,8,24,.85), 0 0 70px rgba(31,123,255,.75)" }}>WHY <span style={{ color: P.gold }}>HIM?</span></div>
    </AbsoluteFill>
  );
};
