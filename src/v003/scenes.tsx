/** NowBit 003 — the island that gets paid by the AI boom. Every shot is a pure function of the global frame `f`. */
import React from "react";
import * as THREE from "three";
import { Ball, Beam, Cam, Floor, Glow, Inst, Label3, M, Many, P, RBox, Rig, Stage, T3, Tube, V3, canvasTex, cl, cyl, ei, eo, ez, geo, goldMat, mat, mix, mix3, rnd, shk, sp, wob } from "../kit3d/core";
import { BOTS, BotPose, Cloud, Globe, Goat, HiKey, Hat, ISLANDER, Island, LetPose, Letter, Lounger, OnGlobe, Palm, Robot, Sea, Sky, Suitcase, waveAt } from "../kit3d/island";
import { CROWD, Look, Pose, Toy } from "../kit3d/Toy";
import { Coin, coinG } from "../kit3d/props";
import { A, TOTAL, W, Z } from "./time";
/** frame where the ending replays the opening coin slam, so "MILLIONS" lands on the same beat */
const LE = W("loop", 7) - W("hook1", 4);

type S = React.FC<{ f: number }>;
const BIG = 3.1, BY = -1.15;
/** robot-space hand position for a world point (robot turned 0) */
const toBot = (w: V3, p: V3, s: number): V3 => [(w[0] - p[0]) / s, (w[1] - p[1]) / s - 0.95, (w[2] - p[2]) / s];
const HOOK_T: V3 = [0, 3.0, 0], HOOK_C0: V3 = [0.6, 4.6, 15.6];

/* ---------- sets ---------- */
const Day: React.FC<{ f: number; mood?: number; at?: V3; size?: number; key_?: number; a?: number }> = ({ f, mood = 0, at = [0, 1, 0], size = 6, key_ = 3.6, a = 1 }) => (<>
  <Stage bg={mood > 0.5 ? "#0b1c44" : "#2f86ee"} fog={[24, 52]} env={0.75} />
  {mood > 0.5 ? <Sky top="#050d26" mid="#0d2350" low="#2c4d86" stars={0.8} /> : <Sky top="#0a2a86" mid="#1f6df0" low="#8fd6ff" stars={0} />}
  <Rig at={at} from={[-4, 7, 6]} size={size} key_={mood > 0.5 ? 1.7 : key_} keyC={mood > 0.5 ? "#a9c6ff" : "#fff0cf"} rim={mood > 0.5 ? 1.8 : 2.2} rimC="#7fd4ff" rimC2="#ffd27a" amb={mood > 0.5 ? 0.3 : 0.55} />
  <Sea f={f} c={mood > 0.5 ? "#0b3a8c" : "#0a6bf0"} a={a} />
  {mood > 0.5 ? null : [[-7, 9.6, -20, 1.5], [6.4, 11.5, -22, 1.9], [1.5, 14.5, -24, 1.4], [-5, 5.2, -24, 1.1]].map(([x, y, z, s], i) => <Cloud key={i} p={[x + f * 0.006, y, z]} s={s} />)}
</>);
const Rain: React.FC<{ f: number; n?: number; c?: V3; r?: number; h?: number; y0?: number; s?: number; sp_?: number; seed?: string }> = ({ f, n = 40, c = [0, 0, 0], r = 2, h = 8, y0 = 0, s = 0.34, sp_ = 22, seed = "r" }) => {
  const it: Inst[] = []; for (let i = 0; i < n; i++) { const t = (f / sp_ + rnd(`${seed}${i}`)) % 1; const a = rnd(`${seed}a${i}`) * 6.283, q = Math.sqrt(rnd(`${seed}q${i}`)) * r; it.push({ p: [c[0] + Math.cos(a) * q, c[1] + mix(h, y0, t * (0.4 + 0.6 * t)), c[2] + Math.sin(a) * q], r: [t * 9 + i, i, t * 6], s }); }
  return <Many g={coinG()} m={goldMat()} items={it} max={n} />;
};
/** Coin heap: cone of stacked coins */
const Heap: React.FC<{ n: number; r: number; h: number; k?: number; p?: V3; s?: number }> = ({ n, r, h, k = 1, p = [0, 0, 0], s = 0.42 }) => {
  const it: Inst[] = []; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; if (u > k) break; const y = (1 - Math.pow(1 - u, 0.42)) * h, rr = r * (1 - y / h) * (0.55 + 0.45 * rnd(`hr${i}`)), a = i * 2.399; it.push({ p: [p[0] + Math.cos(a) * rr, p[1] + y, p[2] + Math.sin(a) * rr], r: [rnd(`h1${i}`) * 0.9 - 0.45, a, rnd(`h2${i}`) * 0.9 - 0.45], s }); }
  return <Many g={coinG()} m={goldMat()} items={it} max={n} />;
};
const Splash: React.FC<{ f: number; at: number; p: V3; n?: number; c?: string; v?: number; s?: number }> = ({ f, at, p, n = 16, c = "#dff3ff", v = 4, s = 0.13 }) => { const t = (f - at) / 30; if (t < 0 || t > 1) return null; return <>{Array.from({ length: n }).map((_, i) => { const a = i / n * 6.283, q = v * (0.5 + rnd(`sp${i}`) * 0.6); return <Ball key={i} m={mat(c, { r: 0.6, e: c, ei: 0.2 })} sh={false} position={[p[0] + Math.cos(a) * q * t * 0.8, p[1] + (q * 1.25) * t - 7 * t * t, p[2] + Math.sin(a) * q * t * 0.6]} scale={s * (1 - t)} />; })}</>; };
const Rays: React.FC<{ f: number; c?: string; o?: number; y?: number; z?: number; s?: number }> = ({ f, c = P.gold, o = 0.35, y = 2, z = -6, s = 1 }) => {
  const g = geo("rays3", () => { const pos: number[] = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, b = a + 0.2; pos.push(0, 0, 0, Math.cos(a) * 18, Math.sin(a) * 18, 0, Math.cos(b) * 18, Math.sin(b) * 18, 0); } const q = new THREE.BufferGeometry(); q.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); return q; });
  return <group position={[0, y, z]} rotation={[0, 0, f * 0.008]} scale={s}><mesh geometry={g}><meshBasicMaterial color={c} transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} /></mesh></group>;
};
const Sit: React.FC<{ f: number; p?: V3; s?: number; pose?: Pose; hat?: boolean; look?: Look; coconut?: boolean; hop?: number }> = ({ f, p = [0, 0.42, 0.45], s = 0.62, pose, hat = true, look = ISLANDER, coconut, hop = 0 }) => (<group position={p}><Lounger s={s} /><Toy look={look} f={f} p={[0, 0.2 * (s / 0.62) + hop, 0.02]} s={s} contact={false} pose={{ sit: true, leanX: -0.32, pitch: 0.2, smile: 0.9, ...pose }}>{hat ? <Hat y={1.9} /> : null}{coconut ? <group position={[0.42, 0.95, 0.75]}><Ball m={mat("#6b3d1c", { r: 0.8 })} scale={0.19} /><M g={cyl(0.018, 0.018, 0.45, 8)} m={mat(P.red)} position={[-0.04, 0.24, 0]} rotation={[0, 0, 0.35]} /></group> : null}</Toy></group>);
const sad: LetPose = { smile: -0.8, browAng: -0.8, brow: 0.4, pupil: [0, 0.5], lid: 0.3 };
const joy: LetPose = { smile: 1, open: 0.6, brow: 0.7 };
/** the A and I pair */
const Pair: React.FC<{ f: number; p?: V3; s?: number; gap?: number; a?: LetPose; i?: LetPose; l?: string; r?: string; m?: THREE.Material; side?: THREE.Material; contact?: boolean; turn?: number }> = ({ f, p = [0, 0, 0], s = 1, gap = 0.62, a, i, l = "A", r = "I", m, side, contact, turn = 0 }) => <group position={p} rotation={[0, turn, 0]} scale={s}><Letter ch={l} f={f} p={[-gap, 0, 0]} pose={a} m={m} side={side} contact={contact} /><Letter ch={r} f={f + 9} p={[gap * 0.86, 0, 0]} pose={i ?? a} m={m} side={side} contact={contact} /></group>;
const silver = () => mat("#e4ecfa", { r: 0.22, m: 0.35, e: "#4a6db0", ei: 0.35 }), silverSide = () => mat("#5a78b8", { r: 0.4 });
const Queue: React.FC<{ f: number; n: number; at: (i: number) => { p: V3; turn: number; s?: number; pose?: BotPose }; coin?: boolean; walk?: number }> = ({ f, n, at, coin = true, walk = 0.55 }) => <>{Array.from({ length: n }).map((_, i) => { const q = at(i); return <Robot key={i} b={BOTS[i % BOTS.length]} f={f + i * 13} p={q.p} s={q.s ?? 0.8} pose={{ turn: q.turn, walk: f * walk + i, eye: i % 3 === 1 ? "$" : "^", mouth: "smile", handL: [0.55, 0.62, 0.55], handR: [-0.55, 0.62, 0.55], ...q.pose }}>{coin ? <Coin p={[0, 0.98 + 1.1, 0.6]} s={0.8} r={[0, wob(f, 0.7, 0.4, i), 0]} /> : null}</Robot>; })}</>;

