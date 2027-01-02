/** Toy-style human character. Everything is driven by a Pose, so scenes stay pure functions of the frame. */
import React, { useMemo } from "react";
import * as THREE from "three";
import { Ball, Contact, Glow, M, P, RBox, Tube, V3, capsule, cyl, geo, goldMat, lathe, mat, mix, sphere } from "./core";

export type Face = {
  open?: number; smile?: number; mouthW?: number; teeth?: boolean;
  brow?: number; browAng?: number; browAsym?: number; lid?: number; squint?: number; pupil?: [number, number]; pupilS?: number; eyeS?: number;
};
export type Pose = Face & { yaw?: number; pitch?: number; roll?: number; lean?: number; leanX?: number; squash?: number; turn?: number; handL?: V3; handR?: V3; hop?: number; sit?: boolean; shiver?: number; /** walk cycle phase in radians */ walk?: number; /** 0..1 amount of falling tears */ tears?: number };
export type Look = { skin: string; hair: "silver" | "quiff" | "bun" | "curly" | "bob" | "buzz" | "cap" | "beanie" | "pig"; hairC: string; top: string; pants?: string; shirt?: string; tie?: string; suit?: boolean; glasses?: string | null; stache?: string | null; tag?: string; slim?: number; h?: number; blush?: boolean; hood?: boolean; /** head size multiplier */ headS?: number; beard?: string; /** snow on shoulders and head, 0..1 */ snow?: number };

const HR = 0.62, HS: V3 = [1, 1.06, 0.94];
const headZ = (x: number, y: number, off = 0) => Math.sqrt(Math.max(0.02, 1 - (x / (HR * HS[0])) ** 2 - (y / (HR * HS[1])) ** 2)) * HR * HS[2] + off;

