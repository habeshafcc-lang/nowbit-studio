/** NowBit 004 — cast, props and the two places: the little house and the courtroom. */
import React, { useLayoutEffect, useMemo } from "react";
import { createPortal, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Ball, Beam, Contact, Glow, Inst, Label3, M, Many, P, RBox, Rig, Stage, Tube, V3, canvasTex, cl, cyl, geo, mat, mix, rnd, sphere, wob } from "../kit3d/core";
import { Look, Pose, Toy } from "../kit3d/Toy";

/* ---------- cast ---------- */
export const MAN: Look = { skin: "#e7a27c", hair: "beanie", hairC: "#c8402a", top: "#4f6488", pants: "#2b3348", slim: 1.3, headS: 0.94, beard: "#5b3620", snow: 1 };
export const GIRL: Look = { skin: "#f6c3a0", hair: "pig", hairC: "#8a3f1c", top: "#ffcf3a", pants: "#ffcf3a", slim: 0.94, headS: 1.2 };
export const MOM: Look = { skin: "#f0b892", hair: "bob", hairC: "#6b3018", top: "#3f9c86", pants: "#2c5f63", slim: 0.9 };
export const LAWYER: Look = { skin: "#f7cdb0", hair: "quiff", hairC: "#14182a", top: "#8b93b8", suit: true, shirt: "#ffffff", tie: "#e0263a", slim: 0.8, h: 1.16, blush: false };
export const JUDGE: Look = { skin: "#7a4a34", hair: "bun", hairC: "#eef2f8", top: "#16182a", suit: true, shirt: "#ffffff", glasses: "#ffbe2e", slim: 1.05, headS: 1.08 };
export const JURY: Look[] = [
  { skin: "#f4bd97", hair: "curly", hairC: "#c4582a", top: "#7a5cf0", slim: 0.95 },
  { skin: "#6b4430", hair: "buzz", hairC: "#17110f", top: "#f05a3c", slim: 1.1 },
  { skin: "#f0b08a", hair: "silver", hairC: "#e6ebf2", top: "#2d8f5a", shirt: "#fff", tie: "#ffbe2e", stache: "#eef2f7" },
  { skin: "#e0a070", hair: "bob", hairC: "#241420", top: "#ff7eb0", slim: 0.92 },
  { skin: "#f2c39d", hair: "bun", hairC: "#b9c0cc", top: "#ffffff", glasses: "#1a1e2e", slim: 1.05 },
  { skin: "#c98a5e", hair: "cap", hairC: "#1f7bff", top: "#e8edf6" },
  { skin: "#8d5a3b", hair: "curly", hairC: "#1c1416", top: "#ffb52b", slim: 0.92 },
  { skin: "#f4bd97", hair: "quiff", hairC: "#5b341d", top: "#2a3350", suit: true, tie: "#35a8ff", glasses: "#1a1e2e", slim: 0.9 },
  { skin: "#f7cba8", hair: "beanie", hairC: "#28b06a", top: "#3b2f4a", beard: "#a04a1c", slim: 1.12 },
  { skin: "#9c6644", hair: "bun", hairC: "#1f1420", top: "#18b3c4", hood: true, slim: 0.92 },
  { skin: "#f0b08a", hair: "quiff", hairC: "#d9a441", top: "#e0453a" },
  { skin: "#5f3c2a", hair: "silver", hairC: "#dfe6ef", top: "#5a6a8c", suit: true, tie: "#ff7eb0" },
];
/** world point -> hand position of a toy standing at p, turned by `turn` */
export const hand = (w: V3, p: V3, s: number, turn = 0): V3 => { const dx = w[0] - p[0], dy = w[1] - p[1], dz = w[2] - p[2], c = Math.cos(turn), n = Math.sin(turn); return [(dx * c - dz * n) / s, dy / s - 1.14, (dx * n + dz * c) / s]; };
export const lerpC = (a: string, b: string, t: number) => `#${new THREE.Color(a).lerp(new THREE.Color(b), cl(t)).getHexString()}`;