/* 1 — a giant robot slams money onto a tiny island */
const HookShot: React.FC<{ f: number; o?: number }> = ({ f, o = 0 }) => {
  const hit = 7, big = W("hook1", 4) - 2, tiny = W("hook1", 7);
  const bp: V3 = [-0.35, BY, -4.6]; const drop = ei(f, -6, hit); const lift = eo(f, hit + 5, hit + 16), y = f < hit ? mix(3.35, 1.05, drop) : 1.05;
  const hand: V3 = f < hit ? [1.25, y + 1.02, -0.2] : [mix(1.25, 3.1, lift), mix(2.07, 3.6, lift), mix(-0.2, -2.0, lift)];
  const bounce = f < hit ? 0 : Math.max(0, Math.sin((f - hit) / 13 * Math.PI)) * Math.exp(-(f - hit) / 16) * 1.5; const sq = f < hit ? 0 : Math.sin((f - hit) / 4) * 0.12 * Math.exp(-(f - hit) / 7);
  const out = ez(f, big - 4, tiny + 14);
  return (<><Cam p={[mix(HOOK_C0[0], -1.2, out) + shk(f, hit, 0.2), mix(HOOK_C0[1], 7.2, out) + shk(f, hit, 0.22, 12, "y"), mix(HOOK_C0[2], 20.5, out)]} t={[mix(0, 0.2, out), mix(HOOK_T[1], 3.0, out), mix(0, -1.5, out)]} fov={34} />
    <Day f={f + o} size={7} /><Island f={f + o} squash={sq} />
    <Robot f={f + o} p={bp} s={BIG} contact={false} legs={false} pose={{ look: [0.35, -0.8], pitch: 0.16, eye: "$", mouth: "smile", leanX: 0.12, handL: toBot(hand, [bp[0], bp[1] - 0.45 * BIG, bp[2]], BIG), handR: [-0.95, -0.2, 0.5] }} />
    <Coin p={[1.2, y + (f >= hit ? bounce * 0.1 : 0), 0.75]} r={[f < hit ? 0.1 : mix(0.1, 0, eo(f, hit, hit + 8)), 0.12, f < hit ? 0 : wob(f, 0.6, 0.06)]} s={1.62} />
    <Sit f={f + o} p={[-0.8, 0.42, 0.75]} s={0.72} hop={bounce} pose={{ yaw: 0.45, pitch: -0.12, pupil: [0.8, -0.5], brow: 1, open: f < hit ? 0.35 : 0.85, smile: 0.1, pupilS: 0.7, handL: [0.6, 0.2 + bounce, 0.4], handR: [-0.6, 0.2 + bounce, 0.4] }} />
    <Goat f={f + o} p={[0.05, 0.42 + bounce * 1.25, 1.75]} s={0.66} r={[0, -0.5, bounce * 0.4]} pose={{ hop: 0, eyeS: 1.3, look: [0.2, -0.5] }} />
    <Splash f={f} at={hit} p={[1.2, 0.4, 0.8]} c="#ffe3a0" n={20} v={5} s={0.2} />
    {f > big ? <Rain f={f - big} n={46} c={[0.2, 0, 0]} r={2.5} h={11} y0={-0.5} s={0.42} /> : null}
    {[[-5.6, -8, 1], [5.6, -7, 2], [-9.6, -13, 3], [9.8, -13, 4], [1.8, -15, 5]].map(([x, z, b], i) => { const up = eo(f, big - 3 + i * 3, big + 15 + i * 3); return <Robot key={i} b={BOTS[b]} f={f + i * 17} p={[x, mix(-9, -1.2, up), z]} s={2.9} contact={false} legs={false} pose={{ turn: x < 0 ? 0.45 : -0.45, look: [0, -0.6], eye: "$", handL: [0.7, 0.75 + wob(f, 1.2, 0.1, i), 0.6], handR: [-0.7, 0.75 + wob(f, 1.2, 0.1, i), 0.6] }}><Coin p={[0, 2.25 + wob(f, 1.2, 0.08, i), 0.65]} s={1.15} /></Robot>; })}
  </>);
};
const Hook1: S = ({ f }) => <HookShot f={f} />;
/* 2 — it doesn't make AI: the goat is the IT department */
const Hook2: S = ({ f }) => {
  const a = A("hook2") - 3, k = W("hook2", 4) - 1; const err = f >= k;
  return (<><Cam p={[mix(1.4, 0.6, eo(f, a, a + 34)), 2.0, mix(9.0, 7.9, eo(f, a, a + 34))]} t={[0.1, 1.45, 0.2]} fov={34} roll={-0.03} /><Day f={f} size={4} /><Island s={1.25} f={f} p={[0, -0.2, -0.6]} hut={false} />
    <RBox s={[1.9, 0.12, 0.8]} rad={0.05} m={mat("#a8703c", { r: 0.7 })} position={[0.35, 0.95, 0.5]} />{[-0.75, 0.75].map((x) => <RBox key={x} s={[0.12, 0.6, 0.6]} rad={0.04} m={mat("#7a4a24", { r: 0.8 })} position={[0.35 + x, 0.62, 0.5]} />)}
    <group position={[0.85, 1.02, 0.5]} rotation={[0, -0.75, 0]}><RBox s={[0.95, 0.06, 0.62]} rad={0.025} m={mat("#c9d6ee", { r: 0.3, m: 0.3 })} position={[0, 0.03, 0]} /><group position={[0, 0.06, -0.3]} rotation={[-0.2, 0, 0]}><RBox s={[0.98, 0.68, 0.05]} rad={0.022} m={mat("#c9d6ee", { r: 0.3, m: 0.3 })} position={[0, 0.34, 0]} /><RBox s={[0.88, 0.58, 0.02]} rad={0.008} m={mat(err ? "#ff3b3b" : "#1546ff", { e: err ? "#ff2020" : "#1f6bff", ei: 1 })} position={[0, 0.34, 0.03]} /><Label3 t={err ? "NO AI" : "AI ?"} w={0.8} h={0.4} p={[0, 0.34, 0.045]} glow={1} fs={0.62} /></group></group>
    <Goat f={f} p={[-0.7, 0.62, 0.15]} s={1.25} r={[0, -0.3, 0]} pose={{ chew: f * 0.6, yaw: err ? -0.75 : -0.1, pitch: err ? 0.1 : -0.15, look: err ? [0.2, 0] : [0, 0.4], eyeS: 1.15 }}><Tube pts={[[0.36, -0.2, 0], [0.55, -0.28, 0.1], [0.75, -0.2, 0.05], [0.95, -0.32, 0.1]]} rad={0.025} m={mat("#0b1836")} /></Goat>
    {err ? Array.from({ length: 7 }).map((_, i) => { const t = ((f - k) / 13 + i * 0.14) % 1; return <Ball key={i} m={mat("#ffe27a", { e: "#ffc21a", ei: 2 })} sh={false} position={[0.75 + Math.cos(i * 2) * t * 0.8, 1.6 + t * 0.9 - t * t * 0.8, 0.8 + Math.sin(i * 2) * 0.3]} scale={0.045 * (1 - t)} />; }) : null}
  </>);
};
/* 3 — it doesn't make robots: bucket-and-coconut machine falls apart */
const Hook3: S = ({ f }) => {
  const a = A("hook3") - 2, k = W("hook3", 3) + 3; const d = Math.max(0, f - k) / 30; const fall = (v: V3, i: number): V3 => [v[0] + d * (i % 2 ? 1.8 : -1.5) * (0.4 + i * 0.15), Math.max(0.62, v[1] + d * 1.6 - d * d * 9), v[2] + d * 0.6];
  return (<><Cam p={[mix(-0.9, -0.3, eo(f, a, a + 26)), 2.0 + shk(f, k + 6, 0.06), mix(9.0, 8.2, eo(f, a, a + 26))]} t={[0, 1.55, 0.2]} fov={34} roll={0.02} /><Day f={f} size={4} /><Island s={1.25} f={f} p={[0, -0.2, -0.6]} hut={false} />
    <Toy look={ISLANDER} f={f} p={[-0.78, 0.45, 0.2]} s={0.98} pose={{ turn: 0.45, smile: d > 0.05 ? -0.5 : 0.9, brow: d > 0.05 ? 0.8 : 0.3, pupil: [0.7, 0], open: d > 0.05 ? 0.35 : 0.2, handL: d > 0.05 ? [0.7, 0.15, 0.5] : [0.75, -0.05, 0.4], handR: [-0.7, d > 0.05 ? 0.15 : -0.4, 0.4] }}><Hat y={1.95} /></Toy>
    <group position={fall([0.8, 1.05, 0.4], 1)} rotation={[0, 0, d * 5]}><M g={cyl(0.42, 0.34, 0.75, 32)} m={mat("#8fa8d6", { r: 0.35, m: 0.5 })} /><RBox s={[0.3, 0.2, 0.03]} rad={0.01} m={mat(P.red)} position={[0, 0.02, 0.4]} /></group>
    <group position={fall([0.8, 1.72, 0.4], 2)} rotation={[0, 0, -d * 7]}><Ball m={mat("#7a4a24", { r: 0.9 })} scale={0.33} />{[-0.12, 0.12].map((x) => <Ball key={x} m={mat(P.white)} position={[x, 0.05, 0.29]} scale={0.085} />)}{[-0.12, 0.12].map((x) => <Ball key={x + 9} m={mat("#101010")} position={[x, 0.05, 0.36]} scale={0.04} />)}<Tube pts={[[0, 0.3, 0], [0.05, 0.5, 0], [-0.05, 0.62, 0]]} rad={0.02} m={mat("#7f8fae")} /></group>
    {[-1, 1].map((s, i) => <group key={s} position={fall([0.8 + s * 0.58, 1.1, 0.4], 3 + i)} rotation={[0, 0, s * 0.6 + d * 6 * s]}><M g={cyl(0.05, 0.05, 0.6, 10)} m={mat("#a8703c", { r: 0.8 })} /></group>)}
    <Splash f={f} at={k + 7} p={[0.8, 0.65, 0.5]} c="#ffe3a0" n={12} v={2.4} />
  </>);
};
/* 4 — so what are they paying for? The queue across the sea */
const What: S = ({ f }) => {
  const a = A("what") - 3, z = A("two"); const t = eo(f, a, z);
  return (<><Cam p={[mix(3.4, 1.2, t), mix(2.1, 4.2, t), mix(9.4, 13.2, t)]} t={[mix(0.6, 0.1, t), mix(1.6, 1.85, t), mix(3, -1.5, t)]} fov={36} /><Day f={f} size={8} at={[0, 1, 0]} />
    <group position={[0.4, 0, -7]}><Island f={f} s={0.9} /><Sit f={f} p={[0, 0.4, 0.6]} s={0.62} pose={{ handL: [0.8, 0.5 + wob(f, 1.4, 0.2), 0.2] }} /></group>
    <Queue f={f} n={11} at={(i) => { const u = i * 1.45 - (f - a) * 0.03; const x = Math.sin(u * 0.55 + 0.6) * 1.35, zz = -4.2 + u; return { p: [x, 0.05 + waveAt(x, zz + 4, f), zz], turn: Math.PI * 0.12 + (i % 2 ? 0.25 : -0.5), s: 0.72 }; }} />
  </>);
};
/* 5 — two letters */
const Two: S = ({ f }) => {
  const a = A("two") - 2, l = W("two", 1) - 2; const u1 = sp(f, a + 1, 0.5, 1), u2 = sp(f, l, 0.55, 1);
  return (<><Stage bg="#07122e" fog={[14, 34]} /><Cam p={[shk(f, a + 3, 0.1), 1.9 + shk(f, l + 3, 0.12, 12, "t"), mix(9.0, 8.0, eo(f, a, a + 32))]} t={[0, 1.5, 0]} fov={34} /><Rig at={[0, 1.2, 0]} size={4} rimC={P.gold} rimC2="#2f8bff" key_={3.6} /><Floor c="#c98a34" r={0.95} /><Rays f={f * 2} o={0.3} y={1.6} /><Glow p={[0, 1.4, -2]} s={7} c={P.gold} o={0.6} />
    <Letter ch="A" f={f} p={[-0.7, mix(-2.4, 0, u1), 0]} s={1.12} pose={{ ...joy, open: 0.5 * cl(u1), handR: [-0.85, 0.7, 0.2], pupil: [0.3, 0] }} /><Letter ch="I" f={f} p={[0.72, mix(-2.4, 0, u2), 0]} s={1.12} pose={{ ...joy, open: 0.5 * cl(u2), handL: [0.65, 0.75, 0.2], pupil: [-0.3, 0] }} />
    <Splash f={f} at={a + 1} p={[-0.7, 0, 0.4]} c="#ffd27a" n={22} v={6} s={0.2} /><Splash f={f} at={l} p={[0.7, 0, 0.4]} c="#ffd27a" n={22} v={6} s={0.2} /></>);
};
/* 6-8 — the globe: every country has a pair, Japan, then the little island */
const CC: [string, number, number][] = [["US", 39, -98], ["BR", -10, -52], ["CA", 58, -104], ["FR", 47, 2], ["DE", 51.5, 14], ["ZA", -29, 24], ["IN", 21, 78], ["CN", 35, 103], ["AU", -25, 134], ["JP", 37, 139], ["MX", 23.5, -102], ["NG", 9, 8], ["EG", 27, 30], ["RU", 61, 90], ["AR", -35, -65], ["ES", 40, -4], ["SE", 63, 16], ["KE", 0, 38], ["ID", -2, 114], ["TR", 39, 35]];
const World: S = ({ f }) => {
  const a = A("every") - 4, j = A("jp") - 3, n = A("ang") - 3, land = W("ang", 5) - 3, zz = Z("ang"); const R = 2.35;
  const k1 = ez(f, a, j + 6), k2 = ez(f, n - 2, n + 20); const lon = f < n - 2 ? mix(-105, 139, k1) : mix(139, 297, k2), lat = mix(mix(18, 30, k1), 21.5, k2); const near = ez(f, n + 4, land + 6);
  return (<><Stage bg="#04081c" fog={[30, 70]} env={0.9} /><Sky top="#02040f" mid="#04102e" low="#0b2766" stars={1} /><Cam p={[0, mix(1.7, 1.9, near), mix(mix(10.2, 8.6, k1), 5.9, near)]} t={[0, mix(1.55, 1.85, near), mix(0, 1.4, near)]} fov={34} roll={wob(f, 0.2, 0.02)} /><Rig at={[0, 1.5, 0]} size={4} key_={3.4} rim={3} />
    <Globe lat={lat} lon={lon} r={R} p={[0, 1.5, 0]} hi={f >= j ? "JPN" : ""}>
      {CC.map(([t, la, lo], i) => { const s = sp(f, a - 4 + (i * 7 % 20) * 1.1, 0.55, 1.2); if (t === "JP" && f >= j - 2) return null; return s > 0.01 ? <OnGlobe key={t} lat={la} lon={lo} r={R} s={0.36 * s}><T3 t={t} size={0.9} depth={0.4} m={mat(P.white, { r: 0.3, e: "#88a8e8", ei: 0.25 })} side={mat(P.blue, { e: P.blue, ei: 0.3 })} p={[0, 0.5, 0]} r={[-1.35, 0, 0]} /></OnGlobe> : null; })}
      {f >= j - 2 && f < n + 14 ? <OnGlobe lat={35} lon={139} r={R} s={0.6 * sp(f, j - 2, 0.55, 1.2)}><group position={[0, 0.25, 0]} rotation={[-1.25, 0, 0]}><Pair f={f} l="J" r="P" gap={0.6} m={mat(P.white, { r: 0.3 })} side={mat(P.red, { r: 0.4 })} contact={false} a={{ ...joy, handL: [0.7, 0.4, 0.2], handR: [-0.7, 0.4, 0.2] }} /></group></OnGlobe> : null}
      {f > n ? <OnGlobe lat={18.22} lon={-63.06} r={R}><Ball m={mat(P.gold, { e: P.gold, ei: 2 })} scale={0.05 + 0.012 * Math.sin(f / 3)} /><Glow p={[0, 0.1, 0]} s={0.9 + 0.2 * Math.sin(f / 3)} c={P.gold} o={0.8} /><group position={[0, mix(2.4, 0.12, cl(sp(f, land, 0.4), 0, 1.05)), 0.0]} rotation={[-1.2, 0, 0]} scale={0.42 * cl((f - land + 2) / 3)}><Pair f={f} contact={false} a={{ ...joy, handL: [0.8, 0.6, 0.2], handR: [-0.8, 0.6, 0.2] }} /></group></OnGlobe> : null}
    </Globe>{f > zz ? null : null}</>);
};
/* 9 — how the money moves */
const Name: S = ({ f }) => {
  const a = A("dot") - 3, buy = W("dot", 3), dot = W("dot", 9) - 1, pay = W("dot", 13) - 2; const typed = "yourname".slice(0, Math.round(cl((f - a - 4) / (dot - a - 8)) * 8)); const slam = sp(f, dot, 0.45, 1.2), press = f >= buy; const go = cl((f - (pay - 13)) / 13);
  return (<><Cam p={[mix(-0.5, 0.4, eo(f, a, pay + 20)) + shk(f, dot + 2, 0.1), 3.4 + shk(f, dot + 2, 0.1, 12, "n"), 12.4]} t={[0, 2.62, 0]} fov={34} /><Day f={f} size={6} at={[0, 1.5, 0]} />
    <group position={[0, 5.05, 0.2]} rotation={[-0.04, wob(f, 0.25, 0.06), 0]}><RBox s={[4.5, 1.05, 0.3]} rad={0.14} m={mat("#ffffff", { r: 0.3 })} /><RBox s={[4.62, 1.17, 0.2]} rad={0.09} m={mat(P.blue, { e: P.blue, ei: 0.5 })} position={[0, 0, -0.08]} />
      {typed ? <Label3 t={typed} w={2.7} h={0.8} p={[-0.72, 0, 0.17]} fg="#0b1836" fs={0.62} /> : null}
      {slam > 0.01 ? <group position={[1.42, 0.02, 0.3]} scale={mix(2.6, 1, cl(slam, 0, 1.15))}><RBox s={[1.25, 0.86, 0.12]} rad={0.055} m={mat("#0b1836", { r: 0.4 })} /><T3 t=".ai" size={0.56} depth={0.3} m={goldMat()} p={[0, 0.0, 0.14]} /></group> : null}</group>
    <group position={[1.25, 0, -0.4]}><Island s={0.62} f={f} squash={Math.max(0, Math.sin((f - pay) / 4)) * 0.18 * Math.exp(-Math.max(0, f - pay) / 8) * (f >= pay ? 1 : 0)} /><Sit f={f} p={[0, 0.28, 0.5]} s={0.56} pose={{ open: f >= pay ? 0.7 : 0.1, handL: [0.7, f >= pay ? 0.8 : 0.1, 0.3], handR: [-0.7, f >= pay ? 0.8 : 0.1, 0.3], pupil: [-0.5, f >= pay ? 0 : -0.5] }} /></group>
    <Robot b={BOTS[0]} f={f} p={[-1.35, 0.1 + waveAt(-1.35, 4, f), 0.9]} s={0.92} contact={false} pose={{ turn: 0.35, look: [0.5, f < dot ? 0.8 : 0], pitch: f < dot ? -0.2 : 0, eye: f >= pay ? "^" : f > dot ? "$" : "o", hop: f >= dot ? Math.abs(Math.sin((f - dot) / 4)) * 0.12 : 0, handR: [-0.7, press ? 0.5 + wob(f, 6, 0.08) : 0, 0.6], handL: go > 0 && go < 0.5 ? [0.8, 0.9, 0.4] : [0.7, 0.3 + wob(f, 6, 0.08, 2), 0.6] }} />
    {go > 0 && go < 1 ? <Coin p={[mix(-0.9, 1.25, go), mix(2, 0.9, go) + Math.sin(go * Math.PI) * 1.9, mix(1.4, 0.2, go)]} r={[0, go * 12, 0]} s={0.95} /> : null}
    {f >= pay ? <><Splash f={f} at={pay} p={[1.25, 0.6, 0.4]} c="#ffd34d" n={20} v={5} s={0.16} /><Rain f={f - pay} n={18} c={[1.25, 0, 0]} r={1} h={5} y0={0.2} s={0.34} seed="q" /></> : null}
  </>);
};
/* 10 — the crazy part */
const Crazy: S = ({ f }) => {
  const a = A("crazy") - 3, b = A("first") - 2, e = W("first", 3) - 2; const q = eo(f, a, b), away = ez(f, e - 4, e + 12);
  return (<><Stage bg="#060a1c" fog={[9, 22]} env={0.4} /><Cam p={[mix(2.4, -0.4, eo(f, a, Z("first"))) + shk(f, e + 2, 0.12), mix(3, 1.9, q) + shk(f, e + 2, 0.12, 12, "q"), mix(mix(10.5, 7.8, q), 8.8, away)]} t={[0, 1.6, 0]} fov={34} roll={mix(-0.05, 0.03, eo(f, a, Z("first")))} /><Rig at={[0, 1.2, 0]} from={[0.5, 8, 2.5]} size={4} key_={4} rim={f < b ? 2 : 5} rimC={f < b ? "#2f8bff" : "#ff3b3b"} rimC2="#8a3bff" amb={0.15} /><Floor c="#131d3e" r={0.45} /><Beam p={[0, 4.6, 0]} h={9} r0={0.3} r1={2.3} c={f < e ? "#cfe2ff" : "#ff8a8a"} o={0.22} />
    <group position={[0, 2.3 + wob(f, 0.6, 0.08), -3.4]} scale={eo(f, e - 3, e + 8)}><T3 t="?" size={3.2} depth={0.2} m={mat("#c01228", { r: 0.4, e: "#ff1f3b", ei: 0.6 })} r={[0, wob(f, 0.4, 0.3), 0]} /></group>
    <Letter ch="A" f={f} p={[-0.66, 0, 0]} s={1.08} pose={{ smile: -0.3, brow: 0.9, browAng: -0.7, pupilS: 0.7, pupil: [f < b ? 0.8 : mix(0.8, -0.7, away), away * -0.3], shiver: f > b ? 1 : 0, open: f < b ? 0.1 : 0.4, handL: [0.55, 0.05, 0.45], handR: [-0.5, 0.05, 0.45] }} /><Letter ch="I" f={f} p={[0.66, 0, 0]} s={1.08} pose={{ smile: -0.3, brow: 0.9, browAng: -0.7, pupilS: 0.7, pupil: [f < b ? -0.8 : mix(-0.8, 0.7, away), away * -0.3], shiver: f > b ? 1 : 0, open: f < b ? 0.1 : 0.4, handL: [0.42, 0.05, 0.45], handR: [-0.45, 0.05, 0.45] }} /></>);
};
/* 11 — a place in Africa */
const spot = (f: number, a: number, from: [number, number], to: [number, number], len: number) => { const k = ez(f, a, a + len); return [mix(from[0], to[0], k), mix(from[1], to[1], k), k] as const; };
const Fly: React.FC<{ f: number; a: number; from: [number, number]; to: [number, number]; pin: [number, number]; hi: HiKey; len?: number; z1?: number; children?: React.ReactNode; bg?: string }> = ({ f, a, from, to, pin, hi, len = 14, z1 = 5.4, children }) => { const [la, lo, k] = spot(f, a, from, to, len); const R = 2.35; return (<><Stage bg="#04081c" fog={[30, 70]} env={0.9} /><Sky top="#02040f" mid="#04102e" low="#0b2766" stars={1} /><Cam p={[0, 1.8, mix(9.2, z1, k)]} t={[0, mix(1.55, 1.7, k), mix(0, 1.4, k)]} fov={34} roll={mix(0.12, 0, k)} /><Rig at={[0, 1.5, 0]} size={4} key_={3.4} /><Globe lat={la} lon={lo} r={R} p={[0, 1.5, 0]} hi={hi}><OnGlobe lat={pin[0]} lon={pin[1]} r={R}><Glow p={[0, 0.1, 0]} s={1.1 + 0.2 * Math.sin(f / 3)} c={P.gold} o={0.7 * k} />{children}</OnGlobe></Globe></>); };
const Africa: S = ({ f }) => { const a = A("africa") - 4; return <Fly f={f} a={a} from={[20, -60]} to={[16, 40]} pin={[11.6, 42.8]} hi="DJI"><group position={[0, 0.12, 0]} rotation={[-1.25, 0, 0]} scale={0.3 * sp(f, a + 9, 0.5)}><Pair f={f} contact={false} a={{ ...joy, handR: [-0.8, 0.6 + wob(f, 2, 0.1), 0.2] }} /></group></Fly>; };
/* 12 — 1977: independence, a new name */
const flagTex = () => canvasTex("djflag", 384, 256, (c) => { c.fillStyle = "#6ab2e7"; c.fillRect(0, 0, 384, 128); c.fillStyle = "#12ad2b"; c.fillRect(0, 128, 384, 128); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(0, 0); c.lineTo(222, 128); c.lineTo(0, 256); c.fill(); c.fillStyle = "#d7141a"; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 14 : 36, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(76 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill(); });
const Desert: React.FC<{ f: number; dusk?: boolean }> = ({ f, dusk }) => (<><Stage bg={dusk ? "#1a1440" : "#ff9a4a"} fog={[16, 44]} env={0.7} /><Sky top={dusk ? "#080c2c" : "#2a2a90"} mid={dusk ? "#2a2160" : "#f0603c"} low={dusk ? "#7a4a7a" : "#ffc85a"} stars={dusk ? 1 : 0.2} /><Rig at={[0, 1.4, 0]} size={6} key_={dusk ? 2 : 3.6} keyC={dusk ? "#bcc8ff" : "#ffd9a0"} rimC={dusk ? "#6a8bff" : "#ff7a3b"} rimC2="#8a5aff" /><Floor c={dusk ? "#5a4468" : "#e09a4c"} r={0.95} />
  {[[-7, -14, 3.2], [6, -16, 4], [0, -20, 5], [-13, -18, 4.6], [13, -19, 4.4]].map(([x, z, s], i) => <M key={i} g={geo("mesa", () => new THREE.CylinderGeometry(0.62, 1.15, 1, 9))} m={mat(dusk ? "#3d2c58" : "#b8583a", { r: 1, flat: true })} position={[x, s * 0.4, z]} scale={[s * 1.1, s * 0.9, s]} />)}
  {[[-4.6, -5], [4.8, -6.5]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><M g={cyl(0.1, 0.16, 2.2, 10)} m={mat("#5a3a24", { r: 0.9 })} position={[0, 1.1, 0]} rotation={[0, 0, i ? -0.12 : 0.12]} /><Ball m={mat(dusk ? "#2c4a44" : "#5f9a3a", { r: 1, flat: true })} position={[0, 2.4, 0]} scale={[1.7, 0.36, 1.2]} /><Ball m={mat(dusk ? "#2c4a44" : "#5f9a3a", { r: 1 })} position={[0.5, 2.7, 0]} scale={[0.95, 0.26, 0.8]} /></group>)}{f < 0 ? null : null}</>);
const CAST: Look[] = [{ ...CROWD[3], top: "#2f7df0" }, { ...CROWD[7], top: "#ffb52b" }, { ...ISLANDER, top: "#28b06a" }, { ...CROWD[7], hair: "bun", top: "#f05a3c" }, { ...CROWD[3], skin: "#7a4d33", top: "#ffffff" }];
const Free: S = ({ f }) => {
  const a = A("free") - 3, ind = W("free", 6) - 4, nm = W("free", 10) + 1; const up = eo(f, ind - 12, ind + 8), flip = ez(f, nm - 3, nm + 6), joyA = cl((f - ind) / 8); const t = eo(f, a, Z("free"));
  return (<><Cam p={[mix(-1.4, 0.9, t) + shk(f, nm + 5, 0.06), mix(1.9, 2.7, t), mix(9.4, 10.6, t)]} t={[0, 2.3, -0.4]} fov={34} /><Desert f={f} />
    <group position={[0, 0, -1.6]}><M g={cyl(0.05, 0.05, 6, 14)} m={mat("#e9eef7", { r: 0.3 })} position={[-1.15, 3, 0]} /><mesh position={[0, mix(1.6, 5.1, up), 0]} geometry={(() => { const g = geo("flag", () => new THREE.PlaneGeometry(2.25, 1.5, 24, 4)); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) + 1.1) * 2.6 - f * 0.28) * 0.12 * (p.getX(i) + 1.12)); p.needsUpdate = true; g.computeVertexNormals(); return g; })()} castShadow><meshStandardMaterial map={flagTex()} side={THREE.DoubleSide} roughness={0.8} /></mesh></group>
    <group position={[0, 3.05, 0.1]} rotation={[flip * Math.PI, 0, 0]}><RBox s={[3.5, 0.92, 0.16]} rad={0.07} m={mat("#173a94", { r: 0.4 })} /><RBox s={[3.36, 0.78, 0.18]} rad={0.05} m={mat("#f7f9ff", { r: 0.5 })} /><Label3 t={"AFARS AND ISSAS"} w={3.2} h={0.5} p={[0, 0, 0.1]} fg="#6a7690" fs={0.7} /><group rotation={[Math.PI, 0, 0]}><Label3 t="DJIBOUTI" w={3.2} h={0.74} p={[0, 0, 0.1]} fg="#0b3fc0" fs={0.95} /></group></group>
    {CAST.map((l, i) => { const x = (i - 2) * 0.86, front = i % 2; return <Toy key={i} look={l} f={f} seed={i} p={[x, 0, front ? 1.5 : 0.75]} s={0.86} pose={{ smile: 1, open: 0.25 + joyA * 0.45, brow: 0.5, hop: joyA * Math.abs(Math.sin(f / 4.2 + i * 1.3)) * 0.3, handL: [0.55, mix(-0.4, 0.95, joyA) + wob(f, 2.4, 0.08, i), 0.25], handR: [-0.55, mix(-0.4, 0.95, joyA) + wob(f, 2.4, 0.08, i + 2), 0.25] }} />; })}
    {f > ind ? Array.from({ length: 60 }).map((_, i) => { const u = ((f - ind) / 62 + rnd(`cf${i}`)) % 1; return <mesh key={i} geometry={geo("conf", () => new THREE.PlaneGeometry(0.13, 0.08))} material={mat([P.gold, P.electric, P.white, P.green, P.red][i % 5], { side: THREE.DoubleSide, r: 0.6 })} position={[mix(-2.8, 2.8, rnd(`cx${i}`)) + Math.sin(u * 8 + i) * 0.2, mix(7.2, 0, u), mix(-1, 2.6, rnd(`cz${i}`))]} rotation={[u * 14 + i, u * 9, i]} />; }) : null}</>);
};
/* 13 — new letters: DJ. Obviously. */
const DJset: React.FC<{ f: number; k: number }> = ({ f, k }) => { const b = Math.abs(Math.sin(f / 6.2)); return (<><Stage bg="#0a0626" fog={[14, 34]} env={0.6} /><Floor c="#1b1250" r={0.25} m={0.4} /><Rays f={f * 6} c={["#ff3fa0", "#35a8ff", "#ffbe2e"][Math.floor(f / 7) % 3]} o={0.4} y={2.4} />
  {[-1, 1].map((s) => <Beam key={s} p={[s * 2, 4.4, -1]} h={8} r0={0.1} r1={1.3} c={s > 0 ? "#ff3fa0" : "#35a8ff"} o={0.3} rot={[0, 0, s * (0.3 + wob(f, 0.8, 0.25))]} />)}
  <group position={[0.55, 0, 0.9]}><RBox s={[2.6, 1.0, 0.8]} rad={0.08} m={mat("#10183c", { r: 0.3 })} position={[0, 0.5, 0]} />{[-0.7, 0.7].map((x) => <group key={x} position={[x, 1.03, 0]} rotation={[0, f * 0.2, 0]}><M g={cyl(0.36, 0.36, 0.05, 40)} m={mat("#05070d", { r: 0.15 })} /><M g={cyl(0.13, 0.13, 0.06, 24)} m={goldMat()} /><RBox s={[0.3, 0.06, 0.03]} rad={0.01} m={mat(P.white)} position={[0.2, 0.01, 0]} /></group>)}{Array.from({ length: 9 }).map((_, i) => <RBox key={i} s={[0.18, 0.12 + 0.55 * Math.abs(Math.sin(f / 5 + i * 1.7)), 0.04]} rad={0.015} m={mat(["#35a8ff", "#ff3fa0", "#ffbe2e"][i % 3], { e: ["#35a8ff", "#ff3fa0", "#ffbe2e"][i % 3], ei: 1.4 })} position={[-1 + i * 0.25, 0.45, 0.41]} />)}</group>
  <group position={[0.55, 0.32, 0.05]} scale={1}><Pair f={f} l="D" r="J" gap={0.62 + 0.02 * b} s={1.15 * k} contact={false} m={mat("#2f8bff", { r: 0.25, cc: 1, e: "#0d3fae", ei: 0.5 })} side={mat("#0b2a80", { r: 0.4 })} a={{ shades: true, phones: true, smile: 1, open: 0.4, squash: b * 0.12, lean: wob(f, 1.2, 0.08), handL: [0.7, 0.1 + b * 0.7, 0.5], handR: [-0.6, 0.0, 0.7] }} i={{ shades: true, smile: 1, open: 0.3, squash: b * 0.12, lean: wob(f, 1.2, 0.08), handL: [0.7, 0.8 - b * 0.4, 0.3], handR: [-0.5, 0.0, 0.7] }} /></group></>); };
