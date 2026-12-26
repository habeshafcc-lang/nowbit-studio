/** Scene used by the Blender thumbnail (blender/island_thumb.py). */
import React from "react";
import { ExportGLB } from "../kit3d/Export";
import { M, T3, goldMat, mat } from "../kit3d/core";
import { coinG } from "../kit3d/props";
import { Goat, Hat, ISLANDER, Island, Lounger, Robot } from "../kit3d/island";
import { Toy } from "../kit3d/Toy";

const S = 3.1, B = [-0.15, -1.0, -3.9] as const, HAND = [1.32, 3.9, 0.35] as const;
export const ThumbModels3: React.FC<{ url: string }> = ({ url }) => (
  <ExportGLB url={url}>
    <Island f={0} />
    <Robot f={10} p={[...B]} s={S} contact={false} legs={false} pose={{ look: [0.2, -0.6], pitch: 0.12, eye: "$", leanX: 0.1, handL: [(HAND[0] - B[0]) / S, (HAND[1] - B[1] + 0.45 * S) / S - 0.95, (HAND[2] - B[2]) / S], handR: [-0.95, -0.2, 0.5] }} />
    <group position={[1.32, 2.6, 1.1]} rotation={[0.06, -0.12, 0.06]} scale={2.35}><M g={coinG()} m={goldMat()} rotation={[Math.PI / 2, 0, 0]} /><T3 t="$80M" size={0.2} depth={0.5} m={mat("#0b1f66", { r: 0.3 })} p={[0, -0.03, 0.07]} /></group>
    <group position={[-0.85, 0.42, 1.0]}><Lounger s={0.86} /><Toy look={ISLANDER} f={20} p={[0, 0.27, 0.02]} s={0.86} contact={false} pose={{ sit: true, leanX: -0.3, yaw: 0.5, pitch: -0.05, pupil: [0.75, -0.5], brow: 1, open: 0.75, smile: 0.2, pupilS: 0.7, handL: [0.62, 0.35, 0.4], handR: [-0.62, 0.35, 0.4] }}><Hat y={1.93} /></Toy></group>
    <Goat f={10} p={[0.75, 0.4, 1.95]} s={0.72} r={[0, -0.5, 0]} pose={{ eyeS: 1.2, look: [0.1, -0.6], pitch: 0.15 }} />
  </ExportGLB>
);
