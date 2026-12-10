// The Dork Forest clips, in the podcast-clip layout (Jackie top, guest bottom).
// Cut with tools/podcast_cut.py --look dork<ep> (720p Zoom; no colour grade, a clean sharp upscale).
// Captions from Whisper medium.en word timings of each cut, grouped by hand, checked with
// tools/caption_verify.py. "Dick" is written D!CK in the captions only (Instagram); audio untouched.
import type { PodClip } from "./ep564";
import shakeCaps from "./dork894_shake.json";
import zombCaps from "./dork899_zomb.json";
import chicCaps from "./dork899_chic.json";

const show = (ep: number, guest: string) => ({
  dir: `jackie/dork${ep}`,
  name: "THE DORK FOREST",
  guest,
  handles: ["@JACKIEKASHIAN"],
  full: "FULL EPISODE ON YOUTUBE",
  prefix: "DF",
});

// EP 894, Selena Price and Shakespeare (YouTube 9khL-Tnkzfs).
// Source segments: 502.64-604.30 ("So when folks come..." to "...make people talk")
// and 606.52-608.26 (Jackie: "You lower the bar.").
const shake: PodClip = {
  id: "shake",
  ep: 894,
  show: show(894, "SELENA"),
  link: "THEDORKFOREST.COM",
  length: 103.4,
  hook: [{ text: "SHAKESPEARE IS" }, { text: "MOSTLY D!CK JOKES", lime: true }],
  hookEnd: 3.4,
  captions: shakeCaps.captions,
  spells: [],
  boxed: ["PARAGRAPH"],
  punches: [],
  sfx: [],
};

// EP 899, Monique Sanchez (Another F***ing Horror Podcast): paranormal + deadly Victorian beauty.
// Jackie's Dropbox file TDFEp899.mp4 (2026-11-17). Cut with tools/podcast_cut.py --look dork894;
// captions written in dork899_<id>.spec.json, aligned by tools/caps_align.py, split per line by
// tools/dork_caps.py. Swearing is F!CK in captions only.
//   zomb: 13 segments 477.98-715.96 (Catholic-school priest: "zombies are real"; a Haitian
//         classmate's cousin knocks on the back door after his funeral)
//   chic: 2013.92-2061.12, 2078.36-2090.9, 2123.06-2149.96 ("consumptive chic")
const zomb: PodClip = {
  id: "zomb",
  ep: 899,
  show: show(899, "MONIQUE"),
  link: "THEDORKFOREST.COM",
  length: 126.3,
  hook: [{ text: "MY PRIEST SAID" }, { text: "ZOMBIES ARE REAL", lime: true }],
  hookEnd: 3.4,
  captions: zombCaps.captions,
  spells: [],
  boxed: ["REAL", "DOOR"],
  punches: [],
  sfx: [],
};
const chic: PodClip = {
  id: "chic",
  ep: 899,
  show: show(899, "MONIQUE"),
  link: "THEDORKFOREST.COM",
  length: 85.55,
  hook: [{ text: "THE VICTORIANS HAD" }, { text: "CONSUMPTIVE CHIC", lime: true }],
  hookEnd: 3.4,
  captions: chicCaps.captions,
  spells: [],
  boxed: ["CHIC", "CONSUMPTION"],
  punches: [],
  sfx: [],
};

export const DORK: Record<string, PodClip> = { shake, zomb, chic };
