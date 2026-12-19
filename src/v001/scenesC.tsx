import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, F, sec } from "./theme";
import { Cam, clamp, Counter, Dust, Flash, Label, Pop, Seq } from "./fx";
import { S } from "./scenesA";

const at = (scene: number, abs: number) => sec(abs - scene);
const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", ...style }}>{children}</AbsoluteFill>
);
const Head: React.FC<{ children: React.ReactNode; top?: number; style?: React.CSSProperties }> = ({ children, top = 260, style }) => (
  <AbsoluteFill style={{ top, alignItems: "center", textAlign: "center", ...style }}>{children}</AbsoluteFill>
);
const RingIcon: React.FC<{ s?: number; color?: string }> = ({ s = 70, color = C.ivory }) => (
  <svg width={s} height={s} viewBox="0 0 100 100">
    <circle cx={50} cy={62} r={30} stroke={color} strokeWidth={9} fill="none" />
    <polygon points="38,14 62,14 70,26 50,40 30,26" fill={color} />
  </svg>
);
const Pie: React.FC<{ pct: number; color: string; size?: number; p: number }> = ({ pct, color, size = 260, p }) => {
  const r = 46, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ transform: "rotate(-90deg)" }}>
      <circle cx={50} cy={50} r={r} fill="none" stroke="#1d232c" strokeWidth={8} />
      <circle cx={50} cy={50} r={r / 2} fill="none" stroke={color} strokeWidth={r} strokeDasharray={`${(c / 2) * (pct / 100) * p} ${c}`} />
    </svg>
  );
};

/* ---------- S8 61% 51.55–57.63 ---------- */
export const S8: React.FC = () => {
  const f = useCurrentFrame();
  const survey = at(S.s8, 52.89), pct = at(S.s8, 54.72), chose = at(S.s8, 55.76);
  const filled = Math.round(interpolate(f, [pct, pct + 30], [0, 61], clamp));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #0a1a28, #020509 75%)" }}>
      {f < survey && (
        <Cam dur={survey} z0={1.15} z1={1}>
          <Center>
            <svg width={520} height={300} viewBox="0 0 120 70">
              <path d="M5 35 Q60 -10 115 35 Q60 80 5 35 Z" fill="none" stroke={C.ivory} strokeWidth={4} />
              <circle cx={60} cy={35} r={16} fill={C.lab} /><circle cx={60} cy={35} r={7} fill={C.ink} />
            </svg>
          </Center>
          <Head top={1050}><Pop at={4} from="scale"><div style={{ fontFamily: F.display, fontSize: 140, color: C.ivory }}>COUPLES NOTICED</div></Pop></Head>
        </Cam>
      )}
      {f >= survey && f < pct && (
        <Center>
          <Pop at={survey} from="scale">
            <div style={{ width: 760, background: "#f4efe6", borderRadius: 26, padding: 50, boxShadow: "0 40px 120px rgba(0,0,0,.7)", transform: "rotate(3deg)" }}>
              <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 56, color: C.ink }}>U.S. WEDDING SURVEY</div>
              <div style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 30, color: "#555", marginTop: 6 }}>The Knot · Real Weddings Study</div>
              {["Mined diamond", "Lab-made diamond", "Other stone"].map((t, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 34 }}>
                  <div style={{ width: 44, height: 44, border: "5px solid #222", borderRadius: 8, background: i === 1 && f > survey + 25 ? C.lab : "transparent" }} />
                  <div style={{ fontFamily: F.sans, fontWeight: 700, fontSize: 42, color: "#222" }}>{t}</div>
                </div>
              ))}
            </div>
          </Pop>
        </Center>
      )}
      {f >= pct && (
        <AbsoluteFill>
          <div style={{ position: "absolute", top: 580, left: 194, width: 692, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 8 }}>
            {new Array(100).fill(0).map((_, i) => <RingIcon key={i} s={62} color={i < filled ? C.lab : "#2a313b"} />)}
          </div>
          <Head top={130}>
            <Counter from={0} to={61} start={pct} dur={30} format={(n) => `${Math.round(n)}%`} style={{ fontFamily: F.display, fontSize: 260, color: C.lab, lineHeight: 1, textShadow: `0 0 50px ${C.lab}` }} />
          </Head>
          <Head top={1282}><Label style={{ fontSize: 22 }}>Source: The Knot Real Weddings Study (U.S. couples)</Label></Head>
          <Head top={420}><Pop at={chose}><div style={{ fontFamily: F.display, fontSize: 76, color: C.ivory }}>CHOSE A LAB-MADE DIAMOND</div></Pop></Head>
        </AbsoluteFill>
      )}
      <Flash at={survey} dur={5} max={0.3} /><Flash at={pct} color={C.lab} dur={8} max={0.45} />
    </AbsoluteFill>
  );
};

