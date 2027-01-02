import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Beam, Cam, FONT, Glow, Many, P, Stage, sphere, mat, mix, rnd, useFonts, V3 } from "../kit3d/core";
import { Toy } from "../kit3d/Toy";
import { Bear, Candle, GIRL, MAN } from "./set";

/** Thumbnail: navy storm, electric-blue rim light, one gold candle. */
export const Cover004: React.FC = () => {
  if (!useFonts()) return null;
  return (<AbsoluteFill style={{ background: "#030a22", overflow: "hidden" }}>
    <ThreeCanvas width={1080} height={1920} gl={{ antialias: true, preserveDrawingBuffer: true }}>
      <Stage bg="#04103a" fog={[14, 34]} env={0.22} />
      <ambientLight intensity={0.16} color="#6f92ff" />
      <spotLight position={[-3.5, 5, 7]} angle={0.5} penumbra={0.8} intensity={150} color="#ffd9a8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} target-position={[-0.5, 1.5, 1]} />
      <directionalLight position={[6, 6, -6]} intensity={5.5} color="#2f8bff" /><directionalLight position={[-6, 5, -6]} intensity={4.5} color="#3f7bff" />
      <pointLight position={[1.2, 1.9, 3.4]} intensity={7} color="#ffa040" distance={6} />
      <mesh position={[0, 6, -9]}><planeGeometry args={[30, 24]} /><meshBasicMaterial color="#082a86" toneMapped={false} /></mesh>
      <Glow p={[0.4, 4.6, -6]} s={15} c="#2f7bff" o={0.95} /><Beam p={[0.4, 5, -5]} h={14} r0={1.2} r1={4.5} c="#5fa8ff" o={0.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#12296a" roughness={0.45} /></mesh>
      <Many g={sphere(10)} m={mat("#ffffff", { e: "#cfe4ff", ei: 1 })} max={120} sh={false} items={Array.from({ length: 120 }, (_, i) => ({ p: [mix(-5, 5, rnd(`cx${i}`)), mix(0, 9, rnd(`cy${i}`)), mix(-6, -1.6, rnd(`cz${i}`))] as V3, s: 0.03 + 0.05 * rnd(`cs${i}`) }))} />
      <Toy look={MAN} f={10} p={[0.72, 0, -0.9]} s={2.0} pose={{ turn: -0.12, yaw: -0.15, pitch: 0.12, browAng: 0.75, brow: -0.2, smile: -0.6, lid: 0.18, pupil: [-0.35, 0.5], handL: [0.52, 0.0, 0.84], handR: [-0.1, 0.0, 0.84] }}><Bear p={[0.22, 0.2, 0.9]} s={0.6} tag /></Toy>
      <Toy look={GIRL} f={10} p={[-0.86, 0, 2.3]} s={1.12} pose={{ turn: 0.35, yaw: -0.05, pitch: -0.05, smile: -1, open: 0.85, mouthW: 0.42, browAng: -0.95, brow: 0.9, eyeS: 1.42, pupilS: 0.8, tears: 1, pupil: [0.35, -0.3], handL: [0.52, 0.5, 0.7], handR: [-0.52, 0.1, 0.6] }} />
      <Candle p={[1.3, 0, 2.6]} h={0.85} f={3} s={1.1} />
      <Cam p={[0.1, 1.5, 10.9]} t={[0.05, 2.95, 0]} fov={34} />
    </ThreeCanvas>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 65% at 50% 48%, transparent 50%, rgba(1,4,18,.8) 100%)" }} />
    <div style={{ position: "absolute", top: 128, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 236, letterSpacing: -7, lineHeight: 1, color: P.gold, WebkitTextStroke: "34px #04102e", paintOrder: "stroke fill", textShadow: "0 12px 0 rgba(0,0,0,.5), 0 0 90px rgba(47,139,255,.9)", transform: "rotate(-3deg)" }}>GUILTY?</div>
    <div style={{ position: "absolute", top: 72, left: 0, right: 0, textAlign: "center", fontFamily: FONT, fontWeight: 900, fontSize: 34, letterSpacing: 9, color: "#fff" }}>NOWBIT</div>
  </AbsoluteFill>);
};
