import { loadFont as inter } from "@remotion/google-fonts/Inter";
import { loadFont as playfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as elite } from "@remotion/google-fonts/SpecialElite";
import { loadFont as anton } from "@remotion/google-fonts/Anton";

export const F = {
  sans: inter("normal", { weights: ["500", "700", "800", "900"], subsets: ["latin"] }).fontFamily,
  serif: playfair("normal", { weights: ["700", "900"], subsets: ["latin"] }).fontFamily,
  serifItalic: playfair("italic", { weights: ["700"], subsets: ["latin"] }).fontFamily,
  type: elite("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
  display: anton("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};

export const C = {
  ink: "#04060a",
  ivory: "#f4efe6",
  gold: "#e9c46a",
  goldDeep: "#b8862b",
  red: "#ff3b3b",
  redDeep: "#7a0d12",
  lab: "#5ec8ff",
  green: "#3ddc84",
  sepia: "#2a1f14",
  muted: "#9aa3ad",
};

export const FPS = 30;
export const ms = (m: number) => Math.round((m / 1000) * FPS);
export const sec = (s: number) => Math.round(s * FPS);
