/** Props: hot dog mascot, cup, price tag, coins, member card, crates, factory, shelves. */
import React from "react";
import * as THREE from "three";
import { Ball, Contact, Glow, Inst, Label3, M, Many, P, RBox, T3, Tube, V3, capsule, cyl, geo, goldMat, lathe, mat, rnd } from "./core";
import { Eye, Face, Mouth } from "./Toy";

export type DogPose = Face & { lean?: number; squash?: number; turn?: number; hop?: number; handL?: V3; handR?: V3; legs?: boolean; arms?: boolean; face?: boolean; shades?: number; agent?: boolean; shiver?: number; walk?: number };
const SR = 0.31;
const dogZ = (x: number, _y: number) => Math.sqrt(Math.max(0.004, SR * SR - x * x));
const mustardPts = (): V3[] => Array.from({ length: 41 }).map((_, i) => { const y = -0.04 - i * 0.0185, x = Math.sin(i / 40 * Math.PI * 9) * 0.135; return [x, y, dogZ(x, y) + 0.012] as V3; });

export const HotDog: React.FC<{ pose?: DogPose; p?: V3; s?: number; f?: number; r?: V3; contact?: boolean; tag?: React.ReactNode }> = ({ pose: q = {}, p = [0, 0, 0], s = 1, f = 0, r = [0, 0, 0], contact = true, tag }) => {
  const legs = q.legs ?? true, arms = q.arms ?? true, face = q.face ?? true;
  const base = legs ? 0.38 : 0, H = 0.98; const sq = (q.squash ?? 0) + Math.sin(f / 30 * 3) * 0.008;
  const bt = (f + 20) % 76, blink = bt < 5 ? 1 - Math.abs(bt - 2.5) / 2.5 : 0; const lid = Math.max(q.lid ?? 0, blink);
  const limb = mat("#8f2a1c", { r: 0.4 }), glove = mat(P.white, { r: 0.55 }), bun = mat(P.bun, { r: 0.62 }), inn = mat(P.bunIn, { r: 0.85 });
  const shv = q.shiver ? Math.sin(f * 2.7) * 0.02 * q.shiver : 0; const w = q.walk ?? 0;
  const arm = (sd: 1 | -1, to: V3) => { const a: V3 = [sd * 0.5, 0.02, 0.05]; const e: V3 = [(a[0] + to[0]) / 2 + sd * 0.12, (a[1] + to[1]) / 2 - 0.12, (a[2] + to[2]) / 2]; return <group key={sd}><Tube pts={[a, e, to]} rad={0.05} m={limb} /><Ball m={glove} position={to} scale={[0.125, 0.135, 0.115]} /><Ball m={glove} position={[to[0] - sd * 0.09, to[1] + 0.07, to[2] + 0.04]} scale={[0.045, 0.075, 0.045]} /></group>; };
  return (
    <group position={[p[0] + shv, p[1], p[2]]} scale={s} rotation={r}>
      {contact ? <Contact s={[1.9, 1.4]} /> : null}
      <group rotation={[0, q.turn ?? 0, 0]}>
        {legs ? [-1, 1].map((sd) => <group key={sd}><Tube pts={[[sd * 0.2, 0.46 + (q.hop ?? 0), 0], [sd * 0.23, 0.25 + (q.hop ?? 0) * 0.5, 0.03], [sd * 0.22, 0.1 + Math.max(0, Math.sin(w + (sd > 0 ? 0 : Math.PI))) * 0.16, 0]]} rad={0.055} m={limb} /><RBox s={[0.23, 0.15, 0.36]} rad={0.07} m={q.agent ? mat("#10131f", { r: 0.2 }) : mat(P.blue, { r: 0.4 })} position={[sd * 0.23, 0.075 + Math.max(0, Math.sin(w + (sd > 0 ? 0 : Math.PI))) * 0.16, 0.07]} /></group>) : null}
        <group position={[0, base + H * (1 + sq * 0.5) + (q.hop ?? 0), 0]} rotation={[0, 0, q.lean ?? 0]} scale={[1 - sq * 0.5, 1 + sq, 1 - sq * 0.5]}>
          <group>
            {[-1, 1].map((sd) => <group key={sd}><M g={capsule(0.36, 0.98)} m={bun} position={[sd * 0.27, 0, -0.08]} scale={[0.82, 1, 0.92]} rotation={[0, 0, sd * -0.02]} /><M g={capsule(0.27, 0.96)} m={inn} position={[sd * 0.215, 0, 0.06]} scale={[0.82, 1, 0.82]} /></group>)}
            <M g={capsule(SR, 1.42)} m={mat(P.sausage, { r: 0.28, cc: 0.8, e: "#4a0a00", ei: 0.35 })} />
            <Tube pts={mustardPts()} rad={0.042} seg={150} m={mat(P.mustard, { r: 0.25, cc: 0.6, e: "#7a4a00", ei: 0.3 })} />
          </group>
          {face ? <group position={[0, 0.42, 0]}>
            {[-1, 1].map((sd) => <Eye key={sd} p={[sd * 0.135, 0.12, dogZ(0.135, 0) - 0.02]} s={(q.shades ?? 0) > 0.93 && (q.shades ?? 0) < 1.04 ? 0.3 : 0.82 * (q.eyeS ?? 1)} lid={lid} squint={q.squint ?? 0} pupil={q.pupil ?? [0, 0]} pupilS={q.pupilS ?? 1} skin={"#a83320"} rot={[0, sd * 0.12, 0]} />)}
            {[-1, 1].map((sd) => <M key={sd} g={capsule(0.024, 0.13)} m={mat("#4a120b", { r: 0.6 })} position={[sd * 0.14, 0.325 + (q.brow ?? 0) * 0.07 + (sd > 0 ? (q.browAsym ?? 0) * 0.07 : 0), dogZ(0.14, 0) + 0.04]} rotation={[0, sd * 0.3, Math.PI / 2 + sd * (q.browAng ?? 0) * 0.55]} />)}
            <Mouth y={-0.13} open={q.open ?? 0} smile={q.smile ?? 0.5} w={(q.mouthW ?? 0.26)} teeth={q.teeth ?? true} zf={dogZ} />
            {(q.shades ?? 0) > 0.01 ? <group position={[0, 0.13 + (1 - q.shades!) * 0.55, 0.05]} rotation={[(1 - q.shades!) * -0.3, 0, 0]}>{[-1, 1].map((sd) => <RBox key={sd} s={[0.29, 0.25, 0.05]} rad={0.055} m={mat("#05070d", { r: 0.06, m: 0.4, cc: 1 })} position={[sd * 0.145, 0, 0.36]} rotation={[0, sd * 0.2, 0]} />)}<RBox s={[0.6, 0.045, 0.05]} rad={0.02} m={mat("#05070d", { r: 0.1 })} position={[0, 0.085, 0.36]} />{[-1, 1].map((sd) => <RBox key={sd} s={[0.03, 0.04, 0.4]} rad={0.012} m={mat("#05070d", { r: 0.1 })} position={[sd * 0.3, 0.07, 0.17]} />)}</group> : null}
            {q.agent ? <group><Ball m={mat(P.white, { r: 0.4 })} position={[0.33, 0.06, 0.13]} scale={0.045} /><Tube pts={[[0.34, 0.04, 0.12], [0.4, -0.04, 0.14], [0.35, -0.1, 0.14], [0.41, -0.17, 0.13], [0.36, -0.24, 0.13], [0.42, -0.32, 0.12], [0.4, -0.45, 0.1]]} rad={0.012} m={mat("#e8edf6", { r: 0.4 })} /></group> : null}
          </group> : null}
          {q.agent ? <group position={[0, -0.12, 0.36]}><RBox s={[0.1, 0.09, 0.06]} rad={0.025} m={mat("#0c0f1a", { r: 0.4 })} />{[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.12, 0, 0]} rotation={[0, 0, sd * Math.PI / 2]} material={mat("#0c0f1a", { r: 0.4 })} geometry={geo("bow", () => new THREE.ConeGeometry(0.1, 0.17, 18))} scale={[1, 1, 0.5]} />)}</group> : null}
          {arms ? <>{arm(-1, q.handR ?? [-0.78, -0.3, 0.12])}{arm(1, q.handL ?? [0.78, -0.3, 0.12])}</> : null}
          {tag}
        </group>
      </group>
    </group>
  );
};
/** simple hot dog (few triangles) for crowds and conveyor belts */
export const DogBits: React.FC<{ items: Inst[]; max: number }> = ({ items, max }) => (<>
  <Many max={max} g={geo("dbun", () => { const g = new THREE.CapsuleGeometry(0.3, 0.8, 6, 14); g.rotateZ(Math.PI / 2); g.scale(1, 0.75, 1); return g; })} m={mat(P.bun, { r: 0.65 })} items={items} />
  <Many max={max} g={geo("dsau", () => { const g = new THREE.CapsuleGeometry(0.17, 1.2, 6, 14); g.rotateZ(Math.PI / 2); g.translate(0, 0.16, 0); return g; })} m={mat(P.sausage, { r: 0.3, e: "#4a0a00", ei: 0.4 })} items={items} />
  <Many max={max} g={geo("dmus", () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 11 }).map((_, i) => new THREE.Vector3(-0.55 + i * 0.11, 0.34, i % 2 ? 0.07 : -0.07))), 40, 0.035, 6))} m={mat(P.mustard, { r: 0.3 })} items={items} sh={false} />