const NewL: S = ({ f }) => {
  const a = A("newl") - 3, k = W("newl", 2) - 2; const inn = sp(f, a, 0.5, 1.2), push = eo(f, k - 2, k + 14);
  return (<><Cam p={[mix(-0.5, 0.3, eo(f, a, Z("newl"))), 2.5, 11 + shk(f, k, 0.1)]} t={[mix(0.1, -0.1, push), 1.95, 0]} fov={34} /><Rig at={[0, 1.4, 0]} size={4.6} rimC="#ff3fa0" rimC2="#35a8ff" /><DJset f={f} k={cl(inn, 0, 1.2)} />
    <group position={[mix(-0.6, -1.42, push), 0, mix(1.2, 1.7, push)]} scale={0.62}><Pair f={f} a={{ ...sad, open: 0.35, pupil: [0.8, -0.3], turn: 0.3, pupilS: 0.8, handL: [0.5, 0.0, 0.5], handR: [-0.5, 0.0, 0.5] }} /></group></>);
};
/* 14 — no home */
const Home: S = ({ f }) => {
  const a = A("home") - 3, z = Z("home") + 3, t = (f - a) / (z - a);
  return (<><Cam p={[mix(-1.0, 0.5, t), 1.9, mix(7.4, 8.4, t)]} t={[0, 1.6, 0]} fov={34} /><Desert f={f} dusk /><Glow p={[0.2, 6.2, -16]} s={9} c="#cfdcff" o={0.7} /><Ball m={mat("#f4f7ff", { e: "#dfe8ff", ei: 1.2 })} sh={false} position={[0.2, 6.2, -17]} scale={1.3} />
    <group position={[mix(-0.55, 0.45, t), 0, 0]}><Letter ch="A" f={f} p={[-0.55, 0, 0]} pose={{ ...sad, turn: 0.45, walk: f * 0.26, lean: -0.06, handR: [-0.62, -0.5, 0.2] }} /><Letter ch="I" f={f} p={[0.66, 0, -0.1]} pose={{ ...sad, turn: 0.45, walk: f * 0.26 + 2, lean: -0.1 }} /><Suitcase p={[-1.3, 0.12 + Math.abs(Math.sin(f * 0.26)) * 0.05, 0.3]} s={0.95} r={[0, 0.4, wob(f, 1, 0.06)]} /></group>
    <Many g={geo("drop", () => new THREE.CylinderGeometry(0.008, 0.008, 0.4, 4))} m={mat("#a9ccff", { e: "#6aa0ff", ei: 0.6, o: 0.7 })} sh={false} items={Array.from({ length: 130 }).map((_, i) => { const u = (f / 13 + rnd(`dr${i}`)) % 1; return { p: [mix(-3.5, 3.5, rnd(`dx${i}`)) - u * 0.4, mix(7, 0, u), mix(-3, 4, rnd(`dz${i}`))] as V3, r: [0, 0, -0.06] as V3 }; })} /></>);
};
/* 15 — the raft arrives */
const Arrive: S = ({ f }) => {
  const a = A("eight") - 3, g = W("eight", 7) - 2, z = Z("eight") + 2; const t = eo(f, a, g + 4), x = mix(-3.6, -1.1, t), y = 0.12 + waveAt(x, 5, f) * 1.4; const wave = sp(f, g - 6, 0.5);
  return (<><Cam p={[mix(-1.6, 0.3, eo(f, a, z)), mix(2.5, 3.5, eo(f, a, z)), mix(12, 12.6, eo(f, a, z))]} t={[mix(-0.6, 0.1, t), 2.1, 0]} fov={34} /><Day f={f} size={6} a={1.5} /><group position={[1.35, 0, -0.8]}><Island f={f} s={0.85} /></group>
    <group position={[1.3, 0.34, 0.6]}><Toy look={ISLANDER} f={f} s={0.78} pose={{ turn: -0.5, smile: 1, open: 0.5 * wave, brow: 0.6, handL: [0.6, mix(-0.4, 1.0, wave) + wob(f, 2.6, 0.12), 0.2], handR: [-0.6, mix(-0.4, 1.0, wave) + wob(f, 2.6, 0.12, 2), 0.2], hop: Math.abs(Math.sin(f / 4)) * 0.1 * wave }}><Hat y={1.95} /></Toy></group><Goat f={f} p={[2.3, 0.3, 0.9]} s={0.62} r={[0, Math.PI + 0.5, 0]} pose={{ hop: Math.abs(Math.sin(f / 4 + 1)) * 0.18 * wave }} />
    <group position={[x, y, 1.6]} rotation={[wob(f, 0.6, 0.05), 0.2, wob(f, 0.5, 0.09)]}>{Array.from({ length: 6 }).map((_, i) => <M key={i} g={cyl(0.16, 0.16, 1.5, 14)} m={mat(i % 2 ? "#a8703c" : "#8a5628", { r: 0.9 })} position={[-0.8 + i * 0.32, 0, 0]} rotation={[Math.PI / 2, 0, 0]} />)}<M g={cyl(0.04, 0.04, 2.6, 10)} m={mat("#8a5628", { r: 0.9 })} position={[-0.95, 1.3, -0.4]} /><mesh position={[-0.42, 1.95, -0.4]} material={mat("#f4f7ff", { r: 0.9, side: THREE.DoubleSide })} geometry={geo("sail", () => { const s = new THREE.Shape(); s.moveTo(-0.5, -0.6); s.lineTo(0.75, -0.6); s.lineTo(-0.5, 0.75); return new THREE.ShapeGeometry(s); })} />
      <group position={[0.12, 0.14, 0.1]} scale={0.66}><Pair f={f} contact={false} a={{ smile: mix(-0.4, 1, t), open: 0.6 * wave, brow: 0.6, pupil: [0.6, 0], handL: [0.75, 0.6 * wave, 0.2], handR: [-0.7, 0.7 * wave, 0.2] }} /></group></group></>);
};
/* 16 — hardly anyone noticed */
const Notice: S = ({ f }) => {
  const a = A("notice") - 3, z = Z("notice") + 3, t = (f - a) / (z - a); const day = (f - a) / 15; const night = Math.sin(day * Math.PI) < -0.1; const sun = (day % 1); const bored: LetPose = { lid: 0.52, smile: -0.15, pupil: [Math.sin(f / 22) * 0.6, 0.2], brow: -0.4, lean: 0.05 };
  return (<><Cam p={[mix(0.9, -0.5, t), 2.3, mix(10.4, 9.0, t)]} t={[0, 1.9, 0]} fov={34} /><Day f={f * 2.5} mood={night ? 1 : 0} size={4.5} /><Island s={1.3} f={f} p={[0, -0.25, -0.7]} hut={false} />
    <Glow p={[mix(-5, 5, sun), 4.2 + Math.sin(sun * Math.PI) * 4, -15]} s={night ? 3 : 6} c={night ? "#dfe8ff" : "#fff0b0"} o={0.95} /><Ball m={night ? mat("#f4f7ff", { e: "#dfe8ff", ei: 1.4 }) : mat("#ffe27a", { e: "#ffc21a", ei: 2 })} sh={false} position={[mix(-5, 5, sun), 4.2 + Math.sin(sun * Math.PI) * 4, -15.5]} scale={0.7} />
    <group position={[-0.32, 0.38, 0.45]}><Pair f={f} s={1.02} a={{ ...bored, handR: [-0.36, 0.02, 0.42] }} i={{ ...bored, lean: -0.12, handL: [0.5, -0.4, 0.2] }} />
      <Tube pts={[[-0.25, 1.75, 0.25], [0.1, 1.55, 0.3], [0.5, 1.8, 0.2]]} rad={0.012} m={mat("#ffffff", { o: 0.8 })} /><Tube pts={[[-0.3, 1.5, 0.28], [0.1, 1.32, 0.3], [0.44, 1.5, 0.22]]} rad={0.012} m={mat("#ffffff", { o: 0.8 })} /><Tube pts={[[0.1, 1.55, 0.3], [0.1, 1.05, 0.34]]} rad={0.009} m={mat("#ffffff", { o: 0.8 })} /><Ball m={mat("#1a1330")} position={[0.1, 1.0 + wob(f, 0.6, 0.06), 0.34]} scale={0.06} /></group>
    <Goat f={f} p={[1.45, 0.32, 0.9]} s={0.72} r={[0, -2.5, 0]} pose={{ chew: f * 0.5, yaw: 0 }} /></>);
};
/* 17 — then came ChatGPT */
const Boom: S = ({ f }) => {
  const a = A("gpt") - 3, k = W("gpt", 2) - 1; const y = f < k ? mix(6.4, 1.6, ei(f, a - 2, k)) : 1.6 + wob(f, 0.9, 0.06); const open = sp(f, k, 0.5);
  return (<><Cam p={[shk(f, k, 0.3), 2.6 + shk(f, k, 0.3, 14, "b"), mix(8.8, 10.2, open)]} t={[0, mix(2.4, 2.35, open), 0]} fov={34} roll={shk(f, k, 0.05, 12, "ro")} /><Day f={f * 1.5} size={6} a={1 + open} /><group position={[0, 0, 0]}><Island f={f} s={0.95} hut={false} /></group>
    {f >= k ? <Rays f={f * 3} o={0.4} y={3} z={-5} c="#9fe6ff" /> : null}
    <group position={[0, y + 1.9, -0.9]} rotation={[0.02, wob(f, 0.4, 0.1), f < k ? 0.25 : 0]} scale={mix(0.9, 1.15, open)}><RBox s={[3.0, 1.75, 0.5]} rad={0.24} m={mat("#ffffff", { r: 0.3 })} /><mesh geometry={geo("tail3", () => { const s = new THREE.Shape(); s.moveTo(-0.35, 0); s.lineTo(0.35, 0); s.lineTo(-0.25, -0.75); return new THREE.ExtrudeGeometry(s, { depth: 0.36, bevelSize: 0.05, bevelThickness: 0.05 }); })} material={mat("#ffffff", { r: 0.3 })} position={[-0.6, -0.8, -0.2]} />{[-0.75, 0, 0.75].map((x, i) => <Ball key={x} m={mat(P.blue, { e: P.blue, ei: 0.6 })} position={[x, 0.02 + Math.max(0, Math.sin(f / 3.4 - i * 0.9)) * 0.22, 0.32]} scale={0.24} />)}</group>
    <group position={[0, 0.42 + (f >= k ? Math.max(0, Math.sin((f - k) / 11 * Math.PI)) * Math.exp(-(f - k) / 14) * 1.2 : 0), 1.25]}><Pair f={f} s={0.82} a={{ brow: 1, pupilS: f < k ? 1 : 0.6, pupil: [0, -0.8], open: f < k ? 0.1 : 0.9, smile: 0.2, eyeS: f < k ? 1 : 1.2, handL: [0.8, f < k ? -0.3 : 0.7, 0.2], handR: [-0.8, f < k ? -0.3 : 0.7, 0.2] }} /></group>
    <Splash f={f} at={k} p={[0, 0.4, 0]} n={26} v={8} s={0.26} c="#ffe3a0" /></>);
};
/* 18 — the stampede, then the mountain of money */
const Rush: S = ({ f }) => {
  const a = A("m80a") - 3, m = A("m80") - 3, n = W("m80", 4), z = Z("m80") + 3;
  if (f < m) { const t = (f - a) / (m - a); return (<><Cam p={[mix(-0.6, 0.8, t), mix(1.5, 2.3, t), mix(12.4, 10.6, t)]} t={[0, 2.1, 0]} fov={36} roll={wob(f, 2, 0.012)} /><Day f={f} size={8} /><Queue f={f} n={15} walk={0.95} at={(i) => { const row = Math.floor(i / 3), col = i % 3; const zz = 4.6 - row * 2.5 + ((f - a) * 0.045), x = (col - 1) * 1.65 + (row % 2 ? 0.75 : 0) + rnd(`qx${i}`) * 0.3; return { p: [x, 0.05 + waveAt(x, zz + 4, f), zz], turn: wob(f, 1, 0.15, i), s: 0.95, pose: { lean: wob(f, 2.4, 0.08, i), leanX: 0.12, mouth: "o" } }; }} /></>); }
  const g = eo(f, m, n + 16), h = mix(0.7, 2.5, g);
  return (<><Cam p={[mix(-1.0, 0.8, eo(f, m, z)) + shk(f, n, 0.16), mix(2.8, 3.7, g) + shk(f, n, 0.16, 12, "m"), mix(10.6, 13.2, g)]} t={[0, mix(2.1, 2.9, g), 0]} fov={34} /><Day f={f} size={7} at={[0, 2, 0]} /><Rays f={f * 1.5} o={0.28} y={3.4} z={-9} /><Island f={f} s={1.0} palms hut={false} /><Heap n={330} r={2.05} h={h} k={g} p={[0, 0.32, 0.1]} s={0.5} />
    <group position={[0, 0.25 + h * 0.93, 0.25]}><Pair f={f} s={0.82} a={{ ...joy, shades: f > n, handL: [0.8, 0.85 + wob(f, 2.4, 0.1), 0.2], handR: [-0.8, 0.85 + wob(f, 2.4, 0.1, 1), 0.2], hop: Math.abs(Math.sin(f / 5)) * 0.12 }} /></group><Rain f={f} n={50} c={[0, 0, 0]} r={2.6} h={10} y0={0} s={0.42} />
    <group position={[-1.75, 0.35, 1.6]}><Toy look={ISLANDER} f={f} s={0.6} pose={{ turn: 0.4, open: 0.85, brow: 1, pupil: [0.5, -0.8], pupilS: 0.7, pitch: -0.2, handL: [0.6, 0.6, 0.3], handR: [-0.6, 0.6, 0.3] }}><Hat y={1.95} /></Toy></group><Goat f={f} p={[1.75, 0.32, 1.7]} s={0.55} r={[0, Math.PI - 0.4, 0]} pose={{ chew: f * 0.6 }}><Coin p={[0.42, -0.2, 0]} r={[0, 1.2, 0]} s={0.42} /></Goat></>);
};
/* 19 — five thousand for every person */
const Per: S = ({ f }) => {
  const a = A("per") - 3, k = W("per", 2) - 2, z = Z("per") + 3; const L: Look[] = [ISLANDER, CROWD[7], CROWD[0], CROWD[3], { ...CROWD[4], skin: "#8d5a3b", hairC: "#1c1416" }, { ...CROWD[5], skin: "#7a4d33" }, { ...CROWD[2], skin: "#9c6644" }];
  return (<><Cam p={[mix(-1.1, 0.7, eo(f, a, z)), mix(2.7, 3.2, eo(f, a, z)), mix(9.4, 11.4, eo(f, a, z))]} t={[0, 1.8, 0]} fov={34} /><Day f={f} size={6} /><Island s={1.5} f={f} p={[0, -0.32, -1]} />
    {L.map((l, i) => { const row = i < 3 ? 0 : 1, n = row ? 4 : 3, c = row ? i - 3 : i; const x = (c - (n - 1) / 2) * (row ? 1.02 : 1.2); const u = sp(f, k + i * 3, 0.5, 1.1); const zz = row ? -0.35 : 1.35, y = row ? 0.42 : 0.2; return <group key={i} position={[x, y, zz]}><Toy look={l} f={f} seed={i} s={0.74} p={[0, 0, 0]} pose={{ smile: 1, open: 0.55 * cl(u), brow: 0.6 * cl(u), pupil: [0.2, 0.3], hop: Math.abs(Math.sin(f / 4.5 + i)) * 0.12 * cl(u), handL: [0.45, 0.12, 0.62], handR: [-0.45, 0.12, 0.62] }}>{l === ISLANDER ? <Hat y={1.95} /> : null}</Toy><group position={[0, mix(7, 0, cl(u, 0, 1.04)), 0]}>{u > 0.01 ? Array.from({ length: 5 }).map((_, q) => <M key={q} g={coinG()} m={goldMat()} position={[rnd(`p${i}${q}`) * 0.05, 0.84 + q * 0.085 + Math.abs(Math.sin(f / 4.5 + i)) * 0.09, 0.5]} scale={0.5} />) : null}</group></group>; })}<Goat f={f} p={[1.55, 0.15, 2.3]} s={0.5} r={[0, 3.6, 0]} pose={{ chew: f * 0.6 }} /></>);
};
/* 20 — the new name: A is out, S is in */
const Stage3: React.FC<{ f: number; c?: string }> = ({ c = "#123a9a" }) => (<><Floor c="#3a2416" r={0.35} m={0.1} />{Array.from({ length: 15 }).map((_, i) => <M key={i} g={cyl(0.42, 0.42, 9, 20)} m={mat(i % 2 ? c : "#0d2c78", { r: 0.75 })} position={[-5.6 + i * 0.8, 4.4, -3.3]} />)}<RBox s={[7, 0.5, 4.4]} rad={0.06} m={mat("#0f2350", { r: 0.5 })} position={[0, 0.0, 0]} /></>);
const Pres: S = ({ f }) => {
  const a = A("sept") - 3, b = A("pres") - 2, k = W("pres", 4) - 1, z = A("super") - 3; const yank = ei(f, k - 5, k + 8), drop = sp(f, k + 5, 0.45, 1.1); const t = eo(f, a, z); const st = f >= b;
  return (<><Stage bg="#050b1e" fog={[14, 32]} env={0.55} /><Cam p={[mix(-1.5, 0.35, t) + shk(f, k + 8, 0.12), 2.6 + shk(f, k + 8, 0.12, 12, "p"), mix(9.4, 8.6, t)]} t={[0, 1.95, 0]} fov={34} /><Rig at={[0, 1.6, 0]} from={[-1.5, 8, 5]} size={5} key_={3.6} rimC="#ff4a4a" rimC2="#3f8bff" /><Stage3 f={f} /><Beam p={[0.2, 5, -0.4]} h={9} r0={0.2} r1={2.1} c="#fff0cf" o={0.24} />
    {f < k + 14 ? [0, 1, 2, 3, 4, 5].map((i) => { const u = (f - a + i * 5) % 26; return u >= 0 && u < 5 ? <Glow key={i} p={[[-1.45, 1.3, -0.5, 1.5, -1.55, 0.1][i], [3.35, 3.0, 3.5, 2.4, 2.5, 3.3][i], 1.6]} s={2.2 * Math.sin((u + 0.6) / 5.6 * Math.PI)} c="#fff" o={0.85} /> : null; }) : null}
    {[-2.5, 2.5].map((x) => <group key={x} position={[x, 0.25, -1.6]}><M g={cyl(0.04, 0.04, 4, 10)} m={goldMat()} position={[0, 2, 0]} /><RBox s={[0.85, 1.5, 0.06]} rad={0.02} m={mat("#f7f9ff", { r: 0.8 })} position={[0.42 * Math.sign(-x), 3.1, 0]} />{[0, 1, 2, 3].map((i) => <RBox key={i} s={[0.86, 0.17, 0.07]} rad={0.01} m={mat("#e0243a", { r: 0.8 })} position={[0.42 * Math.sign(-x), 2.48 + i * 0.4, 0]} />)}<RBox s={[0.42, 0.62, 0.08]} rad={0.01} m={mat("#1a3a9a", { r: 0.8 })} position={[0.21 * Math.sign(-x), 3.54, 0]} /></group>)}
    <group position={[0, 0.25, 1.35]}><RBox s={[1.35, 1.1, 0.6]} rad={0.07} m={mat("#6b3d1c", { r: 0.4 })} position={[0, 0.5, 0]} /><RBox s={[1.55, 0.14, 0.78]} rad={0.05} m={mat("#8a5628", { r: 0.35 })} position={[0, 1.08, 0]} /><Label3 t="NEW NAME" w={1.15} h={0.36} p={[0, 0.58, 0.31]} fg="#ffd45e" fs={0.75} />{[-0.22, 0.22].map((x) => <group key={x}><Tube pts={[[x, 1.12, 0], [x * 0.9, 1.3, -0.05], [x * 0.6, 1.44, -0.12]]} rad={0.018} m={mat("#0c1020")} /><Ball m={mat("#0c1020", { r: 0.7 })} position={[x * 0.6, 1.47, -0.13]} scale={0.07} /></group>)}</group>
    <group position={[-0.72 - yank * 5.5, 0.25 + 1.0 + yank * 0.7, 0]} rotation={[0, 0, yank * 1.6]}><Letter ch="A" f={f} s={1.12} contact={false} pose={{ smile: st ? -0.2 : 1, open: yank > 0.02 ? 0.95 : 0.2, brow: st ? 0.9 : 0.4, browAng: st ? -0.6 : 0, pupil: [st ? 0.2 : 0.3, 0], pupilS: st ? 0.7 : 1, handL: [0.8, yank > 0.02 ? 0.7 : -0.2, 0.3], handR: [-0.8, yank > 0.02 ? 0.7 : -0.2, 0.3] }} /></group>
    <Letter ch="I" f={f} p={[0.72, 1.25, 0]} s={1.12} contact={false} pose={{ smile: 0.1, open: yank > 0.02 ? 0.8 : 0.1, brow: 0.8, browAng: -0.6, pupil: [f < k + 6 ? -0.9 : -0.8, f < k + 6 ? 0 : -0.3], pupilS: 0.75 }} /><RBox s={[3.4, 1.0, 1.3]} rad={0.08} m={mat("#1d3f8f", { r: 0.4 })} position={[0, 0.75, -0.1]} />
    {f >= k + 4 ? <Letter ch="S" f={f} p={[-0.72, mix(8, 1.25, cl(drop, 0, 1.05)), 0]} s={1.12} contact={false} m={silver()} side={silverSide()} pose={{ shades: true, smile: 0.9, handR: [-0.75, -0.1, 0.35] }} /> : null}<Splash f={f} at={k + 10} p={[-0.72, 1.3, 0.4]} c="#dfe8ff" v={4} /></>);
};
const Super: S = ({ f }) => {
  const a = A("super") - 3, s = W("super", 2) - 2; const u = sp(f, s, 0.5, 1.2);
  return (<><Stage bg="#0a1236" fog={[14, 34]} /><Cam p={[mix(0.8, -0.3, eo(f, a, Z("super"))), 1.5, mix(9.4, 8.0, eo(f, a, Z("super")))]} t={[0, 1.8, 0]} fov={34} roll={mix(0.06, -0.03, eo(f, a, Z("super")))} /><Rig at={[0, 1.2, 0]} size={4} rim={5} rimC="#a9d0ff" rimC2="#ff4a6a" /><Floor c="#1a2c6a" r={0.3} m={0.3} /><Rays f={f * 4} c="#8fc4ff" o={0.35} y={1.8} />
    <Pair f={f} l="S" r="I" gap={0.66} s={1.12 + 0.08 * u} m={silver()} side={silverSide()} a={{ shades: true, smile: 1, open: 0.25 * u, handR: [-0.45, -0.1, 0.4], handL: [0.65, 0.2, 0.3], lean: wob(f, 0.7, 0.04) }} i={{ shades: true, smile: 1, handL: [0.55, 0.55 + 0.2 * u, 0.3], handR: [-0.45, -0.1, 0.4], lean: wob(f, 0.7, 0.04) }} />{f >= s && f < s + 12 ? <Glow p={[0.5, 1.9, 1.2]} s={[2.6 * Math.sin((f - s) / 12 * Math.PI), 0.5]} c="#fff" o={0.9} /> : null}
    {[-1, 1].map((d) => <mesh key={d} geometry={geo("cape", () => new THREE.PlaneGeometry(1.1, 1.5, 6, 8))} material={mat("#d9222e", { r: 0.8, side: THREE.DoubleSide })} position={[d * 0.62, 0.95, -0.42]} rotation={[0.3 + wob(f, 1.4, 0.08), 0, d * 0.1]} />)}</>);
};
/* 21 — guess who */
const Guess: S = ({ f }) => { const a = A("guess") - 3; return <Fly f={f} a={a} from={[24, -63]} to={[50, 12]} pin={[46.1, 14.9]} hi="SVN" len={26} z1={4.6}><group position={[0, 0.12, 0]} rotation={[-1.2, 0, 0]} scale={0.3 * sp(f, a + 24, 0.5)}><Pair f={f} l="S" r="I" m={silver()} side={silverSide()} contact={false} a={{ shades: true, smile: 1, handR: [-0.8, 0.6, 0.2], handL: [0.7, 0.6, 0.2] }} /></group></Fly>; };
/* 22 — Slovenia: Alps, a lake with a little church, one very surprised local */
const Alps: React.FC<{ f: number }> = ({ f }) => (<><Stage bg="#7cc4ff" fog={[22, 56]} env={0.8} /><Sky top="#0e3aa8" mid="#3d92ff" low="#c2ebff" stars={0} /><Rig at={[0, 1.4, 0]} from={[-4, 7, 6]} size={6} key_={3.4} keyC="#fff3da" rim={2} amb={0.5} />
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 80]} /><meshStandardMaterial color="#35b85a" roughness={1} /></mesh>
  {[[-6, -15, 7.5, 4.6], [0.6, -19, 10.5, 6], [6.8, -15, 8, 4.8], [-12, -18, 9, 6], [13, -18, 9.5, 6]].map(([x, z, h, r], i) => <group key={i} position={[x, 0, z]}><M g={geo("mt", () => new THREE.ConeGeometry(1, 1, 7))} m={mat("#5673b4", { r: 1, flat: true })} position={[0, h / 2, 0]} scale={[r, h, r]} rotation={[0, i, 0]} /><M g={geo("mt", () => new THREE.ConeGeometry(1, 1, 7))} m={mat("#ffffff", { r: 0.9, flat: true, e: "#9ab8f0", ei: 0.2 })} position={[0, h * 0.815, 0]} scale={[r * 0.4, h * 0.4, r * 0.4]} rotation={[0, i, 0]} /></group>)}
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -5.4]} scale={[5.2, 2.7, 1]}><circleGeometry args={[1, 60]} /><meshStandardMaterial color="#1f8bff" roughness={0.15} metalness={0.2} emissive="#0a3f9a" emissiveIntensity={0.4} /></mesh>
  <group position={[0.2, 0.02, -5.6]}><Ball m={mat("#2a9a4a", { r: 1 })} scale={[1.25, 0.3, 0.7]} /><RBox s={[0.8, 0.5, 0.42]} rad={0.03} m={mat("#fff8ea", { r: 0.8 })} position={[0.12, 0.5, 0]} /><M g={geo("rf", () => { const q = new THREE.ConeGeometry(0.62, 0.35, 4); q.rotateY(Math.PI / 4); return q; })} m={mat("#c8402a")} position={[0.12, 0.92, 0]} scale={[1, 1, 0.6]} /><RBox s={[0.26, 1.15, 0.26]} rad={0.02} m={mat("#fff8ea", { r: 0.8 })} position={[-0.42, 0.75, 0]} /><M g={geo("spire", () => new THREE.ConeGeometry(0.22, 0.75, 4))} m={mat("#3a4a78")} position={[-0.42, 1.68, 0]} rotation={[0, Math.PI / 4, 0]} /></group>
  {Array.from({ length: 16 }).map((_, i) => { const sd = i % 2 ? 1 : -1; const x = sd * (3.4 + rnd(`tx${i}`) * 3.4), z = -8 + rnd(`tz${i}`) * 9; return <group key={i} position={[x, 0, z]} scale={0.8 + rnd(`ts${i}`) * 0.6}><M g={cyl(0.1, 0.12, 0.5, 8)} m={mat("#6b3d1c")} position={[0, 0.25, 0]} />{[0, 1, 2].map((q) => <M key={q} g={geo("fir", () => new THREE.ConeGeometry(0.62, 1, 9))} m={mat("#12804a", { r: 1, flat: true })} position={[0, 0.85 + q * 0.5, 0]} scale={1 - q * 0.24} />)}</group>; })}
  <Cloud p={[-4 + f * 0.004, 9.6, -18]} s={1.4} /><Cloud p={[4.6 + f * 0.004, 12.4, -20]} s={1.7} /></>);
