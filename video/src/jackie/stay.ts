// Stay-Kashian (YouTube Q1HwztZp_oM), Jackie's request: 19:50-23:00 as two ~1:30 clips, rendered
// by JackieBit.tsx. Cut from public/jackie/stay/4k/sec_1185.mp4 (source 19:45-23:05) with
// tools/phrase_cut.py, reframed with tools/reframe_916.py.
//   goat: source 19:49.85-20:22.54 + 20:24.95-21:23.48 (drops the false start "there would be a, uh..."),
//         played from 1.46 s: Jackie asked for the docuseries line first (not "I would actually
//         recommend this one", and not "lutefisk is dumb" on the cover)
//   wrap: source 21:27.90-22:59.55, played to 1:23.05 (Jackie: end on "$26", before her next bit
//         "this planet definitely wants to kill us"); the laugh fades out over 0.35 s
// Captions come from Whisper medium.en word timings, grouped by hand. Intentional spellings:
// DOLMADES (Whisper: "dolmat eggs"/"dolmaties"), YALANCI SARMA (Turkish, as she says),
// LYE (Whisper: "lie"), COFFEE-MATES (the brand). Checked with tools/caption_verify.py.
import type { Bit } from "./alter";
import goat from "./stay_goat.json";
import wrap from "./stay_wrap.json";

const END = "STAY-KASHIAN · FULL SPECIAL ON YOUTUBE";

export const STAY_BITS: Record<string, Bit> = {
  goat: {
    length: 89.74,
    start: 1.46,
    kicker: "FOOD TELEVISION",
    hook: [{ text: "THE FOOD", kind: "white" }, { text: "I WON'T", kind: "lime" }, { text: "BE EATING...", kind: "white" }],
    hookEnd: 3.8,
    ...goat,
    censor: true,
    video: "jackie/stay_goat_v2.mp4",
    cover: "jackie/stay_goat_cover.png",
    endLine: END,
    boxSfx: false,
  },
  wrap: {
    length: 83.05,
    fadeOut: 0.35,
    kicker: "PEASANT FOOD, EXPLAINED",
    hook: [{ text: "GRANDMA'S SCRAPS,", kind: "white" }, { text: "$26", kind: "lime" }, { text: "A PLATE...", kind: "white" }],
    hookEnd: 3.8,
    ...wrap,
    censor: true,
    video: "jackie/stay_wrap_v2.mp4",
    cover: "jackie/stay_wrap_cover.png",
    endLine: END,
    boxSfx: false,
  },
};