</>);

export const Cup: React.FC<{ c?: string; p?: V3; s?: number; r?: V3; label?: string; contact?: boolean }> = ({ c = P.red, p = [0, 0, 0], s = 1, r = [0, 0, 0], label = "COLA", contact = true }) => (
  <group position={p} scale={s} rotation={r}>{contact ? <Contact s={1.3} o={0.6} /> : null}
    <M g={lathe("cup", [[0, 0], [0.3, 0], [0.32, 0.03], [0.42, 1.02], [0.44, 1.04]])} m={mat(P.white, { r: 0.45 })} />
    <M g={lathe("cupband", [[0.342, 0.2], [0.352, 0.21], [0.413, 0.84], [0.405, 0.85]])} m={mat(c, { r: 0.35, cc: 0.5 })} />
    <Label3 t={label} w={0.56} h={0.24} p={[0, 0.53, 0.405]} r={[0.09, 0, 0]} />
    <M g={lathe("lid", [[0, 1.13], [0.33, 1.13], [0.36, 1.1], [0.46, 1.09], [0.47, 1.05], [0.46, 1.02]])} m={mat("#f4f7fc", { r: 0.25 })} />
    <M g={cyl(0.035, 0.035, 0.62, 16)} m={mat(c, { r: 0.4 })} position={[0.08, 1.38, 0]} rotation={[0, 0, -0.14]} />
  </group>
);