/* ---------- props ---------- */
export const Tag: React.FC<{ p: V3; r?: V3; s?: number; t?: string }> = ({ p, r = [0, 0, 0], s = 1, t = "UNPAID" }) => (
  <group position={p} rotation={r} scale={s}><M g={cyl(0.012, 0.012, 0.2, 6)} m={mat("#dfe6ef")} position={[0, 0.2, 0]} /><RBox s={[0.56, 0.3, 0.03]} rad={0.03} m={mat("#ffd53d", { r: 0.6 })} /><Label3 t={t} w={0.5} h={0.22} p={[0, 0, 0.02]} fg="#a3121c" fs={0.62} /></group>
);
export const Bear: React.FC<{ p?: V3; r?: V3; s?: number; tag?: boolean; wave?: number }> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1, tag = false, wave = 0 }) => {
  const b = mat("#b5713a", { r: 0.95 }), l = mat("#e8b981", { r: 0.95 }), k = mat("#1a1210", { r: 0.2 });
  return (<group position={p} rotation={r} scale={s}>
    <Ball m={b} scale={[0.4, 0.44, 0.34]} position={[0, 0.36, 0]} /><Ball m={l} scale={[0.27, 0.3, 0.2]} position={[0, 0.34, 0.18]} />
    <Ball m={b} scale={[0.42, 0.38, 0.36]} position={[0, 0.95, 0.02]} /><Ball m={l} scale={[0.19, 0.15, 0.14]} position={[0, 0.87, 0.3]} /><Ball m={k} scale={[0.065, 0.05, 0.05]} position={[0, 0.93, 0.43]} />
    {[-1, 1].map((d) => <group key={d}><Ball m={b} scale={0.15} position={[d * 0.31, 1.24, 0]} /><Ball m={l} scale={[0.09, 0.09, 0.05]} position={[d * 0.31, 1.24, 0.12]} /><Ball m={k} scale={0.05} position={[d * 0.15, 1.02, 0.34]} />
      <Ball m={b} scale={[0.13, 0.25, 0.14]} position={[d * 0.42, d > 0 ? mix(0.48, 0.78, wave) : 0.48, 0.06]} rotation={[0, 0, d * (d > 0 ? mix(0.7, 2.4, wave) : 0.7)]} /><Ball m={b} scale={[0.15, 0.16, 0.25]} position={[d * 0.22, 0.06, 0.17]} /><Ball m={l} scale={[0.1, 0.1, 0.04]} position={[d * 0.22, 0.07, 0.4]} /></group>)}
    <M g={geo("scarf", () => new THREE.TorusGeometry(0.27, 0.075, 12, 30))} m={mat("#e0263a", { r: 0.9 })} position={[0, 0.66, 0.03]} rotation={[Math.PI / 2, 0, 0]} /><RBox s={[0.13, 0.32, 0.05]} rad={0.02} m={mat("#e0263a", { r: 0.9 })} position={[0.13, 0.5, 0.34]} rotation={[-0.15, 0, 0.15]} />
    {tag ? <Tag p={[-0.3, 0.3, 0.36]} r={[0, -0.2, 0.15]} s={0.75} /> : null}
  </group>);
};
const Heater: React.FC<{ on: number; tag?: boolean }> = ({ on, tag }) => (<group>
  <RBox s={[1.35, 1.25, 0.5]} rad={0.14} m={mat("#c9d2e2", { r: 0.35, m: 0.3 })} position={[0, 0.8, 0]} /><RBox s={[1.08, 0.86, 0.06]} rad={0.05} m={mat("#1b2133", { r: 0.6 })} position={[0, 0.84, 0.24]} />
  {[0, 1, 2, 3].map((i) => <RBox key={i} s={[0.96, 0.1, 0.06]} rad={0.03} m={on > 0.05 ? mat("#ff8a2a", { e: "#ff5a10", ei: +(2.4 * on).toFixed(1) }) : mat("#5b6378", { r: 0.5 })} position={[0, 0.54 + i * 0.2, 0.28]} />)}
  {[-1, 1].map((d) => <RBox key={d} s={[0.16, 0.2, 0.5]} rad={0.05} m={mat("#2b3348")} position={[d * 0.48, 0.1, 0]} />)}
  {on > 0.05 ? <><Glow p={[0, 0.85, 0.6]} s={3.4} c="#ff7a20" o={0.5 * on} /><pointLight position={[0, 1, 1.1]} intensity={4.5 * on} color="#ff8a3a" distance={7} /></> : null}{tag ? <Tag p={[0.5, 1.15, 0.33]} s={1.15} r={[0, 0, -0.1]} /> : null}</group>);
const Table: React.FC<{ on: number; tag?: boolean }> = ({ on, tag }) => (<group>
  <M g={cyl(0.86, 0.86, 0.12, 48)} m={mat("#a8642f", { r: 0.55 })} position={[0, 1.1, 0]} />{[-1, 1].map((d) => [-1, 1].map((e) => <M key={`${d}${e}`} g={cyl(0.07, 0.055, 1.05, 14)} m={mat("#7a4420", { r: 0.6 })} position={[d * 0.5, 0.53, e * 0.45]} />))}
  <M g={cyl(0.1, 0.18, 0.5, 24)} m={mat("#3f6fd0", { r: 0.3 })} position={[-0.1, 1.4, 0]} /><M g={cyl(0.24, 0.46, 0.46, 32)} m={on > 0.05 ? mat("#ffe0a0", { e: "#ffb648", ei: +(1.3 * on).toFixed(1) }) : mat("#cfc8b8", { r: 0.8 })} position={[-0.1, 1.85, 0]} />
  <M g={cyl(0.2, 0.12, 0.16, 28)} m={mat("#f4f7ff", { r: 0.25 })} position={[0.48, 1.24, 0.3]} />
  {on > 0.05 ? <><Glow p={[-0.1, 1.85, 0.3]} s={3.6} c="#ffb648" o={0.5 * on} /><pointLight position={[-0.1, 2.3, 0.7]} intensity={4 * on} color="#ffc070" distance={8} /></> : null}{tag ? <Tag p={[0.1, 0.82, 0.86]} s={1.15} r={[0, 0, 0.08]} /> : null}</group>);
