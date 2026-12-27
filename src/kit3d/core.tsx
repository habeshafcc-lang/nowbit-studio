/** NowBit 3D kit: stage, camera, materials, text and easing helpers shared by every toy-style Short. */
import React, { useLayoutEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { continueRender, delayRender, random, staticFile } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import { Font } from "three/examples/jsm/loaders/FontLoader.js";

export type V3 = [number, number, number];

export const P = {
  night: "#050b1c", navy: "#0b1836", navy2: "#132a5e", blue: "#1f7bff", electric: "#35a8ff", cyan: "#7fd4ff",
  gold: "#ffbe2e", goldDeep: "#d98a00", cream: "#fff3dc", white: "#ffffff", red: "#ff3b3b", redDeep: "#a3121c",
  green: "#2fd06f", skin: "#f2b48c", skin2: "#8d5a3b", skin3: "#e0a070", silver: "#dfe6ef", brown: "#4a2a18", black: "#0b0d14",
  bun: "#e59a45", bunIn: "#ffd899", sausage: "#c8402a", mustard: "#ffc21a", steel: "#7f8fae", card: "#c79a5b",
};

/* ---------- time helpers (all pure functions of frame) ---------- */
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** eased 0..1 ramp between frames a and b */
export const ez = (f: number, a: number, b: number) => { const t = cl((f - a) / (b - a)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const eo = (f: number, a: number, b: number) => 1 - Math.pow(1 - cl((f - a) / (b - a)), 3);
export const ei = (f: number, a: number, b: number) => Math.pow(cl((f - a) / (b - a)), 3);
/** damped spring 0 -> 1 that starts at frame `at`; bounce 0..1 */
export const sp = (f: number, at: number, bounce = 0.45, speed = 1) => {
  const t = (f - at) / 30; if (t <= 0) return 0;
  const w = 15 * speed, z = mix(1, 0.28, bounce);
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
/** decaying shake value */
export const shk = (f: number, at: number, amp: number, len = 12, seed = "s") => { const d = f - at; if (d < 0 || d >= len) return 0; return (random(`${seed}${at}${Math.floor(d)}`) - 0.5) * 2 * amp * (1 - d / len) ** 1.5; };
export const wob = (f: number, speed: number, amp: number, ph = 0) => Math.sin(f / 30 * speed * Math.PI * 2 + ph) * amp;

/* ---------- materials ---------- */
type MO = { r?: number; m?: number; e?: string; ei?: number; o?: number; cc?: number; side?: THREE.Side; flat?: boolean };
const mats = new Map<string, THREE.Material>();
export const mat = (color: string, o: MO = {}) => {
  const k = color + JSON.stringify(o); let m = mats.get(k);
  if (!m) {
    const base = { color, roughness: o.r ?? 0.5, metalness: o.m ?? 0, emissive: new THREE.Color(o.e ?? "#000"), emissiveIntensity: o.ei ?? 1, transparent: (o.o ?? 1) < 1, opacity: o.o ?? 1, side: o.side ?? THREE.FrontSide, flatShading: !!o.flat };
    m = o.cc ? new THREE.MeshPhysicalMaterial({ ...base, clearcoat: o.cc, clearcoatRoughness: 0.15 }) : new THREE.MeshStandardMaterial(base);
    mats.set(k, m);
  }
  return m;
};
export const goldMat = () => mat("#ffc93f", { r: 0.28, m: 0.35, e: "#c47400", ei: 0.42 });

/* ---------- geometry cache ---------- */
const geos = new Map<string, THREE.BufferGeometry>();
export const geo = <T extends THREE.BufferGeometry>(key: string, make: () => T): T => { let g = geos.get(key); if (!g) { g = make(); geos.set(key, g); } return g as T; };
export const sphere = (seg = 36) => geo(`sph${seg}`, () => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)));
export const capsule = (r: number, l: number) => geo(`cap${r}_${l}`, () => new THREE.CapsuleGeometry(r, l, 14, 28));
export const cyl = (a: number, b: number, h: number, s = 40) => geo(`cyl${a}_${b}_${h}_${s}`, () => new THREE.CylinderGeometry(a, b, h, s));
export const lathe = (key: string, pts: [number, number][], seg = 44) => geo(`lat${key}`, () => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg));

type MP = Omit<React.ComponentProps<"mesh">, "args"> & { m: THREE.Material; sh?: boolean };
export const M: React.FC<MP & { g: THREE.BufferGeometry }> = ({ g, m, sh = true, ...p }) => <mesh geometry={g} material={m} castShadow={sh} receiveShadow={sh} {...p} />;
export const Ball: React.FC<MP> = (p) => <M g={sphere()} {...p} />;
export const RBox: React.FC<MP & { s: V3; rad?: number }> = ({ s, rad = 0.06, ...p }) => <M g={geo(`rb${s.join("_")}_${rad}`, () => new RoundedBoxGeometry(s[0], s[1], s[2], 4, Math.min(rad, Math.min(...s) / 2.01)))} {...p} />;
export const Tube: React.FC<MP & { pts: V3[]; rad: number; seg?: number }> = ({ pts, rad, seg = 20, ...p }) => {
  const key = pts.map((q) => q.map((n) => n.toFixed(3)).join()).join("|") + rad;
  const g = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), seg, rad, 14, false), [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => () => g.dispose(), [g]);
  return <M g={g} {...p} />;
};

