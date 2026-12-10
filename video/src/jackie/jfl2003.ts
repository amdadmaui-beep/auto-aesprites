// Just For Laughs Montreal 2003 (YouTube X3mA9qn4apk): three bits about her parents, in the Jackie
// style (JackieBit.tsx). Jackie asked for clips from this set instead of the 2003 Comedy Central
// Presents episode, which is only on Paramount+/Apple TV. Cut from public/jackie/cc2003/jfl2003.mp4
// with tools/phrase_cut.py and reframed with tools/shot_crop.py (one steady crop per shot; the
// tracker in reframe_916.py lost her in the medium stage shots).
//   brick: source 204.18-266.96 ("My dad sells aluminum siding" .. "be back by five")
//   nine:  source 108.43-202.42 ("my parents are divorced" .. "guess which one you are")
//   stick: source 349.38-430.18 ("He's a good guy" .. "you could name the stick")
// Each `length` stops just before her next sentence starts. Captions from Whisper medium.en word
// timings of the set, grouped by hand, checked with tools/caption_verify.py; Whisper missed "I genuinely
// wanted to be blind ... told them this" (stick 66.9-71.5), filled in by hand from the other
// transcripts ("burst out laughing", not YouTube's "still laughing"). "Dick" is D!CK in captions only.
import type { Bit } from "./alter";
import brick from "./jfl_brick.json";
import nine from "./jfl_nine.json";
import stick from "./jfl_stick.json";

const END = "JUST FOR LAUGHS MONTREAL · 2003";

export const JFL_BITS: Record<string, Bit> = {
  brick: {
    length: 62.78,
    fadeOut: 0.3,
    kicker: "MY DAD, THE SALESMAN",
    hook: [{ text: "MY DAD SOLD", kind: "white" }, { text: "ALUMINUM SIDING", kind: "lime" }, { text: "TO A BRICK HOUSE...", kind: "white" }],
    hookEnd: 3.8,
    ...brick,
    censor: true,
    video: "jackie/cc2003/v_brick.mp4",
    cover: "jackie/cc2003/brick_cover.png",
    endLine: END,
  },
  nine: {
    length: 93.99,
    fadeOut: 0.3,
    kicker: "MY DIVORCED PARENTS",
    hook: [{ text: "MY DAD'S", kind: "white" }, { text: "9-YEAR AFFAIR", kind: "lime" }, { text: "EXCUSE...", kind: "white" }],
    hookEnd: 3.8,
    ...nine,
    censor: true,
    video: "jackie/cc2003/v_nine.mp4",
    cover: "jackie/cc2003/nine_cover.png",
    endLine: END,
  },
  stick: {
    length: 80.8,
    fadeOut: 0.3,
    kicker: "ALL I WANTED WAS A DOG",
    hook: [{ text: "I WANTED TO", kind: "white" }, { text: "GO BLIND", kind: "lime" }, { text: "TO GET A DOG...", kind: "white" }],
    hookEnd: 3.8,
    ...stick,
    censor: true,
    video: "jackie/cc2003/v_stick.mp4",
    cover: "jackie/cc2003/stick_cover.png",
    endLine: END,
  },
};