const LOCAL: Look = { skin: "#f4bd97", hair: "quiff", hairC: "#8a5a2c", top: "#e03a3a", shirt: "#ffffff", suit: true, pants: "#2a4a34", h: 1 };
const Slo: S = ({ f }) => {
  const a = A("slo") - 3; const u = sp(f, a, 0.5, 1.1);
  return (<><Cam p={[mix(-1.0, 0.1, eo(f, a, a + 34)), mix(1.8, 2.4, u), mix(11.6, 10.4, eo(f, a, a + 34))]} t={[0, 2.1, 0]} fov={34} /><Alps f={f} /><Toy look={LOCAL} f={f} p={[0.0, 0, 1.3]} s={0.86} pose={{ open: 0.8, smile: 0.4, brow: 1, pupilS: 0.7, eyeS: 1.12, hop: Math.max(0, Math.sin((f - a) / 9 * Math.PI)) * 0.35 * Math.exp(-(f - a) / 14), handL: [0.62, 0.7, 0.3], handR: [-0.62, 0.7, 0.3] }} />
    <group position={[-1.35, mix(6, 0, cl(u, 0, 1.05)), 0]}><Letter ch="S" f={f} s={1.05} m={silver()} side={silverSide()} pose={{ shades: true, smile: 1, handR: [-0.8, 0.6, 0.2] }} /></group><group position={[1.35, mix(8, 0, cl(sp(f, a + 4, 0.5, 1.1), 0, 1.05)), 0]}><Letter ch="I" f={f} s={1.05} m={silver()} side={silverSide()} pose={{ shades: true, smile: 1, handL: [0.7, 0.6, 0.2] }} /></group><Splash f={f} at={a + 6} p={[-1.35, 0, 0.3]} c="#8fe0a0" v={4} /><Splash f={f} at={a + 10} p={[1.35, 0, 0.3]} c="#8fe0a0" v={4} /></>);
};
/* 23 — everyone leaves the island */
const Ran: S = ({ f }) => {
  const a = A("ran") - 3, z = Z("ran") + 4, t = (f - a) / (z - a);
  return (<><Cam p={[mix(-1.4, 0.3, t), 3.1, mix(11, 11.8, t)]} t={[0.4, 1.95, 0]} fov={34} /><Day f={f * 1.4} size={7} a={1.4} /><group position={[-1.35, 0, -0.6]}><Island s={0.72} f={f} /><Sit f={f} p={[0, 0.3, 0.5]} s={0.58} pose={{ yaw: 0.8, open: 0.8, smile: -0.4, brow: 1, pupil: [0.7, 0], handL: [0.8, 0.35, 0.4] }} /></group>
    <Queue f={f} n={9} walk={1.15} at={(i) => { const x = -1.6 + ((i * 1.05 + (f - a) * 0.13) % 8.5), zz = 1.3 + (i % 3) * 0.95; return { p: [x, 0.05 + waveAt(x, zz + 4, f) * 1.4, zz], turn: 1.25, s: 0.72, pose: { leanX: 0.3, eye: "o", mouth: "o" } }; }} /></>);
};
/* 24 — 200,000 to almost 500,000 */
const Jump: S = ({ f }) => {
  const a = A("jump") - 3, z = Z("jump") + 3, t = eo(f, a, z); const g = eo(f, W("jump", 4), W("jump", 7) + 8);
  return (<><Cam p={[mix(1.2, -0.6, t), mix(2.4, 3.6, t), mix(9.6, 12.2, t)]} t={[0, mix(2.1, 2.5, t), 0]} fov={34} /><Alps f={f} />
    <group position={[0, 0, -0.6]}><RBox s={[3.2, mix(0.3, 1.7, g), 1.3]} rad={0.08} m={mat("#dfe8fa", { r: 0.35 })} position={[0, mix(0.15, 0.85, g), 0]} /><group position={[0, mix(0.3, 1.7, g), 0.1]}><Pair f={f} l="S" r="I" s={0.92} gap={0.7} m={silver()} side={silverSide()} a={{ shades: true, smile: 1, open: 0.5, handR: [-0.8, 0.8 + wob(f, 2, 0.1), 0.2], handL: [0.75, 0.8 + wob(f, 2, 0.1), 0.2], hop: Math.abs(Math.sin(f / 5)) * 0.1 }} /></group></group>
    {Array.from({ length: 12 }).map((_, i) => { const u = eo(f, a + i * 5, a + 13 + i * 5); const sd = i % 2 ? 1 : -1, row = Math.floor(i / 4), x = sd * (0.6 + (Math.floor(i / 2) % 2) * 1.15) + (row % 2) * 0.3, zz = 0.9 + row * 0.95; return u > 0.01 ? <Robot key={i} b={BOTS[i % 6]} f={f + i * 9} p={[mix(sd * 6, x, u), 0, zz]} s={0.52} pose={{ turn: sd * -0.5 * (1 - u) + (Math.PI + sd * -0.3) * (i % 3 ? u : 0), walk: u < 1 ? f * 1.1 : 0, hop: u >= 1 ? Math.abs(Math.sin(f / 4 + i)) * 0.18 : 0, eye: "$", handL: [0.6, 1.0, 0.3], handR: [-0.6, 1.0, 0.3] }} /> : null; })}</>);
};
/* 25 — is the island finished? */
const Over: S = ({ f }) => {
  const a = A("over") - 3, n = A("no") - 2; const no = f >= n; const t = eo(f, a, n); const up = sp(f, n, 0.5, 1.2);
  return (<><Cam p={[mix(0.9, 0.0, t) + shk(f, n, 0.08), mix(2.9, 2.2, t), no ? mix(9.6, 8.4, cl(up)) : mix(12, 9.6, t)]} t={[0, 1.95, 0.2]} fov={34} /><Day f={f} mood={no ? 0 : 1} size={5} a={no ? 1 : 1.3} /><Island s={1.3} f={f} p={[0, -0.25, -0.7]} />
    <group position={[0.1, 0.4, 0.55]}><Pair f={f} s={0.98} gap={0.6} a={no ? { smile: 1, open: 0.6, brow: 0.3, browAng: 0.6, handR: [-0.55, -0.05, 0.42], handL: [0.6, 0.0, 0.4], hop: 0.2 * Math.max(0, Math.sin((f - n) / 8 * Math.PI)) } : { ...sad, pupil: [0.3, 0.1], shiver: 0.6 }} /></group>
    <Goat f={f} p={[1.55, 0.3, 0.9]} s={0.72} r={[0, Math.PI + 0.6, 0]} pose={{ chew: no ? f * 0.6 : 0, lid: no ? 0.1 : 0.5 }} /><Toy look={ISLANDER} f={f} p={[-1.5, 0.35, 0.5]} s={0.72} pose={no ? { smile: 1, open: 0.5, handL: [0.55, 0.9, 0.3], turn: 0.3 } : { smile: -0.8, brow: 0.8, browAng: -0.8, pupil: [0.4, 0.4], pitch: 0.1, turn: 0.3 }}><Hat y={1.95} /></Toy>
    {no ? <Glow p={[0, 2, -3]} s={9} c={P.gold} o={0.4} /> : <Many g={geo("drop", () => new THREE.CylinderGeometry(0.008, 0.008, 0.4, 4))} m={mat("#a9ccff", { e: "#6aa0ff", ei: 0.6, o: 0.7 })} sh={false} items={Array.from({ length: 110 }).map((_, i) => { const u = (f / 13 + rnd(`dr${i}`)) % 1; return { p: [mix(-3, 3, rnd(`dx${i}`)), mix(7, 0.2, u), mix(-2, 4, rnd(`dz${i}`))] as V3 }; })} />}</>);
};
/* 26 — the crash: a slide made of the falling line */
const CP: V3[] = [[-3.0, 0.5, 0], [-2.5, 0.6, 0], [-2.1, 1.2, 0], [-1.75, 3.2, 0], [-1.4, 3.85, 0], [-1.05, 3.5, 0], [-0.55, 2.3, 0], [0.1, 1.25, 0], [0.9, 0.72, 0], [1.6, 0.55, 0], [2.6, 0.5, 0]];
const curve = new THREE.CatmullRomCurve3(CP.map((v) => new THREE.Vector3(...v)));
const Crash: S = ({ f }) => {
  const a = A("crash") - 2, d = A("down") - 2, z = A("lost") - 3; const t = (f - a) / (z - a); const draw = eo(f, a - 4, a + 8);
  const ride = (o: number) => { const u = cl(mix(0.36, 0.86 - o * 0.006, Math.pow(cl((f - a - 4 - o) / (d + 16 - a - 4)), 1.7))); const p = curve.getPointAt(u), q = curve.getTangentAt(u); return { p: [p.x, p.y + 0.12, p.z] as V3, r: Math.atan2(q.y, q.x) }; };
  const n = Math.max(3, Math.round(draw * 60)); const pts = Array.from({ length: n }).map((_, i) => { const p = curve.getPointAt(i / 60); return [p.x, p.y, p.z] as V3; });
  return (<><Stage bg="#070c22" fog={[16, 36]} /><Cam p={[mix(-0.9, 0.7, eo(f, a, z)) + shk(f, d + 14, 0.14), mix(3.4, 2.6, t) + shk(f, d + 14, 0.14, 12, "c"), mix(12, 11.4, t)]} t={[0, 2.5, 0]} fov={34} /><Rig at={[0, 2, 0]} size={6} rimC="#ff3b3b" /><Floor c="#121c44" r={0.35} m={0.2} />
    {Array.from({ length: 7 }).map((_, i) => <RBox key={i} s={[6.4, 0.02, 0.02]} rad={0.006} m={mat("#2a4aa0", { e: "#2a4aa0", ei: 0.5 })} position={[0, 0.4 + i * 0.75, -0.6]} />)}
    <Tube pts={pts} rad={0.14} seg={90} m={mat("#ff3b3b", { r: 0.25, cc: 1, e: "#8a0a14", ei: 0.7 })} /><Glow p={[-1.2, 4.7, -0.5]} s={2.6} c="#ff3b3b" o={0.4} />
    {[["I", 0], ["S", 7]].map(([c, o]) => { const r = ride(o as number); return <group key={c} position={r.p} rotation={[0, 0, r.r * 0.75]}><Letter ch={c as string} f={f} s={0.62} contact={false} m={silver()} side={silverSide()} pose={{ open: 0.95, smile: -0.2, brow: 1, browAng: -0.7, pupilS: 0.65, eyeS: 1.15, handL: [0.7, 0.85, 0.2], handR: [-0.7, 0.85, 0.2] }} /></group>; })}
    {[1, 2, 3, 4].map((b, i) => { const r = ride(12 + i * 4); return <group key={b} position={r.p} rotation={[0, 0, r.r * 0.8]}><Robot b={BOTS[b]} f={f} s={0.4} contact={false} pose={{ eye: "x", mouth: "o", handL: [0.7, 0.9, 0.2], handR: [-0.7, 0.9, 0.2] }} /></group>; })}</>);
};
/* 27 — one country lost two letters */
const Lost: S = ({ f }) => {
  const a = A("lost") - 3, z = A("lucky") - 3; const t = eo(f, a, z);
  return (<><Cam p={[mix(0.7, -0.5, t), 2.4, mix(10.6, 11.4, t)]} t={[-0.1, 1.95, 0]} fov={34} /><Rig at={[0, 1.4, 0]} size={4.6} rimC="#ff3fa0" rimC2="#35a8ff" /><DJset f={f} k={1} />
    <group position={[mix(-0.55, -1.5, t), 0, 1.8]} scale={0.6}><Letter ch="A" f={f} p={[-0.55, 0, 0]} pose={{ turn: -0.9, walk: f * 0.3, smile: 0.2, handL: [0.7, 0.8 + wob(f, 2.4, 0.15), 0.2] }} /><Letter ch="I" f={f} p={[0.5, 0, 0]} pose={{ turn: -0.9, walk: f * 0.3 + 2, smile: 0.2, handL: [0.6, 0.8 + wob(f, 2.4, 0.15, 1), 0.2] }} /></group></>);
};
/* 28 — lucky, and back to the first frame */
const Lucky: S = ({ f }) => {
  const a = A("lucky") - 3, k = W("lucky", 4) - 1, l = A("loop") - 2; const back = ez(f, l - 6, LE - 1); const jump = (o: number) => Math.abs(Math.sin(f / 4.6 + o)) * 0.22 * (1 - back);
  const bp: V3 = [-0.35, mix(-9, BY, eo(f, l - 8, LE - 5)), -4.6]; const cy = mix(3.35, 1.05, ei(LE, LE - 6, LE + 7)); const hand: V3 = [1.25, mix(9.5, cy + 1.02, back), -0.2];
  return (<><Cam p={[mix(mix(-1.2, 0.8, eo(f, a, l)), HOOK_C0[0], back), mix(2.6, HOOK_C0[1], back), mix(mix(10.2, 11, eo(f, a, l)), HOOK_C0[2], back)]} t={[0, mix(2.0, HOOK_T[1], back), mix(0.3, 0, back)]} fov={34} /><Day f={f} size={7} /><Island f={f} />
    <Sit f={f} p={[-0.8, 0.42, 0.75]} s={0.72} coconut={back < 0.4} hop={jump(1) * 0.5} pose={{ smile: mix(1, 0.1, back), open: 0.4, brow: mix(0.3, 1, back), yaw: 0.45 * back, pupil: [0.8 * back, -0.5 * back], handL: [0.42, 0.18, 0.6] }} />
    <group position={[0.95, 0.42 + jump(0), mix(0.55, 0.2, back)]} scale={Math.max(0.001, 1 - ei(f, l + 2, l + 12))}><Pair f={f} s={0.86} gap={0.58} a={{ ...joy, lean: -0.1, handL: [0.55, 0.1, 0.4], handR: [-0.8, 0.8, 0.2] }} i={{ ...joy, lean: 0.12, handR: [-0.5, 0.1, 0.4], handL: [0.7, 0.8, 0.2] }} /></group>
    <Goat f={f} p={[0.05, 0.42 + jump(2), 1.75]} s={0.66} r={[0, -0.5, 0]} pose={{ chew: f * 0.6 * (1 - back) }} />
    {f > k ? <Rain f={f} n={Math.round(30 * (1 - back)) + 1} c={[0, 0, 0]} r={2.4} h={9} y0={0.3} s={0.36} /> : null}
    {f > l - 7 ? <Robot f={f} p={bp} s={BIG} contact={false} legs={false} pose={{ look: [0.35, -0.8], pitch: 0.16, eye: "$", leanX: 0.12, handL: toBot(hand, [bp[0], bp[1] - 0.45 * BIG, bp[2]], BIG), handR: [-0.95, -0.2, 0.5] }} /> : null}{f > l - 6 ? <Coin p={[1.2, mix(8.4, cy, back), 0.75]} r={[0.1, 0.12, 0]} s={1.62} /> : null}</>);
};

