/** NowBit 002 — Costco's $1.50 hot dog. Every shot is a pure function of the global frame `f`. */
import React from "react";
import * as THREE from "three";
import { Ball, Beam, Cam, Contact, Floor, Glow, Inst, Label3, M, Many, P, RBox, Rig, Stage, T3, Tube, V3, cl, cyl, ei, eo, ez, geo, goldMat, mat, mix, mix3, rnd, shk, sp, wob } from "../kit3d/core";
import { CROWD, EXEC, FOUNDER, Pose, SHOPPER, Toy } from "../kit3d/Toy";
import { Coin, Crate, Cup, DogBits, Factory, HotDog, MemberCard, PriceTag, Racks, coinG } from "../kit3d/props";
import { A, TOTAL, W, Z, mouth } from "./time";

type S = React.FC<{ f: number }>;
const scared: Pose = { brow: 0.9, browAng: -0.8, smile: -0.7, pupilS: 0.62, lid: 0 };
const angry: Pose = { brow: -0.55, browAng: 1, smile: -0.6, lid: 0.22, squint: 0.25 };
const neckTag = (t = "$1.50", s = 0.62) => <group position={[0, -0.42, 0.42]}><Tube pts={[[-0.3, 0.52, -0.2], [-0.36, 0.35, 0], [-0.3, 0.16, 0.02]]} rad={0.018} m={mat("#f4f7fc")} /><Tube pts={[[0.3, 0.52, -0.2], [0.36, 0.35, 0], [0.3, 0.16, 0.02]]} rad={0.018} m={mat("#f4f7fc")} /><PriceTag t={t} s={s} /></group>;

/* ---------- sets ---------- */
const Counter: React.FC = () => (<group><RBox s={[4.6, 1.0, 1.6]} rad={0.08} m={mat("#17336f", { r: 0.5 })} position={[0, 0.5, 0]} /><RBox s={[4.8, 0.12, 1.8]} rad={0.05} m={mat("#e4ebf7", { r: 0.25 })} position={[0, 1.04, 0]} /><RBox s={[4.62, 0.12, 1.62]} rad={0.03} m={goldMat()} position={[0, 0.72, 0]} /></group>);
const Warehouse: React.FC<{ dark?: boolean }> = ({ dark }) => (<><Floor c={dark ? "#0c1734" : "#1a3168"} /><Racks side={1} /><Racks side={-1} /><RBox s={[12, 9, 0.3]} m={mat(dark ? "#0b1530" : "#16306a", { r: 0.9 })} position={[0, 4.4, -13.5]} />
  {[-1.8, 1.8].map((x) => [2, -2, -6, -10].map((z) => <mesh key={x + "" + z} position={[x, 7.4, z]} material={mat("#ffffff", { e: "#bfe0ff", ei: dark ? 0.7 : 2.2 })} geometry={geo("lamp", () => new THREE.BoxGeometry(0.35, 0.08, 2.2))} />))}</>);
const Backdrop: React.FC<{ c1?: string; f?: number; n?: number; o?: number; y?: number; z?: number }> = ({ c1 = P.blue, f = 0, n = 16, o = 0.3, y = 2, z = -7 }) => (<group position={[0, y, z]} rotation={[0, 0, f * 0.006]}>
  <mesh geometry={geo(`ray${n}`, () => { const g = new THREE.BufferGeometry(), v: number[] = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 0.5) / n * Math.PI * 2; v.push(0, 0, 0, Math.cos(a) * 16, Math.sin(a) * 16, 0, Math.cos(b) * 16, Math.sin(b) * 16, 0); } g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); return g; })}><meshBasicMaterial color={c1} transparent opacity={o} depthWrite={false} toneMapped={false} fog={false} /></mesh></group>);
