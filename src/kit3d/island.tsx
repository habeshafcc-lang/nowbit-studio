/** Island kit: sky, animated sea, tiny island, palms, robots, living letters, goat and a real-coastline globe. */
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import world from "../data/world.json";
import { Ball, Contact, Glow, M, P, RBox, T3, Tube, V3, canvasTex, capsule, cl, cyl, geo, goldMat, lathe, mat, mix, rnd, wob } from "./core";
import { Eye, Face, Look, Mouth } from "./Toy";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/* ---------- sky and sea ---------- */
export const Sky: React.FC<{ top?: string; mid?: string; low?: string; stars?: number; z?: number }> = ({ top = "#071a4e", mid = "#1450c0", low = "#58b8ff", stars = 0.5, z = -30 }) => {
  const tx = canvasTex(`sky${top}${mid}${low}${stars}`, 512, 1024, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, top); g.addColorStop(0.36, mid); g.addColorStop(0.58, low); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, 512, 1024);
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${stars * rnd(`sa${i}`) * (1 - i / 120)})`; c.beginPath(); c.arc(rnd(`sx${i}`) * 512, rnd(`sy${i}`) * 420, 0.6 + rnd(`sr${i}`) * 1.3, 0, 7); c.fill(); }
  });
  return <mesh position={[0, 7, z]}><planeGeometry args={[90, 70]} /><meshBasicMaterial map={tx} fog={false} toneMapped={false} depthWrite={false} /></mesh>;
};
export const Cloud: React.FC<{ p: V3; s?: number; c?: string }> = ({ p, s = 1, c = "#eaf4ff" }) => <group position={p} scale={s}>{([[0, 0, 0, 0.7], [0.7, -0.1, 0, 0.5], [-0.7, -0.12, 0, 0.52], [0.25, 0.32, -0.1, 0.5], [-0.3, 0.25, 0.1, 0.45]] as number[][]).map(([x, y, z, r], i) => <Ball key={i} m={mat(c, { r: 1, e: "#6aa8ff", ei: 0.25 })} sh={false} position={[x, y, z]} scale={[r, r * 0.72, r * 0.7]} />)}</group>;

export const seaY = (x: number, z: number, f: number, a = 1) => a * (0.09 * Math.sin(x * 0.9 + f * 0.055) + 0.07 * Math.sin(z * 1.25 - f * 0.07 + x * 0.35) + 0.035 * Math.sin((x + z) * 2.4 + f * 0.11));
const N = 88;
export const Sea: React.FC<{ f: number; y?: number; c?: string; a?: number; size?: number }> = ({ f, y = 0, c = "#0b62e6", a = 1, size = 44 }) => {
  const g = useMemo(() => { const q = new THREE.PlaneGeometry(size, size, N, N); q.rotateX(-Math.PI / 2); return q; }, [size]);
  useLayoutEffect(() => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, seaY(p.getX(i), p.getZ(i), f, a)); p.needsUpdate = true; g.computeVertexNormals(); }, [f, g, a]);
  return <mesh geometry={g} material={mat(c, { r: 0.22, m: 0.1, flat: true, e: "#04309a", ei: 0.35 })} position={[0, y, -4]} receiveShadow />;
};

/* ---------- island ---------- */
export const Palm: React.FC<{ p?: V3; s?: number; f?: number; lean?: number; turn?: number }> = ({ p = [0, 0, 0], s = 1, f = 0, lean = 0.5, turn = 0 }) => {
  const sway = wob(f, 0.35, 0.05, p[0]);
  const leaf = geo("palmleaf", () => {
    const pos: number[] = [], idx: number[] = []; const n = 14;
    for (let i = 0; i <= n; i++) { const t = i / n, w = 0.26 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)) ** 0.8 * (i % 2 ? 1 : 0.72), x = t * 1.5, y = 0.34 * Math.sin(t * 2.2) - 0.75 * t * t; pos.push(x, y - 0.08, w, x, y + 0.03, 0, x, y - 0.08, -w); }
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; idx.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  });
  const top: V3 = [lean + sway, 2.3, 0];
  return (<group position={p} scale={s} rotation={[0, turn, 0]}>
    <M g={geo(`trunk${lean}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, -0.1, 0), V(lean * 0.1, 0.8, 0), V(lean * 0.45, 1.6, 0), V(lean, 2.32, 0)]), 20, 0.1, 10))} m={mat("#a8703c", { r: 0.85 })} />
    <group position={top}>{Array.from({ length: 9 }).map((_, i) => <mesh key={i} geometry={leaf} material={mat(i % 2 ? "#19a85a" : "#2fd06f", { r: 0.6, side: THREE.DoubleSide, e: "#04451f", ei: 0.4 })} rotation={[0, i / 9 * Math.PI * 2 + rnd(`pl${i}`) * 0.3, sway * 2 + (i % 3) * 0.12 - 0.04]} castShadow />)}
      {[0, 2.1, 4.2].map((a) => <Ball key={a} m={mat("#6b3d1c", { r: 0.7 })} position={[Math.cos(a) * 0.14, -0.12, Math.sin(a) * 0.14]} scale={0.11} />)}</group>
  </group>);
};
export const Island: React.FC<{ s?: number; p?: V3; f?: number; palms?: boolean; hut?: boolean; squash?: number }> = ({ s = 1, p = [0, 0, 0], f = 0, palms = true, hut = true, squash = 0 }) => (
  <group position={p} scale={[s * (1 + squash * 0.4), s * (1 - squash), s * (1 + squash * 0.4)]}>
    <M g={lathe("isl", [[2.9, -0.7], [2.7, -0.25], [2.4, 0.06], [2.05, 0.26], [1.5, 0.42], [0.8, 0.49], [0, 0.5]], 60)} m={mat("#ffd27a", { r: 0.95, e: "#5a3200", ei: 0.18 })} />
    <M g={lathe("islg", [[1.32, 0.42], [1.15, 0.53], [0.7, 0.61], [0, 0.63]], 40)} m={mat("#27b862", { r: 0.9 })} position={[-0.35, 0, -0.75]} scale={[1, 1, 0.75]} />
    {[0, 1].map((i) => { const t = ((f / 70 + i * 0.5) % 1); return <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.115, 0]} geometry={geo("foam", () => new THREE.RingGeometry(0.965, 1, 80))}  scale={2.5 + t * 0.75}><meshBasicMaterial color="#dff3ff" transparent opacity={0.75 * (1 - t) * Math.min(1, t * 6)} depthWrite={false} /></mesh>; })}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]} geometry={geo("shal", () => new THREE.RingGeometry(2.2, 3.3, 80))}><meshBasicMaterial color="#39d7ff" transparent opacity={0.4} depthWrite={false} /></mesh>
    {palms ? <><Palm p={[-1.45, 0.4, -0.55]} f={f} lean={-0.45} s={1.05} /><Palm p={[1.5, 0.38, -0.7]} f={f + 20} lean={0.5} s={0.92} /></> : null}
    {hut ? <group position={[-0.35, 0.55, -1.15]} scale={0.72}><RBox s={[1.2, 0.8, 0.9]} rad={0.05} m={mat("#ff7a5c", { r: 0.7 })} position={[0, 0.4, 0]} /><M g={geo("roof4", () => { const g = new THREE.ConeGeometry(1.02, 0.6, 4); g.rotateY(Math.PI / 4); return g; })} m={mat("#f4f7ff", { r: 0.6 })} position={[0, 1.1, 0]} scale={[1, 1, 0.8]} /><RBox s={[0.28, 0.5, 0.04]} rad={0.02} m={mat("#1546b8")} position={[-0.25, 0.27, 0.46]} /><RBox s={[0.28, 0.26, 0.04]} rad={0.02} m={mat("#ffe9a8", { e: "#ffb52b", ei: 0.9 })} position={[0.28, 0.45, 0.46]} /></group> : null}
  </group>
);
export const Lounger: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => { const w = mat("#f7f9ff", { r: 0.5 }); return (<group position={p} rotation={r} scale={s}>
  {Array.from({ length: 7 }).map((_, i) => <RBox key={i} s={[0.98, 0.07, 0.17]} rad={0.03} m={i % 2 ? mat("#1f7bff", { r: 0.6 }) : w} position={[0, 0.3, 0.05 + i * 0.18]} />)}
  <group position={[0, 0.3, -0.05]} rotation={[-0.62, 0, 0]}>{Array.from({ length: 7 }).map((_, i) => <RBox key={i} s={[0.98, 0.17, 0.07]} rad={0.03} m={i % 2 ? mat("#1f7bff", { r: 0.6 }) : w} position={[0, 0.1 + i * 0.18, 0]} />)}</group>
  {[-0.42, 0.42].map((x) => [0.05, 1.05].map((z) => <RBox key={`${x}${z}`} s={[0.08, 0.32, 0.08]} rad={0.03} m={w} position={[x, 0.14, z]} />))}</group>); };
