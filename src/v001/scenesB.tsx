import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { C, F, sec } from "./theme";
import { Cam, clamp, Dust, Flash, Label, Pop, Seq, Sweep } from "./fx";
import { S } from "./scenesA";

const at = (scene: number, abs: number) => sec(abs - scene);
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", ...style }}>{children}</AbsoluteFill>
);
const Head: React.FC<{ children: React.ReactNode; top?: number; style?: React.CSSProperties }> = ({ children, top = 260, style }) => (
  <AbsoluteFill style={{ top, alignItems: "center", textAlign: "center", ...style }}>{children}</AbsoluteFill>
);
const Diamond: React.FC<{ size?: number; style?: React.CSSProperties; offset?: number }> = ({ size = 1080, style, offset = 0 }) => (
  <Seq dir="diamond_hero" count={48} offset={offset} style={{ width: size, height: size, mixBlendMode: "screen", ...style }} />
);
const Gem: React.FC<{ s?: number; color?: string; style?: React.CSSProperties }> = ({ s = 60, color = C.ivory, style }) => (
  <svg width={s} height={s * 0.85} viewBox="0 0 100 85" style={style}>
    <polygon points="20,0 80,0 100,28 50,85 0,28" fill={color} opacity={0.9} />
    <polyline points="0,28 100,28" stroke="#000" strokeOpacity={0.25} strokeWidth={3} fill="none" />
    <polyline points="20,0 35,28 50,85 65,28 80,0" stroke="#000" strokeOpacity={0.2} strokeWidth={3} fill="none" />
  </svg>
);
const RingIcon: React.FC<{ s?: number; color?: string }> = ({ s = 70, color = C.ivory }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx={50} cy={62} r={30} stroke={color} strokeWidth={9} fill="none" />
    <polygon points="38,14 62,14 70,26 50,40 30,26" fill={color} />
  </svg>
);