/* ---------- fonts and text ---------- */
let font3: Font | null = null;
let fontsReady: Promise<void> = Promise.resolve();
const fontHandle = typeof window !== "undefined" ? delayRender("fonts") : 0;
if (typeof window !== "undefined") {
  const faces = [["Poppins", "900", "Black"], ["Poppins", "800", "ExtraBold"], ["Poppins", "600", "SemiBold"]].map(([n, w, f]) => new FontFace(n, `url(${staticFile(`fonts/Poppins-${f}.ttf`)})`, { weight: w }));
  fontsReady = Promise.all([
    ...faces.map((x) => x.load().then((l) => document.fonts.add(l))),
    fetch(staticFile("fonts/Poppins-Black.typeface.json")).then((r) => r.json()).then((j) => { font3 = new Font(j); }),
  ]).then(() => undefined);
  fontsReady.then(() => continueRender(fontHandle));
}
/** Gate the scene until 3D and 2D fonts are loaded. */
export const useFonts = () => {
  const [ok, set] = React.useState(!!font3); const [h] = React.useState(() => delayRender("font gate"));
  React.useEffect(() => { fontsReady.then(() => set(true)); }, []);
  React.useEffect(() => { if (ok) continueRender(h); }, [ok, h]);
  return ok;
};
export const FONT = "Poppins, sans-serif";

/** Extruded 3D text, centred. `size` is cap height. */
export const T3: React.FC<{ t: string; size?: number; depth?: number; m?: THREE.Material; side?: THREE.Material; p?: V3; r?: V3; s?: number; ls?: number }> = ({ t, size = 1, depth = 0.25, m, side, p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => {
  if (!font3) return null;
  const g = geo(`t3${t}_${size}_${depth}`, () => {
    const x = new TextGeometry(t, { font: font3!, size, depth: depth * size, curveSegments: 6, bevelEnabled: true, bevelThickness: 0.035 * size, bevelSize: 0.022 * size, bevelSegments: 3 });
    x.computeBoundingBox(); const b = x.boundingBox!; x.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -(b.min.z + b.max.z) / 2); return x;
  });
  if (s <= 0.001) return null;
  const front = m ?? mat(P.white, { r: 0.35 });
  return <mesh geometry={g} material={[front, side ?? front]} position={p} rotation={r} scale={s} castShadow receiveShadow />;
};

const texs = new Map<string, THREE.CanvasTexture>();
export const canvasTex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  let t = texs.get(key);
  if (!t) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!); t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texs.set(key, t); }
  return t;
};
/** Flat printed label */
export const Label3: React.FC<{ t: string; w: number; h: number; p?: V3; r?: V3; fg?: string; bg?: string | null; fs?: number; glow?: number; weight?: number }> = ({ t, w, h, p = [0, 0, 0], r = [0, 0, 0], fg = "#fff", bg = null, fs = 0.7, glow = 0, weight = 900 }) => {
  if (!font3) return null;
  const k = [t, w, h, fg, bg, fs, weight].join("~");
  const tx = canvasTex(k, Math.round(w * 256), Math.round(h * 256), (c) => {
    const W = c.canvas.width, H = c.canvas.height; if (bg) { c.fillStyle = bg; c.fillRect(0, 0, W, H); }
    const L = t.split("\n"); let size = (H * fs) / L.length; c.font = `${weight} ${size}px Poppins`;
    const mw = Math.max(...L.map((q) => c.measureText(q).width)); if (mw > W * 0.92) { size *= (W * 0.92) / mw; c.font = `${weight} ${size}px Poppins`; }
    c.fillStyle = fg; c.textAlign = "center"; c.textBaseline = "middle"; L.forEach((q, i) => c.fillText(q, W / 2, H / 2 + (i - (L.length - 1) / 2) * size * 1.08 + size * 0.04));
  });
  return <mesh position={p} rotation={r}><planeGeometry args={[w, h]} />{glow > 0 ? <meshBasicMaterial map={tx} transparent={!bg} toneMapped={false} depthWrite={!!bg} /> : <meshStandardMaterial map={tx} transparent={!bg} roughness={0.6} depthWrite={!!bg} />}</mesh>;
};