export const Hat: React.FC<{ y?: number; tilt?: number }> = ({ y = 2.0, tilt = 0 }) => <group position={[0, y, 0]} rotation={[-0.12, 0, tilt]}><M g={lathe("brim", [[0.5, 0.02], [0.95, -0.05], [0.97, -0.02], [0.5, 0.07]], 44)} m={mat("#ffd98a", { r: 0.9, side: THREE.DoubleSide })} /><M g={lathe("crown", [[0.6, 0], [0.55, 0.28], [0.42, 0.42], [0, 0.46]], 44)} m={mat("#ffd98a", { r: 0.9, side: THREE.DoubleSide })} /><M g={lathe("band", [[0.615, 0.03], [0.6, 0.15]], 44)} m={mat("#1f7bff", { r: 0.6, side: THREE.DoubleSide })} /></group>;
export const ISLANDER: Look = { skin: "#8d5a3b", hair: "buzz", hairC: "#17110f", top: "#ff5f4a", pants: "#f7e3b0", h: 1 };

/* ---------- goat ---------- */
export type GoatPose = { chew?: number; hop?: number; pitch?: number; yaw?: number; walk?: number; eyeS?: number; look?: [number, number]; lid?: number };
export const Goat: React.FC<{ p?: V3; r?: V3; s?: number; f?: number; pose?: GoatPose; children?: React.ReactNode }> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1, f = 0, pose: q = {}, children }) => {
  const fur = mat("#fbf7ee", { r: 0.95 }), dark = mat("#5a4334", { r: 0.8 }); const w = q.walk ?? 0, h = q.hop ?? 0;
  return (<group position={p} rotation={r} scale={s}><Contact s={[1.5, 1]} o={0.5} /><group position={[0, h, 0]}>
    {[[0.32, 0.14, 0], [0.32, -0.14, 2], [-0.32, 0.14, 2], [-0.32, -0.14, 0]].map(([x, z, ph], i) => <group key={i} position={[x, 0.42, z]} rotation={[0, 0, Math.sin(w + ph * 1.57) * (w ? 0.5 : 0) + (h > 0.05 ? (x > 0 ? 0.5 : -0.5) : 0)]}><M g={capsule(0.065, 0.26)} m={fur} position={[0, -0.17, 0]} /><RBox s={[0.15, 0.1, 0.14]} rad={0.04} m={dark} position={[0.01, -0.36, 0]} /></group>)}
    <M g={capsule(0.3, 0.5)} m={fur} position={[0, 0.62, 0]} rotation={[0, 0, Math.PI / 2]} /><Ball m={fur} position={[-0.6, 0.84, 0]} scale={[0.09, 0.14, 0.08]} rotation={[0, 0, 0.5]} />
    <M g={capsule(0.15, 0.24)} m={fur} position={[0.52, 0.86, 0]} rotation={[0, 0, -0.5]} />
    <group position={[0.68, 1.12, 0]} rotation={[0, q.yaw ?? 0, q.pitch ?? 0]}>
      <Ball m={fur} scale={[0.27, 0.27, 0.25]} /><Ball m={fur} position={[0.24, -0.09, 0]} scale={[0.2, 0.15, 0.17]} />
      <Ball m={mat("#ffc2b4", { r: 0.7 })} position={[0.25, -0.17 - Math.abs(Math.sin((q.chew ?? 0))) * 0.05, Math.sin(q.chew ?? 0) * 0.04]} scale={[0.15, 0.08, 0.13]} /><Ball m={dark} position={[0.42, -0.05, 0]} scale={[0.04, 0.045, 0.07]} />
      {[-1, 1].map((sd) => <group key={sd}><Eye p={[0.14, 0.09, sd * 0.16]} s={0.66 * (q.eyeS ?? 1)} lid={(f + 31) % 97 < 4 ? 1 : (q.lid ?? 0.15)} squint={0} pupil={q.look ?? [0, 0]} pupilS={0.85} skin="#fbf7ee" rot={[0, Math.PI / 2 - sd * 0.75, 0]} />
        <Ball m={fur} position={[-0.05, 0.08, sd * 0.3]} scale={[0.07, 0.06, 0.16]} rotation={[sd * 0.4, 0, 0]} />
        <Tube pts={[[-0.02, 0.22, sd * 0.09], [-0.08, 0.4, sd * 0.12], [-0.22, 0.48, sd * 0.14]]} rad={0.042} m={dark} /></group>)}
      <Ball m={dark} position={[0.2, -0.32, 0]} scale={[0.05, 0.12, 0.05]} />{children}
    </group></group></group>);
};