const Podium: React.FC<{ r?: number; h?: number; p?: V3; c?: string }> = ({ r = 1.7, h = 0.4, p = [0, 0, 0], c = "#1d3f8f" }) => (<group position={p}><M g={cyl(r, r * 1.06, h, 64)} m={mat(c, { r: 0.4 })} position={[0, h / 2, 0]} /><M g={geo(`ring${r}`, () => new THREE.TorusGeometry(r * 1.01, 0.035, 12, 80))} m={mat(P.electric, { e: P.electric, ei: 2.2 })} position={[0, h - 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} sh={false} /></group>);
const Office: React.FC<{ f: number }> = ({ f }) => (<><Floor c="#1b2748" r={0.65} />
  <RBox s={[14, 9, 0.3]} m={mat("#1a2f66", { r: 0.9 })} position={[0, 4.4, -3.6]} />
  {Array.from({ length: 13 }).map((_, i) => <RBox key={i} s={[0.05, 9, 0.06]} rad={0.02} m={mat("#22408a", { r: 0.8 })} position={[-6 + i, 4.4, -3.42]} />)}
  <group position={[-2.05, 3.2, -3.35]}><RBox s={[2, 2.7, 0.12]} rad={0.05} m={mat("#0d1836", { r: 0.5 })} /><mesh position={[0, 0, 0.07]} material={mat("#6fb4ff", { e: "#3d8dff", ei: 1.2 })}><planeGeometry args={[1.8, 2.5]} /></mesh>{Array.from({ length: 12 }).map((_, i) => <RBox key={i} s={[1.86, 0.1, 0.05]} rad={0.015} m={mat("#dfe9fb", { r: 0.5 })} position={[0, -1.15 + i * 0.21, 0.13]} rotation={[0.5, 0, 0]} />)}</group>
  <group position={[2.1, 3.5, -3.35]}><RBox s={[1.35, 1.6, 0.1]} rad={0.04} m={goldMat()} /><RBox s={[1.2, 1.45, 0.05]} rad={0.02} m={mat("#0f2350", { r: 0.7 })} position={[0, 0, 0.05]} /><group position={[0, -0.62, 0.14]}><HotDog s={0.62} contact={false} f={f} pose={{ smile: 1, legs: false, arms: false }} p={[0, 0.02, 0]} /></group></group></>);
const Desk: React.FC<{ jump?: number }> = ({ jump = 0 }) => (<group><RBox s={[4.4, 0.16, 1.5]} rad={0.06} m={mat("#7a4526", { r: 0.42 })} position={[0, 1.12, 0]} /><RBox s={[4.1, 1.05, 1.2]} rad={0.05} m={mat("#5c321b", { r: 0.55 })} position={[0, 0.53, 0]} />
  <group position={[1.45, 1.2 + jump, 0.25]} rotation={[0, -0.3, jump * 0.8]}><HotDog s={0.34} contact={false} pose={{ smile: 0.8, legs: true, handL: [0.75, 0.5, 0.1] }} /></group>
  <group position={[-1.45, 1.2 + jump * 0.7, 0.1]} rotation={[0, 0.35, -jump * 0.5]}><RBox s={[0.95, 0.3, 0.16]} rad={0.04} m={goldMat()} position={[0, 0.16, 0]} /><Label3 t="FOUNDER" w={0.85} h={0.22} p={[0, 0.16, 0.085]} fg="#3a1f00" /></group></group>);

/* 1 — someone tries to change the price tag */
const Hook1: S = ({ f }) => {
  const reach = eo(f, -14, 34), near = ez(f, 34, 62), rise = eo(f, 40, 68);
  const hx = mix(1.02, 0.72, reach) + wob(f, 1.6, 0.015);
  return (<><Stage fog={[11, 24]} env={0.6} /><Cam p={mix3([0.5, 2.7, 6.9], [0.1, 2.5, 7.3], ez(f, 0, 68))} t={[0.16, 2.0, 0]} fov={34} roll={mix(-0.03, 0.02, eo(f, 0, 68))} />
    <Rig at={[0, 2, 0]} from={[-2.4, 6, 4]} size={4} key_={3.4} rim={3.2 + near} rimC={near > 0.3 ? "#ff3b3b" : "#2f8bff"} />
    <Warehouse dark /><Beam p={[0, 5.2, 0]} h={8.4} r1={2.4} o={0.15} c="#ffe2ae" /><Counter />
    <HotDog p={[-0.38, 1.1, 0]} s={1.02} f={f} pose={{ lean: mix(0, 0.09, reach), pupil: [0.85, -0.25], brow: 0.8, browAng: -0.8, smile: mix(0.1, -0.7, reach), pupilS: 0.72, shiver: near, handR: [-0.72, 0.1, 0.25], handL: [0.55, 0.0, 0.42] }} tag={neckTag()} />
    <Toy look={EXEC} p={[1.42, 0.55, 0.35]} s={0.98} f={f} contact={false} pose={{ turn: -0.55, lean: 0.12, brow: 0.4, browAsym: 0.8, browAng: 0.5, smile: mix(1.1, 0.2, near), open: 0.12, pupil: [mix(-0.8, 0.2, near), mix(-0.3, 0.3, near)], lid: 0.28 * (1 - near), handR: [-(hx + 0.02), 0.3 + wob(f, 1.2, 0.02), 0.72], handL: [0.4, 0.1, 0.5] }} />
    <group position={[mix(1.25, 0.52, reach), 2.05 + wob(f, 1.2, 0.02), 1.02]} rotation={[0.05, -0.15, 0.12]}><PriceTag t="$1.75" s={0.52} c={P.red} tc="#c4161f" /></group>
    <group position={[0.7, mix(-4.6, 0.3, rise), -2.4]}><Toy look={FOUNDER} s={1.75} f={f} contact={false} pose={{ ...angry, pupil: [0.25, -0.3] }} /></group>
    <Glow p={[0, 4.4, -4]} s={9} c="#ff2a2a" o={0.5 * rise} />
  </>);
};
/* 2 — I will KILL you */
const Hook2: S = ({ f }) => {
  const a = A("hook2"), k = W("hook2", 2), o = mouth(f, "f"); const hit = sp(f, k, 0.4, 1.3);
  return (<><Stage bg="#2a0509" fog={[6, 16]} /><Cam p={[shk(f, k, 0.12), 2.02 + shk(f, k, 0.1, 12, "y"), mix(mix(4.5, 4.1, eo(f, a, k)), 3.15, hit)]} t={[0, 1.98, 0]} fov={36} roll={mix(-0.05, 0.05, eo(f, a, Z("hook2")))} />
    <Rig at={[0, 2, 0]} size={3} key_={3} rim={7} rimC="#ff2020" rimC2="#ff5a1f" from={[-2, 2.6, 5]} /><Backdrop c1="#ff2a2a" o={0.35} f={f * 3} y={2.2} z={-4} />
    <Toy look={FOUNDER} f={f} contact={false} pose={{ ...angry, open: cl(o * 1.25), mouthW: 0.4, lean: 0, leanX: 0.12, pitch: -0.06, pupilS: 0.72, brow: -0.7, handR: [-0.62, 0.45, 0.55 + hit * 0.3], handL: [0.72, -0.3, 0.3] }} /></>);
};
/* 3 — over a hot dog */
const Hook3: S = ({ f }) => {
  const a = A("hook3") - 3, t = f - a, pop = sp(f, a, 0.5);
  return (<><Stage bg="#0a1838" /><Cam p={[0, 2.0, mix(9.4, 8.7, eo(t, 0, 45))]} t={[0, 1.62, 0]} fov={34} />
    <Rig at={[0, 1.4, 0]} size={4.4} /><Floor c="#16306c" /><Backdrop f={f} o={0.2} y={2} /><Beam p={[0, 4, 0]} h={8} r1={1.5} c="#ffe2ae" o={0.2} />
    <Toy look={FOUNDER} p={[-1.42, 0, -0.1]} s={1.12} f={f} pose={{ ...angry, turn: 0.75, pupil: [0.5, -0.5], handL: [0.72, -0.02, 0.62], handR: [-0.62, -0.55, 0], leanX: 0.1 }} />
    <Toy look={EXEC} p={[1.45, 0, -0.1]} s={1.06} f={f} pose={{ ...scared, turn: -0.7, shiver: 1, lean: -0.1, open: 0.35, handR: [-0.3, 0.1, 0.55], handL: [0.3, 0.12, 0.55], squash: -0.05 }} />
    <HotDog p={[0, 0, 0.9]} s={0.62 * (0.7 + 0.3 * pop)} f={f} pose={{ smile: 1.1, open: 0.18, brow: 0.6, browAng: -0.6, pupil: [Math.sin(t / 6) * 0.9, 0.35], handL: [0.72, 0.5 + wob(f, 2.4, 0.12), 0.15] }} tag={neckTag("$1.50", 0.7)} /></>);
};
/* 4+5 — the deal, then the years fly by */
const Combo: S = ({ f }) => {
  const s = A("combo2") - 2, d = A("combo3"), y = A("since") - 3; const land = sp(f, A("combo1") - 4, 0.6), cup = sp(f, s, 0.5), tag = sp(f, d, 0.55, 1.2), yr = ez(f, y, y + 12);
  const year = Math.round(mix(1985, 2026, eo(f, y + 6, Z("since") - 6)));
  return (<><Stage bg="#0a1c4a" /><Cam p={[mix(0.7, -0.3, eo(f, A("combo1"), Z("since"))) + shk(f, d + 3, 0.06), mix(2.5, 3.0, yr) + shk(f, d + 3, 0.08, 12, "q"), mix(8.0, 9.6, yr)]} t={[0, mix(1.62, 2.1, yr), 0]} fov={34} />
    <Rig at={[0, 1.5, 0]} size={4} /><Floor c="#17357c" /><Backdrop f={f * 1.5} o={0.3} y={2.4} /><Podium />
    <HotDog p={[-0.62, 0.4 + (1 - land) * 3.2, 0]} s={0.95} f={f} pose={{ squash: (1 - land) * 0.4, smile: 1, open: 0.45, brow: 0.5, handL: [0.8, 0.55 + wob(f, 2, 0.08), 0.1], turn: 0.12, lean: wob(f, 1, 0.03) }} />
    <Cup p={[0.86, 0.4 + (1 - cup) * 4, 0.1]} s={1.15} r={[0, -0.1, (1 - cup) * 0.5]} />
    {tag > 0 ? <PriceTag p={[0.05, Math.max(0.78, mix(6, 0.84, tag)), 1.5]} s={mix(1.5, 1.05, cl(tag))} r={[-0.12, 0, (1 - tag) * 0.6]} glow={0.25 * cl(tag)} /> : null}
    {yr > 0.02 ? <group position={[0, mix(6.4, 3.75, sp(f, y, 0.4)), -0.6]}><T3 t={String(year)} size={0.98} depth={0.3} m={mat(P.white, { r: 0.3 })} side={mat(P.blue, { r: 0.4, e: P.blue, ei: 0.4 })} r={[0.05, wob(f, 0.4, 0.12), 0]} /></group> : null}</>);
};
/* 6 — inflation balloon */
const Balloon: S = ({ f }) => {
  const a = A("infl1") - 3, z = Z("infl2") - 6; const g = ez(f, a + 6, z - 14), R = mix(0.42, 1.16, g) * (1 + wob(f, 3, 0.012 * g)); const cy = mix(2.3, 3.3, g);
  const val = mix(1.5, 4.68, g);
  return (<><Stage bg="#0a1a42" /><Cam p={[mix(-0.8, 0.5, eo(f, a, z)), mix(2.0, 2.4, g), mix(7.6, 9.8, g)]} t={[0.1, mix(1.6, 2.35, g), 0]} fov={34} /><Rig at={[0, 2, 0]} size={4.6} /><Floor c="#16316f" /><Backdrop f={-f} o={0.16} c1="#ff4a4a" y={3} />
    <HotDog p={[-0.85, 0, 0.5]} s={0.78} f={f} pose={{ pupil: [0.6, mix(0.1, 0.95, g)], brow: mix(0.2, 1, g), open: mix(0.1, 0.8, g), smile: mix(0.5, -0.2, g), handL: [0.82, 0.35, 0.1] }} tag={neckTag("$1.50", 0.66)} />
    <group position={[0.42, 0, -0.1]}><Tube pts={[[-0.7, 1.05, 0.5], [-0.35, mix(1.2, 1.6, g), 0.3], [0, cy - R - 0.12, 0]]} rad={0.014} m={mat("#dfe8f8")} />
      <group position={[wob(f, 0.5, 0.05), cy, 0]} rotation={[0, 0, wob(f, 0.6, 0.04)]}><Ball m={mat("#f0313c", { r: 0.16, cc: 1, e: "#6a0008", ei: 0.35 })} scale={[R, R * 1.1, R]} /><M g={geo("knot", () => new THREE.ConeGeometry(0.1, 0.14, 18))} m={mat("#d1222d", { r: 0.3 })} position={[0, -R * 1.1 - 0.04, 0]} />
        <Label3 t={`$${val.toFixed(2)}`} w={R * 1.62} h={R * 0.72} p={[0, 0.02, R * 1.01]} glow={1} fs={0.95} /></group></group></>);
};
/* 7 — the executive panics */
const Panic: S = ({ f }) => {
  const a = A("exec1") - 3, b = A("exec2"), r = W("exec2", 4); const o = mouth(f, "e"); const inn = eo(f, a, a + 9); const bump = sp(f, r, 0.6);
  const pts: V3[] = [[-0.95, 0.55, 0], [-0.55, 0.35, 0], [-0.3, 0.45, 0], [0.05, 0, 0], [0.3, 0.1, 0], [0.9, -0.75, 0]]; const cut = Math.max(2, Math.ceil(eo(f, a + 4, b) * 6)); const papers = Array.from({ length: 9 });
  return (<><Stage bg="#0d1734" /><Cam p={[mix(0.5, -0.1, eo(f, a, Z("exec2"))) + shk(f, r, 0.07), 2.3, mix(7.4, mix(6.6, 5.7, ez(f, b - 3, b + 5)), eo(f, a, b))]} t={[mix(0.1, -0.12, ez(f, b - 3, b + 5)), 1.86, 0]} fov={34} /><Rig at={[0, 1.6, 0]} size={4.4} /><Office f={f} />
    <group position={[1.32, 2.32, -1.5]} rotation={[0, -0.22, 0.02]}><RBox s={[2.5, 2, 0.1]} rad={0.05} m={mat("#f3f6fc", { r: 0.5 })} />{[-0.6, -0.2, 0.2, 0.6].map((y) => <RBox key={y} s={[2.2, 0.015, 0.01]} rad={0.004} m={mat("#b9c6de")} position={[0, y, 0.06]} />)}<Tube pts={pts.slice(0, cut)} rad={0.05} seg={40} m={mat(P.red, { e: P.red, ei: 0.7 })} position={[0, 0.1, 0.09]} />{cut >= 6 ? <mesh position={[0.95, -0.76, 0.09]} rotation={[0, 0, -2.25]} material={mat(P.red, { e: P.red, ei: 0.7 })} geometry={geo("ahead", () => new THREE.ConeGeometry(0.15, 0.24, 3))} /> : null}</group>
    <Toy look={EXEC} p={[mix(-3.2, -0.42, inn), 0, 0]} s={1.12} f={f} pose={{ ...scared, open: cl(o * 1.35), mouthW: 0.36, smile: -0.3, lean: (1 - inn) * -0.3 + wob(f, 2.2, 0.03), turn: mix(0.25, 0.5, bump), hop: Math.abs(Math.sin(f / 4)) * 0.03 + Math.max(0, bump - 0.7) * 0.12, handL: f < b ? [0.72, 0.55 + wob(f, 3, 0.12), 0.35] : [0.5, mix(0.3, -0.62, bump), mix(0.4, -0.35, bump)], handR: f < b ? [-0.72, 0.5 + wob(f, 3, 0.12, 1.5), 0.35] : [-0.5, mix(0.3, -0.62, bump), mix(0.4, -0.35, bump)], shiver: 0.5 }} />
    {[0, 1, 2, 3].map((i) => { const t = ((f - a) / 22 + i * 0.27) % 1; const sd = i % 2 ? 1 : -1; return <Ball key={i} m={mat("#7fd4ff", { r: 0.1, e: "#2f8bff", ei: 0.5 })} sh={false} position={[-0.42 + sd * (0.62 + t * 0.7), 2.6 + t * 0.9 - t * t * 1.9, 0.35]} scale={[0.045, 0.075, 0.045]} />; })}
    {papers.map((_, i) => { const t = ((f - a) * 0.013 + rnd(`pp${i}`)) % 1; return <RBox key={i} s={[0.34, 0.44, 0.012]} rad={0.004} m={mat("#f7f9fd", { r: 0.7 })} position={[mix(-2.4, 2.4, rnd(`px${i}`)) + Math.sin(t * 9 + i) * 0.3, 4.8 - t * 5, mix(-1.8, 0.8, rnd(`pz${i}`))]} rotation={[t * 7 + i, t * 5, t * 3]} />; })}</>);
};
/* 8 — the founder answers */
const Answer: S = ({ f }) => {
  const a = A("found1") - 4, k = A("found2") - 2, kk = W("found2", 2), g = A("found3") - 3; const o = cl(mouth(f, "f") * 1.3); const slam = f >= kk ? Math.max(0, Math.sin((f - kk) / 5 * Math.PI)) * Math.exp(-(f - kk) / 7) * 0.3 : 0;
  if (f < k) return (<><Stage bg="#0d1734" /><Cam p={[mix(0.7, 0.2, eo(f, a, k)), 2.45, mix(7.0, 5.9, eo(f, a, k))]} t={[0, 1.9, 0]} fov={34} /><Rig at={[0, 1.7, 0]} size={4} key_={2.8} /><Office f={f} />
    <Toy look={FOUNDER} p={[0, 0.25, -1.0]} s={1.15} f={f} pose={{ ...angry, lid: 0.42, brow: -0.4, browAng: 0.7, open: o, mouthW: 0.36, turn: mix(0.5, 0, ez(f, a, a + 14)), yaw: wob(f, 0.6, 0.05), handR: [-0.45, -0.18, 0.75], handL: [0.45, -0.18 + (f > W("found1", 4) ? 0.45 : 0), 0.75], leanX: 0.05 }} /><Desk /></>);
  if (f < g) return (<><Stage bg="#240509" fog={[6, 18]} /><Cam p={[shk(f, kk, 0.12), 2.45 + shk(f, kk, 0.12, 12, "y"), mix(4.4, 3.35, sp(f, kk - 1, 0.35, 1.3))]} t={[0, 2.16, -0.6]} fov={34} roll={mix(0.05, -0.04, eo(f, k, g))} /><Rig at={[0, 2, -0.6]} size={3} key_={3} rim={7} rimC="#ff2020" rimC2="#ff5a1f" from={[-2, 2.6, 5]} /><Backdrop c1="#ff2a2a" o={0.33} f={f * 3} y={2.4} z={-5} />
    <Toy look={FOUNDER} p={[0, 0.25, -0.7]} s={1.15} f={f} contact={false} pose={{ ...angry, open: o, mouthW: 0.42, leanX: 0.2, pupilS: 0.7, brow: -0.7, handR: [-0.62, 0.1 - slam, 0.7], handL: [0.62, 0.1 - slam, 0.7] }} /></>);
  const q = eo(f, g, Z("found3"));
  return (<><Stage bg="#0d1734" /><Cam p={[mix(-0.35, 0.05, q), 2.6, 8.4]} t={[0, 1.75, 0]} fov={34} /><Rig at={[0, 1.7, 0]} size={4.4} /><Office f={f} />
    <Toy look={FOUNDER} p={[-0.55, 0.25, -1.0]} s={1.15} f={f} pose={{ ...angry, open: o, turn: 0.35, lid: 0.45, brow: 0, browAng: 0.6, handL: [0.85, 0.05, 0.8], handR: [-0.5, -0.2, 0.6] }} /><Desk />
    <Toy look={EXEC} p={[1.35, 0, 1.15]} s={mix(1.05, 0.88, q)} f={f} pose={{ ...scared, turn: -0.45, shiver: 1, squash: -0.1 * q, open: 0.1, smile: -1, pupil: [-0.7, 0.2], handR: [-0.22, -0.05, 0.5], handL: [0.22, -0.05, 0.5] }} /></>);
};
/* 9 — everything changes, except the number */
const Everything: S = ({ f }) => {
  const a = A("chg1") - 3, x = A("chg2") - 1; const spin = f < x ? (f - a) * 0.13 : (x - a) * 0.13 + 0.25 * (1 - Math.exp(-(f - x) / 3)); const out = ei(f, x + 1, x + 9); const cols = ["#12306f", "#5a1a6a", "#0c5a58", "#7a3a10", "#8a1430", "#1f3f9f"]; const bg = f < x ? cols[Math.floor((f - a) / 6) % cols.length] : "#071026"; const st = sp(f, x, 0.5, 1.2);
  const things = [<Crate key={0} t="SUPPLIER" />, <Cup key={1} contact={false} s={1.1} />, <Factory key={2} s={0.42} f={f} />, <Cup key={3} c={P.blue} contact={false} s={1.1} />, <Coin key={4} s={1} />, <Crate key={5} c="#2c62d6" t="BUNS" tc="#ffffff" />, <PriceTag key={6} t="SALE" s={0.7} c={P.red} tc="#c4161f" />];
  return (<><Stage bg={bg} fog={[14, 30]} /><Cam p={[shk(f, x, 0.1), 2.2 + shk(f, x, 0.1, 12, "e"), mix(9.6, 7.6, st)]} t={[0, 1.95, 0]} fov={34} /><Rig at={[0, 2, 0]} size={4.6} /><Backdrop f={f < x ? f * 4 : x * 4} c1={f < x ? "#ffffff" : P.blue} o={f < x ? 0.14 : 0.18} y={2.3} />
    {things.map((t, i) => { const an = spin + i / things.length * Math.PI * 2, R = 2.0 + out * 6; return <group key={i} position={[Math.sin(an) * R * 0.86, 2.25 + Math.cos(an) * R * 1.12, -0.6]} rotation={[0, spin * 1.3 + i, wob(f, 1, 0.2, i)]} scale={0.78}><group position={[0, -0.4, 0]}>{t}</group></group>; })}
    <group position={[0, 2.25, 0.5]} scale={mix(0.84, 0.72, st)}><T3 t="$1.50" size={0.88} depth={0.4} m={goldMat()} side={mat("#8a4b00", { r: 0.5 })} r={[0, wob(f, 0.5, 0.1), 0]} /></group><Glow p={[0, 2.25, -0.6]} s={[7, 4]} c={P.gold} o={0.2 + 0.25 * st} />
    {f >= x - 2 ? <HotDog p={[0, mix(-2.4, 0.02, sp(f, x - 2, 0.45)), 0.9]} s={0.7} f={f} pose={{ handL: [0.62, 1.0, 0.1], handR: [-0.62, 1.0, 0.1], smile: 1, open: 0.5, brow: 0.4 }} /> : null}</>);
};
/* 10 — goodbye supplier */
const Supplier: S = ({ f }) => {
  const a = A("supp") - 2, k = W("supp", 3) - 1; const w = ez(f, a, k), fly = Math.max(0, f - k) / 30; const kick = f < k - 4 ? 0 : Math.sin(cl((f - k + 4) / 10) * Math.PI);
  return (<><Stage bg="#0a1c4a" /><Cam p={[0.3 + shk(f, k, 0.08), 2.1, 8.2]} t={[0.2, 1.7, 0]} fov={34} /><Rig at={[0, 1.4, 0]} size={5} /><Floor c="#17357c" /><Backdrop f={f} o={0.2} />
    <HotDog p={[mix(-1.7, -0.72, w), 0, 0.2]} f={f} s={1} pose={{ walk: f * 0.9, lean: kick * 0.28, turn: 0.35, browAng: 0.8, brow: -0.2, smile: 0.4 + kick * 0.6, open: kick * 0.6, handL: [0.7, 0.3 * kick, 0.3], handR: [-0.75, 0.4 * kick, 0] }} />
    <group position={[0.8 + fly * 7.5, 0.75 + fly * 5.4 - fly * fly * 5, 0]} rotation={[fly * 3, 0, -fly * 9]}><Crate s={[1.7, 1.45, 1.3]} t="SUPPLIER" /></group>{f >= k && f < k + 9 ? <Glow p={[0.2, 0.8, 1]} s={1.4 + (f - k) * 0.4} c="#fff2c9" o={0.9 * (1 - (f - k) / 9)} /> : null}</>);
};
/* 11 — one factory, then another */
const Factories: S = ({ f }) => {
  const a = A("fact1") - 1, b = W("fact1", 1) - 4, c = A("fact2") + 2; const g1 = sp(f, b, 0.6), g2 = sp(f, c, 0.65), pull = ez(f, A("fact2") - 6, c + 4);
  const belt: Inst[] = Array.from({ length: 13 }).map((_, i) => ({ p: [-4.8 + ((i * 0.95 + (f - a) * 0.055) % 12), 0.62 + g1 * 0.02, 1.95], r: [0, 0.25, 0], s: 0.52 * cl(g1) }));
  return (<><Stage bg="#0b2054" /><Cam p={[mix(1.7, -0.7, pull) + shk(f, c + 3, 0.09), mix(2.6, 3.8, pull) + shk(f, c + 3, 0.1, 12, "g"), mix(8.8, 12.4, pull)]} t={[0, mix(1.75, 2.35, pull), 0]} fov={34} /><Rig at={[0, 1.6, 0]} size={6} /><Floor c="#1a3c88" /><Backdrop f={f} o={0.14} c1={P.gold} y={3} z={-9} />
    <Factory p={[mix(0, 0.75, pull), 0, 0]} s={0.92} grow={g1} f={f} r={[0, -0.16, 0]} /><group position={[-0.7, mix(6, 0, cl(g2, 0, 1.1)), -2.6]}>{g2 > 0 ? <Factory s={1.12} grow={1 - 0.25 * Math.max(0, Math.sin((f - c) / 5)) * Math.exp(-(f - c) / 6)} f={f} r={[0, 0.12, 0]} seed={3} p={[-0.2, 1.7, 0]} /> : null}<RBox s={[4.6, 1.7, 2.6]} rad={0.08} m={mat("#142f70", { r: 0.7 })} position={[-0.2, 0.85, 0]} /></group>
    <RBox s={[14, 0.16, 0.85]} rad={0.07} m={mat("#1a2136", { r: 0.5 })} position={[0, 0.4, 1.95]} /><RBox s={[14, 0.1, 0.08]} rad={0.03} m={goldMat()} position={[0, 0.42, 2.4]} />{Array.from({ length: 11 }).map((_, i) => <M key={i} g={cyl(0.06, 0.06, 0.4, 14)} m={mat("#6f7f9f", { r: 0.4 })} position={[-5 + i, 0.2, 2.2]} />)}
    <DogBits items={belt} max={13} />
    {f >= c + 2 && f < c + 16 ? Array.from({ length: 10 }).map((_, i) => { const t = (f - c - 2) / 14; const an = i / 10 * Math.PI * 2; return <Ball key={i} m={mat("#cfdcf6", { r: 1 })} sh={false} position={[-0.9 + Math.cos(an) * (1.8 + t * 1.6), 1.8 + t * 0.5, -1.2 + Math.sin(an) * 0.6]} scale={0.34 * (1 - t)} />; }) : null}</>);
};
/* 12 — cola swap */
const Cola: S = ({ f }) => {
  const a = A("cola") - 2, k = W("cola", 4) - 1; const t = ez(f, k - 5, k + 7), half = t > 0.5; const s = 1 - 0.35 * Math.sin(t * Math.PI);
  return (<><Stage bg={half ? "#0a2a78" : "#4a0a18"} /><Cam p={[mix(0.5, -0.3, eo(f, a, Z("cola"))), 2.2, mix(7.4, 6.6, eo(f, a, Z("cola")))]} t={[0, 1.55, 0]} fov={34} /><Rig at={[0, 1.4, 0]} size={3.6} rimC={half ? "#3f9bff" : "#ff4a4a"} /><Floor c={half ? "#1444a8" : "#6a1424"} /><Backdrop f={f * 2} o={0.24} c1={half ? "#4aa3ff" : "#ff5a5a"} y={2.4} /><Podium r={1.35} c={half ? "#1646b0" : "#8a1a2c"} />
    <Cup p={[0.22, 0.4 + Math.sin(t * Math.PI) * 0.55, 0]} s={1.62 * s} r={[0, t * Math.PI * 4, 0]} c={half ? "#1f6bff" : P.red} label={half ? "PEPSI" : "COKE"} />
    <HotDog p={[-0.98, 0, 1.25]} s={0.6} f={f} pose={{ pupil: [0.8, 0.5], open: half ? 0.6 : 0.1, smile: half ? 0.2 : 0.6, brow: half ? 1 : 0.1, handL: [0.7, half ? 0.4 : -0.3, 0.2] }} />
    {f >= k && f < k + 13 ? Array.from({ length: 12 }).map((_, i) => { const u = (f - k) / 13, an = i / 12 * Math.PI * 2; return <Ball key={i} m={mat("#ffffff", { r: 1 })} sh={false} position={[Math.cos(an) * (0.8 + u * 1.3), 1.5 + Math.sin(an) * (0.9 + u * 1.2), 0.6]} scale={0.3 * (1 - u)} />; }) : null}</>);
};
/* 13 — 245 million, then seven a second */
const N = 420;
const Volume: S = ({ f }) => {
  const a = A("vol1") - 3, v = A("vol3") - 3;
  if (f < v) {
    const t = f - a; const it: Inst[] = [];
    for (let i = 0; i < N; i++) { const born = 6 + (i / N) * 74, d = (t - born) / 30; if (d < 0) continue; const layer = i / N; const ry = 0.1 + layer * 1.75; const rad = 2.7 * (1 - layer * 0.62); const an = rnd(`va${i}`) * 6.283, rr = Math.sqrt(rnd(`vr${i}`)) * rad; const y = Math.max(ry, 7.5 - 13 * d * d); const fall = y > ry; it.push({ p: [Math.sin(an) * rr * 0.86, y, Math.cos(an) * rr * 0.8 - 0.4], r: fall ? [d * 7 + i, i, d * 5] : [rnd(`v1${i}`) * 0.7 - 0.35, rnd(`v2${i}`) * 6.28, rnd(`v3${i}`) * 0.7 - 0.35], s: 0.5 }); }
    return (<><Stage bg="#0a1c4a" /><Cam p={[mix(-0.8, 0.8, t / 95), mix(2.4, 3.7, eo(t, 0, 95)), mix(8.2, 10, eo(t, 0, 95))]} t={[0, mix(1.6, 2.05, t / 95), 0]} fov={34} /><Rig at={[0, 1.6, 0]} size={5} /><Floor c="#17357c" /><Backdrop f={f} o={0.22} y={3} /><DogBits items={it} max={N} />
      <HotDog p={[0, 0.02 + 1.6 * eo(t, 24, 82), 0.3]} s={0.7} f={f} pose={{ handL: [0.75, 0.75 + wob(f, 3, 0.1), 0.1], handR: [-0.75, 0.75 + wob(f, 3, 0.1, 2), 0.1], open: 0.8, smile: 1, brow: 0.8, lean: wob(f, 1.5, 0.06) }} contact={false} /></>);
  }
  const t = f - v; const cyc = t % 30, wave = Math.floor(t / 30); const hand = t / 30 * Math.PI * 2;
  return (<><Stage bg="#0a1c4a" /><Cam p={[0, 2.35, 9.2]} t={[0, 1.9, 0]} fov={34} /><Rig at={[0, 1.6, 0]} size={5} /><Floor c="#17357c" /><Backdrop f={f} o={0.2} y={3.6} c1={P.gold} />
    <group position={[0, 2.95, -0.6]} scale={0.8}><M g={cyl(0.98, 0.98, 0.2, 64)} m={goldMat()} rotation={[Math.PI / 2, 0, 0]} /><M g={cyl(0.86, 0.86, 0.22, 64)} m={mat("#fdfcf7", { r: 0.5 })} rotation={[Math.PI / 2, 0, 0]} />{Array.from({ length: 12 }).map((_, i) => <group key={i} rotation={[0, 0, i / 12 * Math.PI * 2]}><RBox s={[0.045, 0.13, 0.03]} rad={0.012} m={mat("#0b1836")} position={[0, 0.73, 0.12]} /></group>)}<group rotation={[0, 0, -hand]}><RBox s={[0.07, 0.72, 0.05]} rad={0.02} m={mat(P.red, { r: 0.4 })} position={[0, 0.3, 0.16]} /></group><Ball m={mat("#0b1836")} position={[0, 0, 0.17]} scale={0.09} /></group>
    {Array.from({ length: 7 }).map((_, i) => { const row = i < 4 ? 0 : 1; const x = row === 0 ? -1.2 + i * 0.8 : -0.8 + (i - 4) * 0.8; const q = sp(cyc, i * 1.6, 0.55, 1.3); return <group key={i}><HotDog p={[x, row ? 0 : 0.72, row ? 1.1 : 0]} s={0.46 * (wave > 0 ? mix(0.75, 1, q) : q)} f={f + i * 9} pose={{ smile: 1, open: 0.5, hop: Math.max(0, Math.sin(cl(q) * Math.PI)) * 0.4, handL: [0.7, 0.6, 0.1], handR: [-0.7, 0.6, 0.1] }} /></group>; })}
    <RBox s={[3.8, 0.7, 0.9]} rad={0.06} m={mat("#1d3f8f", { r: 0.5 })} position={[0, 0.35, 0]} /></>);
};
/* 14+15 — interrogation */
const Why: S = ({ f }) => {
  const a = A("why") - 3, n = A("not") - 2, z = Z("not"); const sw = Math.sin((f - a) / 17) * 0.24 * Math.exp(-(f - a) / 130); const push = ez(f, n - 4, z); const shake = f >= W("not", 4) ? Math.sin((f - W("not", 4)) / 2.6) * 0.38 * cl((z + 4 - f) / 14) : 0; const pt = sp(f, z - 12, 0.4);
  return (<><Stage bg="#03060f" fog={[7, 15]} env={0.35} /><Cam p={[mix(-1.1, 0.15, eo(f, a, z)), mix(2.7, 2.35, push), mix(8.4, 5.7, push)]} t={[0, mix(1.75, 1.72, push), 0]} fov={34} roll={mix(-0.03, 0.02, eo(f, a, z))} />
    <Rig at={[0, 1.4, 0]} from={[sw * 6, 7, 1.6]} size={3.6} key_={4.2} rim={1.6} amb={0.12} keyC="#ffdf9e" /><Floor c="#101a38" />
    <group position={[0, 5.4, 0.2]} rotation={[0, 0, sw]}><Tube pts={[[0, 2, 0], [0, 1, 0], [0, 0, 0]]} rad={0.02} m={mat("#1a2136")} /><M g={geo("shade", () => new THREE.CylinderGeometry(0.1, 0.55, 0.42, 40, 1, true))} m={mat("#1f8a5a", { r: 0.4, side: THREE.DoubleSide })} position={[0, -0.1, 0]} /><Ball m={mat("#fff2c9", { e: "#ffdf9e", ei: 3 })} sh={false} position={[0, -0.28, 0]} scale={0.14} /><Beam p={[0, -3, 0]} h={5.6} r0={0.5} r1={2.1} c="#ffdf9e" o={0.24} /><Glow p={[0, -0.3, 0]} s={2.4} c="#ffdf9e" o={0.6} /></group>
    <HotDog p={[0, 0.12, 0]} s={0.98} f={f} r={[0, shake * 0.7, 0]} pose={{ pupil: [f < n ? Math.sin(f / 5) * 0.8 : pt * 0.9, 0.1], brow: 0.8, browAng: -0.7, smile: -0.5 + pt, open: 0.15 + 0.3 * pt, handR: [-0.5, -0.3, 0.5], handL: pt > 0.05 ? [mix(0.5, 1.02, pt), mix(-0.3, 0.3, pt), 0.3] : [0.5, -0.3, 0.5], shiver: f < n ? 0.5 : 0 }} />
    <RBox s={[3.2, 0.14, 1.1]} rad={0.05} m={mat("#33415f", { r: 0.35, m: 0.4 })} position={[0, 0.72, 1.25]} />{[-1.4, 1.4].map((x) => <RBox key={x} s={[0.1, 0.7, 0.9]} rad={0.03} m={mat("#273350", { r: 0.4 })} position={[x, 0.35, 1.25]} />)}
    <Toy look={FOUNDER} p={[-1.55, 0, 1.6]} s={0.98} f={f} pose={{ turn: 2.4, handL: [0.5, -0.1, 0.6], handR: [-0.3, -0.25, 0.6] }} /><Toy look={EXEC} p={[1.58, 0, 1.65]} s={0.98} f={f} pose={{ turn: -2.45, handL: [0.4, 0.15, 0.55], handR: [-0.4, -0.5, 0.3] }} /></>);
};
/* 16 — THIS is */
const Reveal: S = ({ f }) => {
  const a = A("this") - 2; const s = sp(f, a, 0.45, 1.1);
  return (<><Stage bg="#1a1204" /><Cam p={[shk(f, a + 2, 0.12), 2.1 + shk(f, a + 2, 0.12, 12, "k"), mix(8.6, 6.9, eo(f, a, a + 36))]} t={[0, 1.78, 0]} fov={34} /><Rig at={[0, 2, 0]} size={4} rimC={P.gold} rimC2="#ff9a1f" /><Floor c="#4a3208" /><Backdrop f={f * 2.4} c1={P.gold} o={0.42} y={2.3} /><Glow p={[0, 2.3, -1.4]} s={8} c={P.gold} o={0.7} />
    <MemberCard p={[0, mix(-1.5, 2.28, s), 0.4]} r={[0.05, mix(5.2, wob(f, 0.5, 0.22), eo(f, a, a + 16)), wob(f, 0.4, 0.04)]} s={1.1} />
    {Array.from({ length: 26 }).map((_, i) => { const t = (f - a) / 30, an = rnd(`ra${i}`) * 6.28, v = 2 + rnd(`rv${i}`) * 3; return <Coin key={i} p={[Math.cos(an) * v * t * 0.75, 2.2 + Math.sin(an) * v * t + t * 1.8 - 5 * t * t, -0.5 + rnd(`rz${i}`) * 1.6]} r={[t * 9, i, t * 5]} s={0.3} />; })}
    <HotDog p={[-1.35, 0, 1]} s={0.58} f={f} pose={{ handL: [0.75, 0.95, 0.1], handR: [-0.7, 0.4, 0.1], open: 0.6, smile: 1, brow: 0.7, pupil: [0.6, 0.7] }} /></>);
};
/* 17 — the door */
const Door: S = ({ f }) => {
  const a = A("mem1") - 2, b = A("mem2"), c = W("mem2", 4) - 2, m = A("mem3") - 2; const walk = ez(f, a, b + 2), beep = sp(f, c, 0.5), open = ez(f, c + 5, c + 17), pr = sp(f, m, 0.55, 1.1), fly = ei(f, m + 14, m + 34);
  return (<><Stage bg="#0a1c4a" /><Cam p={[mix(1.4, 0.1, eo(f, a, Z("mem3"))), 2.3, mix(9.2, 8.0, eo(f, a, Z("mem3")))]} t={[0, 2.12, 0]} fov={36} /><Rig at={[0, 1.6, 0]} size={5} /><Floor c="#1a3168" />
    <RBox s={[1.6, 4.3, 0.4]} m={mat("#2350b4", { r: 0.7 })} position={[-2.3, 2.15, -1.4]} /><RBox s={[1.6, 4.3, 0.4]} m={mat("#2350b4", { r: 0.7 })} position={[2.3, 2.15, -1.4]} /><RBox s={[6.4, 1.15, 0.6]} m={mat("#d9222e", { r: 0.5 })} position={[0, 4.2, -1.35]} /><Label3 t="COSTCO" w={2.9} h={0.72} p={[0, 4.32, -1.03]} glow={1} fs={0.95} /><Label3 t="MEMBERS ONLY" w={2.3} h={0.26} p={[0, 3.83, -1.03]} glow={1} fg="#ffd45e" />
    <mesh position={[0, 1.9, -5]} material={mat("#ffe2a0", { e: "#ffc858", ei: 1 })}><planeGeometry args={[3.2, 3.8]} /></mesh><Glow p={[0, 1.9, -1.8]} s={6 * open + 0.01} c="#ffd27a" o={0.7 * open} />
    {[-1, 1].map((s) => <group key={s} position={[s * (0.76 + open * 1.45), 1.85, -1.55]}><RBox s={[1.5, 3.7, 0.08]} rad={0.03} m={mat("#7fc0ff", { r: 0.08, m: 0.2, o: 0.75 })} /><RBox s={[0.08, 3.7, 0.14]} rad={0.03} m={mat("#e9eef7")} position={[-s * 0.71, 0, 0]} /></group>)}
    <group position={[1.05, 0, 0.4]}><RBox s={[0.5, 1.25, 0.4]} rad={0.06} m={mat("#e4ebf7", { r: 0.4 })} position={[0, 0.62, 0]} /><RBox s={[0.6, 0.42, 0.12]} rad={0.05} m={mat("#0c1430", { r: 0.3 })} position={[0, 1.45, 0.05]} rotation={[-0.3, 0, 0]} /><RBox s={[0.5, 0.32, 0.03]} rad={0.012} m={beep > 0.2 ? mat(P.green, { e: P.green, ei: 1.8 }) : mat(P.red, { e: P.red, ei: 0.9 })} position={[0, 1.46, 0.12]} rotation={[-0.3, 0, 0]} />{beep > 0.2 ? <Glow p={[0, 1.5, 0.4]} s={1.8} c={P.green} o={0.6} /> : null}</group>
    <Toy look={SHOPPER} p={[mix(-2.6, -0.5, walk), 0, 0.65]} s={1.02} f={f} pose={{ turn: mix(0.9, 0.35, walk), hop: Math.abs(Math.sin(f / 3.4)) * 0.09 * (1 - walk), smile: 0.8, open: beep * 0.4, brow: 0.3, pupil: [0.6, -0.2], handL: [mix(0.5, 0.98, sp(f, b, 0.3)), mix(-0.5, 0.02, sp(f, b, 0.3)), 0.5], handR: [-0.52, -0.6, 0.15] }}><MemberCard p={[mix(0.5, 1.02, sp(f, b, 0.3)), mix(0.35, 0.88, sp(f, b, 0.3)), 0.68]} r={[-0.1, 0.1, 0.12]} s={0.26} /></Toy>
    {pr > 0.01 ? <group position={[mix(0.45, 0.8, fly), mix(2.75, 1.4, fly), mix(1.5, 0.4, fly)]} scale={pr * (1 - fly * 0.85)}><T3 t="$65" size={0.56} depth={0.35} m={goldMat()} side={mat("#8a4b00", { r: 0.5 })} r={[0, wob(f, 0.8, 0.15), 0]} /></group> : null}</>);
};
/* 18+19 — fees pour in, then equal half of profit */
const Money: S = ({ f }) => {
  const a = A("fees") - 3, h = A("half") - 3, z = Z("half"); const H = 3.5, FE = 0.506; const fill = eo(f, a + 6, W("fees", 8) + 8), mv = ez(f, h - 2, h + 12), big = sp(f, h + 4, 0.3, 0.75), line = ez(f, W("half", 3) - 2, W("half", 3) + 8);
  const hF = H * FE * fill; const nS = 34, dh = (H * FE) / nS; const stack: Inst[] = []; for (let i = 0; i < nS; i++) if ((i + 1) / nS <= fill + 0.001) for (let k = 0; k < 3; k++) stack.push({ p: [[-0.36, 0.36, 0][k] + (rnd(`sx${i}${k}`) - 0.5) * 0.03, dh * (i + 0.5), [0.1, 0.1, 0.62][k]], s: [0.66, dh / 0.14, 0.66] });
  const rain: Inst[] = []; for (let i = 0; i < 70; i++) { const t = ((f - a) / 17 + rnd(`mr${i}`)) % 1; const y = mix(6.4, hF, t * t); if (fill < 0.985) rain.push({ p: [(rnd(`mx${i}`) - 0.5) * 1.3, y, (rnd(`mz${i}`) - 0.5) * 1 + 0.2], r: [t * 9 + i, i, t * 6], s: 0.34 }); }
  const cx = mix(0, -1.02, mv);
  return (<><Stage bg="#08183f" /><Cam p={[mix(-0.7, 0.35, eo(f, a, z)), mix(2.5, 2.9, mv), mix(8.8, 10.6, mv)]} t={[0, mix(1.72, 2.02, mv), 0]} fov={34} /><Rig at={[0, 2, 0]} size={5} /><Floor c="#15306e" /><Backdrop f={f} o={0.18} y={3} />
    <group position={[cx, 0, 0]}><Podium r={1.0} h={0.14} /><group position={[0, 0.14, -0.2]}><Many g={coinG()} m={goldMat()} items={stack} max={nS * 3} /></group><Many g={coinG()} m={goldMat()} items={rain} max={70} sh={false} />
      {mv > 0.5 ? <Label3 t="CARD FEES" w={1.9} h={0.32} p={[0, 0.36, 1.12]} glow={1} fg="#ffffff" bg="#0f2a6c" fs={0.72} /> : null}</group>
    {f < h + 2 ? CROWD.slice(0, 4).map((l, i) => { const t = eo(f, a + i * 5, a + 14 + i * 5); const sd = i % 2 ? 1 : -1; return <Toy key={i} look={l} p={[sd * mix(3.6, 1.36 + (i > 1 ? 0.22 : 0), t), 0, i > 1 ? 1.3 : -0.4]} s={0.72} f={f} seed={i} pose={{ turn: -sd * 0.6, smile: 0.9, hop: Math.abs(Math.sin(f / 4 + i)) * 0.07, handL: [0.5, 0.75 + wob(f, 2, 0.1, i), 0.3], handR: [-0.5, 0.75 + wob(f, 2, 0.1, i + 2), 0.3] }} />; }) : null}
    {big > 0.01 ? <group position={[1.08, 0, 0]}><Podium r={1.0} h={0.14} /><RBox s={[1.35, H, 1.2]} rad={0.07} m={mat("#2a72ff", { r: 0.3, cc: 0.6, e: "#0d3fae", ei: 0.5 })} position={[0, 0.14 + (H * big) / 2, -0.1]} scale={[1, big, 1]} /><Label3 t={"ALL\nOPERATING\nPROFIT"} w={1.25} h={0.95} p={[0, 0.14 + H * big - 0.8, 0.53]} glow={1} fs={0.8} /></group> : null}
    {line > 0.01 ? <><RBox s={[4.3 * line, 0.055, 0.055]} rad={0.02} m={mat(P.white, { e: P.white, ei: 1.4 })} position={[0, 0.14 + H * FE, 0.72]} /><group position={[1.08, 0.14 + H * FE * 0.5, 0.6]} scale={sp(f, W("half", 3), 0.5)}><T3 t="50%" size={0.42} depth={0.3} m={goldMat()} /></group><mesh position={[1.08, 0.14 + (H * FE) / 2, 0.515]}><planeGeometry args={[1.28, H * FE - 0.1]} /><meshBasicMaterial color={P.gold} transparent opacity={0.3 * line} /></mesh></> : null}</>);
};
/* 20+21 — will she pay again? the bodyguard arrives */
const Trust: S = ({ f }) => {
  const a = A("trust") - 3, j = A("job") - 2, r = W("job", 5); const doubt = ez(f, a, a + 10) * (1 - ez(f, j + 8, j + 20)); const come = sp(f, j, 0.45), sh = eo(f, r - 4, r + 3); const push = ez(f, r - 8, r + 8);
  return (<><Stage bg="#0a1c4a" /><Cam p={[mix(0.4, -0.25, eo(f, a, Z("job"))) - push * 0.05, 2.3, mix(mix(7.4, 7.2, eo(f, a, j)), 6.9, push)]} t={[mix(0.1, -0.06, push), 1.72, 0]} fov={34} /><Rig at={[0, 1.6, 0]} size={4.2} /><Warehouse />
    <Toy look={SHOPPER} p={[mix(0, 0.62, ez(f, j - 4, j + 8)), 0, 0]} s={1.12} f={f} pose={{ turn: mix(0, -0.35, come), brow: 0.2, browAsym: 1.3 * doubt, browAng: 0.6 * doubt, smile: mix(0.9, -0.6, doubt), lid: 0.34 * doubt, squint: 0.3 * doubt, pupil: [mix(-0.8 * come, 0.6, doubt), mix(0, -0.7, doubt)], open: come * 0.35, handL: [0.55, 0.05, 0.62], handR: doubt > 0.3 ? [-0.18, 0.12, 0.62] : [-0.5, -0.5, 0.3], roll: 0.1 * doubt }}><MemberCard p={[0.55, 0.92, 0.78]} r={[-0.25, -0.2, 0.1 + wob(f, 0.8, 0.05)]} s={0.34} /></Toy>
    {doubt > 0.05 ? <group position={[-0.72, 2.95, 0.5]} scale={sp(f, a + 6, 0.5) * doubt * cl(1 - come * 1.5)}><T3 t="?" size={0.7} depth={0.3} m={goldMat()} r={[0, wob(f, 0.8, 0.4), 0.15]} /></group> : null}
    {come > 0.01 ? <HotDog p={[-0.82, mix(5, 0, cl(come, 0, 1.08)), 0.45]} s={1.02} f={f} pose={{ agent: f >= r - 6, shades: sh, squash: Math.max(0, 1 - come) * 0.3, brow: 0.1, browAng: 0.7 * sh, smile: mix(0.8, 0.15, sh), handL: sh > 0.4 ? [0.3, -0.42, 0.45] : [0.75, 0.4, 0.2], handR: sh > 0.4 ? [-0.3, -0.42, 0.45] : [-0.75, 0.4, 0.2] }} /> : null}
    {f >= r + 2 && f < r + 14 ? <Glow p={[-0.62, 1.98, 1.1]} s={[2.6 * Math.sin((f - r - 2) / 12 * Math.PI), 0.5]} c="#ffffff" o={0.95} /> : null}</>);
};
/* 22 — she sees the sign */
const Side: S = ({ f }) => {
  const a = A("see") - 3, b = A("side") - 3; const lit = f < W("see", 5) - 2 ? 0.25 : 1, on = sp(f, W("see", 5) - 2, 0.5);
  if (f < b) return (<><Stage bg="#0a1636" /><Cam p={[mix(0.9, 0.25, eo(f, a, b)), mix(1.7, 1.9, eo(f, a, b)), mix(7.6, 6.7, eo(f, a, b))]} t={[0, 2.12, -1]} fov={36} /><Rig at={[0, 2, 0]} size={5} key_={2.4} rimC={P.gold} /><Warehouse dark />
    <group position={[-0.45, 3.75, -2.4]}><PriceTag s={mix(1.4, 1.6, on)} glow={0.75 * lit * on} />{[-0.9, 0.9].map((x) => <Tube key={x} pts={[[x, 0.6, 0], [x, 2, 0], [x, 4, 0]]} rad={0.025} m={mat("#8fa3c8")} />)}</group><Beam p={[0, 5.4, -2]} h={5} r1={2.6} c="#ffd98a" o={0.24 * lit} />
    <Toy look={SHOPPER} p={[0.72, 0, 1]} s={0.9} f={f} pose={{ turn: Math.PI - 0.35, pitch: -0.2, handL: [0.5, mix(-0.5, 0.35, on), 0.2], handR: [-0.52, -0.5, 0.1] }} /><HotDog p={[-0.62, 0, 1.1]} s={0.72} f={f} r={[0, Math.PI + 0.3, 0]} pose={{ handR: [-0.7, 0.7, 0.2] }} /></>);
  const h = sp(f, b + 4, 0.5);
  return (<><Stage bg="#0a1c4a" /><Cam p={[mix(-0.35, 0.3, eo(f, b, Z("side"))), 2.25, mix(6.7, 5.9, eo(f, b, Z("side")))]} t={[0, 1.74, 0]} fov={34} /><Rig at={[0, 1.7, 0]} size={4} keyC="#ffd9a0" key_={3.8} /><Warehouse /><Glow p={[0, 2, -2]} s={7} c={P.gold} o={0.35} />
    <Toy look={SHOPPER} p={[0.52, 0, 0]} s={1.12} f={f} pose={{ smile: 1.2, open: 0.5 * h, brow: 0.6, lid: 0.1, squint: 0.35, lean: 0.07, roll: 0.09, turn: -0.12, handR: [-0.72, -0.18, 0.35], handL: [0.22, 0.05, 0.6] }}><MemberCard p={[0.15, 0.82, 0.76]} r={[-0.1, 0, 0.1]} s={0.3} /></Toy>
    <HotDog p={[-0.78, 0, 0.2]} s={1.0} f={f} pose={{ agent: true, shades: 1, smile: 0.9, lean: -0.07, handL: [0.72, 0.25, 0.3], handR: [-0.6, 0.55 * h, 0.4] }} />
    {[0, 1, 2, 3, 4].map((i) => { const t = ((f - b) / 34 + i * 0.21) % 1; return <group key={i} position={[mix(-1.3, 1.5, rnd(`hh${i}`)), 1.9 + t * 1.7, 0.5]} scale={0.32 * Math.sin(t * Math.PI)} rotation={[0, wob(f, 1, 0.5, i), 0]}><mesh geometry={geo("heart", () => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.bezierCurveTo(-0.9, 0.1, -0.5, 0.75, 0, 0.3); s.bezierCurveTo(0.5, 0.75, 0.9, 0.1, 0, -0.5); return new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); })} material={mat("#ff4058", { r: 0.25, cc: 0.8, e: "#8a0018", ei: 0.4 })} /></group>; })}</>);
};
/* 23 — nine in ten */
const Renew: S = ({ f }) => {
  const a = A("ren1") - 3, b = A("ren2") - 2, z = Z("ren2");
  return (<><Stage bg="#0a1c4a" /><Cam p={[mix(-0.7, 0.4, eo(f, a, z)), 3.1, mix(11.6, 10.6, eo(f, a, z))]} t={[0, 2.02, 0]} fov={34} /><Rig at={[0, 1.4, 0]} size={5} /><Floor c="#17357c" /><Backdrop f={f} o={0.2} y={3.4} />
    {[1, 2].map((r) => <RBox key={r} s={[6.4, r * 0.9, 1.2]} rad={0.05} m={mat("#1d3f8f", { r: 0.5 })} position={[0, r * 0.45, 0.2 - r * 1.15]} />)}
    {CROWD.map((l, i) => { const row = i < 3 ? 0 : i < 6 ? 1 : 2, n = row === 2 ? 4 : 3, k = row === 0 ? i : row === 1 ? i - 3 : i - 6; const x = (k - (n - 1) / 2) * (row === 2 ? 0.98 : 1.14); const no = i === 5; const up = no ? 0 : sp(f, b + (i > 5 ? i - 1 : i) * 3.2, 0.5); const jn = sp(f, a - 6 + i * 1.5, 0.4);
      return <Toy key={i} look={l} p={[x, row * 0.9, 0.95 - row * 1.15]} s={0.62 * jn} f={f} seed={i} pose={{ smile: no ? -0.5 : 0.9, open: up * 0.45, brow: no ? 0 : up * 0.5, lid: no ? 0.4 : 0.1, pupil: no ? [-0.5, -0.8] : [0, 0], hop: Math.max(0, Math.sin(cl(up) * Math.PI)) * 0.25, handL: no ? [0.25, -0.05, 0.6] : [0.5, mix(-0.6, 1.16, up), 0.35], handR: no ? [-0.2, -0.08, 0.6] : [-0.55, -0.6, 0.1], pitch: no ? 0.2 : 0 }}>
        {no ? <RBox s={[0.2, 0.34, 0.03]} rad={0.012} m={mat("#0c1430", { r: 0.2, e: "#4aa3ff", ei: 0.3 })} position={[0.02, 0.78, 0.74]} rotation={[-0.6, 0, 0]} /> : <MemberCard p={[0.5, 0.72 + mix(-0.6, 1.42, up), 0.42]} r={[0, 0, wob(f, 1.4, 0.12, i)]} s={0.36 * cl(up * 2)} />}</Toy>; })}</>);
};
/* 24 — the guard */
const VaultSet: React.FC<{ f: number }> = ({ f }) => (<><Podium p={[0, 0, -2.4]} r={1.35} h={1.25} c="#14306e" /><MemberCard p={[0, 3.02 + wob(f, 0.45, 0.06), -2.4]} r={[0, wob(f, 0.22, 0.4), 0]} s={1.12} /><Glow p={[0, 3, -3.4]} s={7} c={P.gold} o={0.5} /><Beam p={[0, 5, -2.4]} h={7.5} r1={1.8} c="#ffe2ae" o={0.26} />
  {[-1, 1].map((s) => <group key={s}>{[0.6, -1.6].map((z) => <group key={z} position={[s * 1.95, 0, z]}><M g={cyl(0.05, 0.05, 1.1, 18)} m={goldMat()} position={[0, 0.55, 0]} /><Ball m={goldMat()} position={[0, 1.14, 0]} scale={0.1} /><M g={cyl(0.24, 0.26, 0.08, 30)} m={goldMat()} position={[0, 0.04, 0]} /></group>)}<Tube pts={[[s * 1.95, 1, 0.6], [s * 1.95, 0.62, -0.5], [s * 1.95, 1, -1.6]]} rad={0.05} m={mat("#c4162a", { r: 0.7 })} /></group>)}</>);
