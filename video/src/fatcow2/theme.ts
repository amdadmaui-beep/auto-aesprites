import { loadFont as loadSans } from "@remotion/google-fonts/InterTight";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

export const sans = loadSans("normal", { weights: ["500", "600", "700", "800", "900"], subsets: ["latin"] }).fontFamily;
export const serif = loadSerif("italic", { weights: ["400"], subsets: ["latin"] }).fontFamily;

export const FPS = 60;
export const BUTTER = "#F4CF6B"; // the balm's own colour: the one accent
export const CREAM = "#F5EFE3";
export const f = (s: number) => Math.round(s * FPS);

// seeded noise (never Math.random)
export const rand = (seed: number) => {
  let a = seed | 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