/* ---------- robots ---------- */
export type Bot = { c: string; c2: string; eye: string };
export const BOTS: Bot[] = [
  { c: "#eef4ff", c2: "#1f7bff", eye: "#4fd0ff" }, { c: "#ff8b2b", c2: "#8a3a00", eye: "#ffe27a" }, { c: "#8c5cff", c2: "#3c1a99", eye: "#e4b8ff" },
  { c: "#22c98a", c2: "#0b5e48", eye: "#b9ffd9" }, { c: "#ff4f78", c2: "#8a1238", eye: "#ffd0dc" }, { c: "#26b7e8", c2: "#0b4a78", eye: "#d2f6ff" },
];
export type BotPose = { eye?: "o" | "^" | "$" | "x" | "-" | "v"; mouth?: "smile" | "o" | "sad" | "flat"; look?: [number, number]; yaw?: number; pitch?: number; roll?: number; lean?: number; leanX?: number; turn?: number; hop?: number; walk?: number; handL?: V3; handR?: V3; squash?: number };
export const Robot: React.FC<{ b?: Bot; p?: V3; s?: number; f?: number; pose?: BotPose; legs?: boolean; contact?: boolean; children?: React.ReactNode }> = ({ b = BOTS[0], p = [0, 0, 0], s = 1, f = 0, pose: q = {}, legs = true, contact = true, children }) => {
  const shell = mat(b.c, { r: 0.28, cc: 0.7, m: 0.1 }), dark = mat(b.c2, { r: 0.4 }), joint = mat("#26304a", { r: 0.45, m: 0.5 }), glow = mat(b.eye, { e: b.eye, ei: 1.7 });
  const [lx, ly] = q.look ?? [0, 0]; const e = q.eye ?? "o", w = q.walk ?? 0, sq = q.squash ?? 0; const bl = (f + b.c.charCodeAt(2) * 7) % 88 < 4 ? 0.12 : 1;
  const eye = (sd: 1 | -1) => { const at: V3 = [sd * 0.24 + lx * 0.09, 0.05 + ly * 0.08, 0.47];
    if (e === "$") return <T3 key={sd} t="$" size={0.27} depth={0.12} m={mat("#ffd34d", { e: "#ffae00", ei: 1.4 })} p={at} />;
    if (e === "x") return <group key={sd} position={at}>{[1, -1].map((d) => <RBox key={d} s={[0.25, 0.055, 0.04]} rad={0.02} m={glow} rotation={[0, 0, d * 0.78]} />)}</group>;
    if (e === "^" || e === "v") return <mesh key={sd} position={[at[0], at[1] - (e === "^" ? 0.04 : -0.05), at[2]]} rotation={[0, 0, e === "^" ? 0 : Math.PI]} geometry={geo("arc", () => new THREE.TorusGeometry(0.105, 0.032, 10, 24, Math.PI))} material={glow} />;
    if (e === "-") return <RBox key={sd} s={[0.22, 0.05, 0.04]} rad={0.02} m={glow} position={at} />;
    return <RBox key={sd} s={[0.17, 0.24, 0.05]} rad={0.024} m={glow} position={at} scale={[1, bl, 1]} />; };
  const arm = (sd: 1 | -1, to: V3) => { const a: V3 = [sd * 0.62, 0.42, 0]; const el: V3 = [(a[0] + to[0]) / 2 + sd * 0.16, (a[1] + to[1]) / 2 - 0.1, (a[2] + to[2]) / 2 - 0.05];
    return <group key={sd}><Ball m={dark} position={a} scale={0.17} /><Tube pts={[a, el, to]} rad={0.075} m={joint} /><M g={cyl(0.13, 0.16, 0.16, 24)} m={dark} position={to} rotation={[0.3, 0, sd * 0.4]} />{[-1, 0, 1].map((k) => <M key={k} g={capsule(0.045, 0.12)} m={shell} position={[to[0] + k * 0.1, to[1] - 0.02 + (k ? 0 : 0.05), to[2] + 0.14]} rotation={[1.2, 0, k * 0.3]} />)}</group>; };
  return (<group position={p} scale={s} rotation={[0, q.turn ?? 0, 0]}>{contact ? <Contact s={2} /> : null}
    {legs ? [-1, 1].map((sd) => { const st = Math.sin(w + (sd > 0 ? 0 : Math.PI)); return <group key={sd} position={[sd * 0.27, 0, w ? st * 0.22 : 0]}><M g={cyl(0.08, 0.08, 0.5, 16)} m={joint} position={[0, 0.32 + Math.max(0, w ? Math.cos(w + (sd > 0 ? 0 : Math.PI)) : 0) * 0.14, 0]} /><RBox s={[0.34, 0.2, 0.5]} rad={0.08} m={dark} position={[0, 0.1 + Math.max(0, w ? Math.cos(w + (sd > 0 ? 0 : Math.PI)) : 0) * 0.2, 0.06]} /></group>; }) : null}
    <group position={[0, (legs ? 0.95 : 0.5) + (q.hop ?? 0) + (w ? Math.abs(Math.sin(w)) * 0.06 : 0), 0]} rotation={[q.leanX ?? 0, 0, q.lean ?? 0]} scale={[1 - sq * 0.4, 1 + sq, 1 - sq * 0.4]}>
      <RBox s={[1.16, 1.0, 0.82]} rad={0.24} m={shell} position={[0, 0.08, 0]} /><RBox s={[0.62, 0.42, 0.06]} rad={0.028} m={dark} position={[0, 0.08, 0.41]} />{[-0.16, 0, 0.16].map((x, i) => <Ball key={x} m={i === Math.floor(f / 8) % 3 ? glow : joint} sh={false} position={[x, 0.08, 0.45]} scale={0.05} />)}
      <M g={cyl(0.17, 0.17, 0.2, 20)} m={joint} position={[0, 0.66, 0]} />
      <group position={[0, 1.18, 0]} rotation={[q.pitch ?? 0, q.yaw ?? 0, q.roll ?? 0]}>
        <RBox s={[1.42, 1.02, 0.9]} rad={0.28} m={shell} /><RBox s={[1.14, 0.74, 0.08]} rad={0.038} m={mat("#070d22", { r: 0.15, cc: 1 })} position={[0, 0, 0.43]} />
        {[-1, 1].map((sd) => <M key={sd} g={cyl(0.17, 0.17, 0.14, 26)} m={dark} position={[sd * 0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]} />)}
        <M g={cyl(0.03, 0.03, 0.32, 12)} m={joint} position={[0, 0.64, 0]} /><Ball m={glow} sh={false} position={[0, 0.84, 0]} scale={0.09} />
        {eye(-1)}{eye(1)}
        <group position={[lx * 0.06, -0.2, 0.47]}>{(q.mouth ?? "smile") === "o" ? <mesh geometry={geo("mo", () => new THREE.TorusGeometry(0.07, 0.026, 10, 24))} material={glow} /> : q.mouth === "flat" ? <RBox s={[0.24, 0.04, 0.03]} rad={0.012} m={glow} /> : <mesh geometry={geo("ms", () => new THREE.TorusGeometry(0.13, 0.025, 10, 24, Math.PI))} material={glow} rotation={[0, 0, q.mouth === "sad" ? 0 : Math.PI]} position={[0, q.mouth === "sad" ? -0.06 : 0.05, 0]} />}</group>
      </group>
      {arm(-1, q.handR ?? [-0.86, -0.32, 0.2])}{arm(1, q.handL ?? [0.86, -0.32, 0.2])}{children}
    </group></group>);
};

