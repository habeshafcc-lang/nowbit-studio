import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Cam, Floor, Rig, Stage, T3, goldMat, useFonts } from "../kit3d/core";
import { BOTS, Globe, Goat, Hat, ISLANDER, Island, Letter, Lounger, OnGlobe, Robot, Sea, Sky } from "../kit3d/island";
import { Toy } from "../kit3d/Toy";
export const IslandTest: React.FC = () => {
  const f = useCurrentFrame(); if (!useFonts()) return null;
  return <AbsoluteFill><ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    {f < 30 ? <><Stage bg="#1450c0" fog={[20, 60]} /><Sky /><Cam p={[0, 4.6, 12]} t={[0, 1.8, 0]} /><Rig at={[0, 1, 0]} size={7} /><Sea f={f} /><Island f={f} />
      <Lounger p={[0.2, 0.42, 0.5]} s={0.62} /><Toy look={ISLANDER} f={f} p={[0.2, 0.62, 0.5]} s={0.6} contact={false} pose={{ sit: true, leanX: -0.35, smile: 0.8 }}><Hat /></Toy>
      <Goat p={[1.5, 0.35, 0.9]} s={0.7} f={f} r={[0, -0.7, 0]} /><Robot p={[-0.6, -1.5, -4]} s={2.6} f={f} contact={false} /></> :
     f < 60 ? <><Stage /><Cam p={[0, 2.4, 13]} t={[0, 2.4, 0]} /><Rig at={[0, 2, 0]} size={6} /><Floor />
      {["A", "I", "S"].map((c, i) => <Letter key={c} ch={c} f={f} p={[-1.7 + i * 1.7, 0, 0]} pose={{ open: i * 0.4 }} />)}{["D", "J"].map((c, i) => <Letter key={c} ch={c} f={f} p={[-1.6 + i * 1.6, 2.9, 0]} pose={{ shades: true, phones: true }} />)}
      <Robot b={BOTS[1]} f={f} p={[1.5, 2.9, 0]} s={0.7} pose={{ eye: "$", mouth: "o" }} />{BOTS.slice(2).map((b, i) => <Robot key={i} b={b} f={f} p={[-1.8 + i * 1.2, 5.4, 0]} s={0.5} pose={{ eye: (["^", "x", "v", "-"] as const)[i] }} />)}</> :
     <><Stage bg="#050b1c" fog={[20, 60]} /><Cam p={[0, 1, 11]} t={[0, 1, 0]} /><Rig at={[0, 1, 0]} size={5} /><Globe lat={f < 90 ? 20 : 12} lon={f < 90 ? -60 : 30} r={2.4} p={[0, 1, 0]} hi="DJI,FRA,SVN"><OnGlobe lat={18.2} lon={-63} r={2.4} s={0.5}><Letter ch="A" f={f} m={goldMat()} contact={false} /></OnGlobe></Globe><T3 t="." /></>}
  </ThreeCanvas></AbsoluteFill>;
};