/* ---------- glow sprite and contact shadow ---------- */
const radial = (key: string, stops: [number, string][]) => canvasTex(key, 256, 256, (c) => { const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([a, b]) => g.addColorStop(a, b)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); });
export const Glow: React.FC<{ p: V3; s: number | [number, number]; c?: string; o?: number }> = ({ p, s, c = P.electric, o = 0.6 }) => (
  <sprite position={p} scale={Array.isArray(s) ? [s[0], s[1], 1] : [s, s, 1]}><spriteMaterial map={radial("glow", [[0, "rgba(255,255,255,1)"], [0.25, "rgba(255,255,255,.45)"], [0.6, "rgba(255,255,255,.1)"], [1, "rgba(255,255,255,0)"]])} color={c} opacity={o} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></sprite>
);
export const Contact: React.FC<{ p?: V3; s?: number | [number, number]; o?: number }> = ({ p = [0, 0.012, 0], s = 1.6, o = 0.75 }) => (
  <mesh position={p} rotation={[-Math.PI / 2, 0, 0]} scale={Array.isArray(s) ? [s[0], s[1], 1] : [s, s, 1]} renderOrder={1}><planeGeometry /><meshBasicMaterial map={radial("shadow", [[0, "rgba(0,0,0,1)"], [0.35, "rgba(0,0,0,.6)"], [1, "rgba(0,0,0,0)"]])} transparent opacity={o} depthWrite={false} /></mesh>
);
/** Volumetric-looking light cone */
export const Beam: React.FC<{ p: V3; h: number; r0?: number; r1: number; c?: string; o?: number; rot?: V3 }> = ({ p, h, r0 = 0.12, r1, c = P.cyan, o = 0.16, rot = [0, 0, 0] }) => {
  const tx = canvasTex("beam", 8, 256, (x) => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.5, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 8, 256); });
  return <mesh position={p} rotation={rot} geometry={geo(`beam${r0}_${r1}_${h}`, () => new THREE.CylinderGeometry(r0, r1, h, 48, 1, true))}><meshBasicMaterial map={tx} color={c} transparent opacity={o} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} /></mesh>;
};