const Guard: S = ({ f }) => {
  const a = A("prot") - 3, z = Z("prot"), m = W("prot", 8) - 3; const q = ez(f, a, m), up = ez(f, m - 4, z);
  return (<><Stage bg="#060d22" fog={[9, 22]} env={0.6} /><Cam p={[mix(-1.5, 0.35, q), mix(1.0, 1.75, up), mix(5.0, 8.6, q)]} t={[mix(-0.1, 0, q), mix(1.35, 2.0, up), mix(0.4, -0.6, up)]} fov={34} /><Rig at={[0, 1.8, 0]} size={4.6} rimC={P.gold} rimC2="#2f8bff" /><Warehouse dark /><VaultSet f={f} />
    <HotDog p={[0, 0, 0.55]} s={mix(1, 0.9, up)} f={f} pose={{ agent: true, shades: 1, smile: -0.25, browAng: 0.8, brow: 0, turn: Math.sin((f - a) / 15) * 0.28, handL: [0.24, -0.44, 0.46], handR: [-0.24, -0.44, 0.46] }} /></>);
};
/* 25 — never, EVER */
const Never: S = ({ f }) => {
  const a = A("never") - 3, e = A("ever") - 2, t = A("touch") - 2, z = TOTAL;
  const sneak = eo(f, a, e - 4);
  if (f < e) return (<><Stage bg="#060d22" fog={[9, 22]} env={0.65} /><Cam p={[mix(0.2, 0.55, sneak), 2.1, mix(7.9, 7.0, sneak)]} t={[0.4, 1.72, 0]} fov={34} /><Rig at={[0, 1.8, 0]} size={4.6} rimC={P.gold} /><Warehouse dark /><VaultSet f={f} />
    <HotDog p={[-0.08, 0, 0.5]} s={1} f={f} pose={{ agent: true, shades: 1, smile: -0.2, browAng: 0.7, turn: mix(-0.25, 0.1, ez(f, e - 16, e)), handR: [-0.24, -0.5, 0.45], handL: [0.24, -0.5, 0.45] }} tag={<group position={[0, -0.3, 0.1]}>{neckTag("$1.50", 0.56)}</group>} />
    <Toy look={EXEC} p={[mix(3.2, 1.6, sneak), 0, 0.75]} s={1.0} f={f} pose={{ turn: -0.7, lean: 0.14, leanX: 0.05, hop: Math.abs(Math.sin(f / 4)) * 0.05, smile: 1, brow: 0.2, browAsym: 0.8, browAng: 0.6, lid: 0.25, pupil: [-0.7, -0.2], handR: [-0.7, 0.05, 0.75], handL: [0.4, 0.1, 0.4] }}><PriceTag t="$1.75" s={0.42} p={[-0.62, 0.86, 1.0]} r={[0, 0.55, 0.1]} c={P.red} tc="#c4161f" /></Toy></>);
  if (f < t) return (<><Stage bg="#240509" fog={[6, 18]} /><Cam p={[shk(f, e + 2, 0.08), 2.0 + shk(f, e + 2, 0.08, 12, "z"), mix(3.7, 3.2, eo(f, e, t))]} t={[0, 1.86, 0]} fov={34} roll={0.04} /><Rig at={[0, 1.8, 0]} size={3} rim={6} rimC="#ff2a2a" rimC2="#ff5a1f" /><Backdrop c1="#ff2a2a" o={0.35} f={f * 3} y={2} z={-4} />
    <HotDog f={f} contact={false} s={1.05} pose={{ agent: true, shades: mix(1, 1.42, sp(f, e, 0.3)), browAng: 1, brow: -0.1, smile: -0.8, lid: 0.2, pupilS: 0.75, handL: [0.24, -0.5, 0.45], handR: [-0.24, -0.5, 0.45] }} /></>);
  const up = sp(f, t + 2, 0.45), run = ei(f, t + 19, z + 6);
  return (<><Stage fog={[11, 24]} env={0.6} /><Cam p={mix3([0.2, 2.45, 7.7], [0.5, 2.8, 7.4], eo(f, t, z))} t={[0.12, 1.95, 0]} fov={34} /><Rig at={[0, 2, 0]} from={[-2.4, 6, 4]} size={4} key_={3.4} rim={4} rimC="#ff3b3b" /><Warehouse dark /><Beam p={[0, 5.2, 0]} h={8.4} r1={2.4} o={0.15} c="#ffe2ae" /><Counter />
    <HotDog p={[-0.38, 1.1, 0]} s={1.02} f={f} pose={{ agent: true, shades: 1, smile: 0.9, browAng: 0.5, handR: [-0.3, -0.52, 0.45], handL: [0.3, -0.52, 0.45] }} />
    <group position={[0.35, mix(-4.6, 0.3, up), -2.4]}><Toy look={FOUNDER} s={1.75} f={f} contact={false} pose={{ ...angry, pupil: [0.4, -0.35], handL: [0.75, 0.35, 0.5] }} /></group>
    <Toy look={EXEC} p={[1.42 + run * 2.6, 0.55 + Math.max(0, Math.sin((f - t - 3) / 6)) * 0.22 * (f > t + 3 ? 1 : 0), 0.35]} s={0.98} f={f} contact={false} pose={{ ...scared, turn: mix(-0.35, 1.2, run), open: 0.75, smile: -0.2, shiver: 1, pupil: [-0.5, 0.6], handR: [-0.62, 0.62, 0.3], handL: [0.62, 0.62, 0.3] }} />
    {(() => { const d = Math.max(0, f - t - 3) / 30; return <group position={[0.5 + d * 1.2, 2.05 + d * 2.6 - d * d * 7, 1.1]} rotation={[d * 6, 0, d * 9]}><PriceTag t="$1.75" s={0.5} c={P.red} tc="#c4161f" /></group>; })()}
    <Glow p={[0, 4.4, -4]} s={9} c="#ff2a2a" o={0.5 * up} /></>);
};

