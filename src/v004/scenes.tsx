/** NowBit 004 — THE TAPE, shot by shot. Every shot is a pure function of the global frame. */
import React from "react";
import { Ball, Cam, Label3, M, Many, RBox, V3, cl, cyl, ei, eo, ez, mat, mix, rnd, shk, sp, sphere, wob } from "../kit3d/core";
import { Pose, Toy } from "../kit3d/Toy";
import { Bear, Bench, CCTV, Court, GIRL, Hammer, JUDGE, JURY, Jury, LAWYER, MAN, MO, MOM, MS, GS, Night, Room, TV, hand } from "./set";
import { A, TOTAL, W, Z, mouth } from "./time";
type S = React.FC<{ f: number }>;
/** linear time mapping between two frames */
const ln = (f: number, a: number, b: number, x: number, y: number) => mix(x, y, cl((f - a) / (b - a)));
const say = (f: number, s: Parameters<typeof mouth>[1], k = 1) => mouth(f, s) * k;

/* ---------- where each tape clip is in the real night (also drives the on-screen clock) ---------- */
const E1 = A("watch2") - 3, BR = A("first") - 12;
export const tapeT = (f: number): number => {
  if (f < E1) return ln(f, 0, E1, 1.28, 0.06);
  if (f >= A("tape") - 4 && f < A("table") - 3) return ln(f, A("tape") - 4, A("table") - 3, 12.3, 10.1);
  if (f < A("heater") - 3) return ln(f, A("table") - 3, A("heater") - 3, 8.8, 7.15);
  if (f < A("winter") - 3) return ln(f, A("heater") - 3, A("winter") - 3, 5.9, 4.15);
  if (f < A("face") - 6) return ln(f, A("winter") - 3, A("face") - 6, 4.0, 2.9);
  if (f < A("last") - 3) return ln(f, A("face") - 6, A("last") - 3, 3.0, 1.55);
  if (f < A("who") - 3) return ln(f, A("last") - 3, A("who") - 3, 2.5, 0.3);
  return ln(f, Z("candle") + 1, A("again") - 4, 10.0, 0.6);
};
const warmT = (f: number): number => {
  if (f < A("heater2") - 3) return ln(f, BR, A("heater2") - 3, 0.45, 3.2);
  if (f < A("table2") - 3) return ln(f, A("heater2") - 3, A("table2") - 3, 4.35, 6.1);
  if (f < A("bed2") - 3) return ln(f, A("table2") - 3, A("bed2") - 3, 7.3, 8.9);
  if (f < A("empty") - 3) return ln(f, A("bed2") - 3, A("empty") - 3, 10.35, 12.2);
  return ln(f, A("empty") - 3, A("where") - 3, 12.7, 16.8);
};

/* 1 — the tape, full screen: a giant backs into the storm with a little girl's bear */
const Tape1: S = ({ f }) => <><Night T={tapeT(f)} f={f} /><Cam p={[CCTV.p[0], CCTV.p[1] - 0.9, mix(9.6, 10.9, eo(f, 0, E1))]} t={[0.25, 1.95, -0.4]} fov={34} roll={shk(f, 0, 0.02, 14)} /></>;
/* 2 — court: the lawyer plays it, one hand resting on the corner of the screen */
const LP: V3 = [2.12, 0, 0.55], LS = 1.34; const CORNER: V3 = [0.98, 1.62, 0.28];
const Play: S = ({ f }) => { const a = E1; return (<><Cam p={[mix(-1.0, 0.7, ez(f, a, a + 50)), 2.9, mix(14.6, 13.6, eo(f, a, a + 50))]} t={[0.45, 2.3, 0]} fov={34} /><Court mood={0.55} />
  <TV f={f} T={ln(f, a, a + 55, 2.2, 0.2)} p={[-0.55, 0, 0]} s={0.82} /><Toy look={LAWYER} f={f} p={LP} s={LS} pose={{ turn: -0.25, yaw: 0.1, open: 0.05, smile: 0.7, teeth: true, browAng: 0.5, brow: 0.2, squint: 0.3, pupil: [-0.3, 0.1], handR: hand([CORNER[0] + 0.1, CORNER[1], CORNER[2] + 0.15], LP, LS, -0.25), handL: [0.62, mix(-0.3, 0.45, sp(f, a + 6)), 0.5] }} /></>); };
/* 3 — twelve people in the blue light of the television */
const Twelve: S = ({ f }) => { const a = A("twelve") - 3, b = A("isthief") - 2; return (<><Cam p={[mix(-2.6, 2.6, ez(f, a, b + 8)), 2.6, 7.4]} t={[mix(-1.6, 1.6, ez(f, a, b + 8)), 2.5, -0.8]} fov={34} /><Court mood={1} key_={1.1} keyC="#86b4ff" from={[0, 3.5, 7]} />
  <pointLight position={[0, 2.4, 4.5]} intensity={34 + 10 * Math.sin(f * 1.7) + 6 * Math.sin(f * 0.9)} color="#8fc0ff" distance={14} /><Jury f={f} p={[0, 0, 0]} pose={(i) => ({ brow: i % 3 ? 0.7 : -0.2, browAng: i % 3 ? -0.5 : 0.6, smile: -0.7, open: i % 4 === 1 ? 0.45 : 0.05, yaw: wob(f, 0.3, 0.14, i), pupil: [wob(f, 0.4, 0.3, i), 0], handL: i % 4 === 1 ? [0.2, 0.35, 0.6] : undefined })} /></>); };
