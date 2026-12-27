import tl from "./timeline.json";
export const FPS = 30;
export const TOTAL = tl.frames;
const by = Object.fromEntries(tl.lines.map((l) => [l.id, l]));
/** first frame of a narration line */
export const A = (id: string) => Math.round(by[id].s * FPS);
export const Z = (id: string) => Math.round(by[id].e * FPS);
/** frame when word n of a line starts */
export const W = (id: string, n: number) => Math.round(tl.words.filter((w) => w.line === id)[n].s * FPS);
/** mouth openness for a speaker */
export const mouth = (f: number, spk: "n" | "f" | "e") => { const t = f / FPS; const l = tl.lines.find((x) => t >= x.s - 0.03 && t <= x.e + 0.03); if (!l || l.spk !== spk) return 0; const m = tl.mouth; return ((m[f] ?? 0) * 2 + (m[f - 1] ?? 0) + (m[f + 1] ?? 0)) / 4; };
export const words = tl.words;