export const PriceTag: React.FC<{ t?: string; p?: V3; s?: number; r?: V3; c?: string; tc?: string; w?: number; glow?: number }> = ({ t = "$1.50", p = [0, 0, 0], s = 1, r = [0, 0, 0], c = P.gold, tc = "#0b1836", w = 1.7, glow = 0 }) => (
  <group position={p} scale={s} rotation={r}>
    {glow > 0 ? <Glow p={[0, 0, -0.2]} s={[w * 2.4, 2.4]} c={c} o={glow} /> : null}
    <RBox s={[w, 0.78, 0.12]} rad={0.055} m={c === P.gold ? mat(P.gold, { r: 0.3, m: 0.35, e: "#6b3d00", ei: 0.5 }) : mat(c, { r: 0.4 })} />
    <RBox s={[w - 0.12, 0.66, 0.02]} rad={0.009} m={mat("#fff6df", { r: 0.5, e: "#8a7a50", ei: 0.25 })} position={[0, 0, 0.062]} />
    <T3 t={t} size={0.36} depth={0.16} m={mat(tc, { r: 0.35 })} p={[0, 0, 0.1]} />
  </group>
);

export const coinG = () => geo("coin", () => { const g = new THREE.LatheGeometry([[0, -0.05], [0.4, -0.05], [0.44, -0.07], [0.5, -0.07], [0.52, -0.05], [0.52, 0.05], [0.5, 0.07], [0.44, 0.07], [0.4, 0.05], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 32); return g; });
export const Coin: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => <group position={p} rotation={r} scale={s}><M g={coinG()} m={goldMat()} rotation={[Math.PI / 2, 0, 0]} /><T3 t="$" size={0.42} depth={0.25} m={goldMat()} p={[0, 0, 0.05]} /></group>;

export const MemberCard: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <RBox s={[2.6, 1.62, 0.07]} rad={0.034} m={mat("#1546b8", { r: 0.28, m: 0.2, cc: 1, e: "#0a2a80", ei: 0.5 })} />
    <RBox s={[2.6, 0.3, 0.075]} rad={0.03} m={goldMat()} position={[0, 0.42, 0]} />
    <Label3 t="MEMBER" w={1.5} h={0.34} p={[-0.42, 0.02, 0.042]} glow={1} fs={0.95} />
    <Label3 t="VALID WHILE YOU TRUST US" w={1.5} h={0.12} p={[-0.42, -0.22, 0.042]} glow={1} fg="#a9cbff" weight={600} />
    <RBox s={[0.62, 0.7, 0.02]} rad={0.009} m={mat("#dfeaff", { r: 0.5 })} position={[0.85, -0.18, 0.036]} />
    <Ball m={mat(P.skin3, { r: 0.6 })} position={[0.85, -0.08, 0.05]} scale={[0.13, 0.15, 0.03]} sh={false} /><Ball m={mat(P.gold, { r: 0.6 })} position={[0.85, -0.42, 0.045]} scale={[0.22, 0.17, 0.03]} sh={false} />
    {Array.from({ length: 22 }).map((_, i) => <mesh key={i} position={[-1.12 + i * 0.062, -0.55, 0.04]} material={mat(P.white, { r: 0.6 })}><planeGeometry args={[rnd(`bc${i}`) > 0.5 ? 0.034 : 0.016, 0.24]} /></mesh>)}
  </group>
);