/* 4 — "Is he a thief?" the giant, alone, hat off, tiny eyes on the floor */
const HATLESS = { ...MAN, hair: "buzz" as const, hairC: "#4a2a1a", snow: 0 };
const Hat: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => <group position={p} scale={s}><Ball m={mat("#c8402a", { r: 0.9 })} scale={[0.34, 0.26, 0.3]} /><RBox s={[0.66, 0.15, 0.56]} rad={0.07} m={mat("#f2f4f8", { r: 0.9 })} position={[0, -0.17, 0]} /><Ball m={mat("#f2f4f8", { r: 0.9 })} scale={0.11} position={[0, 0.27, 0]} /></group>;
const holdHat: Pose = { handL: [0.27, -0.3, 0.66], handR: [-0.27, -0.3, 0.66] };
const Alone: S = ({ f }) => { const a = A("isthief") - 2; return (<><Cam p={[0.2, mix(1.0, 1.25, eo(f, a, a + 32)), mix(10.6, 9.4, eo(f, a, a + 32))]} t={[0, 2.0, 0]} fov={34} roll={0.02} /><Court mood={1} key_={2.6} keyC="#cfe0ff" from={[0.6, 9, 2.5]} size={4} />
  <Toy look={HATLESS} f={f} p={[0, 0, 0]} s={1.62} pose={{ ...holdHat, browAng: -0.5, brow: 0.3, smile: -0.25, pitch: 0.14, lid: 0.25, pupil: [0, mix(0.6, 0, ez(f, a + 10, a + 18))], eyeS: 1.1 }}><Hat p={[0, 0.5, 0.72]} s={0.95} /></Toy></>); };
/* 5–7 — the furniture leaves, backwards */
const Bed1: S = ({ f }) => { const a = A("tape") - 4; return <><Night T={tapeT(f)} f={f} /><Cam p={[mix(-0.2, 0.7, eo(f, a, a + 60)), 4.6, 12.8]} t={[0.1, 1.75, -0.6]} fov={34} /></>; };
const Table1: S = ({ f }) => <><Night T={tapeT(f)} f={f} /><Cam p={[-0.4, 3.0, 11.2]} t={[0.55, 1.8, -0.6]} fov={34} roll={-0.02} /></>;
const Heat1: S = ({ f }) => <><Night T={tapeT(f)} f={f} /><Cam p={[0.9, 3.5, 11.8]} t={[0, 1.8, -0.4]} fov={34} roll={0.02} /></>;
/* 8 — winter: the candle on the sill, snow falling the wrong way */
const Winter: S = ({ f }) => { const a = A("winter") - 3; return <><Night T={tapeT(f)} f={f} /><Cam p={[mix(-0.5, -0.9, eo(f, a, a + 45)), 3.35, mix(0.9, 0.4, eo(f, a, a + 45))]} t={[-0.95, 3.25, -2.6]} fov={38} /></>; };
/* 9 — "Look at her face": played backwards, her smile falls apart into tears */
const Face: S = ({ f }) => { const a = A("face") - 6; return <><Night T={tapeT(f)} f={f} /><Cam p={[mix(1.1, 0.9, eo(f, a, a + 40)), 1.75, mix(7.0, 6.0, eo(f, a, a + 50))]} t={[-0.3, 1.25, 1.0]} fov={30} /></>; };
/* 10 — and her bear */
const Bear1: S = ({ f }) => { const a = A("last") - 3; return <><Night T={tapeT(f)} f={f} /><Cam p={[mix(-0.2, 0.5, ez(f, a, a + 50)), mix(2.2, 2.9, ez(f, a + 20, a + 58)), mix(8.6, 9.8, ez(f, a + 20, a + 58))]} t={[mix(0.1, 0.45, ez(f, a + 16, a + 50)), mix(1.55, 1.9, ez(f, a + 16, a + 50)), 0.2]} fov={32} /></>; };
/* 11 — the juror who cannot take it any more */
const Juror: S = ({ f }) => { const a = A("who") - 3, k = W("who", 4) - 1; return (<><Cam p={[0.3 + shk(f, k, 0.1), 2.5 + shk(f, k, 0.1, 12, "y"), mix(8.6, 7.0, eo(f, k - 2, k + 6))]} t={[0, 2.25, 0]} fov={30} roll={mix(0, 0.05, eo(f, k - 2, k + 6))} /><Court mood={0.8} keyC="#bcd6ff" size={4} />
  {[-1, 1].map((d) => <Toy key={d} look={JURY[d < 0 ? 1 : 7]} f={f} seed={d} p={[d * 1.2, 0.55, -0.7]} s={1.05} pose={{ yaw: -d * 0.6, brow: 0.8, open: 0.25, smile: -0.4, pupil: [-d * 0.6, 0] }} />)}
  <Toy look={JURY[0]} f={f} p={[0, mix(0.1, 0.55, sp(f, a, 0.4, 1.3)), 0.2]} s={1.2} pose={{ open: say(f, "c", 1.5), mouthW: 0.5, smile: -0.8, browAng: 0.9, brow: -0.1, squash: shk(f, k, 0.12), eyeS: f >= k ? 1.35 : 1.15, pupilS: f >= k ? 0.7 : 1, handL: [0.72, f >= k ? 0.9 : 0.2, 0.4], handR: [-0.72, f >= k ? 0.9 : 0.2, 0.4], shiver: f >= k ? 0.012 : 0 }} /></>); };