/* ---------- S5 logic chain 24.32–33.29 ---------- */
export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const ifF = at(S.s5, 25.34), never = at(S.s5, 27.37), keep = at(S.s5, 28.19), old = at(S.s5, 29.06), lock = at(S.s5, 29.88), cpl = at(S.s5, 31.13);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {f < ifF && (
        <Center><Pop at={0} from="scale"><div style={{ fontFamily: F.display, fontSize: 170, color: C.ivory }}>THINK<br />ABOUT IT</div></Pop></Center>
      )}
      {f >= ifF && f < never && (
        <Cam dur={never - ifF} z0={1.2} z1={1.0}>
          <Center style={{ top: -60 }}><Diamond size={820} /></Center>
          <Center style={{ top: 520 }}>
            <svg width={520} height={220} viewBox="0 0 520 220">
              <path d="M260,110 C200,10 40,10 40,110 C40,210 200,210 260,110 C320,10 480,10 480,110 C480,210 320,210 260,110 Z" fill="none" stroke={C.gold} strokeWidth={14} strokeDasharray={1500} strokeDashoffset={1500 * (1 - interpolate(f, [ifF + 6, at(S.s5, 26.6)], [0, 1], clamp))} style={{ filter: "drop-shadow(0 0 16px rgba(233,196,106,0.7))" }} />
            </svg>
          </Center>
          <Head top={230}><Pop at={ifF + 2}><Label>If a diamond is</Label></Pop><Pop at={at(S.s5, 26.41)} from="scale"><div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 140, color: C.gold }}>FOREVER</div></Pop></Head>
        </Cam>
      )}
      {f >= never && f < old && (
        <Cam dur={old - never} z0={1.0} z1={1.1} shakeAt={[never + 6]}>
          <Center>
            <div style={{ position: "relative", transform: "rotate(-8deg)" }}>
              <div style={{ width: 560, height: 300, background: "#f4efe6", borderRadius: "24px 60px 60px 24px", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.display, fontSize: 150, color: "#222", boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>SELL</div>
              <div style={{ position: "absolute", inset: -20, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${interpolate(f, [never + 4, never + 9], [2.2, 1], clamp)}) rotate(-14deg)`, opacity: f >= never + 4 ? 1 : 0 }}>
                <div style={{ border: `10px solid ${C.red}`, color: C.red, fontFamily: F.display, fontSize: 110, padding: "4px 30px", background: "rgba(4,6,10,0.4)" }}>NEVER</div>
              </div>
            </div>
          </Center>
          <Head top={1130}><Pop at={keep}><div style={{ fontFamily: F.serifItalic, fontSize: 88, color: C.ivory }}>You keep it.</div></Pop></Head>
        </Cam>
      )}
      {f >= old && f < cpl && (
        <AbsoluteFill>
          <Head top={260}><Pop at={old}><Label>Old diamonds</Label></Pop><Pop at={at(S.s5, 29.88)} from="scale"><div style={{ fontFamily: F.display, fontSize: 120, color: C.red }}>DON'T GO BACK</div></Pop></Head>
          {/* shop */}
          <div style={{ position: "absolute", left: 640, top: 760 }}>
            <svg width={330} height={330} viewBox="0 0 100 100">
              <path d="M10 40 L20 15 L80 15 L90 40 Z" fill={C.gold} />
              <rect x={14} y={40} width={72} height={50} fill="none" stroke={C.ivory} strokeWidth={4} />
              <rect x={40} y={60} width={20} height={30} fill={C.ivory} />
            </svg>
            <Label style={{ textAlign: "center", color: C.ivory }}>Shops</Label>
          </div>
          {/* gems moving toward shop, stopped by wall */}
          {[0, 1, 2].map((i) => {
            const x = interpolate(f, [old + i * 4, lock], [120, 470], { ...clamp, easing: Easing.out(Easing.quad) });
            const bounce = f > lock ? -Math.abs(Math.sin((f - lock) / 3)) * 30 * Math.exp(-(f - lock) / 10) : 0;
            return <div key={i} style={{ position: "absolute", left: x - i * 90 + bounce, top: 880 + i * 30 }}><Gem s={90} /></div>;
          })}
          <div style={{ position: "absolute", left: 580, top: 720, width: 18, height: interpolate(f, [lock, lock + 5], [0, 420], clamp), background: C.red, boxShadow: `0 0 30px ${C.red}` }} />
          {f >= lock && (
            <div style={{ position: "absolute", left: 535, top: 670, transform: `scale(${interpolate(f, [lock, lock + 6], [1.8, 1], clamp)})` }}>
              <svg width={110} height={130} viewBox="0 0 100 120"><path d="M25 55 V35 a25 25 0 0 1 50 0 V55" fill="none" stroke={C.red} strokeWidth={12} /><rect x={12} y={55} width={76} height={60} rx={8} fill={C.red} /></svg>
            </div>
          )}
        </AbsoluteFill>
      )}
      {f >= cpl && (
        <AbsoluteFill>
          <Head top={250}><Pop at={cpl}><Label>And new couples</Label></Pop><Pop at={at(S.s5, 31.79)} from="scale"><div style={{ fontFamily: F.display, fontSize: 130, color: C.gold }}>BUY NEW ONES</div></Pop></Head>
          <div style={{ position: "absolute", top: 640, left: 90, right: 90, display: "flex", flexWrap: "wrap", gap: 26, justifyContent: "center" }}>
            {new Array(24).fill(0).map((_, i) => (
              <div key={i} style={{ opacity: interpolate(f, [cpl + i * 1.2, cpl + i * 1.2 + 4], [0, 1], clamp), transform: `translateY(${interpolate(f, [cpl + i * 1.2, cpl + i * 1.2 + 6], [-40, 0], clamp)}px)` }}>
                <RingIcon s={110} color={i % 5 === 0 ? C.gold : C.ivory} />
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}
      <Flash at={ifF} dur={5} max={0.4} /><Flash at={never} dur={5} max={0.3} /><Flash at={old} dur={5} max={0.3} /><Flash at={cpl} dur={5} max={0.3} />
    </AbsoluteFill>
  );
};

/* ---------- S6 slogan of the century / decades / from the ground 33.29–42.57 ---------- */
export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const best = at(S.s6, 36.15), dec = at(S.s6, 38.09), one = at(S.s6, 40.39), ground = at(S.s6, 41.07);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {f < best && (
        <Cam dur={best} z0={1.25} z1={1.05} rot={2} y0={-80} y1={0}>
          <Center>
            <div style={{ width: 860, height: 1200, background: "#f1ece2", transform: "rotate(-4deg)", boxShadow: "0 40px 120px rgba(0,0,0,.8)", padding: 60, boxSizing: "border-box" }}>
              <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 64, color: "#111", borderBottom: "6px solid #111", paddingBottom: 14 }}>THE SLOGANS OF THE CENTURY</div>
              <div style={{ fontFamily: F.sans, fontSize: 24, color: "#666", marginTop: 10, letterSpacing: 3 }}>TOP ADVERTISING MAGAZINE · 1999 (RECREATION)</div>
              {new Array(9).fill(0).map((_, i) => (
                <div key={i} style={{ display: "flex", gap: 18, marginTop: 34, alignItems: "center" }}>
                  <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 52, color: i === 0 ? "#b8862b" : "#999", width: 70 }}>{i + 1}</div>
                  <div style={{ height: 22, flex: 1, background: i === 0 ? "transparent" : "#d6d0c4", borderRadius: 4, fontFamily: F.serif, fontWeight: 900, fontSize: 46, color: "#111", lineHeight: "22px" }}>{i === 0 ? "A Diamond Is Forever" : ""}</div>
                </div>
              ))}
            </div>
          </Center>
        </Cam>
      )}
      {f >= best && f < dec && (
        <Center>
          <div style={{ transform: `scale(${interpolate(f, [best, best + 10], [1.6, 1], { ...clamp, easing: Easing.out(Easing.back(1.5)) })})`, textAlign: "center" }}>
            <svg width={560} height={420} viewBox="0 0 560 420">
              {new Array(9).fill(0).map((_, i) => (
                <g key={i}>
                  <ellipse cx={120 - i * 4} cy={340 - i * 34} rx={34} ry={14} fill={C.gold} transform={`rotate(${-60 + i * 9} ${120 - i * 4} ${340 - i * 34})`} />
                  <ellipse cx={440 + i * 4} cy={340 - i * 34} rx={34} ry={14} fill={C.gold} transform={`rotate(${60 - i * 9} ${440 + i * 4} ${340 - i * 34})`} />
                </g>
              ))}
              <text x={280} y={290} textAnchor="middle" fontFamily={F.serif} fontWeight={900} fontSize={230} fill={C.gold}>#1</text>
            </svg>
            <div style={{ fontFamily: F.display, fontSize: 96, color: C.ivory, marginTop: -10 }}>SLOGAN OF THE CENTURY</div>
            <Label style={{ marginTop: 16 }}>Advertising Age · 1999</Label>
          </div>
          <Dust n={30} seed="aw" opacity={0.6} />
        </Center>
      )}
      {f >= dec && f < one && (
        <AbsoluteFill>
          <Center style={{ top: -180 }}>
            <div style={{ fontFamily: F.display, fontSize: 260, color: C.gold }}>
              {["1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s"][Math.min(6, Math.floor((f - dec) / 10))]}
            </div>
          </Center>
          <div style={{ position: "absolute", top: 1080, left: 60, right: 60, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
            {new Array(Math.min(48, Math.floor((f - dec) * 0.9))).fill(0).map((_, i) => <RingIcon key={i} s={70} color={C.ivory} />)}
          </div>
          <Head top={250}><Label>For decades, a real engagement ring meant</Label></Head>
        </AbsoluteFill>
      )}
      {f >= one && (
        <AbsoluteFill>
          {/* earth cross-section, camera dives down */}
          {(() => {
            const dive = interpolate(f, [one, sec(42.57 - S.s6)], [0, -900], { ...clamp, easing: Easing.in(Easing.cubic) });
            const layers = ["#3b2a1d", "#2e2117", "#251a12", "#1c140d", "#140e09", "#0c0805"];
            return (
              <AbsoluteFill style={{ transform: `translateY(${dive}px)` }}>
                <div style={{ position: "absolute", top: 0, height: 700, width: "100%", background: "linear-gradient(#0b1220, #1b2433)" }} />
                {layers.map((c, i) => (
                  <div key={i} style={{ position: "absolute", top: 700 + i * 300, height: 300, width: "100%", background: c, borderTop: "6px solid rgba(255,255,255,0.05)" }} />
                ))}
                <div style={{ position: "absolute", top: 2000, left: 340, width: 400, height: 400, background: "radial-gradient(circle, rgba(200,230,255,0.55), transparent 65%)" }} />
                <div style={{ position: "absolute", top: 2120, left: 470 }}><Gem s={140} color="#dfefff" /></div>
              </AbsoluteFill>
            );
          })()}
          <Head top={250}>
            <Pop at={one}><div style={{ fontFamily: F.display, fontSize: 130, color: C.ivory }}>ONE THING</div></Pop>
            <Pop at={ground + 6}><div style={{ fontFamily: F.serifItalic, fontSize: 90, color: C.gold, marginTop: 10 }}>a diamond from the ground</div></Pop>
          </Head>
        </AbsoluteFill>
      )}
      <Flash at={best} color={C.gold} dur={8} max={0.5} /><Sweep at={dec - 2} /><Flash at={one} dur={5} max={0.35} />
    </AbsoluteFill>
  );
};

/* ---------- S7 lab-made diamonds 42.57–51.55 ---------- */
const LabParticles: React.FC = () => {
  const f = useCurrentFrame();
  const n = 900;
  const pos = React.useMemo(() => new Float32Array(n * 3), []);
  for (let i = 0; i < n; i++) {
    const r0 = 1.2 + random(`r${i}`) * 2.2; const a0 = random(`a${i}`) * Math.PI * 2; const y0 = (random(`y${i}`) - 0.5) * 3;
    const k = Math.min(1, Math.max(0, (f - random(`t${i}`) * 60) / 70));
    const r = r0 * (1 - k * 0.92); const a = a0 + f * 0.05 * (1 + k * 2);
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = y0 * (1 - k * 0.9); pos[i * 3 + 2] = Math.sin(a) * r;
  }
  return (
    <ThreeCanvas width={1080} height={1920} camera={{ fov: 40, position: [0, 0.3, 6] }}>
      <points>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[pos, 3]} /></bufferGeometry>
        <pointsMaterial color={C.lab} size={0.035} transparent opacity={0.9} />
      </points>
    </ThreeCanvas>
  );
};
const Tag: React.FC<{ label: string; price: string; color: string; scale: number; swing: number }> = ({ label, price, color, scale, swing }) => (
  <div style={{ transform: `scale(${scale}) rotate(${swing}deg)`, transformOrigin: "50% 0%", display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ width: 3, height: 140, background: "#888" }} />
    <div style={{ width: 300, padding: "26px 0", background: color, borderRadius: "70px 70px 18px 18px", textAlign: "center", boxShadow: "0 20px 60px rgba(0,0,0,.6)" }}>
      <div style={{ width: 26, height: 26, borderRadius: 13, background: C.ink, margin: "0 auto 10px" }} />
      <div style={{ fontFamily: F.sans, fontWeight: 800, fontSize: 30, color: C.ink, letterSpacing: 3 }}>{label}</div>
      <div style={{ fontFamily: F.display, fontSize: 110, color: C.ink, lineHeight: 1.1 }}>{price}</div>
    </div>
  </div>
);
export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const fake = at(S.s7, 46.01), real = at(S.s7, 47.08), same = at(S.s7, 47.94), sparkle = at(S.s7, 49.02), price = at(S.s7, 50.02);
  const grow = interpolate(f, [20, 95], [0.05, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, #06263d, #020509 70%)" }}>
      {f < fake && (
        <AbsoluteFill>
          <LabParticles />
          <Center><div style={{ transform: `scale(${grow})`, filter: "hue-rotate(160deg) saturate(1.4) brightness(1.1)", mixBlendMode: "screen", maskImage: "radial-gradient(circle, #000 42%, transparent 68%)", WebkitMaskImage: "radial-gradient(circle, #000 42%, transparent 68%)" }}><Seq dir="diamond_hero" count={48} style={{ width: 760, height: 760 }} /></div></Center>
          <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, rgba(94,200,255,${0.25 * grow}), transparent 45%)`, mixBlendMode: "screen" }} />
          <Head top={250}>
            <Pop at={2}><Label style={{ color: C.lab }}>Then scientists learned to</Label></Pop>
            <Pop at={at(S.s7, 44.41)} from="scale"><div style={{ fontFamily: F.display, fontSize: 130, color: C.ivory }}>MAKE DIAMONDS</div></Pop>
            <Pop at={at(S.s7, 45.1)}><div style={{ fontFamily: F.display, fontSize: 130, color: C.lab, textShadow: `0 0 30px ${C.lab}` }}>IN A LAB</div></Pop>
          </Head>
          <div style={{ position: "absolute", bottom: 690, width: "100%", textAlign: "center", fontFamily: "monospace", color: C.lab, fontSize: 30, letterSpacing: 4, opacity: 0.8 }}>
            GROWTH {Math.round(grow * 100)}%
          </div>
        </AbsoluteFill>
      )}
      {f >= fake && f < same && (
        <Center>
          <div style={{ position: "relative", fontFamily: F.display, fontSize: 220, color: f < real ? C.ivory : "#555", textDecoration: "none" }}>
            FAKE?
            {f >= fake + 8 && <div style={{ position: "absolute", left: -20, right: -20, top: "50%", height: 18, background: C.red, transform: "rotate(-8deg)", boxShadow: `0 0 20px ${C.red}` }} />}
          </div>
          {f >= real && (
            <div style={{ position: "absolute", top: 1030, transform: `scale(${interpolate(f, [real, real + 6], [1.6, 1], clamp)})`, fontFamily: F.display, fontSize: 240, color: C.lab, textShadow: `0 0 40px ${C.lab}` }}>REAL.</div>
          )}
        </Center>
      )}
      {f >= same && f < price && (
        <AbsoluteFill>
          <div style={{ position: "absolute", top: 520, left: -60, width: 640, height: 640, mixBlendMode: "screen", maskImage: "radial-gradient(circle, #000 42%, transparent 68%)", WebkitMaskImage: "radial-gradient(circle, #000 42%, transparent 68%)" }}><Seq dir="diamond_hero" count={48} style={{ width: 640, height: 640 }} /></div>
          <div style={{ position: "absolute", top: 520, right: -60, width: 640, height: 640, filter: "hue-rotate(160deg) saturate(1.3)", mixBlendMode: "screen", maskImage: "radial-gradient(circle, #000 42%, transparent 68%)", WebkitMaskImage: "radial-gradient(circle, #000 42%, transparent 68%)" }}><Seq dir="diamond_hero" count={48} offset={20} style={{ width: 640, height: 640 }} /></div>
          <Center style={{ top: -40 }}><div style={{ fontFamily: F.display, fontSize: 200, color: C.ivory }}>=</div></Center>
          <div style={{ position: "absolute", top: 1160, left: 90, fontFamily: F.sans, fontWeight: 800, fontSize: 36, color: C.gold, letterSpacing: 4 }}>MINED</div>
          <div style={{ position: "absolute", top: 1160, right: 90, fontFamily: F.sans, fontWeight: 800, fontSize: 36, color: C.lab, letterSpacing: 4 }}>LAB-MADE</div>
          <Head top={250}>
            <Pop at={same}><div style={{ fontFamily: F.display, fontSize: 110, color: C.ivory }}>SAME MATERIAL</div></Pop>
            <Pop at={sparkle}><div style={{ fontFamily: F.display, fontSize: 110, color: C.lab }}>SAME SPARKLE</div></Pop>
          </Head>
        </AbsoluteFill>
      )}
      {f >= price && (
        <AbsoluteFill>
          <div style={{ position: "absolute", top: 380, left: 90 }}>
            <Tag label="MINED" price="$$$$" color={C.gold} scale={1.15} swing={Math.sin((f - price) / 5) * 4 * Math.exp(-(f - price) / 30)} />
          </div>
          <div style={{ position: "absolute", top: 380 + interpolate(f, [price + 8, price + 18], [-900, 0], { ...clamp, easing: Easing.out(Easing.bounce) }), right: 120 }}>
            <Tag label="LAB-MADE" price="$" color={C.lab} scale={0.85} swing={Math.sin((f - price) / 4) * 6 * Math.exp(-(f - price) / 25)} />
          </div>
          <Head top={1000}><Pop at={at(S.s7, 50.33)} from="scale"><div style={{ fontFamily: F.display, fontSize: 130, color: C.ivory }}>MUCH LOWER PRICE</div></Pop></Head>
        </AbsoluteFill>
      )}
      <Flash at={0} color={C.lab} dur={10} max={0.6} /><Flash at={fake} dur={4} max={0.3} /><Flash at={same} color={C.lab} dur={6} max={0.3} /><Sweep at={price - 2} color={C.lab} />
    </AbsoluteFill>
  );
};