/* ---------- S9 damage: $6.8B 57.63–67.22 ---------- */
export const S9: React.FC = () => {
  const f = useCurrentFrame();
  const huge = at(S.s9, 59.47), three = at(S.s9, 60.35), cut = at(S.s9, 61.77), bars = [62.16, 62.73, 63.07].map((t) => at(S.s9, t)), total = at(S.s9, 64.3), big = at(S.s9, 65.33);
  const vals = [1.6, 2.9, 2.3], yrs = ["2023", "2024", "2025"];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 40%, #2a0508, #050102 75%)" }}>
      {f < three && (
        <Cam dur={three} z0={1.0} z1={1.12} shakeAt={[huge]}>
          <Center style={{ top: -120 }}>
            <div style={{ position: "relative", fontFamily: F.serif, fontWeight: 900, fontSize: 170, color: C.ivory, letterSpacing: 4 }}>
              DE BEERS
              <svg width={900} height={260} style={{ position: "absolute", left: -60, top: -20, opacity: interpolate(f, [huge, huge + 6], [0, 1], clamp) }}>
                <polyline points="80,20 230,120 200,180 380,140 470,240" stroke={C.red} strokeWidth={8} fill="none" style={{ filter: `drop-shadow(0 0 10px ${C.red})` }} />
                <polyline points="520,10 600,110 560,160 720,230" stroke={C.red} strokeWidth={8} fill="none" style={{ filter: `drop-shadow(0 0 10px ${C.red})` }} />
              </svg>
            </div>
          </Center>
          <Head top={1080}><Pop at={huge} from="scale" damping={9}><div style={{ fontFamily: F.display, fontSize: 150, color: C.red }}>THE DAMAGE WAS HUGE</div></Pop></Head>
        </Cam>
      )}
      {f >= three && f < total && (
        <AbsoluteFill>
          <Head top={230}>
            {f < cut ? (
              <Pop at={three} from="scale"><div style={{ fontFamily: F.display, fontSize: 130, color: C.ivory }}>3 YEARS IN A ROW</div></Pop>
            ) : (
              <>
                <Pop at={cut}><Label style={{ color: C.ivory }}>Its owner had to</Label></Pop>
                <Pop at={cut + 3} from="scale"><div style={{ fontFamily: F.display, fontSize: 110, color: C.red }}>CUT ITS VALUE ON PAPER</div></Pop>
              </>
            )}
          </Head>
          <div style={{ position: "absolute", top: 600, left: 90, right: 90, height: 600, display: "flex", alignItems: "flex-start", justifyContent: "space-around" }}>
            {vals.map((v, i) => {
              const tileIn = three + i * 5;
              const drop = interpolate(f, [bars[i], bars[i] + 7], [0, v / 2.9], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
              return (
                <div key={i} style={{ width: 230, display: "flex", flexDirection: "column", alignItems: "center", opacity: interpolate(f, [tileIn, tileIn + 4], [0, 1], clamp) }}>
                  <div style={{ width: 230, padding: "14px 0", background: C.ivory, color: C.ink, fontFamily: F.display, fontSize: 64, textAlign: "center", borderRadius: 12 }}>{yrs[i]}</div>
                  <div style={{ width: 170, height: 380 * drop, background: `linear-gradient(${C.red}, ${C.redDeep})`, boxShadow: `0 0 30px ${C.red}88` }} />
                  {f >= bars[i] && <div style={{ fontFamily: F.display, fontSize: 70, color: C.red, marginTop: 12 }}>−${v}B</div>}
                </div>
              );
            })}
          </div>
          <Head top={1460}><Label style={{ fontSize: 22 }}>Impairments of De Beers · Anglo American results 2023–2025</Label></Head>
        </AbsoluteFill>
      )}
      {f >= total && (
        <Cam dur={sec(67.22 - 64.3)} z0={1.0} z1={1.1} shakeAt={[big]}>
          <Head top={420}><Pop at={total}><Label style={{ color: C.ivory }}>In total</Label></Pop></Head>
          <Center style={{ top: -60 }}>
            <Counter from={0} to={6.8} start={big - 6} dur={14} format={(n) => `$${n.toFixed(1)}B`} style={{ fontFamily: F.display, fontSize: 300, color: C.red, textShadow: `0 0 60px ${C.red}` }} />
          </Center>
          <Head top={1120}><Pop at={big + 6}><div style={{ fontFamily: F.serifItalic, fontSize: 70, color: C.ivory }}>cut from its value</div></Pop></Head>
        </Cam>
      )}
      <Flash at={three} dur={5} max={0.3} /><Flash at={big} color={C.red} dur={10} max={0.55} />
    </AbsoluteFill>
  );
};