/* 12 — twelve hands */
const Hands: S = ({ f }) => { const a = A("people") - 3, h = A("hands"); return (<><Cam p={[mix(-0.8, 0.5, eo(f, a, a + 48)), mix(1.7, 2.1, eo(f, a, a + 48)), mix(14.4, 13.2, eo(f, a, a + 48))]} t={[0, 2.75, -0.8]} fov={34} /><Court mood={0.9} keyC="#a9c8ff" key_={2.2} />
  <Jury f={f} pose={(i) => { const u = sp(f, h - 1 + rnd(`h${i}`) * 11, 0.5, 1.4); return { browAng: 0.85, brow: -0.3, smile: -0.7, squint: 0.2, teeth: i % 3 === 0, open: i % 3 === 0 ? 0.2 : 0, handR: [mix(-0.5, -0.62, u), mix(-0.5, 1.5, u), 0.25] }; }} /></>); };
/* 13 — GUILTY */
const Slam: S = ({ f }) => { const k = A("guilty"), u = ei(f, k - 5, k), b = f > k ? Math.exp(-(f - k) * 0.25) * Math.abs(Math.sin((f - k) * 0.7)) * 0.3 : 0; return (<><Cam p={[0.6 + shk(f, k, 0.24), 4.5 + shk(f, k, 0.24, 14, "y"), mix(8.6, 7.6, eo(f, k, k + 5))]} t={[0, 4.35, 0]} fov={34} roll={-0.06} /><Court mood={0.9} at={[0, 3, 0]} keyC="#ffd0a0" size={4} /><Bench p={[0, 0, -0.2]} />
  <M g={cyl(0.5, 0.56, 0.16, 40)} m={mat("#a8642f", { r: 0.35 })} position={[-0.55, 3.46, 0.25]} /><Hammer p={[0.75, 3.62, 0.25]} r={[0, 0, mix(0.1, 1.42, u) - b]} s={1.35} />
  <Toy look={JUDGE} f={f} p={[0.5, 2.0, -1.2]} s={1.35} pose={{ browAng: 0.8, brow: -0.3, smile: -0.8, yaw: -0.1, pupil: [-0.3, 0.3] }} />
  {f >= k ? <Many g={sphere(8)} m={mat("#ffd9a0", { e: "#ffb040", ei: 1 })} max={18} sh={false} items={Array.from({ length: 18 }, (_, i) => { const t = (f - k) / 30, an = i * 2.4, v = 2 + rnd(i) * 2; return { p: [-0.55 + Math.cos(an) * v * t * 1.6, 3.6 + v * t * 1.5 - 6 * t * t, 0.4 + Math.sin(an) * v * t] as V3, s: 0.05 * cl(1 - t * 1.8) }; })} /> : null}</>); };
/* 14 — the judge: "Anything to say?" */
const JudgeShot: React.FC<{ f: number; a: number; len: number; pose: Pose; low?: boolean; push?: number }> = ({ f, a, len, pose, low, push = 0.9 }) => (<><Cam p={[mix(-0.5, 0.1, eo(f, a, a + len)), low ? 3.2 : 4.3, mix(9.2, 9.2 - push, eo(f, a, a + len))]} t={[0, 4.0, 0]} fov={32} /><Court mood={0.35} at={[0, 3.5, 0]} size={4.5} /><Bench p={[0, 0, 0]} /><Toy look={JUDGE} f={f} p={[0, 2.05, -0.95]} s={1.5} pose={{ eyeS: 1.1, ...pose }} /><Hammer p={[1.45, 3.45, 0.45]} r={[0, 0.4, -1.45]} s={0.95} /></>);
const Anything: S = ({ f }) => { const a = A("say") - 8; return <JudgeShot f={f} a={a} len={40} low pose={{ open: say(f, "j"), browAng: 0.55, brow: -0.15, smile: -0.5, pitch: 0.12, lid: 0.15, pupil: [0, 0.35], handL: [0.4, 0.02, 0.72], handR: [-0.4, 0.02, 0.72] }} />; };
/* 15a — the girl in the public seats. An ear sticks out of her coat. */
const GC = { ...GIRL, top: "#ef6a8c", hood: true };
const Seats: React.FC = () => <>{[-1, 0, 1].map((i) => <RBox key={i} s={[2.5, 2.2, 0.3]} rad={0.1} m={mat("#6e3d25", { r: 0.5 })} position={[i * 2.55, 1.1, -0.7]} />)}<RBox s={[9, 0.2, 1]} rad={0.06} m={mat("#8f5230", { r: 0.4 })} position={[0, 0.55, -0.25]} /></>;
const Peek: S = ({ f }) => { const a = Z("say") + 3; return (<><Cam p={[mix(0.3, 0, eo(f, a, a + 24)), 1.75, mix(7.8, 7.1, eo(f, a, a + 24))]} t={[0.15, 1.5, 0]} fov={30} /><Court mood={0.6} z={-3} size={4} /><Seats /><Toy look={MOM} f={f} p={[1.15, 0.35, -0.1]} s={1.16} pose={{ brow: 0.6, browAng: -0.8, smile: -0.7, yaw: -0.25, pupil: [-0.5, 0.2], handL: [0.15, -0.1, 0.5], handR: [-0.15, -0.1, 0.5] }} />
  <Toy look={GC} f={f} p={[-0.25, 0.45, 0.25]} s={0.92} pose={{ brow: 0.75, browAng: -0.6, smile: -0.5, pupil: [0.5, -0.25], eyeS: 1.3, handL: [0.2, 0.1, 0.52], handR: [-0.2, 0.02, 0.52], yaw: 0.25 }}><Bear p={[0, 0.2, 0.42]} s={0.55} /></Toy></>); };