/* 29 — the opening again, now with the answer behind it */
const Again: S = ({ f }) => <HookShot f={f - LE} o={LE} />;
/* 30 — not buying robots: the customer says no to the bucket machine */
const NoBots: S = ({ f }) => {
  const a = A("end1") - 3, k = W("end1", 3) + 4; const d = Math.max(0, f - k) / 30; const fall = (v: V3, i: number): V3 => [v[0] + d * (i % 2 ? 1.8 : -1.5) * (0.4 + i * 0.15), Math.max(0.62, v[1] + d * 1.6 - d * d * 9), v[2] + d * 0.6];
  return (<><Cam p={[mix(0.9, 0.2, eo(f, a, a + 32)), 2.0 + shk(f, k + 6, 0.06), mix(9.2, 8.4, eo(f, a, a + 32))]} t={[0, 1.6, 0.2]} fov={34} roll={-0.02} /><Day f={f} size={4} /><Island s={1.25} f={f} p={[0, -0.2, -0.6]} hut={false} />
    <Robot b={BOTS[0]} f={f} p={[-0.7, 0.42, 0.2]} s={1.02} pose={{ turn: 0.35, yaw: Math.sin((f - a) * 0.42) * 0.5, eye: "-", mouth: "flat", look: [0.4, 0], handL: [0.6, 0.55, 0.55], handR: [-0.62, -0.1, 0.35] }} />
    <group position={fall([0.8, 1.05, 0.4], 1)} rotation={[0, 0, d * 5]}><M g={cyl(0.42, 0.34, 0.75, 32)} m={mat("#8fa8d6", { r: 0.35, m: 0.5 })} /><RBox s={[0.3, 0.2, 0.03]} rad={0.01} m={mat(P.red)} position={[0, 0.02, 0.4]} /></group>
    <group position={fall([0.8, 1.72, 0.4], 2)} rotation={[0, 0, -d * 7]}><Ball m={mat("#7a4a24", { r: 0.9 })} scale={0.33} />{[-0.12, 0.12].map((x) => <Ball key={x} m={mat(P.white)} position={[x, 0.05, 0.29]} scale={0.085} />)}{[-0.12, 0.12].map((x) => <Ball key={x + 9} m={mat("#101010")} position={[x, 0.05, 0.36]} scale={0.04} />)}<Tube pts={[[0, 0.3, 0], [0.05, 0.5, 0], [-0.05, 0.62, 0]]} rad={0.02} m={mat("#7f8fae")} /></group>
    {[-1, 1].map((q, i) => <group key={q} position={fall([0.8 + q * 0.58, 1.1, 0.4], 3 + i)} rotation={[0, 0, q * 0.6 + d * 6 * q]}><M g={cyl(0.05, 0.05, 0.6, 10)} m={mat("#a8703c", { r: 0.8 })} /></group>)}
    <Splash f={f} at={k + 7} p={[0.8, 0.65, 0.5]} c="#ffe3a0" n={12} v={2.4} />
  </>);
};
/* 31 — two letters: they jump out of the sand, everyone celebrates, hold for the last chord */
const Finale: S = ({ f }) => {
  const a = A("end2") - 3, t1 = W("end2", 2) - 2, t2 = W("end2", 3) - 2; const u1 = sp(f, t1, 0.5, 1), u2 = sp(f, t2, 0.5, 1), on = cl(u2); const cool = f > t2 + 14, hop = (o: number) => Math.abs(Math.sin((f - t2) / 5 + o)) * 0.2 * on;
  const rumble = f < t1 ? wob(f, 20, 0.03) * cl((f - a) / 16) : 0;
  return (<><Cam p={[mix(-0.9, 0.35, eo(f, a, TOTAL)) + shk(f, t1 + 2, 0.1) + rumble, mix(2.1, 2.7, eo(f, t1, TOTAL)) + shk(f, t2 + 2, 0.14, 12, "z"), mix(mix(11, 10.4, eo(f, a, t1)), 13.3, eo(f, t2 - 2, TOTAL - 8))]} t={[0, mix(1.5, 2.5, eo(f, t2 - 2, TOTAL - 8)), 0]} fov={34} /><Day f={f} size={7} /><Rays f={f * 1.5} o={0.3 * cl(u1)} y={2.4} z={-9} /><Island s={1.15} f={f} p={[0, -0.12, -0.3]} hut={false} />
    {[[-3.9, -7, 1], [3.9, -7, 2], [0, -9.5, 0]].map(([x, z, b], i) => <Robot key={i} b={BOTS[b]} f={f + i * 17} p={[x, mix(-8, i === 2 ? 0.6 : -0.9, eo(f, t2 + i * 3, t2 + 18 + i * 3)), z]} s={2.3} contact={false} legs={false} pose={{ turn: x === 0 ? 0 : x < 0 ? 0.4 : -0.4, look: [0, -0.6], eye: "$", handL: [0.7, 0.75 + wob(f, 1.2, 0.1, i), 0.6], handR: [-0.7, 0.75 + wob(f, 1.2, 0.1, i), 0.6] }}><Coin p={[0, 2.25 + wob(f, 1.2, 0.08, i), 0.65]} s={1.15} /></Robot>)}
    {f >= t1 ? <Letter ch="A" f={f} p={[-0.5, mix(-2.2, 0.36, u1) + hop(0), 0.35]} s={0.92} pose={{ ...joy, shades: cool, open: 0.5 * cl(u1), handR: [-0.85, 0.8, 0.2], pupil: [0.3, 0] }} /> : null}{f >= t2 ? <Letter ch="I" f={f} p={[0.6, mix(-2.2, 0.42, u2) + hop(1), 0.35]} s={0.92} pose={{ ...joy, shades: cool, open: 0.5 * cl(u2), handL: [0.65, 0.85, 0.2], pupil: [-0.3, 0] }} /> : null}
    <Toy look={ISLANDER} f={f} p={[-1.42, 0.36 + hop(2) * 0.8, 1.15]} s={0.62} pose={{ turn: f < t2 ? 0.7 : 0.2, smile: 1, open: mix(0.15, 0.7, on), brow: 0.8, pupil: [f < t2 ? 0.8 : 0.2, f < t1 ? 0.5 : -0.1], handL: [0.6, mix(-0.2, 0.95, on), 0.3], handR: [-0.6, mix(-0.2, 0.95, on), 0.3] }}><Hat y={1.95} /></Toy>
    <Goat f={f} p={[1.35, 0.36 + hop(3), 1.4]} s={0.62} r={[0, Math.PI + 0.5, 0]} pose={{ chew: f * 0.6, eyeS: 1.2 }} />
    {[0, 1, 2, 3].map((i) => <Splash key={i} f={f} at={a + 3 + i * 4} p={[i % 2 ? 0.6 : -0.5, 0.42, 0.7]} c="#ffd27a" n={9} v={2.2} s={0.12} />)}
    <Splash f={f} at={t1} p={[-0.5, 0.42, 0.8]} c="#ffd27a" n={22} v={6} s={0.18} /><Splash f={f} at={t2} p={[0.6, 0.42, 0.8]} c="#ffd27a" n={22} v={6} s={0.18} />
    {f > t2 + 4 ? <Rain f={f - t2} n={44} c={[0, 0, -0.4]} r={2.8} h={10} y0={0.1} s={0.38} seed="fin" /> : null}</>);
};