const Bed: React.FC<{ tag?: boolean }> = ({ tag }) => (<group>
  <RBox s={[1.9, 1.5, 0.16]} rad={0.07} m={mat("#a8642f", { r: 0.55 })} position={[0, 0.85, -1.2]} /><RBox s={[1.9, 0.8, 0.16]} rad={0.07} m={mat("#a8642f", { r: 0.55 })} position={[0, 0.45, 1.2]} /><RBox s={[1.72, 0.3, 2.3]} rad={0.1} m={mat("#7a4420", { r: 0.6 })} position={[0, 0.4, 0]} />
  <RBox s={[1.7, 0.34, 2.28]} rad={0.15} m={mat("#f4f1ea", { r: 0.9 })} position={[0, 0.68, 0]} /><RBox s={[1.78, 0.24, 1.55]} rad={0.12} m={mat("#d8433a", { r: 0.95 })} position={[0, 0.82, 0.36]} />{[0, 1, 2].map((i) => [0, 1].map((j) => <RBox key={`${i}${j}`} s={[0.44, 0.06, 0.5]} rad={0.03} m={mat((i + j) % 2 ? "#ffcf3a" : "#f4f1ea", { r: 0.95 })} position={[(i - 1) * 0.54, 0.93, 0.05 + j * 0.64]} />))}
  <RBox s={[1.15, 0.28, 0.55]} rad={0.14} m={mat("#ffffff", { r: 0.95 })} position={[0, 0.96, -0.78]} rotation={[0.15, 0, 0]} />{tag ? <Tag p={[0.6, 0.62, 1.33]} s={1.25} r={[0, 0, -0.08]} /> : null}</group>);
/** Candle whose height is the honest clock of the story */
export const Candle: React.FC<{ h: number; f: number; p: V3; s?: number }> = ({ h, f, p, s = 1 }) => { const fl = 1 + 0.12 * Math.sin(f * 0.9) + 0.08 * Math.sin(f * 2.3); return (<group position={p} scale={s}>
  <M g={cyl(0.24, 0.28, 0.08, 32)} m={mat("#ffbe2e", { r: 0.3, m: 0.5 })} position={[0, 0.04, 0]} /><M g={cyl(0.13, 0.135, 1, 28)} m={mat("#fff6e0", { r: 0.6, e: "#ffb060", ei: 0.25 })} scale={[1, h, 1]} position={[0, 0.08 + h / 2, 0]} />
  {[0.9, 2.6, 4.4].map((a, i) => <Ball key={i} m={mat("#fff6e0", { r: 0.6, e: "#ffb060", ei: 0.25 })} position={[Math.cos(a) * 0.12, 0.06 + h * (0.95 - i * 0.12), Math.abs(Math.sin(a)) * 0.12]} scale={[0.035, 0.09, 0.035]} />)}
  <M g={cyl(0.012, 0.012, 0.09, 6)} m={mat("#2a1a10")} position={[0, 0.12 + h, 0]} /><Ball m={mat("#ffd97a", { e: "#ff9a20", ei: 3 })} sh={false} position={[wob(f, 1.3, 0.008), 0.24 + h, 0]} scale={[0.06, 0.13 * fl, 0.06]} /><Glow p={[0, 0.24 + h, 0.1]} s={1.5 * fl} c="#ffa640" o={0.75} /></group>); };
const Snow: React.FC<{ T: number; n?: number; x?: number; y?: number; z0?: number; z1?: number; s?: number }> = ({ T, n = 130, x = 5, y = 7, z0 = -3.4, z1 = -8, s = 0.05 }) => { const it: Inst[] = Array.from({ length: n }, (_, i) => { const v = 0.9 + rnd(`sv${i}`) * 0.7; const yy = (((rnd(`sy${i}`) * y - T * v) % y) + y) % y; return { p: [mix(-x, x, rnd(`sx${i}`)) + Math.sin(T * 1.3 + i) * 0.18, yy, mix(z0, z1, rnd(`sz${i}`))], s: s * (0.6 + rnd(`ss${i}`)) }; }); return <Many g={sphere(8)} m={mat("#ffffff", { e: "#cfe4ff", ei: 0.9 })} items={it} max={n} sh={false} />; };
const Pine: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => <group position={p} scale={s}>{[0, 1, 2].map((i) => <group key={i}><M g={geo(`pc${i}`, () => new THREE.ConeGeometry(1 - i * 0.24, 1.2, 20))} m={mat("#1d4a55", { r: 0.9 })} position={[0, 0.9 + i * 0.75, 0]} /><M g={geo(`pcs${i}`, () => new THREE.ConeGeometry(0.62 - i * 0.15, 0.72, 20))} m={mat("#dcebff", { r: 0.9 })} position={[0, 1.17 + i * 0.75, 0]} /></group>)}</group>;