/* 15b — "No, ma'am." */
const NoMaam: S = ({ f }) => { const a = Z("say") + 24; return (<><Cam p={[0.5, 2.6, mix(9.2, 8.0, eo(f, a, a + 45))]} t={[0, 2.35, 0]} fov={32} /><Court mood={0.7} size={4} /><Toy look={HATLESS} f={f} p={[0, 0, 0]} s={1.62} pose={{ ...holdHat, open: say(f, "m"), browAng: -0.65, brow: 0.35, smile: -0.3, yaw: wob(f - a, 1.1, 0.2) * cl((f - a) / 8), lid: 0.3, pupil: [-0.1, 0.45], pitch: 0.1 }}><Hat p={[0, 0.5, 0.72]} s={0.95} /></Toy></>); };
/* 16 — the smallest person in the room points at the screen */
const GirlTV: S = ({ f }) => { const a = A("candle") - 9, k = W("candle", 3) - 2; const p: V3 = [-1.5, 0.62, 1.5], s = 0.98, pt: V3 = [-0.38, 2.3, 2.15]; return (<><Cam p={[mix(-1.2, -0.2, ez(f, a, a + 60)), mix(2.3, 2.5, eo(f, a, a + 60)), mix(11.8, 9.8, ez(f, a + 12, a + 70))]} t={[mix(-0.25, -0.75, ez(f, a + 12, a + 70)), 2.3, 0.4]} fov={34} /><Court mood={0.85} keyC="#cfe0ff" key_={2.2} />
  <TV f={f} T={ln(f, a, a + 75, 12.3, 5)} p={[0.2, 0, 0]} s={0.85} close /><RBox s={[1.1, 0.62, 0.9]} rad={0.08} m={mat("#8f5230", { r: 0.5 })} position={[-1.5, 0.31, 1.5]} />
  <Toy look={GC} f={f} p={p} s={s} pose={{ turn: 0.45, yaw: mix(0.3, 0.1, ez(f, a + 30, a + 40)), pitch: -0.12, open: say(f, "g", 1.2), mouthW: 0.34, brow: 0.9, browAng: -0.2, smile: 0.1, eyeS: 1.3, pupil: [f < a + 30 ? 0.5 : 0.1, f < a + 30 ? -0.5 : -0.1], handL: f >= k - 10 ? hand([mix(p[0] + 0.5, pt[0], sp(f, k - 10)), mix(1.5, pt[1], sp(f, k - 10)), mix(1.9, pt[2], sp(f, k - 10))], p, s, 0.45) : [0.3, 0, 0.5], handR: [-0.24, 0.0, 0.5] }}><Bear p={[-0.12, 0.2, 0.42]} s={0.5} /></Toy></>); };
/* 17 — silence. The candle grows. The snow goes up. */
const CandleUp: S = ({ f }) => { const a = Z("candle") + 1, b = A("again") - 4; return <><Night T={tapeT(f)} f={f} empty /><Cam p={[mix(-0.3, -0.5, eo(f, a, b)), 3.3, mix(0.2, 0.1, ez(f, a, b))]} t={[-0.7, mix(3.12, 3.4, ez(f, a, b)), -2.3]} fov={36} /></>; };
/* 18 — the judge sees it */
const JudgeSees: S = ({ f }) => { const a = A("again") - 4, r = W("right", 1); return <JudgeShot f={f} a={a} len={36} push={2.2} pose={{ open: Math.max(say(f, "j"), 0.06), brow: 1, browAng: 0, smile: -0.1, eyeS: 1.42, pupilS: 0.72, lean: 0, leanX: 0.14, pupil: [0.1, 0.05], handL: [0.55, 0.05, 0.75], handR: [-0.55, 0.05, 0.75], squash: shk(f, a, 0.08), pitch: f >= r ? 0.05 : -0.05 }} />; };
/* 19 — the lawyer's hand comes off the corner: ◀◀ */
const Reveal: S = ({ f }) => { const a = A("right") - 3, k = a + 9, off = ez(f, k, k + 9); return (<><Cam p={[mix(0.9, 0.7, eo(f, a, a + 50)), 2.25, mix(11.4, 9.6, ez(f, k, k + 22))]} t={[mix(1.15, 1.3, ez(f, k, k + 20)), mix(2.1, 2.05, ez(f, k, k + 20)), 0.3]} fov={34} /><Court mood={0.8} />
  <TV f={f} T={ln(f, a, a + 60, 6, 3)} p={[-0.55, 0, 0]} s={0.82} badge={f >= k ? (Math.floor((f - k) / 6) % 2 ? 0.5 : 1) : 0.01} /><Toy look={LAWYER} f={f} p={LP} s={LS} pose={{ turn: -0.3, yaw: mix(0.1, 0.3, off), brow: mix(0, 0.9, off), browAng: -0.5 * off, open: 0.28 * off, teeth: true, smile: -0.7, eyeS: 1.3, pupilS: mix(1, 0.6, off), pupil: [mix(0, -0.7, off), 0.3 * off], handR: hand([mix(CORNER[0] + 0.1, 1.75, off), mix(CORNER[1], 2.05, off), mix(CORNER[2] + 0.15, 1.1, off)], LP, LS, -0.3), handL: [0.5, -0.3, 0.3], shiver: 0.012 * off }} /></>); };