/** Mouth built from curves and wrapped on the head ellipsoid. */
const Mouth: React.FC<{ y: number; open: number; smile: number; w: number; teeth: boolean; zf?: (x: number, y: number) => number }> = ({ y, open, smile, w, teeth, zf = headZ }) => {
  const make = (top: (u: number) => number, bot: (u: number) => number, off: number) => {
    const n = 22, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) { const u = i / n, x = (u - 0.5) * w; for (let j = 0; j <= 4; j++) { const yy = y + mix(top(u), bot(u), j / 4); pos.push(x, yy, zf(x, yy) + off); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  const curve = (u: number) => smile * 0.13 * (4 * (u - 0.5) ** 2 - 0.5);
  const round = (u: number) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.6);
  const th = 0.016, H = open * 0.3;
  const top = (u: number) => curve(u) + th * round(u), bot = (u: number) => curve(u) - (th + H) * round(u);
  const k = [y, open, smile, w].map((v) => v.toFixed(2)).join();
  const [a, b, c] = useMemo(() => [make(top, bot, 0.006), make((u) => top(u) - 0.012, (u) => top(u) - 0.012 - Math.min(H * 0.34, 0.06) * round(u), 0.011), make((u) => mix(bot(u), top(u), 0.42 * round(u)), (u) => bot(u) + 0.012, 0.01)], [k]); // eslint-disable-line react-hooks/exhaustive-deps
  return (<group>
    <mesh geometry={a} material={mat("#4a0d16", { r: 0.7, side: THREE.DoubleSide })} />
    {open > 0.12 && teeth ? <mesh geometry={b} material={mat("#ffffff", { r: 0.3, side: THREE.DoubleSide })} /> : null}
    {open > 0.25 ? <mesh geometry={c} material={mat("#f0616d", { r: 0.5, side: THREE.DoubleSide })} /> : null}
  </group>);
};

export const Eye: React.FC<{ p: V3; s?: number; lid: number; squint: number; pupil: [number, number]; pupilS: number; skin: string; rot?: V3 }> = ({ p, s = 1, lid, squint, pupil, pupilS, skin, rot = [0, 0, 0] }) => {
  const R = 0.165;
  const lidG = geo("lid", () => new THREE.SphereGeometry(R * 1.07, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2));
  const px = pupil[0] * 0.55, py = pupil[1] * 0.5;
  return (<group position={p} scale={[s, s * 1.12, s * 0.8]} rotation={rot}>
    <Ball m={mat("#ffffff", { r: 0.18 })} scale={R} />
    <group rotation={[-py, px, 0]}>
      <mesh geometry={geo(`pupil${pupilS.toFixed(2)}`, () => new THREE.SphereGeometry(R * 1.02, 32, 18, 0, Math.PI * 2, 0, 0.55 * +pupilS.toFixed(2)))} material={mat("#12172a", { r: 0.12 })} rotation={[Math.PI / 2, 0, 0]} />
      <mesh geometry={sphere(12)} scale={0.024} position={[0.036, 0.05, R * 1.0]} material={mat("#ffffff", { e: "#ffffff", ei: 1 })} />
    </group>
    <M g={lidG} m={mat(skin, { r: 0.55 })} rotation={[mix(-1.25, 1.35, lid), 0, 0]} sh={false} />
    {squint > 0.01 ? <M g={lidG} m={mat(skin, { r: 0.55 })} rotation={[Math.PI - mix(-1.25, 0.35, squint), 0, 0]} sh={false} /> : null}
  </group>);
};

const Hair: React.FC<{ k: Look["hair"]; c: string }> = ({ k, c }) => {
  const m = mat(c, { r: 0.55 });
  const cap = (len: number, rx: number, s = 1.07, y = 0.03, z = -0.03) => <M g={geo(`hc${len}`, () => new THREE.SphereGeometry(HR, 40, 24, 0, Math.PI * 2, 0, len))} m={m} position={[0, y, z]} rotation={[rx, 0, 0]} scale={[HS[0] * s, HS[1] * s, HS[2] * s]} />;
  const b = (x: number, y: number, z: number, s: number | V3, i: number, r: V3 = [0, 0, 0]) => <Ball key={i} m={m} position={[x, y, z]} scale={s} rotation={r} />;
  if (k === "silver") return <>{cap(1.5, -0.95, 1.05)}{[-1, 1].map((s, i) => <React.Fragment key={i}>{b(s * 0.57, 0.05, -0.08, [0.13, 0.26, 0.22], 1)}{b(s * 0.52, 0.28, -0.05, [0.15, 0.2, 0.26], 2)}</React.Fragment>)}{b(-0.16, 0.6, 0.12, [0.34, 0.13, 0.26], 9, [0.1, 0, 0.18])}{b(0.2, 0.61, 0.06, [0.3, 0.12, 0.26], 10, [0, 0, -0.2])}</>;
  if (k === "quiff") return <>{cap(1.45, -0.62)}{[-1, 1].map((s, i) => b(s * 0.56, 0.1, 0.02, [0.1, 0.24, 0.16], i))}{b(-0.2, 0.62, 0.24, [0.26, 0.17, 0.24], 5, [0, 0, 0.3])}{b(0.08, 0.68, 0.26, [0.3, 0.2, 0.25], 6, [0, 0, 0.15])}{b(0.3, 0.62, 0.2, [0.2, 0.15, 0.22], 7, [0, 0, -0.35])}</>;
  if (k === "bun") return <>{cap(1.5, -0.55, 1.09)}{b(0, 0.82, -0.18, 0.25, 1)}{[-1, 1].map((s, i) => b(s * 0.55, -0.02, 0.04, [0.12, 0.34, 0.17], 2 + i))}{b(-0.2, 0.5, 0.36, [0.3, 0.16, 0.16], 6, [0.3, 0, 0.4])}{b(0.22, 0.5, 0.35, [0.28, 0.16, 0.16], 7, [0.3, 0, -0.45])}</>;
  if (k === "bob") return <>{cap(1.6, -0.5, 1.1)}{[-1, 1].map((s, i) => b(s * 0.54, -0.16, -0.04, [0.18, 0.46, 0.3], i))}{b(0, 0.52, 0.34, [0.46, 0.17, 0.2], 6, [0.3, 0, 0])}{b(0, -0.1, -0.4, [0.55, 0.5, 0.3], 8)}</>;
  if (k === "curly") return <>{cap(1.5, -0.55, 1.05)}{Array.from({ length: 26 }).map((_, i) => { const a = (i % 13) / 13 * Math.PI * 1.5 + Math.PI * 0.75 + Math.PI, r = i < 13 ? 0.6 : 0.42, y = i < 13 ? 0.24 + (i % 3) * 0.08 : 0.55 + (i % 2) * 0.08; return b(Math.sin(a) * r, y, Math.cos(a) * r * 0.9 - 0.06, 0.2, i); })}{b(-0.22, 0.56, 0.32, 0.17, 40)}{b(0.02, 0.6, 0.36, 0.18, 41)}{b(0.25, 0.56, 0.32, 0.17, 42)}</>;
  if (k === "pig") return <>{cap(1.5, -0.55, 1.08)}{[-1, 1].map((s, i) => <React.Fragment key={i}>{b(s * 0.66, 0.3, -0.1, 0.13, 1)}{b(s * 0.84, 0.22, -0.1, [0.2, 0.26, 0.2], 2, [0, 0, s * 0.5])}<Ball m={mat("#ffd45e", { r: 0.5 })} position={[s * 0.68, 0.32, -0.02]} scale={0.085} /></React.Fragment>)}{b(-0.2, 0.52, 0.34, [0.3, 0.15, 0.16], 6, [0.3, 0, 0.35])}{b(0.22, 0.52, 0.34, [0.28, 0.15, 0.16], 7, [0.3, 0, -0.4])}</>;
  if (k === "buzz") return <>{cap(1.35, -0.55, 1.03)}</>;
  if (k === "cap") return <>{cap(1.3, -0.35, 1.1, 0.06)}<M g={cyl(0.36, 0.36, 0.05)} m={m} position={[0, 0.36, 0.56]} rotation={[0.18, 0, 0]} scale={[1.1, 1, 0.9]} /></>;
  return <>{cap(1.42, -0.3, 1.11, 0.06)}<Ball m={mat(P.white, { r: 0.9 })} position={[0, 0.78, -0.05]} scale={0.14} /><M g={geo("beanieband", () => new THREE.TorusGeometry(0.6, 0.08, 14, 40))} m={mat(P.white, { r: 0.9 })} position={[0, 0.27, 0]} rotation={[Math.PI / 2 - 0.3, 0, 0]} scale={[1.04, 1, 1]} /></>;
};

const Arm: React.FC<{ side: 1 | -1; to: V3; m: THREE.Material; skin: string; w: number }> = ({ side, to, m, skin, w }) => {
  const s: V3 = [side * w, -0.06, 0]; const dx = to[0] - s[0], dy = to[1] - s[1], dz = to[2] - s[2]; const d = Math.hypot(dx, dy, dz); const slack = Math.max(0, 1 - d / 1.35);
  const e: V3 = [s[0] + dx * 0.5 + side * (0.1 + slack * 0.5), s[1] + dy * 0.5 - slack * 0.45, s[2] + dz * 0.45 - slack * 0.25];
  const u: V3 = [to[0] - (to[0] - e[0]) * 0.12, to[1] - (to[1] - e[1]) * 0.12, to[2] - (to[2] - e[2]) * 0.12];
  return (<group><Tube pts={[s, e, u]} rad={0.115} m={m} /><Ball m={m} position={s} scale={0.135} /><Ball m={mat(P.white, { r: 0.6 })} position={u} scale={0.125} />
    <Ball m={mat(skin, { r: 0.5 })} position={to} scale={[0.145, 0.155, 0.13]} /><Ball m={mat(skin, { r: 0.5 })} position={[to[0] - side * 0.11, to[1] + 0.07, to[2] + 0.05]} scale={[0.055, 0.09, 0.055]} rotation={[0, 0, side * 0.5]} /></group>);
};

export const Toy: React.FC<{ look: Look; pose?: Pose; p?: V3; s?: number; f?: number; seed?: number; contact?: boolean; children?: React.ReactNode }> = ({ look: L, pose: q = {}, p = [0, 0, 0], s = 1, f = 0, seed = 0, contact = true, children }) => {
  const blinkT = (f + seed * 37) % 84, blink = blinkT < 5 ? 1 - Math.abs(blinkT - 2.5) / 2.5 : 0;
  const lid = Math.max(q.lid ?? 0.12, blink), eS = q.eyeS ?? 1;
  const breathe = Math.sin(f / 30 * 2.4 + seed) * 0.012;
  const sq = (q.squash ?? 0) + breathe, w = 0.43 * (L.slim ?? 1);
  const top = mat(L.top, { r: 0.72 }), skin = mat(L.skin, { r: 0.52 });
  const legH = q.sit ? 0.2 : 0.42, bodyY = legH;
  const shv = q.shiver ? Math.sin(f * 2.9) * 0.022 * q.shiver : 0;
  const torso = lathe(`torso`, [[0, 0], [0.36, 0], [0.43, 0.06], [0.45, 0.22], [0.43, 0.5], [0.37, 0.74], [0.24, 0.9], [0.13, 0.95], [0, 0.96]]);
  const shoulder = 0.72, chinY = 0.96 + 0.52;
  const brow = (sd: 1 | -1) => { const h = (q.brow ?? 0) * 0.1 + (sd === 1 ? (q.browAsym ?? 0) * 0.1 : 0); const x = sd * 0.215, y = 0.335 + h; return <M g={capsule(L.stache ? 0.048 : 0.034, 0.2)} m={mat(L.hair === "beanie" || L.hair === "cap" ? "#3a2618" : L.hairC, { r: 0.6 })} position={[x, y, headZ(x, Math.min(y, 0.42), 0.025)]} rotation={[0, sd * 0.35, Math.PI / 2 + sd * (q.browAng ?? 0) * 0.55]} />; };
  return (
    <group position={[p[0] + shv, p[1], p[2]]} scale={s * (L.h ?? 1)} rotation={[0, q.turn ?? 0, 0]}>
      {contact ? <Contact s={1.9} /> : null}
      {q.sit ? null : [-1, 1].map((sd) => <group key={sd} position={q.walk === undefined ? [0, 0, 0] : [0, Math.max(0, Math.cos(q.walk + (sd > 0 ? Math.PI : 0))) * 0.13, Math.sin(q.walk + (sd > 0 ? Math.PI : 0)) * 0.26]} rotation={q.walk === undefined ? [0, 0, 0] : [-Math.sin(q.walk + (sd > 0 ? Math.PI : 0)) * 0.25, 0, 0]}><M g={capsule(0.15, 0.24)} m={mat(L.pants ?? "#1c2747", { r: 0.8 })} position={[sd * 0.19, 0.32, 0]} /><RBox s={[0.27, 0.17, 0.42]} rad={0.08} m={mat("#141826", { r: 0.35 })} position={[sd * 0.2, 0.085, 0.07]} /></group>)}
      <group position={[0, bodyY + (q.hop ?? 0) + (q.walk === undefined ? 0 : Math.abs(Math.sin(q.walk)) * 0.05), 0]} rotation={[q.leanX ?? 0, 0, q.lean ?? 0]} scale={[1 - sq * 0.5, 1 + sq, 1 - sq * 0.5]}>
        <M g={torso} m={top} scale={[L.slim ?? 1, 1, 0.82 * (L.slim ?? 1)]} />
        {L.suit ? <><mesh geometry={geo("shirtv", () => { const g = new THREE.PlaneGeometry(1, 1, 8, 12); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const v = a.getY(i) + 0.5, u = a.getX(i) * 2; const wd = v * 0.17 + 0.012, y = 0.24 + v * 0.62, x = u * wd; const pr: [number, number][] = [[0.22, 0.45], [0.5, 0.43], [0.74, 0.37], [0.9, 0.24]]; let R = 0.24; for (let j = 0; j < 3; j++) if (y >= pr[j][0] && y <= pr[j + 1][0]) R = mix(pr[j][1], pr[j + 1][1], (y - pr[j][0]) / (pr[j + 1][0] - pr[j][0])); a.setXYZ(i, x, y, Math.sqrt(Math.max(0, R * R - x * x)) * 0.82 + 0.02); } g.computeVertexNormals(); return g; })} material={mat(L.shirt ?? P.white, { r: 0.7 })} scale={[1, 1, L.slim ?? 1]} /></> : null}
        {L.tie ? <group position={[0, 0.8, 0.27 * (L.slim ?? 1)]} rotation={[-0.2, 0, 0]}><RBox s={[0.13, 0.1, 0.09]} rad={0.035} m={mat(L.tie, { r: 0.45 })} /><RBox s={[0.13, 0.46, 0.05]} rad={0.024} m={mat(L.tie, { r: 0.45 })} position={[0, -0.27, 0.045]} rotation={[0.05, 0, 0]} /></group> : null}
        {L.hood ? <M g={geo("hood", () => new THREE.TorusGeometry(0.27, 0.1, 14, 32))} m={top} position={[0, 0.86, -0.02]} rotation={[Math.PI / 2 - 0.15, 0, 0]} /> : null}
        {L.tag ? <group position={[0.2, 0.55, 0.36]} rotation={[-0.05, 0.42, 0]}><RBox s={[0.22, 0.13, 0.025]} rad={0.02} m={mat(P.white, { r: 0.4 })} /><RBox s={[0.22, 0.045, 0.027]} rad={0.012} m={mat(P.blue, { r: 0.4 })} position={[0, 0.043, 0.002]} /></group> : null}
        {L.snow ? [-1, 1].map((sd) => <Ball key={sd} m={mat("#f4f9ff", { r: 0.95 })} position={[sd * 0.36 * (L.slim ?? 1), 0.79, 0]} scale={[0.17, 0.07 * L.snow!, 0.15]} rotation={[0, 0, sd * -0.5]} />) : null}
        <group position={[0, shoulder, 0]}>
          <Arm side={-1} to={q.handR ?? [-0.56, -0.62, 0.1]} m={top} skin={L.skin} w={w * 0.9} />
          <Arm side={1} to={q.handL ?? [0.56, -0.62, 0.1]} m={top} skin={L.skin} w={w * 0.9} />
        </group>
        <group position={[0, chinY, 0.02]} rotation={[q.pitch ?? 0, q.yaw ?? 0, q.roll ?? 0]} scale={[(1 + sq * 0.3) * (L.headS ?? 1), (1 - sq * 0.3) * (L.headS ?? 1), L.headS ?? 1]}>
          <Ball m={skin} scale={[HR * HS[0], HR * HS[1], HR * HS[2]]} />
          {[-1, 1].map((sd) => <group key={sd}><Ball m={skin} position={[sd * 0.61, -0.03, -0.02]} scale={[0.09, 0.14, 0.1]} />{L.blush !== false ? <Ball m={mat("#ff7f6e", { r: 0.8, o: 0.35 })} sh={false} position={[sd * 0.37, -0.13, headZ(0.37, -0.13, -0.045)]} scale={[0.11, 0.075, 0.05]} rotation={[0, sd * 0.6, 0]} /> : null}
            <Eye p={[sd * 0.215, 0.1, headZ(0.215, 0.1, -0.05)]} s={eS} lid={lid} squint={q.squint ?? 0} pupil={[(q.pupil?.[0] ?? 0), q.pupil?.[1] ?? 0]} pupilS={q.pupilS ?? 1} skin={L.skin} rot={[0, sd * 0.16, 0]} /></group>)}
          {brow(1)}{brow(-1)}
          <Ball m={skin} position={[0, -0.05, headZ(0, -0.05, 0.03)]} scale={[0.095, 0.085, 0.09]} />
          <Mouth y={-0.27} open={q.open ?? 0} smile={q.smile ?? 0.3} w={q.mouthW ?? 0.32} teeth={q.teeth ?? true} />
          {L.stache ? [-1, 1].map((sd) => <group key={sd} position={[sd * 0.105, -0.17 + (q.open ?? 0) * 0.02, headZ(0.1, -0.17, 0.035)]} rotation={[0, sd * 0.25, sd * -0.32]}><Ball m={mat(L.stache!, { r: 0.65 })} scale={[0.16, 0.075, 0.07]} /></group>) : null}
          {L.glasses ? <group position={[0, 0.1, 0.02]}>{[-1, 1].map((sd) => <M key={sd} g={geo("glass", () => new THREE.TorusGeometry(0.195, 0.022, 12, 36))} m={mat(L.glasses!, { r: 0.25 })} position={[sd * 0.215, 0, headZ(0.215, 0.1, 0.085)]} rotation={[0, sd * 0.16, 0]} />)}<RBox s={[0.08, 0.03, 0.03]} m={mat(L.glasses!, { r: 0.25 })} position={[0, 0.02, 0.64]} />{[-1, 1].map((sd) => <RBox key={sd} s={[0.03, 0.03, 0.5]} m={mat(L.glasses!, { r: 0.25 })} position={[sd * 0.52, 0.02, 0.3]} rotation={[0, sd * -0.4, 0]} />)}</group> : null}
          {L.beard ? <><M g={geo("beard", () => new THREE.SphereGeometry(HR, 36, 20, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4))} m={mat(L.beard, { r: 0.8 })} scale={[1.06, 1.14, 1.0]} position={[0, 0.0, -0.03]} />{[-1, 1].map((sd) => <Ball key={sd} m={mat(L.beard!, { r: 0.8 })} position={[sd * 0.5, -0.2, 0.06]} scale={[0.13, 0.26, 0.2]} />)}</> : null}
          {L.snow ? [[-0.2, 0.66, 0.05, 0.16], [0.14, 0.69, 0.0, 0.19], [0.36, 0.58, -0.05, 0.13], [-0.4, 0.55, -0.1, 0.12]].map(([x, y, z, k], i) => <Ball key={i} m={mat("#f4f9ff", { r: 0.95 })} position={[x, y, z]} scale={[k * 1.2, k * 0.5 * L.snow!, k]} />) : null}
          {(q.tears ?? 0) > 0 ? [-1, 1].map((sd) => [0, 1].map((n) => { const t = ((f / 22 + n * 0.5 + (sd > 0 ? 0.27 : 0)) % 1), x = sd * (0.25 + t * 0.09), y = -0.02 - t * 0.42; return <Ball key={`${sd}${n}`} m={mat("#9fe0ff", { r: 0.08, e: "#3aa8ff", ei: 0.35 })} sh={false} position={[x, y, headZ(x, y, 0.03)]} scale={[0.05 * q.tears!, 0.075 * q.tears! * Math.min(1, t * 5 + 0.3), 0.04 * q.tears!]} />; })) : null}
          <Hair k={L.hair} c={L.hairC} />
        </group>
        {children}
      </group>
    </group>
  );
};