/* ---------- letters that are alive ---------- */
export type LetPose = Face & { lean?: number; squash?: number; turn?: number; hop?: number; walk?: number; handL?: V3; handR?: V3; shades?: boolean; phones?: boolean; shiver?: number; arms?: boolean };
const EYES: Record<string, [number, number, number]> = { A: [0.15, 0.2, 0.13], I: [0.15, 0.22, 0.14], S: [0.15, 0.42, 0.13], D: [0.15, 0.24, 0.13], J: [0.15, 0.26, 0.13] };
const HALF: Record<string, number> = { A: 0.62, I: 0.24, S: 0.46, D: 0.52, J: 0.4 };
export const Letter: React.FC<{ ch: string; m?: THREE.Material; side?: THREE.Material; p?: V3; s?: number; f?: number; pose?: LetPose; contact?: boolean; children?: React.ReactNode }> = ({ ch, m = goldMat(), side, p = [0, 0, 0], s = 1, f = 0, pose: q = {}, contact = true, children }) => {
  const [ex, ey] = EYES[ch] ?? [0.15, 0.2]; const hw = HALF[ch] ?? 0.5; const w = q.walk ?? 0, sq = (q.squash ?? 0) + Math.sin(f / 30 * 3.1 + ch.charCodeAt(0)) * 0.01; const shv = q.shiver ? Math.sin(f * 2.8) * 0.02 * q.shiver : 0;
  const bt = (f + ch.charCodeAt(0) * 11) % 79, lid = Math.max(q.lid ?? 0.06, bt < 5 ? 1 - Math.abs(bt - 2.5) / 2.5 : 0); const limb = mat("#0f2350", { r: 0.5 }), glove = mat(P.white, { r: 0.55 }); const z = 0.24;
  const arm = (sd: 1 | -1, to: V3) => { const a: V3 = [sd * hw * 0.82, -0.02, 0]; return <group key={sd}><Tube pts={[a, [(a[0] + to[0]) / 2 + sd * 0.1, (a[1] + to[1]) / 2 - 0.1, (a[2] + to[2]) / 2], to]} rad={0.05} m={limb} /><Ball m={glove} position={to} scale={[0.125, 0.135, 0.115]} /><Ball m={glove} position={[to[0] - sd * 0.09, to[1] + 0.07, to[2] + 0.04]} scale={[0.045, 0.075, 0.045]} /></group>; };
  return (<group position={[p[0] + shv, p[1], p[2]]} scale={s} rotation={[0, q.turn ?? 0, 0]}>{contact ? <Contact s={[1.8, 1.2]} /> : null}
    {[-1, 1].map((sd) => { const up = w ? Math.max(0, Math.sin(w + (sd > 0 ? 0 : Math.PI))) * 0.16 : 0, x = sd * Math.min(0.24, hw * 0.62); return <group key={sd}><Tube pts={[[x, 0.5 + (q.hop ?? 0), 0], [x * 1.1, 0.28 + (q.hop ?? 0) * 0.6, 0.03], [x, 0.1 + up + (q.hop ?? 0) * 0.5, 0]]} rad={0.055} m={limb} /><RBox s={[0.23, 0.15, 0.36]} rad={0.07} m={mat(P.white, { r: 0.4 })} position={[x, 0.075 + up + (q.hop ?? 0) * 0.5, 0.07]} /></group>; })}
    <group position={[0, 0.4 + 0.72 + (q.hop ?? 0), 0]} rotation={[0, 0, q.lean ?? 0]} scale={[1 - sq * 0.5, 1 + sq, 1 - sq * 0.5]}>
      <T3 t={ch} size={1.46} depth={0.3} m={m} side={side ?? mat("#a85e00", { r: 0.45, e: "#5a2c00", ei: 0.4 })} />
      {q.shades ? <group position={[0, ey, z + 0.03]}>{[-1, 1].map((sd) => <RBox key={sd} s={[0.3, 0.24, 0.06]} rad={0.028} m={mat("#05070d", { r: 0.06, cc: 1 })} position={[sd * 0.17, 0, 0.05]} rotation={[0, sd * 0.12, 0]} />)}<RBox s={[0.64, 0.05, 0.06]} rad={0.02} m={mat("#05070d")} position={[0, 0.09, 0.04]} /></group>
        : [-1, 1].map((sd) => <Eye key={sd} p={[sd * ex, ey, z]} s={1.02 * (q.eyeS ?? 1)} lid={lid} squint={q.squint ?? 0} pupil={q.pupil ?? [0, 0]} pupilS={q.pupilS ?? 1} skin="#e09a1a" />)}
      {q.shades ? null : [-1, 1].map((sd) => <M key={sd} g={capsule(0.028, 0.15)} m={mat("#3a1f00", { r: 0.6 })} position={[sd * ex * 1.05, ey + 0.25 + (q.brow ?? 0) * 0.07, z + 0.06]} rotation={[0, 0, Math.PI / 2 + sd * (q.browAng ?? 0) * 0.55]} />)}
      <Mouth y={ey - 0.36} open={q.open ?? 0} smile={q.smile ?? 0.5} w={q.mouthW ?? 0.28} teeth={q.teeth ?? true} zf={() => z + 0.015} />
      {q.phones ? <group position={[0, ey, 0]}><mesh geometry={geo("pband", () => new THREE.TorusGeometry(0.62, 0.05, 12, 40, Math.PI))} material={mat("#10131f", { r: 0.3 })} position={[0, 0.12, 0]} />{[-1, 1].map((sd) => <M key={sd} g={cyl(0.2, 0.2, 0.16, 28)} m={mat(P.electric, { r: 0.35 })} position={[sd * 0.62, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} />)}</group> : null}
      {(q.arms ?? true) ? <>{arm(-1, q.handR ?? [-hw - 0.3, -0.34, 0.14])}{arm(1, q.handL ?? [hw + 0.3, -0.34, 0.14])}</> : null}{children}
    </group></group>);
};
export const Suitcase: React.FC<{ p?: V3; s?: number; r?: V3 }> = ({ p = [0, 0, 0], s = 1, r = [0, 0, 0] }) => <group position={p} scale={s} rotation={r}><RBox s={[0.7, 0.5, 0.24]} rad={0.06} m={mat("#8a4a24", { r: 0.6 })} position={[0, 0.25, 0]} />{[-0.2, 0.2].map((x) => <RBox key={x} s={[0.06, 0.52, 0.26]} rad={0.02} m={mat("#e8b060", { r: 0.5 })} position={[x, 0.25, 0]} />)}<mesh geometry={geo("hndl", () => new THREE.TorusGeometry(0.1, 0.025, 10, 20, Math.PI))} material={mat("#3a1f00")} position={[0, 0.5, 0]} /></group>;

/* ---------- globe: Natural Earth coastlines (public domain) ---------- */
export const ll = (lat: number, lon: number, r = 1): V3 => { const a = lat * Math.PI / 180, b = lon * Math.PI / 180; return [r * Math.cos(a) * Math.sin(b), r * Math.sin(a), r * Math.cos(a) * Math.cos(b)]; };
const W = 4096, H = 2048;
export type HiKey = "JPN" | "FRA" | "DJI" | "SVN";
const globeTex = (hi: string) => canvasTex(`globe${hi}`, W, H, (c) => {
  c.fillStyle = "#0c4fd0"; c.fillRect(0, 0, W, H); c.strokeStyle = "rgba(150,205,255,.16)"; c.lineWidth = 3; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(i * W / 24, 0); c.lineTo(i * W / 24, H); c.stroke(); } for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(0, i * H / 12); c.lineTo(W, i * H / 12); c.stroke(); }
  const path = (r: number[][]) => { c.beginPath(); r.forEach(([x, y], i) => { const a = (x + 180) / 360 * W, b = (90 - y) / 180 * H; if (i) c.lineTo(a, b); else c.moveTo(a, b); }); c.closePath(); };
  c.lineJoin = "round"; (world.land as number[][][]).forEach((r) => { path(r); c.strokeStyle = "#3fd3ff"; c.lineWidth = 9; c.stroke(); }); (world.land as number[][][]).forEach((r) => { path(r); c.fillStyle = "#35c56f"; c.fill(); c.strokeStyle = "rgba(6,80,50,.55)"; c.lineWidth = 2; c.stroke(); });
  if (hi) hi.split(",").forEach((k) => ((world.hi as unknown as Record<string, number[][][]>)[k] ?? []).forEach((r) => { path(r); c.fillStyle = "#ffbe2e"; c.fill(); c.strokeStyle = "#fff3c8"; c.lineWidth = 4; c.stroke(); }));
});
/** Globe turned so that (lat, lon) faces the camera. Children sit in globe space: place with `ll`. */
export const Globe: React.FC<{ lat: number; lon: number; r?: number; p?: V3; hi?: string; tilt?: number; children?: React.ReactNode }> = ({ lat, lon, r = 2, p = [0, 0, 0], hi = "", tilt = 0, children }) => (
  <group position={p} rotation={[0, 0, tilt]}><Glow p={[0, 0, -r * 0.6]} s={r * 3.5} c="#2f8bff" o={0.6} /><group rotation={[lat * Math.PI / 180, 0, 0]}><group rotation={[0, -lon * Math.PI / 180, 0]}>
    <mesh geometry={geo("globe", () => new THREE.SphereGeometry(1, 96, 64))} scale={r} rotation={[0, -Math.PI / 2, 0]} receiveShadow><meshStandardMaterial map={globeTex(hi)} roughness={0.45} emissive="#0a2a80" emissiveIntensity={0.35} /></mesh>{children}</group></group></group>);
/** Stand something upright on the globe at lat/lon (local +y = away from the surface, +z = towards the south/viewer) */
export const OnGlobe: React.FC<{ lat: number; lon: number; r: number; s?: number; up?: number; children: React.ReactNode }> = ({ lat, lon, r, s = 1, up = 0, children }) => {
  const q = useMemo(() => { const n = V(...ll(lat, lon)).normalize(), south = V(...ll(lat - 1, lon)).sub(V(...ll(lat, lon))).normalize(); const x = new THREE.Vector3().crossVectors(n, south).normalize(); const z = new THREE.Vector3().crossVectors(x, n); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, z)); }, [lat, lon]);
  return <group position={ll(lat, lon, r + up)} quaternion={q} scale={s}>{children}</group>;
};
export { cl, mix, seaY as waveAt };
