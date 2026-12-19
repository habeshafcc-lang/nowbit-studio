import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { C, F, sec } from "./theme";
import { Cam, clamp, Dust, Flash, Label, Pop, Seq, Sweep } from "./fx";

export const S = {
  s1: 0, s2: 7.31, s3: 14.27, s4: 20.56, s5: 24.32, s6: 33.29, s7: 42.57, s8: 51.55, s9: 57.63, s10: 67.22, s11: 79.71, end: 87.5,
};
const at = (scene: number, abs: number) => sec(abs - scene);

const Diamond: React.FC<{ size?: number; style?: React.CSSProperties; offset?: number }> = ({ size = 1080, style, offset = 0 }) => (
  <Seq dir="diamond_hero" count={48} offset={offset} style={{ width: size, height: size, mixBlendMode: "screen", ...style }} />
);
const Ring: React.FC<{ w?: number; style?: React.CSSProperties; hold?: number }> = ({ w = 1080, style, hold = 2 }) => (
  <Seq dir="ring" count={60} hold={hold} pingpong style={{ width: w, height: w * 1.25, mixBlendMode: "screen", ...style }} />
);
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", ...style }}>{children}</AbsoluteFill>
);
const Head: React.FC<{ children: React.ReactNode; top?: number; style?: React.CSSProperties }> = ({ children, top = 260, style }) => (
  <AbsoluteFill style={{ top, alignItems: "center", textAlign: "center", ...style }}>{children}</AbsoluteFill>
);

