import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { Diamond, useStudioEnv } from "../components/Diamond";

const Env = () => {
  useStudioEnv();
  return null;
};

export const DiamondTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();
  const rot = interpolate(frame, [0, durationInFrames], [0, Math.PI * 0.6]);
  const camZ = interpolate(frame, [0, durationInFrames], [5.2, 3.6], { easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #1b1f2a 0%, #050608 60%, #000 100%)" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 30, position: [0, 0.6, camZ] }} gl={{ antialias: true, toneMapping: 4 }}>
        <Env />
        <ambientLight intensity={0.2} />
        <spotLight position={[3, 6, 4]} intensity={60} angle={0.4} penumbra={0.6} />
        <spotLight position={[-4, 2, -3]} intensity={40} color="#9ecbff" angle={0.5} penumbra={0.8} />
        <Diamond rotationY={rot} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