/* ---------- the house on a winter night. T = real seconds of Tuesday night ---------- */
export const DOOR: V3 = [1.3, 0, -2.6];
const BEDP: V3 = [-1.35, 0, -1.25], HEATP: V3 = [-1.75, 0, 1.15], TABP: V3 = [1.75, 0, 1.0];
export const candleH = (T: number) => mix(1.15, 0.22, cl(T / 17));
export const Room: React.FC<{ T: number; f: number; warm: number; door?: number; heater?: V3 | null; table?: V3 | null; bed?: V3 | null; tags?: boolean; day?: boolean; children?: React.ReactNode }> = ({ T, f, warm, door = 1, heater, table, bed, tags = true, day = false, children }) => {
  const w = cl(warm); const wall = mat(day ? "#9fb0c4" : "#c98f6a", { r: 0.95 }), low = mat(day ? "#64748c" : "#7d4a33", { r: 0.8 });
  const B = ({ x0, x1, y0, y1 }: { x0: number; x1: number; y0: number; y1: number }) => <mesh geometry={geo("unitbox", () => new THREE.BoxGeometry(1, 1, 1))} material={y1 <= 1.25 ? low : wall} position={[(x0 + x1) / 2, (y0 + y1) / 2, -2.75]} scale={[x1 - x0, y1 - y0, 0.3]} receiveShadow castShadow />;
  const dx0 = 0.35, dx1 = 2.3, dh = 4.35, wx0 = -2.1, wx1 = -0.2, wy0 = 2.35, wy1 = 4.45;
  return (<>
    <Stage bg={day ? "#9fb6d2" : "#0a1738"} fog={[22, 46]} env={mix(0.34, 0.5, w)} />
    <Rig at={[0, 1.2, 0]} from={[-3.2, 6.5, 6.5]} size={6} key_={day ? 2.4 : mix(1.9, 2.5, w)} keyC={day ? "#e6efff" : lerpC("#a9c4ff", "#ffcf98", w)} rim={day ? 1.6 : 2.2} rimC="#5f9dff" rimC2={lerpC("#4a6dff", "#ff9a50", w)} amb={mix(0.34, 0.42, w)} />
    {/* outside */}
    <mesh position={[0, 6, -16]}><planeGeometry args={[50, 26]} /><meshBasicMaterial map={canvasTex(day ? "skyd" : "skyn", 8, 256, (c) => { const g = c.createLinearGradient(0, 0, 0, 256); (day ? [["#8fa6c6", 0], ["#c6d4e6", 0.7], ["#eaf1fa", 1]] : [["#050d2a", 0], ["#12307a", 0.6], ["#3f6fc8", 0.85], ["#6c97e0", 1]]).forEach(([k, a]) => g.addColorStop(a as number, k as string)); c.fillStyle = g; c.fillRect(0, 0, 8, 256); })} fog={false} toneMapped={false} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -14]} receiveShadow><planeGeometry args={[60, 22.4]} /><meshStandardMaterial color="#dbe9ff" roughness={0.95} /></mesh>
    <Pine p={[-2.2, 0, -8]} s={1.5} /><Pine p={[3.3, 0, -9]} s={1.9} /><Pine p={[0.2, 0, -11]} s={1.6} /><Snow T={T} />
    {!day ? <Glow p={[1.3, 4.6, -9]} s={6} c="#7fb0ff" o={0.3} /> : null}
    {/* shell */}
    <B x0={-3.6} x1={wx0} y0={0} y1={1.2} /><B x0={-3.6} x1={wx0} y0={1.2} y1={9} /><B x0={wx0} x1={wx1} y0={0} y1={1.2} /><B x0={wx0} x1={wx1} y0={1.2} y1={wy0} /><B x0={wx0} x1={wx1} y0={wy1} y1={9} /><B x0={wx1} x1={dx0} y0={0} y1={1.2} /><B x0={wx1} x1={dx0} y0={1.2} y1={9} /><B x0={dx0} x1={dx1} y0={dh} y1={9} /><B x0={dx1} x1={3.6} y0={0} y1={1.2} /><B x0={dx1} x1={3.6} y0={1.2} y1={9} />
    {[-1, 1].map((d) => <group key={d}><mesh position={[d * 3.55, 4.5, 1]} receiveShadow geometry={geo("unitbox", () => new THREE.BoxGeometry(1, 1, 1))} material={wall} scale={[0.3, 9, 8]} /><mesh position={[d * 3.5, 0.6, 1]} receiveShadow geometry={geo("unitbox", () => new THREE.BoxGeometry(1, 1, 1))} material={low} scale={[0.34, 1.2, 8]} /></group>)}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5.2]} receiveShadow><planeGeometry args={[7.4, 16]} /><meshStandardMaterial roughness={0.7} map={canvasTex("planks", 512, 512, (c) => { for (let i = 0; i < 8; i++) { c.fillStyle = ["#8f5c36", "#9b673e", "#86522f", "#a06c44"][i % 4]; c.fillRect(i * 64, 0, 64, 512); c.fillStyle = "rgba(40,18,8,.55)"; c.fillRect(i * 64, 0, 3, 512); c.fillRect(i * 64, (i * 173) % 512, 64, 3); } })} /></mesh>
    {/* window */}
    {[[(wx0 + wx1) / 2, wy1, 2.2, 0.16], [(wx0 + wx1) / 2, (wy0 + wy1) / 2, 1.9, 0.08]].map(([x, y, a, b], i) => <RBox key={i} s={[a, b, 0.34]} rad={0.04} m={mat("#fff3dc", { r: 0.7 })} position={[x, y, -2.72]} />)}{[wx0, (wx0 + wx1) / 2, wx1].map((x, i) => <RBox key={i} s={[i === 1 ? 0.08 : 0.16, 2.2, 0.34]} rad={0.04} m={mat("#fff3dc", { r: 0.7 })} position={[x, (wy0 + wy1) / 2, -2.72]} />)}
    <RBox s={[2.5, 0.16, 0.8]} rad={0.05} m={mat("#fff3dc", { r: 0.7 })} position={[(wx0 + wx1) / 2, wy0 - 0.02, -2.4]} />
    {day ? null : <><Candle h={candleH(T)} f={f} p={[-0.62, wy0 + 0.05, -2.2]} s={1.15} /><pointLight position={[-0.6, 3.6, -1.6]} intensity={5} color="#ffb060" distance={6} /></>}
    {/* door */}
    {[dx0, dx1].map((x) => <RBox key={x} s={[0.18, dh, 0.4]} rad={0.04} m={mat("#fff3dc", { r: 0.7 })} position={[x, dh / 2, -2.7]} />)}<RBox s={[2.2, 0.2, 0.4]} rad={0.05} m={mat("#fff3dc", { r: 0.7 })} position={[(dx0 + dx1) / 2, dh, -2.7]} />
    <group position={[dx1 - 0.05, 0, -2.58]} rotation={[0, mix(0, 1.75, door), 0]}><RBox s={[1.8, dh - 0.12, 0.12]} rad={0.05} m={mat("#2f6f8f", { r: 0.6 })} position={[-0.9, dh / 2, 0]} /><Ball m={mat("#ffbe2e", { r: 0.25, m: 0.5 })} scale={0.09} position={[-1.6, 1.9, 0.12]} /></group>
    {heater ? <group position={heater} rotation={[0, 0.35, 0]}><Heater on={cl((w - 0.2) * 3)} tag={tags} /><Contact s={2.4} /></group> : null}
    {table ? <group position={table}><Table on={cl((w - 0.5) * 4)} tag={tags} /><Contact s={2.6} /></group> : null}
    {bed ? <group position={bed}><Bed tag={tags} /><Contact s={[2.6, 3.4]} /></group> : null}
    {children}
  </>);
};