/* 20–23 — forward: he brings it all home */
const Give: S = ({ f }) => { const a = BR, b = A("heater2") - 3; return <><Night T={warmT(f)} f={f} /><Cam p={[mix(0.6, 0.2, eo(f, a, b)), mix(3.0, 2.2, ez(f, a, b)), mix(11.2, 9.4, ez(f, a, b - 10))]} t={[mix(0.45, 0.2, ez(f, a, b)), mix(1.95, 1.75, ez(f, a, b)), 0.1]} fov={32} /></>; };
const Heat2: S = ({ f }) => <><Night T={warmT(f)} f={f} /><Cam p={[-0.7, 3.2, 11.8]} t={[0, 1.8, -0.2]} fov={34} roll={-0.02} /></>;
const Table2: S = ({ f }) => <><Night T={warmT(f)} f={f} /><Cam p={[0.9, 3.0, 11.4]} t={[0.5, 1.8, -0.2]} fov={34} roll={0.02} /></>;
const Bed2: S = ({ f }) => <><Night T={warmT(f)} f={f} /><Cam p={[-0.2, 4.5, 12.6]} t={[0.05, 1.75, -0.6]} fov={34} /></>;
/* 24 — "He was FILLING it." */
const Fill: S = ({ f }) => { const a = A("empty") - 3, m = A("fill") - 2, b = A("where") - 3; const k = ez(f, m - 6, m + 20); return <><Night T={warmT(f)} f={f} /><Cam p={[mix(mix(0.5, 0.3, eo(f, a, m)), -0.3, k), mix(2.1, 3.7, k), mix(mix(9.6, 9.0, eo(f, a, m)), 13.2, k) - 0.4 * eo(f, m + 20, b)]} t={[0.2, mix(1.75, 1.75, k), mix(0.4, -0.4, k)]} fov={34} /></>; };
/* 25 — the lawyer explodes */
const Rage: S = ({ f }) => { const a = A("where") - 3, k = W("where", 5) - 1; return (<><Cam p={[-0.4 + shk(f, k, 0.14), 2.35 + shk(f, k, 0.1, 12, "y"), mix(9.4, 7.4, eo(f, k - 3, k + 5))]} t={[0, 2.4, 0]} fov={32} roll={mix(0.02, -0.06, eo(f, k - 3, k + 5))} /><Court mood={0.4} keyC="#ffc0a8" size={4} /><Toy look={LAWYER} f={f} p={[0, 0, 0]} s={1.5} pose={{ open: say(f, "l", 1.5), mouthW: 0.52, teeth: true, smile: -0.6, browAng: 1, brow: -0.3, yaw: wob(f, 2.2, 0.12), leanX: mix(0, 0.22, eo(f, a, k + 4)), shiver: 0.014, handR: [-0.3 + shk(f, k, 0.1), 0.35 + wob(f, 3, 0.14), 1.0], handL: [0.8, 0.25 + wob(f, 2.4, 0.2, 2), 0.35] }} /></>); };
/* 26 — the man finally lifts his head */
const Yours: S = ({ f }) => { const a = A("ware") - 3, k = W("ware", 1) - 2; return (<><Cam p={[mix(0.9, 0.35, eo(f, a, a + 45)), 2.55, mix(9.0, 7.6, ez(f, a, a + 40))]} t={[0, 2.4, 0]} fov={32} /><Court mood={0.75} keyC="#ffe2c0" size={4} /><Toy look={HATLESS} f={f} p={[0, 0, 0]} s={1.62} pose={{ open: say(f, "m", 1.2), browAng: 0.35, brow: -0.05, smile: -0.2, pitch: mix(0.16, -0.04, ez(f, a, a + 12)), pupil: [0, mix(0.6, 0, ez(f, a, a + 10))], handL: [0.3, -0.32, 0.64], handR: f >= k - 6 ? [-0.3, mix(-0.3, 0.26, sp(f, k - 6)), mix(0.64, 1.02, sp(f, k - 6))] : [-0.27, -0.3, 0.66] }}><Hat p={[0.12, 0.5, 0.74]} s={0.95} /></Toy></>); };
/* 26b — one missed payment */
const Letter: S = ({ f }) => { const a = A("mom") - 3; return (<><Room T={2} f={f} warm={0.6} day door={0} tags={false} heater={[-1.75, 0, 0.9]} table={[1.6, 0, 0.2]}>
  <Toy look={MOM} f={f} p={[-0.05, 0, 1.4]} s={1.3} pose={{ brow: 0.7, browAng: -0.85, smile: -0.9, open: 0.12, tears: 0.6, eyeS: 1.2, pitch: 0.16, pupil: [0, 0.6], handL: [0.38, -0.62, 0.74], handR: [-0.38, -0.62, 0.74] }}><group position={[0, 0.52, 0.82]} rotation={[-0.35, 0, 0.03]}><RBox s={[0.78, 0.66, 0.02]} rad={0.01} m={mat("#ffffff", { r: 0.8 })} /><Label3 t="PAYMENT" w={0.7} h={0.2} p={[0, 0.16, 0.02]} fg="#26304a" fs={0.7} /><Label3 t="LATE" w={0.7} h={0.34} p={[0, -0.13, 0.02]} fg="#e0161f" fs={0.95} /></group></Toy></Room><Cam p={[mix(0.7, 0.3, eo(f, a, a + 45)), 2.3, mix(9.8, 8.6, eo(f, a, a + 45))]} t={[0, 1.95, 1]} fov={32} /></>); };