/* ---------- S1 HOOK 0–7.31 ---------- */
export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const a = at(S.s1, 1.84), b = at(S.s1, 4.44), crack = at(S.s1, 6.51);
  const cr = interpolate(f, [crack, crack + 8], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {f < a && (
        <Cam dur={a} z0={1.5} z1={1.15} y0={120} y1={40}>
          <Center><Ring w={1000} /></Center>
          <Dust n={30} seed="h1" opacity={0.35} />
        </Cam>
      )}
      {f >= a && (
        <Cam dur={sec(7.31) - a} z0={1.05} z1={1.5} shakeAt={[crack]}>
          <Center style={{ transform: `translateX(${interpolate(f, [b, b + 10], [0, 0], clamp)}px)` }}>
            <div style={{ position: "relative", width: 1080, height: 1080, filter: f >= crack ? `drop-shadow(${8 * cr}px 0 0 rgba(255,0,0,0.35)) drop-shadow(${-8 * cr}px 0 0 rgba(0,180,255,0.35))` : undefined }}>
              <Diamond />
              <svg width={1080} height={1080} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen", opacity: cr }}>
                <filter id="gl"><feGaussianBlur stdDeviation="7" /></filter>
                {["380,300 470,460 430,560 560,650 610,800", "560,650 700,620 780,700", "470,460 330,520"].map((p, i) => (
                  <g key={i}>
                    <polyline points={p} fill="none" stroke={C.red} strokeWidth={12} filter="url(#gl)" strokeDasharray={1000} strokeDashoffset={1000 * (1 - cr)} />
                    <polyline points={p} fill="none" stroke="#ffd6d6" strokeWidth={3} strokeDasharray={1000} strokeDashoffset={1000 * (1 - cr)} />
                  </g>
                ))}
              </svg>
            </div>
          </Center>
        </Cam>
      )}
      <Head top={230}>
        {f < a && <Pop at={3} from="scale"><div style={{ fontFamily: F.serifItalic, fontSize: 84, color: C.ivory }}>The diamond<br />on your finger?</div></Pop>}
        {f >= a && f < b && (
          <>
            <Pop at={a + 2}><Label>It started as</Label></Pop>
            <Pop at={at(S.s1, 2.89)} from="scale"><div style={{ fontFamily: F.display, fontSize: 150, color: C.gold, lineHeight: 1, marginTop: 10, textShadow: "0 0 40px rgba(233,196,106,0.45)" }}>AN AD</div></Pop>
          </>
        )}
        {f >= b && (
          <>
            <Pop at={b + 1}><Label style={{ color: C.ivory }}>And today, that idea is</Label></Pop>
            <Pop at={crack} from="scale" damping={9}><div style={{ fontFamily: F.display, fontSize: 168, color: C.red, lineHeight: 1, marginTop: 10, textShadow: "0 0 40px rgba(255,40,40,0.6)" }}>FALLING<br />APART</div></Pop>
          </>
        )}
      </Head>
      <Flash at={a} dur={6} max={0.6} />
      <Flash at={crack} color={C.red} dur={10} max={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- S2 1947 / biggest company / weak sales 7.31–14.27 ---------- */
const Globe: React.FC = () => {
  const f = useCurrentFrame();
  const pts = React.useMemo(() => {
    const arr: number[] = [];
    const n = 1400;
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2; const r = Math.sqrt(1 - y * y); const th = i * 2.399963;
      arr.push(Math.cos(th) * r, y, Math.sin(th) * r);
    }
    return new Float32Array(arr);
  }, []);
  return (
    <ThreeCanvas width={1080} height={1080} camera={{ fov: 32, position: [0, 0, 4.2] }}>
      <group rotation={[0.35, f * 0.012, 0]}>
        <points>
          <bufferGeometry><bufferAttribute attach="attributes-position" args={[pts, 3]} /></bufferGeometry>
          <pointsMaterial color={C.gold} size={0.032} transparent opacity={1} />
        </points>
        <mesh><sphereGeometry args={[0.985, 48, 48]} /><meshBasicMaterial color="#0b0f18" transparent opacity={0.85} /></mesh>
      </group>
    </ThreeCanvas>
  );
};

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const deb = at(S.s2, 8.36), world = at(S.s2, 11.0), but = at(S.s2, 11.84), weak = at(S.s2, 13.6);
  const yr = interpolate(f, [0, 22], [2026, 1947], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: f < deb ? "radial-gradient(circle at 50% 45%, #3a2a16, #0d0904 70%)" : C.ink }}>
      {f < deb && (
        <Center>
          <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 300, color: C.gold, letterSpacing: -6, textShadow: "0 10px 60px rgba(0,0,0,0.6)", filter: `blur(${interpolate(f, [0, 10], [6, 0], clamp)}px)` }}>{Math.round(yr)}</div>
          <Label style={{ position: "absolute", top: 1180, color: "#c9a46a" }}>Rewind</Label>
        </Center>
      )}
      {f >= deb && f < but && (
        <Cam dur={but - deb} z0={0.9} z1={1.08}>
          <Center style={{ top: 120 }}><div style={{ opacity: interpolate(f, [deb, deb + 10], [0, 1], clamp) }}><Globe /></div></Center>
          <Head top={250}>
            <Pop at={deb}><div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 150, color: C.ivory, letterSpacing: 4 }}>DE BEERS</div></Pop>
            <Pop at={at(S.s2, 9.3)}><Label style={{ color: C.gold, marginTop: 8 }}>The biggest diamond company</Label></Pop>
            <Pop at={world} from="scale"><div style={{ fontFamily: F.display, fontSize: 110, color: C.gold, marginTop: 10 }}>IN THE WORLD</div></Pop>
          </Head>
        </Cam>
      )}
      {f >= but && (
        <Cam dur={sec(14.27 - 11.84)} z0={1.1} z1={1.0}>
          <Head top={300}>
            <Pop at={but}><Label style={{ fontSize: 40, color: C.ivory }}>After the war</Label></Pop>
            <Pop at={but + 4}><div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 56, color: C.muted, letterSpacing: 6, marginTop: 10 }}>DIAMOND SALES</div></Pop>
          </Head>
          <Center style={{ top: 120 }}>
            <svg width={960} height={576} viewBox="0 0 700 420">
              {[80, 160, 240, 320].map((y) => <line key={y} x1={0} y1={y} x2={700} y2={y} stroke="#1c232d" strokeWidth={2} />)}
              {(() => {
                const p = interpolate(f, [but + 2, weak + 4], [0, 1], clamp);
                const d = "M 20 80 C 160 70, 220 120, 300 170 S 470 300, 680 360";
                return (<>
                  <path d={d} stroke={C.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeDasharray={900} strokeDashoffset={900 * (1 - p)} style={{ filter: "drop-shadow(0 0 14px rgba(255,59,59,0.7))" }} />
                  <line x1={0} y1={400} x2={700} y2={400} stroke="#333" strokeWidth={3} />
                </>);
              })()}
            </svg>
          </Center>
          <Head top={480}>
            <Pop at={weak} from="scale" damping={10}><div style={{ fontFamily: F.display, fontSize: 130, color: C.red }}>SALES WERE WEAK</div></Pop>
          </Head>
        </Cam>
      )}
      <Flash at={deb} dur={6} max={0.5} />
      <Sweep at={but - 2} color={C.red} />
    </AbsoluteFill>
  );
};