export const Crate: React.FC<{ s?: V3; p?: V3; r?: V3; c?: string; t?: string; tc?: string }> = ({ s = [1.2, 0.9, 0.9], p = [0, 0, 0], r = [0, 0, 0], c = P.card, t, tc = "#5a3a17" }) => (
  <group position={p} rotation={r}><RBox s={s} rad={0.03} m={mat(c, { r: 0.85 })} /><RBox s={[0.16, s[1] + 0.012, s[2] + 0.012]} rad={0.01} m={mat("#e9d1a4", { r: 0.7 })} />{t ? <Label3 t={t} w={s[0] * 0.95} h={s[1] * 0.42} p={[0, 0, s[2] / 2 + 0.012]} fg={tc} /> : null}</group>
);

/** warehouse racking, instanced */
export const Racks: React.FC<{ x?: number; z0?: number; n?: number; side?: 1 | -1; lvl?: number }> = ({ x = 4.6, z0 = 3, n = 7, side = 1, lvl = 4 }) => {
  const boxes: Inst[] = [], posts: Inst[] = [], beams: Inst[] = []; const cs = ["#c79a5b", "#b98746", "#d6ac6d", "#2c62d6", "#e0453a", "#e9eef7", "#f3b53a"];
  for (let i = 0; i < n; i++) { const z = z0 - i * 2.4; posts.push({ p: [side * (x - 0.75), 3.2, z + 1.2] }, { p: [side * (x + 0.75), 3.2, z + 1.2] });
    for (let l = 0; l < lvl; l++) { const y = l * 1.6; beams.push({ p: [side * (x - 0.75), y + 0.05, z], s: [1, 1, 1] });
      for (let k = 0; k < 2; k++) { const q = rnd(`rk${side}${i}${l}${k}`); boxes.push({ p: [side * (x + (q - 0.5) * 0.2), y + 0.1 + (0.95 + q * 0.4) / 2, z - 0.55 + k * 1.12], s: [1.3, 0.95 + q * 0.4, 0.98], c: cs[Math.floor(rnd(`rc${side}${i}${l}${k}`) * cs.length)] }); } } }
  return (<>
    <Many g={geo("rkbox", () => new THREE.BoxGeometry(1, 1, 1))} m={mat("#ffffff", { r: 0.8 })} items={boxes} />
    <Many g={geo("rkpost", () => new THREE.BoxGeometry(0.1, 6.6, 0.1))} m={mat("#1f55c8", { r: 0.4, m: 0.3 })} items={posts} />
    <Many g={geo("rkbeam", () => new THREE.BoxGeometry(0.08, 0.14, 2.4))} m={mat("#ff8a1f", { r: 0.4, m: 0.2 })} items={beams} />
  </>);
};