/* 27 — Monday */
const Monday: S = ({ f }) => { const a = A("monday") - 3, k = W("monday", 4) - 3; const lp: V3 = [-1.4, 0, 0.9], mp: V3 = [mix(1.15, 1.2, ez(f, k, k + 34)), 0, mix(0.5, -0.9, ez(f, k, k + 34))]; return (<><Room T={2} f={f} warm={0} day door={1}>
  <Toy look={LAWYER} f={f} p={lp} s={1.38} pose={{ turn: 0.35, yaw: 0.25, open: 0.25 + 0.3 * Math.abs(Math.sin(f * 0.5)), teeth: true, smile: 0.5, browAng: 0.9, brow: 0, pupil: [0.5, 0], handL: [mix(0.5, 0.95, sp(f, a + 5)), mix(-0.3, 0.42, sp(f, a + 5)), 0.55], handR: [-0.62, -0.2, 0.2] }} />
  <Toy look={{ ...MAN, hairC: "#c8402a", snow: 0 }} f={f} p={mp} s={MS} pose={{ turn: 0.1, walk: f > k ? f * 0.3 : undefined, browAng: -0.8, brow: 0.35, smile: -0.8, yaw: -0.35, pitch: 0.14, lid: 0.25, pupil: [-0.5, 0.45], handL: [0.36, -0.12, 0.72], handR: [-0.36, -0.12, 0.72] }}><Bear p={[0, 0.5, 0.86]} s={0.5} tag /></Toy>
  <Toy look={GIRL} f={f} p={[-0.2, 0, 2.3]} s={0.84} pose={{ turn: 0.35, smile: -1, open: 0.6, browAng: -0.95, brow: 0.5, tears: 1, eyeS: 1.2, pupil: [0.3, -0.5], handL: [0.4, 0.25, 0.9], handR: [-0.2, 0.2, 0.9] }} /></Room><Cam p={[mix(-0.5, 0.2, eo(f, a, a + 60)), 2.9, 13.0]} t={[0.1, 2.35, 0]} fov={34} /></>); };
