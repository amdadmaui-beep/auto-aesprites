// "This Will Make an Excellent Horcrux" (2014 special, YouTube wJWVCf9axHU): four bits Jackie ordered
// on 2026-11-15, in the Jackie style (JackieBit2.tsx). Cut from public/jackie/horcrux/span.mp4
// (source 29:00-37:40) with tools/phrase_cut.py, reframed to 9:16 (one steady crop per shot).
//   single: span 25.20-66.13   ("my dad Elliot" .. "sometimes it works")
//   point:  span 113.28-220.76 ("My father's a bit of a piece of work" .. "different with ours, Dad")
//   haji:   span 259.60-366.87 ("always remember, people forget" .. "you would have heard")
//   dukes:  span 390.15-426.65 + 434.59-511.05 ("My father's been a salesman" .. "Yep"; drops the
//           "let's go to a diner" line)
// Captions: hx_<id>.spec.json (text) aligned to Whisper medium.en word times by caps_align.py.
// Accents differ per clip (Jackie: "make them look different from the last clip"); no red/orange/pink,
// which vanish into the red curtain. Swearing is spelled ASSH!LE in captions only.
import type { Bit } from "./alter";
import single from "./hx_single.json";
import point from "./hx_point.json";
import haji from "./hx_haji.json";
import dukes from "./hx_dukes.json";

const END = "THIS WILL MAKE AN EXCELLENT HORCRUX · 2014";
const base = { fadeOut: 0.3, hookEnd: 3.8, censor: true, endLine: END };

export const HX_BITS: Record<string, Bit> = {
  single: {
    capStyle: "classic",
    ...base,
    length: 40.85,
    accent: "#C8F82C",
    kicker: "MY DAD, THE LADIES' MAN",
    hook: [{ text: "MY 75-YEAR-OLD DAD'S", kind: "white" }, { text: "PICKUP LINE", kind: "lime" }, { text: "AT THE GROCERY STORE...", kind: "white" }],
    ...single,
    video: "jackie/horcrux/v_single.mp4",
    hero: { word: "SINGLE", t0: 28.06, matte: "jackie/matte_hx_single.webm" },
  },
  point: {
    capStyle: "bar",
    ...base,
    length: 107.4,
    accent: "#3FD7FF",
    kicker: "MY DAD, THE PIECE OF WORK",
    hook: [{ text: "MY DAD'S", kind: "white" }, { text: "BIRTHDAY", kind: "lime" }, { text: "GUILT TRIP...", kind: "white" }],
    ...point,
    video: "jackie/horcrux/v_point.mp4",
  },
  haji: {
    capStyle: "serif",
    ...base,
    length: 115.11,
    accent: "#FFD60A",
    kicker: "MY GREAT UNCLE HAJI",
    hook: [{ text: "RAISED AN ARMY", kind: "white" }, { text: "TO TAKE OVER TURKEY", kind: "lime" }, { text: "WITH PLAY MONEY...", kind: "white" }],
    ...haji,
    video: "jackie/horcrux/v_haji.mp4",
    // Jackie's photo of Great Uncle Haji (her email, 2026-11-17): in on "the PICTURE", out after "just for LOOKS"
    photo: {
      src: "jackie/horcrux/haji_photo_crop.jpg", label: "GREAT UNCLE HAJI", t0: 73.0, t1: 87.6, aspect: 522 / 710,
      // big through "Teddy Roosevelt IN A TURBAN", then a small print over her chest so her face shows
      shrink: { t: 76.6, x: 850, y: 870, scale: 0.5 },
      keys: [
        { t: 73.0, x: 0.5, y: 0.5, z: 1 },
        { t: 74.6, x: 0.61, y: 0.12, z: 2.1, ring: 0.26 },  // "Teddy Roosevelt in a turban"
        { t: 76.9, x: 0.5, y: 0.5, z: 1 },                  // shrinking to the corner
        { t: 78.7, x: 0.57, y: 0.36, z: 1.7, ring: 0.38 },  // "a Sam Browne belt" (bullet belts)
        { t: 80.5, x: 0.28, y: 0.55, z: 1.6, ring: 0.36 },  // "a Winchester rifle"
        { t: 84.9, x: 0.45, y: 0.45, z: 1.3 },              // "the bullets ... would never fit that gun"
        { t: 86.6, x: 0.5, y: 0.5, z: 1 },                  // out after "gun"
      ],
    },
  },
  dukes: {
    capStyle: "sticker",
    ...base,
    length: 112.9,
    accent: "#FF4FD8",
    kicker: "MY DAD, AGE 75",
    hook: [{ text: "MY DAD'S", kind: "white" }, { text: "DAISY DUKES", kind: "lime" }, { text: "FOR THE SENIOR DISCOUNT...", kind: "white" }],
    ...dukes,
    video: "jackie/horcrux/v_dukes.mp4",
  },
};
