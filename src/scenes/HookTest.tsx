import { loadFont } from "@remotion/google-fonts/Inter";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

const { fontFamily } = loadFont("normal", { weights: ["800", "500"] });
const LOOP = 48;

// Scene 1 test: pre-rendered Blender diamond loop + push-in + kinetic type + red crack on "stopped working".
export const HookTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seq = (frame % LOOP) + 1;
  const scale = interpolate(frame, [0, 135], [1.05, 1.45], { easing: Easing.inOut(Easing.cubic), extrapolateRight: "clamp" });
  const crackAt = 84;
  const crack = interpolate(frame, [crackAt, crackAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = frame >= crackAt && frame < crackAt + 8 ? Math.sin(frame * 3) * 10 * (1 - (frame - crackAt) / 8) : 0;
  const w1 = spring({ frame: frame - 6, fps, config: { damping: 200 } });
  const w2 = spring({ frame: frame - crackAt, fps, config: { damping: 14 } });
  return (
    <AbsoluteFill style={{ backgroundColor: "#04060a" }}>
      <AbsoluteFill style={{ transform: `translate(${shake}px, 0) scale(${scale})`, justifyContent: "center", alignItems: "center" }}>
        <Img src={staticFile(`renders/diamond_hero/${String(seq).padStart(4, "0")}.jpg`)} style={{ width: 1080, height: 1080 }} />
        {/* red light crack */}
        <svg width={1080} height={1080} style={{ position: "absolute", mixBlendMode: "screen", opacity: crack }}>
          <defs>
            <filter id="glow"><feGaussianBlur stdDeviation="6" /></filter>
          </defs>
          <polyline points="380,330 470,470 440,560 560,640 600,760" fill="none" stroke="#ff2a2a" strokeWidth={10} filter="url(#glow)" strokeDasharray={900} strokeDashoffset={900 * (1 - crack)} />
          <polyline points="380,330 470,470 440,560 560,640 600,760" fill="none" stroke="#ffd0d0" strokeWidth={3} strokeDasharray={900} strokeDashoffset={900 * (1 - crack)} />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0,0,0,0.85) 100%)" }} />
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 300, fontFamily }}>
        <div style={{ color: "#f4efe6", fontWeight: 500, fontSize: 52, letterSpacing: 2, opacity: w1, transform: `translateY(${(1 - w1) * 30}px)` }}>
          THE DIAMOND ON YOUR FINGER
        </div>
        <div style={{ color: "#f4efe6", fontWeight: 800, fontSize: 84, marginTop: 12, opacity: w1, transform: `translateY(${(1 - w1) * 30}px)` }}>
          WAS AN <span style={{ color: "#e9c46a" }}>AD DECISION</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 520, fontFamily }}>
        <div style={{ color: "#ff3b3b", fontWeight: 800, fontSize: 84, opacity: frame >= crackAt ? 1 : 0, transform: `scale(${0.6 + 0.4 * w2})`, textShadow: "0 0 30px rgba(255,40,40,0.6)" }}>
          IT STOPPED WORKING
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