export const Factory: React.FC<{ p?: V3; s?: number; grow?: number; f?: number; r?: V3; seed?: number }> = ({ p = [0, 0, 0], s = 1, grow = 1, f = 0, r = [0, 0, 0], seed = 0 }) => {
  if (grow <= 0.01) return null; const wall = mat("#2456c4", { r: 0.55 }), dark = mat("#142b66", { r: 0.6 }), win = mat("#ffd070", { e: "#ffae2b", ei: 1.6 });
  const roof = geo("saw", () => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(1, 0); sh.lineTo(1, 0.55); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 1.9, bevelEnabled: false }); g.translate(-0.5, 0, -0.95); return g; });
  return (<group position={p} rotation={r} scale={[s, s * grow, s]}><Contact s={[5, 3.4]} />
    <RBox s={[3, 1.5, 1.9]} rad={0.05} m={wall} position={[0, 0.75, 0]} /><RBox s={[3.06, 0.2, 1.96]} rad={0.04} m={dark} position={[0, 0.1, 0]} />
    {[-1, 0, 1].map((i) => <M key={i} g={roof} m={dark} position={[i * 1, 1.5, 0]} />)}
    {[-1.05, -0.35, 0.35, 1.05].map((x) => <RBox key={x} s={[0.46, 0.4, 0.05]} rad={0.02} m={win} position={[x, 0.62, 0.95]} />)}
    <Label3 t="HOT DOG FACTORY" w={2.8} h={0.42} p={[0, 1.18, 0.965]} glow={1} fs={0.85} />
    {[[-1.05, 1.1], [-0.55, 0.8]].map(([x, h], i) => <group key={i}><M g={cyl(0.15, 0.19, 1.6)} m={mat("#e9eef7", { r: 0.5 })} position={[x, 1.6 + h, -0.45]} /><M g={cyl(0.165, 0.165, 0.22)} m={mat(P.red, { r: 0.5 })} position={[x, 2.2 + h, -0.45]} />
      {[0, 1, 2, 3].map((k) => { const t = ((f * 0.028 + k * 0.25 + i * 0.12 + seed * 0.1) % 1); return <Ball key={k} m={mat("#c9d6f2", { r: 1, o: Number((0.6 * (1 - t)).toFixed(1)) || 0.05 })} sh={false} position={[x + t * 0.6, 2.4 + h + t * 1.5, -0.45]} scale={0.13 + t * 0.34} />; })}</group>)}
  </group>);
};