/* ---------- S3 agency + four words 14.27–20.56 ---------- */
export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const four = at(S.s3, 16.24), w = [17.68, 18.42, 18.85, 19.37].map((t) => at(S.s3, t)), bell = at(S.s3, 20.1);
  const words = ["A", "DIAMOND", "IS", "FOREVER"];
  const typed = (txt: string, start: number, cps = 26) => txt.slice(0, Math.max(0, Math.floor(((f - start) / fps) * cps)));
  const pull = interpolate(f, [bell - 6, bell + 10], [1.25, 1.0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const glow = interpolate(f, [bell, bell + 8], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#1a140c" }}>
      {/* paper */}
      <AbsoluteFill style={{ transform: `scale(${f < four ? interpolate(f, [0, four], [1.1, 1.25], clamp) : pull}) rotate(-2deg)` }}>
        <AbsoluteFill style={{ margin: "180px 70px", background: "linear-gradient(170deg,#efe4cc,#e2d3b0)", boxShadow: "0 40px 120px rgba(0,0,0,0.7)", borderRadius: 6 }}>
          <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.35, mixBlendMode: "multiply" }}>
            <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="4" seed="3" /><feColorMatrix type="saturate" values="0" /></filter>
            <rect width="100%" height="100%" filter="url(#paper)" />
          </svg>
          <div style={{ position: "absolute", top: 110, left: 80, right: 80, fontFamily: F.type, color: "#2a2218" }}>
            <div style={{ fontSize: 38 }}>{typed("N.W. AYER & SON", 2, 30)}</div>
            <div style={{ fontSize: 30, marginTop: 6, opacity: 0.8 }}>{typed("Advertising agency for De Beers", 14, 34)}</div>
            <div style={{ fontSize: 30, marginTop: 6, opacity: 0.8 }}>{typed("1947", 40, 20)}</div>
            <div style={{ height: 3, background: "#2a221855", marginTop: 30, width: interpolate(f, [30, 55], [0, 760], clamp) }} />
            {f >= four && (
              <div style={{ marginTop: 70, display: "flex", gap: 22, flexWrap: "wrap" }}>
                {words.map((wd, i) => (
                  <div key={i} style={{ minWidth: 120, borderBottom: `4px solid ${f >= w[i] ? "transparent" : "#2a2218"}`, fontSize: 96, lineHeight: 1.1, color: i === 3 && glow > 0 ? `rgb(${42 + 140 * glow},${34 + 100 * glow},${24})` : "#2a2218", transform: f >= w[i] ? `translateY(${interpolate(f, [w[i], w[i] + 3], [-14, 0], clamp)}px)` : undefined }}>
                    {f >= w[i] ? wd : "\u00a0"}
                  </div>
                ))}
              </div>
            )}
          </div>
          {f >= four && f < w[0] && (
            <div style={{ position: "absolute", bottom: 380, width: "100%", textAlign: "center" }}>
              <Pop at={four} from="scale"><div style={{ fontFamily: F.display, fontSize: 200, color: "#7a1d12" }}>4 WORDS</div></Pop>
            </div>
          )}
        </AbsoluteFill>
      </AbsoluteFill>
      {f >= bell && (
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(233,196,106,${0.35 * glow}), transparent 60%)`, mixBlendMode: "screen" }} />
      )}
      <Flash at={bell} color={C.gold} dur={10} max={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- S4 romantic vs smart business 20.56–24.32 ---------- */
export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const but = at(S.s4, 22.27), biz = at(S.s4, 23.23);
  const wipe = interpolate(f, [but, but + 9], [0, 100], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {/* romantic layer */}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #4a1f2c, #12070b 70%)" }}>
        <Dust n={50} color="#ffb3c7" size={18} speed={0.6} seed="rom" opacity={0.35} />
        <Cam dur={sec(3.8)} z0={1.0} z1={1.15}><Center><Ring w={920} /></Center></Cam>
        <Head top={250}><Pop at={2}><div style={{ fontFamily: F.serifItalic, fontSize: 120, color: "#ffd9e2" }}>Romantic.</div></Pop></Head>
      </AbsoluteFill>
      {/* blueprint layer wipes in */}
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${100 - wipe}%)`, background: "#06223f" }}>
        <svg width="100%" height="100%" style={{ position: "absolute", opacity: 0.35 }}>
          <defs><pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M 60 0 L 0 0 0 60" fill="none" stroke="#7fc4ff" strokeWidth="1.2" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
        <Center>
          <svg width={760} height={950} viewBox="0 0 760 950" style={{ opacity: 0.95 }}>
            {(() => { const p = interpolate(f, [but, but + 30], [0, 1], clamp); const L = 3000; return (
              <g stroke="#bfe3ff" strokeWidth={4} fill="none" strokeDasharray={L} strokeDashoffset={L * (1 - p)}>
                <ellipse cx={380} cy={560} rx={300} ry={330} />
                <ellipse cx={380} cy={560} rx={262} ry={292} />
                <polygon points="300,230 460,230 520,280 380,380 240,280" />
                <line x1={240} y1={280} x2={520} y2={280} />
                <line x1={20} y1={560} x2={740} y2={560} strokeDasharray="10 12" />
                <line x1={380} y1={150} x2={380} y2={930} strokeDasharray="10 12" />
              </g>); })()}
          </svg>
        </Center>
        <Head top={240}>
          <Pop at={but + 2}><Label style={{ color: "#bfe3ff" }}>But it was also</Label></Pop>
          <Pop at={biz} from="scale"><div style={{ fontFamily: F.display, fontSize: 140, color: C.ivory, marginTop: 8 }}>SMART BUSINESS</div></Pop>
        </Head>
      </AbsoluteFill>
      <div style={{ position: "absolute", top: 0, bottom: 0, left: `${100 - wipe}%`, width: 6, background: "#bfe3ff", boxShadow: "0 0 30px #7fc4ff", opacity: wipe > 0 && wipe < 100 ? 1 : 0 }} />
    </AbsoluteFill>
  );
};