/* 28 — Tuesday: one tear */
const Tuesday: S = ({ f }) => { const a = A("tues") - 3, b = A("did") - 4; return (<><Cam p={[mix(0.4, 0.05, eo(f, a, b)), 2.75, mix(8.4, 6.8, ez(f, a, b))]} t={[0, 2.85, 0]} fov={32} /><Court mood={0.7} keyC="#ffd9b0" size={4} /><Toy look={HATLESS} f={f} p={[0, 0, 0]} s={1.62} pose={{ ...holdHat, open: say(f, "m", 1.2), browAng: -0.75, brow: 0.45, smile: mix(-0.3, 0.35, ez(f, A("back"), A("back") + 14)), tears: cl((f - A("back") + 6) / 12) * 0.8, lid: 0.12, eyeS: 1.2, pupil: [0, 0.05] }}><Hat p={[0, 0.5, 0.72]} s={0.95} /></Toy></>); };
/* 29 — "So you DID steal it." */
const Did: S = ({ f }) => { const a = A("did") - 4; return <JudgeShot f={f} a={a} len={46} push={1.4} pose={{ open: say(f, "j"), browAng: 0.35, browAsym: 0.5, brow: 0.3, smile: -0.2, leanX: 0.16, squint: 0.25, pupil: [0, 0.2], handL: [0.4, 0.05, 0.8], handR: [-0.4, 0.05, 0.8] }} />; };
/* 30 — "Yes, ma'am." */
const Yes: S = ({ f }) => { const a = A("yes") - 5; return (<><Cam p={[0, 1.5, mix(10.4, 9.4, eo(f, a, a + 30))]} t={[0, 2.25, 0]} fov={34} /><Court mood={0.5} keyC="#ffdcae" size={4} /><Toy look={HATLESS} f={f} p={[0, 0, 0]} s={1.7} pose={{ ...holdHat, open: say(f, "m", 1.1), smile: 0.35, brow: 0.25, browAng: -0.2, pitch: 0.16 * Math.sin(cl((f - a) / 16) * Math.PI), eyeS: 1.12 }}><Hat p={[0, 0.5, 0.72]} s={0.95} /></Toy></>); };
/* 31 — six and six */
const Vote: S = ({ f }) => { const t = A("six1"), n = A("six2"); const c = ez(f, t - 4, t + 6), e = ez(f, n - 4, n + 8); return (<><Cam p={[mix(0, mix(-1.6, 1.6, e), c), 2.1, mix(13.4, 11.4, c)]} t={[mix(0, mix(-0.8, 0.8, e), c), mix(2.7, 3.0, c), -0.8]} fov={34} /><Court mood={0.6} keyC="#ffe8cc" key_={1.9} />
  {f >= t ? <pointLight position={[-2.6, 4.4, 3]} intensity={60} color="#ff3a30" distance={6.5} /> : null}{f >= n ? <pointLight position={[2.6, 4.4, 3]} intensity={60} color="#3aff8a" distance={6.5} /> : null}
  <Jury f={f} pose={(i) => { const left = i % 4 < 2, u = sp(f, (left ? t : n) + rnd(`v${i}`) * 7, 0.5, 1.4); return left ? { yaw: 0.25 * u, browAng: 0.8 * u, brow: -0.2, smile: -0.7, handR: [mix(-0.5, -0.62, u), mix(-0.5, 1.5, u), 0.25] } : { yaw: -0.25 * u, browAng: -0.4, brow: 0.5, smile: mix(-0.3, 0.9, u), open: 0.3 * u, tears: i === 7 ? 0.7 * u : 0, handL: [mix(0.5, 0.55, u), mix(-0.5, 0.95, u), 0.45], handR: [mix(-0.5, -0.55, u), mix(-0.5, 0.95, u), 0.45] }; }} /></>); };
/* 32 — the judge chooses */
const Home: S = ({ f }) => { const a = A("home") - 3; return <JudgeShot f={f} a={a} len={60} push={1.1} pose={{ smile: mix(0, 0.85, ez(f, a + 8, a + 20)), brow: 0.5, browAng: -0.3, roll: wob(f, 0.5, 0.05), lid: 0.2, pitch: 0.08 * Math.sin(cl((f - a - 8) / 24) * Math.PI * 2), handL: [mix(0.4, 0.95, ez(f, a + 10, a + 24)), mix(0.05, 0.25, ez(f, a + 10, a + 24)), 0.6], handR: [-0.35, 0.05, 0.75], pupil: [0.25, 0.25] }} />; };
/* 33 — the whole warm house. She gives him the bear. */
const WarmHouse: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => <Room T={18 + f / 30} f={f} warm={1} door={1} tags={false} heater={[-2.1, 0, 0.5]} table={[2.35, 0, 1.0]} bed={[-1.45, 0, -1.25]}>{children}</Room>;
const With: S = ({ f }) => { const a = A("with") - 4, b = A("same1") - 4; const g: V3 = [-0.6, 0, 1.25], m: V3 = [1.0, 0, 0.6]; const k = sp(f, a + 6, 0.35), take = ez(f, W("with", 5) + 4, b - 6), bw: V3 = [mix(-0.1, 0.28, k), mix(1.0, 1.25, k), 1.42]; return (<><WarmHouse f={f}>
  <Toy look={GIRL} f={f} p={g} s={GS} pose={{ turn: 0.85, yaw: 0, pitch: -0.25, open: say(f, "g", 1.2), smile: 0.9, brow: 0.8, mouthW: 0.36, eyeS: 1.28, pupil: [0.35, -0.5], hop: 0.06 * Math.abs(Math.sin(f * 0.25)), handL: hand([bw[0] - 0.12, bw[1] + 0.12, 1.6], g, GS, 0.85), handR: hand([bw[0] - 0.12, bw[1] + 0.1, 1.25], g, GS, 0.85) }} />
  <Bear p={bw} r={[0, 0.9, 0]} s={0.52} wave={f > W("with", 2) ? 0.5 + 0.5 * Math.sin(f * 0.5) : 0} />
  <Toy look={{ ...MAN, snow: 0 }} f={f} p={m} s={MS} pose={{ turn: -0.75, sit: true, leanX: 0.18, yaw: 0.05, pitch: 0.2, browAng: -0.8, brow: 0.6, smile: mix(0.1, 1, take), open: 0.25 * (1 - take), tears: 0.5 * take, eyeS: 1.25, pupil: [-0.3, 0.35], handL: take > 0 ? hand([mix(0.9, bw[0] + 0.2, take), mix(0.9, bw[1], take), 1.6], m, MS, -0.75) : [0.45, -0.35, 0.5], handR: [-0.2, mix(-0.3, 0.3, 1 - take), 0.6] }} /></WarmHouse>
  <Cam p={[mix(0.5, 0.25, eo(f, a, b)), 2.1, mix(10.6, 9.2, ez(f, a, b))]} t={[0.25, 1.7, 0.8]} fov={32} /></>); };
