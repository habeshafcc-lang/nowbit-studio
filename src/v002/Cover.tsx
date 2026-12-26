/** NowBit 002 cover (thumbnail) still. Key text stays inside the middle 80%. */
import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Beam, Cam, FONT, Floor, Glow, P, Rig, Stage, useFonts } from "../kit3d/core";
import { FOUNDER, Toy } from "../kit3d/Toy";
import { HotDog, PriceTag } from "../kit3d/props";

const line: React.CSSProperties = { position: "absolute", left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, letterSpacing: -3, lineHeight: 0.95, wordSpacing: "0.12em", paintOrder: "stroke fill", textShadow: "0 8px 0 rgba(3,8,24,.55), 0 16px 40px rgba(0,0,0,.6)" };

export const Cover2: React.FC = () => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{ background: P.night }}>
      <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }}>
        <Stage bg="#08143a" fog={[11, 24]} env={0.7} /><Cam p={[0, 2.0, 8.6]} t={[0, 2.35, 0]} fov={34} /><Rig at={[0, 1.8, 0]} size={4} key_={3.8} rim={5} rimC="#ff3b3b" />
        <Floor c="#16306c" /><Glow p={[0, 3, -4]} s={11} c="#ff2a2a" o={0.6} /><Beam p={[0, 5.2, 0]} h={9} r1={2.4} o={0.16} c="#ffe2ae" />
        <Toy look={FOUNDER} p={[0.62, -0.25, -1.4]} s={1.5} f={0} contact={false} pose={{ brow: -0.55, browAng: 1, smile: -0.6, lid: 0.22, squint: 0.25 }} />
        <HotDog p={[-0.5, 0.1, 0.9]} s={0.98} f={0} pose={{ agent: true, shades: 1, smile: -0.1, browAng: 0.7, handR: [-0.28, -0.46, 0.46], handL: [0.28, -0.46, 0.46] }} tag={<PriceTag t="$1.50" s={0.8} p={[0, -0.72, 0.62]} />} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,7,20,.7) 0%, transparent 34%, transparent 66%, rgba(3,7,20,.8) 100%)" }} />
      <div style={{ ...line, top: 150, fontSize: 34, letterSpacing: 9, color: P.gold }}>NOWBIT</div>
      <div style={{ ...line, top: 215, fontSize: 138, color: "#fff", WebkitTextStroke: "20px #071230" }}>DON'T TOUCH</div>
      <div style={{ ...line, top: 350, fontSize: 158, color: P.gold, WebkitTextStroke: "22px #071230" }}>THE PRICE</div>
    </AbsoluteFill>
  );
};