/* ---------- choreography of Tuesday night ---------- */
export const MS = 1.5, GS = 0.82, MO = 1.12;
const GP: V3 = [-0.55, 0, 1.0], MP: V3 = [-1.35, 0, 0.1];
const Q = { heater: [4, 5.7], table: [7, 8.5], bed: [10, 11.8] } as const;
const path = (from: V3, to: V3, t: number): V3 => { const c: V3 = [1.25, 0, -1.9]; const u = cl(t); if (u < 0.4) { const k = u / 0.4; return [mix(from[0], c[0], k), 0, mix(from[2], c[2], k)]; } const k = (u - 0.4) / 0.6, e = k * (2 - k); return [mix(c[0], to[0], e), 0, mix(c[2], to[2], e)]; };
/** Everything that happens, as a pure function of real time. Play T backwards and you get the "crime". */
export const Night: React.FC<{ T: number; f: number; /** leave people out, for close-ups on the window */ empty?: boolean }> = ({ T, f, empty }) => {
  const at = (k: keyof typeof Q, to: V3): V3 | null => (T < Q[k][0] ? null : path([1.35, 0, -5.4], to, (T - Q[k][0]) / (Q[k][1] - Q[k][0])));
  const heater = at("heater", HEATP), table = at("table", TABP), bed = at("bed", BEDP);
  const warm = 0.12 * cl((T - 2) / 0.6) + 0.34 * cl((T - 5.6) / 0.5) + 0.27 * cl((T - 8.4) / 0.5) + 0.27 * cl((T - 11.7) / 0.5);
  // --- the man
  let mp: V3 = [1.25, 0, -5.5], mt = -0.35, walk: number | undefined, hl: V3 = [0.42, -0.2, 0.72], hr: V3 = [-0.42, -0.2, 0.72], lean = 0, mf: Pose = { browAng: -0.5, brow: 0.35, smile: 0.1, pupil: [-0.5, 0.35], yaw: -0.2 };
  const bearMan = T < 2.35; let give = 0;
  if (T < 3.6) { const k = cl(T / 1.75); mp = [mix(1.35, 0.95, k), 0, mix(-4.2, 0.35, k * (2 - k))]; give = cl((T - 1.75) / 0.6) * cl((3.4 - T) / 0.6); mt = mix(0, -1.05, cl((T - 0.9) / 0.8)); if (T < 1.75) walk = T * 8.5; lean = 0.42 * give; const reach = 0.95 * give; hl = [0.36, -0.2 - 0.35 * give, 0.72 + reach * 0.55]; hr = [-0.36, -0.2 - 0.35 * give, 0.72 + reach * 0.55]; if (T > 2.5) mf = { ...mf, smile: 0.8 }; }
  else for (const k of ["heater", "table", "bed"] as const) { const [a, b] = Q[k]; if (T >= a - 0.4 && T < b + 1.2) { const it = k === "heater" ? heater! : k === "table" ? table! : bed!; const src = it ?? [1.35, 0, -5.4];
      const off: V3 = k === "heater" ? [0.75, 0, -0.85] : k === "table" ? [-0.4, 0, -1.4] : [1.65, 0, 0.35]; mp = [src[0] + off[0], 0, src[2] + off[2]]; const ix = -off[0], iz = -off[2]; mt = Math.atan2(ix, iz); if (T < b) walk = T * 9; lean = T < b ? 0.16 : 0; hl = [0.45, -0.15, 0.85]; hr = [-0.45, -0.15, 0.85]; mf = { browAng: 0.2, brow: -0.2, smile: -0.35, squint: 0.3, pupil: [0, 0.2] }; } }
  const hug = T > 12.6; if (hug) { const k = cl((T - 12.6) / 0.5); mp = [0.25, 0, 0.1]; mt = -0.1; walk = undefined; lean = 0.12 * k; hl = [mix(0.5, 0.78, k), -0.1, 0.62]; hr = [mix(-0.5, -0.72, k), -0.22, 0.72]; mf = { browAng: -0.45, brow: 0.5, smile: 1, lid: 0.25, pupil: [-0.2, 0.5], pitch: 0.12 }; }
  // --- mother and daughter
  const cry = T < 1.9 ? 1 : 0, happy = cl((T - 2.2) / 0.5);
  const reachG = cl((T - 0.3) / 0.7) * cl((2.7 - T) / 0.4); const jump = T > 2.5 && T < 3.6 ? Math.abs(Math.sin((T - 2.5) * 7)) * 0.28 : 0; const hugB = cl((T - 2.3) / 0.35);
  const late = T > 4; const cheer = late ? Math.abs(Math.sin(T * 5)) * 0.12 : 0;
  const gPose: Pose = { turn: hug ? 0.5 : late ? (T < 6.4 ? -2.0 : T > 9.6 ? 2.0 : 1.9) : 1.0, yaw: late ? -0.2 : -0.35, smile: mix(-1, 1, happy), open: happy > 0.5 ? 0.5 : 0.55 * cry, mouthW: 0.36, browAng: mix(-0.95, 0, happy), brow: mix(0.5, 0.7, happy), tears: cry, lid: happy > 0.5 ? 0.1 : 0.2, eyeS: 1.22, pupil: late ? [0.4, -0.1] : [0.5, -0.45], pitch: late ? -0.15 : -0.25, hop: jump + cheer,
    handL: [mix(mix(0.5, 0.3, reachG), 0.26, hugB), mix(mix(-0.5, 0.12, reachG), -0.2, hugB), mix(mix(0.2, 0.95, reachG), 0.55, hugB)], handR: [mix(mix(-0.5, -0.3, reachG), -0.26, hugB), mix(mix(-0.5, 0.12, reachG), -0.2, hugB), mix(mix(0.2, 0.95, reachG), 0.55, hugB)] };
  return (<Room T={T} f={f} warm={warm} door={1} heater={heater} table={table} bed={bed}>
    {empty ? null : <>
    <Toy look={MOM} f={f} seed={3} p={hug ? [1.25, 0, 0.75] : T > 9.6 ? [-2.15, 0, 1.5] : T > 6.4 ? [-1.55, 0, 0.3] : late ? [1.95, 0, 0.2] : MP} s={MO} pose={{ turn: hug ? -0.5 : late ? (T < 6.4 ? -1.7 : 1.6) : 0.6, yaw: 0.1, smile: mix(-0.7, 0.9, happy), browAng: mix(-0.8, -0.2, happy), brow: 0.5, tears: cry * 0.8, eyeS: 1.15, pupil: [0.4, 0], handL: happy > 0.5 ? [0.14, 0.05, 0.5] : [0.16, 0.42, 0.52], handR: happy > 0.5 ? [-0.14, 0.05, 0.5] : [-0.16, 0.42, 0.52] }} />
    <Toy look={GIRL} f={f} seed={1} p={hug ? [-0.5, 0, 1.05] : T > 9.6 ? [-1.35, 0, 2.3] : T > 6.4 ? [-0.75, 0, 1.4] : late ? [1.3, 0, 1.3] : GP} s={GS} pose={gPose}>{bearMan ? null : <Bear p={[0, 0.3, 0.52]} s={0.62} tag />}</Toy>
    <Toy look={MAN} f={f} seed={2} p={mp} s={MS} pose={{ turn: mt, walk, leanX: lean, handL: hl, handR: hr, eyeS: 1.05, ...mf }}>{bearMan ? <Bear p={[0, 0.3 - 0.42 * give, 0.82 + 0.5 * give]} r={[-0.35 * give, 0, 0]} s={0.44} tag /> : null}</Toy></>}
    {/* wet footprints: they dry... or, played backwards, vanish under his boots */}
    {[0.55, 0.8, 1.05, 1.3, 1.55].map((t, i) => (T > t ? <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[mix(1.35, 0.95, t / 1.75) + (i % 2 ? 0.25 : -0.25), 0.012, mix(-4.2, 0.35, (t / 1.75) * (2 - t / 1.75)) + 0.1]} scale={[0.16, 0.3, 1]}><circleGeometry args={[1, 20]} /><meshStandardMaterial color="#e8f2ff" transparent opacity={0.75} roughness={0.4} /></mesh> : null))}
  </Room>);
};
/** CCTV angle used for the tape and, at the very end, for the truth */
export const CCTV: { p: V3; t: V3 } = { p: [0.15, 4.6, 12.2], t: [0.15, 2.25, -0.4] };

