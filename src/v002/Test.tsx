import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Beam, Cam, Floor, Rig, Stage, useFonts } from "../kit3d/core";
import { EXEC, FOUNDER, SHOPPER, Toy } from "../kit3d/Toy";
import { Coin, Cup, HotDog, MemberCard, PriceTag } from "../kit3d/props";
export const Test: React.FC = () => {
  const f = useCurrentFrame(); if (!useFonts()) return null;
  return <AbsoluteFill><ThreeCanvas width={1080} height={1920}>
    <Stage /><Cam p={[0, 2.4, 13]} t={[0, 2.4, 0]} /><Rig at={[0, 2, 0]} size={6} /><Floor />
    <Toy look={FOUNDER} f={f} p={[-1.1, 0, 0]} pose={{ browAng: 1, brow: -0.5, open: 0.6, smile: -0.4, lid: 0.35 }} />
    <Toy look={EXEC} f={f} p={[1.1, 0, 0]} pose={{ brow: 1, browAng: -0.8, open: 0.5, smile: -0.8, pupilS: 0.7, handL: [0.7, 0.4, 0.3] }} />
    <HotDog p={[-1.2, 3, 0]} f={f} /><HotDog p={[0.6, 3, 0]} f={f} pose={{ shades: 1, agent: true, smile: 0 }} />
    <Cup p={[1.9, 3, 0]} /><PriceTag p={[-0.9, 5.7, 0]} /><MemberCard p={[1, 5.7, 0]} s={0.7} /><Coin p={[-2, 4.5, 0]} s={0.6} />
    <Toy look={SHOPPER} f={f} p={[0, 0, 1.6]} s={0.7} pose={{ smile: 1, open: 0.5 }} />
    <Beam p={[0, 4, 0]} h={8} r1={3} />
  </ThreeCanvas></AbsoluteFill>;
};