/* 34 — the first picture again. Same man, same bear, same door. Only now you know. */
const Again: S = ({ f }) => { const a = A("same1") - 4, e = TOTAL; const u = ln(f, a, e - 12, 0, 1); const m: V3 = [mix(0.95, 1.35, ez(f, a, a + 70)), 0, mix(0.35, -3.0, u * (2 - u))]; const turn = mix(mix(-1.05, 0, ez(f, a, a + 24)), -0.25, ez(f, W("way", 0), W("way", 0) + 20)); const wave = ez(f, W("way", 2), W("way", 2) + 12);
  return (<><WarmHouse f={f}>
    <Toy look={MAN} f={f} p={m} s={MS} pose={{ turn, walk: u < 1 ? -f * 0.26 : undefined, smile: 1, browAng: -0.35, brow: 0.5, lid: 0.15, yaw: -0.15, pupil: [-0.4, 0.35], eyeS: 1.1, handL: [0.36, -0.2, 0.72], handR: wave > 0 ? [mix(-0.36, -0.72, wave), mix(-0.2, 0.85, wave), 0.5] : [-0.36, -0.2, 0.72] }}><Bear p={[0.05, 0.3, 0.84]} r={[0, 0, 0]} s={0.46} wave={wave * (0.5 + 0.5 * Math.sin(f * 0.45))} /></Toy>
    <Toy look={MOM} f={f} p={[-1.35, 0, 0.3]} s={MO} pose={{ turn: 0.6, smile: 1, brow: 0.5, lid: 0.15, pupil: [0.4, 0], handL: [0.14, 0.05, 0.5], handR: [-0.14, 0.05, 0.5] }} />
    <Toy look={GIRL} f={f} p={[-0.55, 0, 1.0]} s={GS} pose={{ turn: 1.0, yaw: -0.35, smile: 1, open: 0.55, mouthW: 0.38, brow: 0.8, eyeS: 1.25, pupil: [0.5, -0.45], pitch: -0.25, hop: Math.abs(Math.sin(f * 0.2)) * 0.1, handL: [0.55, 1.05 + wob(f, 2.2, 0.12), 0.35 + wob(f, 2.2, 0.2)], handR: [-0.42, -0.2, 0.3] }} /></WarmHouse>
    <Cam p={[CCTV.p[0], CCTV.p[1] - 0.9, mix(9.6, 10.9, eo(f, a, e))]} t={[0.25, 1.95, -0.4]} fov={34} /></>); };

/** [first frame, shot, transition, look] */
export const SHOTS: [number, S, "cut" | "whip" | "flash" | "smash" | "dark" | "glitch", ("tape" | "warm" | "grey")?][] = [
  [0, Tape1, "cut", "tape"], [E1, Play, "glitch"], [A("twelve") - 3, Twelve, "whip"], [A("isthief") - 2, Alone, "dark"],
  [A("tape") - 4, Bed1, "glitch", "tape"], [A("table") - 3, Table1, "glitch", "tape"], [A("heater") - 3, Heat1, "glitch", "tape"], [A("winter") - 3, Winter, "glitch", "tape"], [A("face") - 6, Face, "cut", "tape"], [A("last") - 3, Bear1, "glitch", "tape"],
  [A("who") - 3, Juror, "smash"], [A("people") - 3, Hands, "whip"], [A("guilty") - 6, Slam, "cut"], [A("say") - 8, Anything, "dark"], [Z("say") + 3, Peek, "cut"], [Z("say") + 24, NoMaam, "cut"],
  [A("candle") - 9, GirlTV, "whip"], [Z("candle") + 1, CandleUp, "cut", "tape"], [A("again") - 4, JudgeSees, "smash"], [A("right") - 3, Reveal, "whip"],
  [BR, Give, "flash", "warm"], [A("heater2") - 3, Heat2, "whip", "warm"], [A("table2") - 3, Table2, "whip", "warm"], [A("bed2") - 3, Bed2, "whip", "warm"], [A("empty") - 3, Fill, "cut", "warm"],
  [A("where") - 3, Rage, "smash"], [A("ware") - 3, Yours, "cut"], [A("mom") - 3, Letter, "dark", "grey"], [A("monday") - 3, Monday, "cut", "grey"], [A("tues") - 3, Tuesday, "dark"], [A("did") - 4, Did, "cut"], [A("yes") - 5, Yes, "cut"],
  [A("voted") - 3, Vote, "whip"], [A("home") - 3, Home, "cut"], [A("with") - 4, With, "flash", "warm"], [A("same1") - 4, Again, "cut", "warm"],
];
export const shotAt = (f: number) => { let i = 0; while (i + 1 < SHOTS.length && f >= SHOTS[i + 1][0]) i++; return i; };
export const Film: React.FC<{ f: number }> = ({ f }) => { const C = SHOTS[shotAt(f)][1]; return <C key={shotAt(f)} f={f} />; };
