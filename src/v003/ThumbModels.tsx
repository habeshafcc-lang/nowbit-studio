/** Scene used by the Blender thumbnail (blender/island_thumb.py). */
import React from "react";
import { ExportGLB } from "../kit3d/Export";
import { M, T3, goldMat, mat } from "../kit3d/core";
import { coinG } from "../kit3d/props";
import { Goat, Hat, ISLANDER, Island, Lounger, Palm, Robot } from "../kit3d/island";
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

/** Second thumbnail, "the island is made of money": built for blender/island_thumb_night.py, which adds the coin mountain. */
const NAVY = { c: "#17357f", c2: "#0b1a4a", eye: "#ffc21a" }, R0 = [0, 1.0, -3.4] as const, K = 2.75;
const grab = (x: number, y: number, z: number): [number, number, number] => [(x - R0[0]) / K, (y - R0[1]) / K - 0.5, (z - R0[2]) / K];
export const ThumbNight3: React.FC<{ url: string }> = ({ url }) => (
  <ExportGLB url={url}>
    <Island f={0} s={1.12} p={[0, 0, 0.5]} palms={false} hut={false} /><Palm p={[-1.55, 0.2, -0.5]} s={1.72} lean={-0.42} />
    <Robot f={10} p={[...R0]} s={K} contact={false} legs={false} pose={{ look: [0, -0.5], pitch: 0.16, eye: "$", handL: grab(1.68, 4.1, 1.05), handR: [-0.62, -0.62, 0.2] }} />
    <Robot b={NAVY} f={12} p={[-3.3, -0.4, -6]} s={2.6} contact={false} legs={false} pose={{ turn: 0.35, look: [0.3, -0.4], pitch: 0.12, eye: "$" }} />
    <Robot b={NAVY} f={14} p={[3.3, -0.4, -6]} s={2.6} contact={false} legs={false} pose={{ turn: -0.35, look: [-0.3, -0.4], pitch: 0.12, eye: "$" }} />
    <group position={[1.47, 3.3, 1.35]} rotation={[0.06, -0.12, -0.12]} scale={1.72}><M g={coinG()} m={goldMat()} rotation={[Math.PI / 2, 0, 0]} /><T3 t="$80M" size={0.225} depth={0.12} m={mat("#0b1f66", { r: 0.3 })} p={[0, 0, 0.09]} /></group>
    <M g={coinG()} m={goldMat()} position={[0, -20, 0]} />
    <Toy look={ISLANDER} f={20} p={[-0.48, -0.25, 0.7]} s={1.62} contact={false} pose={{ pitch: -0.08, pupil: [0.05, 0.1], brow: 1.5, open: 1.05, smile: -0.55, pupilS: 0.42, eyeS: 1.18, handL: [0.66, 0.62, 0.42], handR: [-0.66, 0.62, 0.42] }}><Hat y={2.1} tilt={0.1} /></Toy>
    <Goat f={10} p={[1.35, 0.35, 2.0]} s={0.95} r={[0, -1.0, 0]} pose={{ eyeS: 1.35, look: [0, -0.3], pitch: 0.1 }}><M g={coinG()} m={goldMat()} position={[0.42, -0.16, 0]} rotation={[0, 1.4, 0]} scale={0.42} /></Goat>
  </ExportGLB>
);