/* ---------- cast ---------- */
export const FOUNDER: Look = { skin: "#f0b08a", hair: "silver", hairC: "#e6ebf2", top: "#2d5fd0", shirt: "#ffffff", tie: P.red, stache: "#eef2f7", tag: "FOUNDER", h: 1.02 };
export const EXEC: Look = { skin: "#f4bd97", hair: "quiff", hairC: "#5b341d", top: "#4a5878", suit: true, tie: P.gold, glasses: "#1a1e2e", slim: 0.88, h: 1.04 };
export const SHOPPER: Look = { skin: "#9c6644", hair: "bun", hairC: "#1f1420", top: "#ffb52b", pants: "#28408a", hood: true, slim: 0.92 };
export const CROWD: Look[] = [
  SHOPPER,
  { skin: "#f4bd97", hair: "beanie", hairC: "#e0453a", top: "#2f7df0", hood: true },
  { skin: "#e0a070", hair: "bob", hairC: "#3b2230", top: "#28b06a", slim: 0.92 },
  { skin: "#6b4430", hair: "buzz", hairC: "#17110f", top: "#f05a3c", suit: false },
  { skin: "#f7cba8", hair: "curly", hairC: "#c4582a", top: "#7a5cf0", slim: 0.92 },
  { skin: "#c98a5e", hair: "cap", hairC: "#1f7bff", top: "#e8edf6" },
  { skin: "#f0b08a", hair: "quiff", hairC: "#d9a441", top: "#18b3c4" },
  { skin: "#8d5a3b", hair: "curly", hairC: "#1c1416", top: "#ff7eb0", slim: 0.92 },
  { skin: "#f2c39d", hair: "bun", hairC: "#8a4a24", top: "#f0f3fa", slim: 0.92 },
  { skin: "#e0a070", hair: "buzz", hairC: "#241812", top: "#5a6a8c" },
];
export { Mouth, Glow, goldMat };