/* ---------- stage ---------- */
let envTex: THREE.Texture | null = null;
const makeEnv = (gl: THREE.WebGLRenderer) => {
  if (envTex) return envTex;
  const s = new THREE.Scene(); s.background = new THREE.Color("#0a1530");
  const panel = (c: string, i: number, p: V3, sz: [number, number]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(...sz), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  panel("#fff4e0", 9, [-3, 5, 5], [4, 3]); panel("#ffffff", 5, [0, 7, 0], [6, 3]); panel("#3f9bff", 7, [7, 2, -2], [2.4, 7]); panel("#2f6bff", 5, [-7, 1, -4], [2.4, 7]); panel("#ffb84a", 2.2, [4, -1, 7], [3, 2]);
  const pm = new THREE.PMREMGenerator(gl); envTex = pm.fromScene(s, 0.03).texture; return envTex;
};
export const Stage: React.FC<{ bg?: string; fog?: [number, number]; env?: number }> = ({ bg = P.night, fog = [12, 34], env = 0.8 }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.12; gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    scene.environment = makeEnv(gl); scene.environmentIntensity = env; scene.background = new THREE.Color(bg); scene.fog = new THREE.Fog(bg, fog[0], fog[1]);
  });
  return null;
};
/** Framing for vertical video: pull back a little and lift the picture so captions sit under the subject. */
const PULL = 1.16, LIFT = 185;
export const Cam: React.FC<{ p: V3; t: V3; fov?: number; roll?: number }> = ({ p, t, fov = 32, roll = 0 }) => {
  const { camera } = useThree();
  useLayoutEffect(() => { const c = camera as THREE.PerspectiveCamera; c.position.set(t[0] + (p[0] - t[0]) * PULL, t[1] + (p[1] - t[1]) * PULL, t[2] + (p[2] - t[2]) * PULL); c.fov = fov; c.setViewOffset(1080, 1920, 0, LIFT, 1080, 1920); c.near = 0.1; c.far = 80; c.up.set(0, 1, 0); c.lookAt(...t); c.rotateZ(roll); c.updateProjectionMatrix(); c.updateMatrixWorld(); });
  return null;
};
/** Three-point rig: warm key with shadow, blue rims, soft fill */
export const Rig: React.FC<{ at?: V3; key_?: number; rim?: number; keyC?: string; rimC?: string; rimC2?: string; from?: V3; size?: number; amb?: number }> = ({ at = [0, 1, 0], key_ = 3.3, rim = 3, keyC = "#ffe9cc", rimC = "#2f8bff", rimC2 = "#5a7dff", from = [-3.5, 6, 5], size = 5, amb = 0.25 }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []); tgt.position.set(...at); tgt.updateMatrixWorld();
  return (<>
    <primitive object={tgt} />
    <ambientLight intensity={amb} color="#9db8ff" />
    <directionalLight key={size} position={[at[0] + from[0], at[1] + from[1], at[2] + from[2]]} target={tgt} intensity={key_} color={keyC} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-size} shadow-camera-right={size} shadow-camera-top={size} shadow-camera-bottom={-size} shadow-camera-near={0.5} shadow-camera-far={30} shadow-bias={-0.0004} shadow-normalBias={0.05} shadow-radius={5} />
    <directionalLight position={[at[0] + 5, at[1] + 3, at[2] - 5]} target={tgt} intensity={rim} color={rimC} />
    <directionalLight position={[at[0] - 5, at[1] + 2.5, at[2] - 4]} target={tgt} intensity={rim * 0.7} color={rimC2} />
  </>);
};
export const Floor: React.FC<{ c?: string; r?: number; m?: number; y?: number }> = ({ c = "#12224a", r = 0.5, m = 0.1, y = 0 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, 0]} receiveShadow><planeGeometry args={[120, 120]} /><meshStandardMaterial color={c} roughness={r} metalness={m} /></mesh>
);

/* ---------- instancing ---------- */
export type Inst = { p: V3; r?: V3; s?: number | V3; c?: string };
export const Many: React.FC<{ g: THREE.BufferGeometry; m: THREE.Material; items: Inst[]; max?: number; sh?: boolean }> = ({ g, m, items, max, sh = true }) => {
  const n = max ?? items.length;
  const ref = React.useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const im = ref.current; if (!im) return; const o = new THREE.Object3D(); const col = new THREE.Color();
    items.slice(0, n).forEach((it, i) => { o.position.set(...it.p); o.rotation.set(...(it.r ?? [0, 0, 0])); if (Array.isArray(it.s)) o.scale.set(...it.s); else o.scale.setScalar(it.s ?? 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (it.c) im.setColorAt(i, col.set(it.c)); });
    im.count = Math.min(n, items.length); im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[g, m, Math.max(1, n)]} castShadow={sh} receiveShadow={sh} frustumCulled={false} />;
};
export const rnd = (k: string | number) => random(`nb${k}`);