/** [first frame, shot] — cuts land just before the word that names them */
export const SHOTS: [number, S, string][] = [
  [0, Hook1, "cut"], [A("hook2") - 1, Hook2, "smash"], [A("hook3") - 3, Hook3, "whip"], [A("combo1") - 4, Combo, "flash"], [A("infl1") - 3, Balloon, "whip"],
  [A("exec1") - 3, Panic, "whip"], [A("found1") - 4, Answer, "cut"], [A("chg1") - 3, Everything, "flash"], [A("supp") - 2, Supplier, "whip"], [W("fact1", 1) - 2, Factories, "whip"], [A("cola") - 2, Cola, "whip"],
  [A("vol1") - 3, Volume, "flash"], [A("why") - 3, Why, "dark"], [A("this") - 2, Reveal, "smash"], [A("mem1") - 2, Door, "whip"], [A("fees") - 3, Money, "whip"], [A("trust") - 3, Trust, "whip"],
  [A("see") - 3, Side, "cut"], [A("ren1") - 3, Renew, "whip"], [A("prot") - 3, Guard, "dark"], [A("never") - 3, Never, "cut"],
];
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && f >= SHOTS[i + 1][0]) i++; return i; };
export const Film: React.FC<{ f: number }> = ({ f }) => { const C = SHOTS[shotAt(f)][1]; return <C key={shotAt(f)} f={f} />; };
export { Contact };