/* ---------- S10 the shocking part 67.22–79.71 ---------- */
export const S10: React.FC = () => {
  const f = useCurrentFrame();
  const shock = at(S.s10, 68.17), y11 = at(S.s10, 69.05), giant = at(S.s10, 70.0), b51 = at(S.s10, 71.28), p40 = at(S.s10, 73.02), nov = at(S.s10, 74.72), ang = at(S.s10, 75.68), m180 = at(S.s10, 77.28), p10 = at(S.s10, 78.94);
  const card = (x: number): React.CSSProperties => ({ position: "absolute", left: x, width: 470, top: 0, bottom: 0, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 300 });
  const slide = interpolate(f, [nov - 4, nov + 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {f < y11 && (
        <Center>
          <div style={{ fontFamily: F.display, fontSize: 170, color: C.ivory, textAlign: "center", lineHeight: 1, transform: `translateX(${f > shock && f < shock + 6 ? (f % 2 ? 14 : -14) : 0}px)` }}>
            HERE'S THE<br /><span style={{ color: C.red, textShadow: `0 0 40px ${C.red}` }}>{f >= shock ? "SHOCKING" : "\u00a0"}</span><br />PART
          </div>
        </Center>
      )}
      {f >= y11 && (
        <AbsoluteFill>
          {/* 2011 card: centered, then slides left */}
          <div style={{ ...card(interpolate(slide, [0, 1], [305, 40])), transform: `scale(${interpolate(slide, [0, 1], [1.25, 1])})`, transformOrigin: "50% 30%" }}>
            <Pop at={y11} from="scale"><div style={{ fontFamily: F.display, fontSize: 150, color: C.gold }}>2011</div></Pop>
            <Pop at={giant}><Label style={{ color: C.ivory, fontSize: 30, textAlign: "center" }}>A mining giant paid</Label></Pop>
            {f >= b51 - 4 && <Counter from={0} to={5.1} start={b51 - 4} dur={12} format={(n) => `$${n.toFixed(1)}B`} style={{ fontFamily: F.display, fontSize: 130, color: C.gold, marginTop: 10, textShadow: "0 0 30px rgba(233,196,106,.5)" }} />}
            {f >= p40 && <div style={{ marginTop: 20 }}><Pie pct={40} color={C.gold} p={interpolate(f, [p40, p40 + 12], [0, 1], clamp)} /></div>}
            {f >= p40 && <div style={{ fontFamily: F.display, fontSize: 80, color: C.ivory, marginTop: 10 }}>FOR 40%</div>}
          </div>
          {f >= nov && (
            <div style={{ ...card(570) }}>
              <Pop at={nov} from="right"><div style={{ fontFamily: F.display, fontSize: 150, color: C.red }}>NOV 2026</div></Pop>
              <Pop at={ang}><Label style={{ color: C.ivory, fontSize: 30, textAlign: "center" }}>Angola agreed to pay</Label></Pop>
              {f >= m180 - 3 && <Counter from={0} to={180} start={m180 - 3} dur={8} format={(n) => `$${Math.round(n)}M`} style={{ fontFamily: F.display, fontSize: 130, color: C.red, marginTop: 10, textShadow: `0 0 30px ${C.red}` }} />}
              {f >= p10 && <div style={{ marginTop: 20 }}><Pie pct={10} color={C.red} p={interpolate(f, [p10, p10 + 10], [0, 1], clamp)} /></div>}
              {f >= p10 && <div style={{ fontFamily: F.display, fontSize: 80, color: C.ivory, marginTop: 10 }}>FOR 10%</div>}
            </div>
          )}
          {f >= nov && <div style={{ position: "absolute", left: 538, top: 300, width: 4, height: 900, background: "linear-gradient(transparent, #444, transparent)" }} />}
          <Head top={1470}><Label style={{ fontSize: 22 }}>Sources: Anglo American (2011); Reuters via Miningmx (Nov 2026)</Label></Head>
        </AbsoluteFill>
      )}
      <Flash at={y11} dur={6} max={0.5} /><Flash at={m180} color={C.red} dur={10} max={0.5} />
    </AbsoluteFill>
  );
};

/* ---------- S11 payoff + end card 79.71–87.5 ---------- */
export const S11: React.FC = () => {
  const f = useCurrentFrame();
  const forever = at(S.s11, 82.0), turns = at(S.s11, 83.6), price = at(S.s11, 84.75), isnt = at(S.s11, 85.12), end = at(S.s11, 86.1);
  const tagFall = interpolate(f, [price + 4, price + 30], [0, 1500], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {f < end && (
        <Cam dur={end} z0={1.35} z1={1.0} shakeAt={[price]}>
          <Center style={{ top: -40 }}><Seq dir="diamond_hero" count={48} style={{ width: 1000, height: 1000, mixBlendMode: "screen", filter: f >= price ? `saturate(${interpolate(f, [price, price + 20], [1, 0.2], clamp)})` : undefined }} /></Center>
          {/* hanging price tag */}
          <div style={{ position: "absolute", left: 640, top: 900 + tagFall, transform: `rotate(${12 + tagFall / 30}deg)`, opacity: f >= turns - 10 ? 1 : 0 }}>
            <div style={{ width: 3, height: 90, background: "#999", marginLeft: 100 }} />
            <div style={{ width: 210, padding: "16px 0", background: C.gold, borderRadius: "50px 50px 12px 12px", textAlign: "center", fontFamily: F.display, fontSize: 70, color: C.ink }}>$$$$</div>
          </div>
        </Cam>
      )}
      {f < end && (
        <Head top={230}>
          {f < turns ? (
            <>
              <Pop at={2}><Label style={{ color: C.ivory }}>De Beers convinced the world</Label></Pop>
              <Pop at={forever} from="scale"><div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 104, color: C.gold, marginTop: 14, textShadow: "0 0 30px rgba(233,196,106,.45)" }}>A DIAMOND<br />IS FOREVER</div></Pop>
            </>
          ) : (
            <>
              <Pop at={turns}><Label style={{ color: C.ivory }}>It turns out</Label></Pop>
              <Pop at={price} from="scale" damping={10}><div style={{ fontFamily: F.display, fontSize: 170, color: C.red, marginTop: 14, textShadow: `0 0 40px ${C.red}` }}>THE PRICE</div></Pop>
              <Pop at={isnt} from="scale" damping={10}><div style={{ fontFamily: F.display, fontSize: 170, color: C.ivory, lineHeight: 1 }}>ISN'T.</div></Pop>
            </>
          )}
        </Head>
      )}
      {f >= end && (
        <Center>
          <Pop at={end} from="scale">
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 380, height: 380, borderRadius: "50%", margin: "0 auto", background: "radial-gradient(circle at 40% 35%, #1f3a8a, #0b1640)", border: `6px solid ${C.goldDeep}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: F.sans, fontWeight: 900, fontSize: 92, color: C.gold }}>NOWBIT</div>
              <div style={{ fontFamily: F.sans, fontWeight: 900, fontSize: 64, color: C.ivory, marginTop: 50, letterSpacing: 2, maxWidth: 900 }}>THE BUSINESS BEHIND EVERYTHING</div>
              <div style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 46, color: C.gold, marginTop: 26 }}>Follow for the next story</div>
            </div>
          </Pop>
          <Dust n={30} seed="end" opacity={0.4} />
        </Center>
      )}
      <Flash at={price} color={C.red} dur={8} max={0.45} /><Flash at={end} dur={6} max={0.5} />
    </AbsoluteFill>
  );
};