/** [first frame, shot, transition] — cuts land just before the word that names them */
export const SHOTS: [number, S, string][] = [
  [0, Hook1, "cut"], [A("hook2") - 3, Hook2, "whip"], [A("hook3") - 2, Hook3, "cut"], [A("what") - 3, What, "whip"], [A("two") - 2, Two, "smash"], [A("every") - 4, World, "flash"], [A("dot") - 3, Name, "whip"],
  [A("crazy") - 3, Crazy, "dark"], [A("africa") - 4, Africa, "whip"], [A("free") - 3, Free, "flash"], [A("newl") - 3, NewL, "smash"], [A("home") - 3, Home, "dark"], [A("eight") - 3, Arrive, "flash"], [A("notice") - 3, Notice, "cut"],
  [A("gpt") - 3, Boom, "whip"], [A("m80a") - 3, Rush, "whip"], [A("per") - 3, Per, "whip"], [A("sept") - 3, Pres, "dark"], [A("super") - 3, Super, "smash"], [A("guess") - 3, Guess, "whip"], [A("slo") - 3, Slo, "flash"],
  [A("ran") - 3, Ran, "whip"], [A("jump") - 3, Jump, "whip"], [A("over") - 3, Over, "dark"], [A("crash") - 2, Crash, "whip"], [A("lost") - 3, Lost, "whip"], [A("lucky") - 3, Lucky, "flash"],
  [LE, Again, "cut"], [A("end1") - 3, NoBots, "whip"], [A("end2") - 3, Finale, "cut"],
];
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && f >= SHOTS[i + 1][0]) i++; return i; };
export const Film: React.FC<{ f: number }> = ({ f }) => { const C = SHOTS[shotAt(f)][1]; return <C key={shotAt(f)} f={f} />; };
export { Palm, mix3 };