/* ---------- television that really plays the other scene ---------- */
export const TvCam: React.FC<{ p: V3; t: V3; fov?: number }> = ({ p, t, fov = 30 }) => { const { camera } = useThree(); useLayoutEffect(() => { const c = camera as THREE.PerspectiveCamera; c.position.set(...p); c.fov = fov; c.near = 0.1; c.far = 80; c.lookAt(...t); c.updateProjectionMatrix(); c.updateMatrixWorld(); }); return null; };
const SW = 3.5, SH = 3.5;
const Screen: React.FC<{ f: number; on?: number; children: React.ReactNode }> = ({ f, on = 1, children }) => {
  const scene = useMemo(() => new THREE.Scene(), []), cam = useMemo(() => new THREE.PerspectiveCamera(30, SW / SH, 0.1, 80), []);
  const fbo = useMemo(() => new THREE.WebGLRenderTarget(900, 900, { type: THREE.HalfFloatType, samples: 4 }), []);
  const sm = useMemo(() => new THREE.ShaderMaterial({ uniforms: { t: { value: fbo.texture }, f: { value: 0 }, on: { value: 1 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `uniform sampler2D t;uniform float f;uniform float on;varying vec2 u;
    void main(){vec2 c=u-.5;vec2 q=.5+c*(1.+.10*dot(c,c));q.x+=.0016*sin(u.y*46.+f*.7)+step(.985,fract(u.y*1.3-f*.021))*.012;vec3 k=vec3(texture2D(t,q+vec2(.002,0.)).r,texture2D(t,q).g,texture2D(t,q-vec2(.002,0.)).b);float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l)*vec3(.72,.95,1.25),k,.30)*1.25;k*=.84+.16*sin(u.y*520.);k*=1.-.9*dot(c,c);gl_FragColor=vec4(k*on,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }), [fbo]);
  sm.uniforms.f.value = f; sm.uniforms.on.value = on;
  useFrame(({ gl }) => { const a = gl.getRenderTarget(); gl.setRenderTarget(fbo); gl.clear(); gl.render(scene, cam); gl.setRenderTarget(a); });
  return <>{createPortal(children, scene, { camera: cam } as never)}<mesh material={sm}><planeGeometry args={[SW, SH]} /></mesh></>;
};
export const TV: React.FC<{ f: number; T: number; p?: V3; r?: V3; s?: number; badge?: number; children?: React.ReactNode; close?: boolean }> = ({ f, T, p = [0, 0, 0], r = [0, 0, 0], s = 1, badge = 0, children, close }) => (<group position={p} rotation={r} scale={s}>
  {/* cart */}<RBox s={[3.6, 0.16, 2]} rad={0.06} m={mat("#3a4260", { r: 0.5, m: 0.3 })} position={[0, 1.1, -0.6]} /><RBox s={[3.6, 0.14, 2]} rad={0.06} m={mat("#3a4260", { r: 0.5, m: 0.3 })} position={[0, 0.35, -0.6]} />{[-1, 1].map((d) => [0.25, -1.45].map((z) => <group key={`${d}${z}`}><M g={cyl(0.06, 0.06, 1.1, 12)} m={mat("#8fa0c4", { r: 0.3, m: 0.6 })} position={[d * 1.65, 0.65, z]} /><Ball m={mat("#14182a")} scale={0.13} position={[d * 1.65, 0.13, z]} /></group>))}
  <group position={[0, 3.35, 0]}>
    <RBox s={[4.4, 4.4, 1.6]} rad={0.3} m={mat("#7a4a2c", { r: 0.45 })} position={[0, 0, -0.9]} /><RBox s={[4.1, 4.1, 0.3]} rad={0.25} m={mat("#1b1d2c", { r: 0.35 })} position={[0, 0, -0.16]} />
    <group position={[0, 0.06, 0.02]}><Screen f={f}><Night T={T} f={f} /><TvCam p={close ? [0.4, 3.6, 9.6] : [0.2, 4.3, 13.4]} t={close ? [0.25, 2.1, -0.4] : [0.1, 2.35, -0.6]} /></Screen>
      {[[0, SH / 2 + 0.07, SW + 0.28, 0.14], [0, -SH / 2 - 0.07, SW + 0.28, 0.14]].map(([x, y, a, b], i) => <RBox key={i} s={[a, b, 0.2]} rad={0.06} m={mat("#2b2e44", { r: 0.3 })} position={[x, y, 0]} />)}{[-1, 1].map((d) => <RBox key={d} s={[0.14, SH + 0.28, 0.2]} rad={0.06} m={mat("#2b2e44", { r: 0.3 })} position={[d * (SW / 2 + 0.07), 0, 0]} />)}
      {badge > 0 ? <group position={[1.22, -1.38, 0.06]}><Label3 t="◀◀" w={0.8} h={0.4} glow={1} fg="#ff3b3b" fs={0.9} /><Glow p={[0, 0, 0.08]} s={1.9 * badge} c="#ff2a2a" o={0.75 * badge} /></group> : null}</group>
    {[-0.5, 0.5].map((x) => <Tube key={x} pts={[[0, 2.2, -0.8], [x * 1.4, 3.0, -0.8], [x * 2.6, 3.6, -0.8]]} rad={0.03} m={mat("#c9d2e2", { m: 0.6, r: 0.25 })} />)}
    <Glow p={[0, 0, 0.9]} s={7} c="#5f9dff" o={0.22} />
  </group>{children}</group>);

/* ---------- courtroom ---------- */
export const Court: React.FC<{ at?: V3; size?: number; key_?: number; keyC?: string; mood?: number; z?: number; from?: V3 }> = ({ at = [0, 1.6, 0], size = 6.5, key_ = 2.5, keyC = "#ffe0b0", mood = 0, z = -5, from = [-3.5, 7, 6] }) => {
  const wood = mat(lerpC("#5d3422", "#2a2340", mood), { r: 0.55 }), dark = mat(lerpC("#3d2018", "#1a1830", mood), { r: 0.6 });
  return (<><Stage bg={lerpC("#1a1020", "#0a0c20", mood)} fog={[16, 40]} env={mix(0.5, 0.3, mood)} /><Rig at={at} from={from} size={size} key_={key_} keyC={keyC} rim={2.8} rimC="#4f95ff" rimC2="#6a7dff" amb={0.3} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 60]} /><meshStandardMaterial color={lerpC("#4a2a20", "#1e1c34", mood)} roughness={0.35} metalness={0.1} /></mesh>
    <mesh position={[0, 7, z - 0.4]} receiveShadow material={dark}><planeGeometry args={[40, 16]} /></mesh>
    {[-3, -2, -1, 0, 1, 2, 3].map((i) => <group key={i} position={[i * 2.5, 0, z]}><RBox s={[2.1, 2.6, 0.2]} rad={0.08} m={wood} position={[0, 1.5, 0]} /><RBox s={[0.3, 12, 0.4]} rad={0.05} m={wood} position={[1.25, 6, 0]} /><RBox s={[2.5, 0.25, 0.45]} rad={0.06} m={mat("#c98a2e", { r: 0.35, m: 0.4 })} position={[0, 3.05, 0.05]} />
      <mesh position={[0, 6.6, -0.05]} geometry={geo("archw", () => { const h = new THREE.Shape(); h.moveTo(-0.75, -2.4); h.lineTo(0.75, -2.4); h.lineTo(0.75, 1.6); h.absarc(0, 1.6, 0.75, 0, Math.PI, false); h.lineTo(-0.75, -2.4); return new THREE.ShapeGeometry(h, 24); })}><meshBasicMaterial map={canvasTex("winc", 8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#2f5fc0"); g.addColorStop(1, "#a8cfff"); c.fillStyle = g; c.fillRect(0, 0, 8, 128); })} color={lerpC("#c8dcff", "#4a66b0", mood)} /></mesh>{[-0.25, 0.25].map((x) => <RBox key={x} s={[0.06, 4.6, 0.06]} m={dark} position={[x, 6.3, 0]} />)}{[5.2, 6.6, 8].map((y) => <RBox key={y} s={[1.5, 0.06, 0.06]} m={dark} position={[0, y, 0]} />)}</group>)}
    {[-2.5, 2.5].map((x) => <Beam key={x} p={[x + 1.2, 4, z + 2.6]} h={9} r0={0.7} r1={2.2} c="#8fbcff" o={0.1} rot={[0.5, 0, 0.28]} />)}
  </>);
};
export const Bench: React.FC<{ p?: V3; children?: React.ReactNode }> = ({ p = [0, 0, 0], children }) => (<group position={p}>
  <RBox s={[4.6, 3.2, 1.2]} rad={0.12} m={mat("#6e3d25", { r: 0.45 })} position={[0, 1.6, 0]} /><RBox s={[5.0, 0.24, 1.6]} rad={0.08} m={mat("#8f5230", { r: 0.35 })} position={[0, 3.25, 0.1]} />{[-1.5, 0, 1.5].map((x) => <RBox key={x} s={[1.25, 2.3, 0.12]} rad={0.06} m={mat("#56301e", { r: 0.5 })} position={[x, 1.6, 0.6]} />)}
  <M g={cyl(0.55, 0.55, 0.1, 40)} m={mat("#ffbe2e", { r: 0.3, m: 0.5 })} position={[0, 1.75, 0.68]} rotation={[Math.PI / 2, 0, 0]} /><RBox s={[0.07, 0.62, 0.06]} m={mat("#6e3d25")} position={[0, 1.75, 0.75]} /><RBox s={[0.62, 0.07, 0.06]} m={mat("#6e3d25")} position={[0, 1.93, 0.75]} />{[-1, 1].map((d) => <M key={d} g={cyl(0.13, 0.05, 0.08, 20)} m={mat("#6e3d25")} position={[d * 0.29, 1.72, 0.75]} />)}{children}</group>);
export const Hammer: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r = [0, 0, 0], s = 1 }) => <group position={p} rotation={r} scale={s}><M g={cyl(0.05, 0.06, 0.95, 14)} m={mat("#a8642f", { r: 0.4 })} position={[0, 0.45, 0]} /><M g={cyl(0.19, 0.19, 0.58, 28)} m={mat("#8f4a22", { r: 0.35 })} position={[0, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]} />{[-0.2, 0.2].map((z) => <M key={z} g={cyl(0.2, 0.2, 0.07, 28)} m={mat("#ffbe2e", { r: 0.3, m: 0.5 })} position={[0, 0.95, z]} rotation={[Math.PI / 2, 0, 0]} />)}</group>;
/** Twelve jurors, three rows of four. `pose` gets the juror index. */
export const Jury: React.FC<{ f: number; p?: V3; pose: (i: number) => Pose }> = ({ f, p = [0, 0, 0], pose }) => (<group position={p}>
  {[0, 1, 2].map((r) => <group key={r}><RBox s={[6.2, 0.2 + r * 1.05, 1.1]} rad={0.05} m={mat("#4a281a", { r: 0.6 })} position={[0, (0.2 + r * 1.05) / 2, -r * 1.15 - 0.2]} />
    {[0, 1, 2, 3].map((c) => { const i = r * 4 + c; return <Toy key={c} look={JURY[i]} f={f} seed={i * 3} p={[(c - 1.5) * 1.34 + (r === 1 ? 0.12 : -0.05), 0.2 + r * 1.05, -r * 1.15 - 0.1]} s={0.86} contact={false} pose={{ eyeS: 1.12, ...pose(i) }} />; })}</group>)}
  <RBox s={[6.5, 1.25, 0.3]} rad={0.08} m={mat("#6e3d25", { r: 0.45 })} position={[0, 0.62, 0.75]} /><RBox s={[6.7, 0.18, 0.5]} rad={0.07} m={mat("#8f5230", { r: 0.35 })} position={[0, 1.3, 0.75]} />{[-2.4, -0.8, 0.8, 2.4].map((x) => <RBox key={x} s={[1.3, 0.8, 0.1]} rad={0.05} m={mat("#56301e", { r: 0.5 })} position={[x, 0.62, 0.9]} />)}</group>);
export { Glow, P };
