// The Jackie and Laurie Show #564 ("It's 1985 in Anchorage"), two vertical clips.
// Times are seconds into each cut (public/jackie/ep564/<id>_top|bot.mp4 + <id>.wav, made by
// tools/podcast_cut.py). Captions and spellings come from tools/make_captions.py, built from
// Whisper medium.en word timings of the cut itself. Jackie = top panel, Laurie = bottom.
import rummyCaps from "./ep564_rummy.json";
import checkCaps from "./ep564_check.json";
import rummyMineCaps from "./ep564_rummy_rummy_mine.json";
import checkMineCaps from "./ep564_check_check_mine.json";

export type Speaker = "J" | "L";
// ws: when each shown word is said (ep. #565 on), so words appear as they are spoken.
export type PodCaption = { t0: number; t1: number; text: string; ws?: number[] };
export type Spell = { t0: number; t1: number; word: string; letters: { ch: string; t: number }[] };
export type PodClip = {
  id: string;
  // Length of the cut; it already ends ~1 s after the last laugh, in silence.
  length: number;
  hook: { text: string; lime?: boolean }[];
  hookEnd: number;
  captions: PodCaption[];
  spells: Spell[];
  // Lime keywords that also get the hand-drawn box (the clip's biggest punchline).
  boxed: string[];
  // Seconds of cold open (the clip's best line, shown first); the hook starts after it.
  coldOpen?: number;
  // Gentle punch-ins, only where it's certain who is talking or reacting.
  punches: { who: Speaker; t0: number; t1: number }[];
  // A small tile rack where the game is first named (numbers only, no spelling).
  rack?: { t0: number; t1: number };
  // A small card, e.g. the check she had to help write.
  card?: { t0: number; t1: number; kicker: string; amount: string };
  // Context sound effects (file under public/sfx/), each tied to a visual or a punchline,
  // volume set against the file's own peak so all of them sit well under the voices.
  // `t` is when the sound's PEAK should land (PodcastClip starts the file early by its
  // measured peak offset, e.g. the game counter's hit is 1.09 s into the file).
  sfx: { t: number; file: string; volume: number }[];
  // Episode (default 564): media in public/jackie/ep<ep>/, shown on the end card.
  ep?: number;
  // Extra line under the handles on the end card (e.g. Laurie's podcasts page).
  link?: string;
  // Another show (e.g. The Dork Forest): its media folder, end-card name, guest and handles,
  // and the composition id prefix. Default: The Jackie and Laurie Show with Laurie.
  show?: { dir: string; name: string; guest: string; handles: string[]; full: string; prefix: string };
};

// Source segments, checked with tools/qa_check.py --cuts:
//   3084.13-3087.78  3106.60-3164.20  3179.00-3203.00  3205.30-3215.25
const rummy: PodClip = {
  id: "rummy",
  // Tightened with tools/trim_clip.py: clip 61.20-78.87 removed ("not English" stretch and the
  // second spelling), so everything after 61.20 moved -17.67 s.
  length: 77.53,
  hook: [{ text: "IS IT" }, { text: "RUMMY CUB", lime: true }, { text: "OR RUMMY CUBE?" }],
  hookEnd: 3.8,
  captions: rummyCaps.captions,
  spells: rummyCaps.spells,
  boxed: ["THROUPLE"],
  punches: [
    { who: "L", t0: 4.29, t1: 7.6 },
    { who: "J", t0: 55.3, t1: 60.6 },
    { who: "L", t0: 61.23, t1: 66.93 },
    { who: "J", t0: 68.63, t1: 75.93 },
  ],
  rack: { t0: 2.0, t1: 4.1 },
  sfx: [
    { t: 27.85, file: "premium-sfx/02-game-counter.wav", volume: 0.16 }, // last letter "B" lands: Laurie scores
    { t: 57.1, file: "premium-sfx/06-bass-hit.wav", volume: 0.08 }, // on "throuple"
    { t: 71.93, file: "meme-sfx/04-bamboo-hit.wav", volume: 0.12 }, // on "mom" (Jackie: "such a MOM thing to say")
  ],
};

//   178.88-182.95  184.10-197.30  198.25-214.55
const check: PodClip = {
  id: "check",
  length: 33.57,
  hook: [{ text: "GEN Z" }, { text: "VS. A CHECK", lime: true }],
  hookEnd: 3.6,
  captions: checkCaps.captions,
  spells: checkCaps.spells,
  boxed: ["CHECK"],
  punches: [
    { who: "L", t0: 7.8, t1: 10.6 },
    { who: "J", t0: 25.25, t1: 28.3 },
    { who: "L", t0: 28.3, t1: 29.9 },
  ],
  // No check slip: the client asked for it to be removed.
  sfx: [], // the game counter on "check." was removed at the client's request (its ramp sounded like a boot-up)
};

// "MY CUT" versions: the same edit with a cold open, built by tools/trim_clip.py --as from
// the clip above (source span `from`-`from + cold` repeated first). Timings outside the
// captions JSON are shifted here: copies inside the cold open, everything else by +cold.
const withColdOpen = (base: PodClip, id: string, caps: { captions: PodCaption[]; spells: Spell[] }, from: number, cold: number): PodClip => {
  const into = (t: number) => t - from;
  const inCold = (t0: number, t1: number) => t1 > from && t0 < from + cold;
  return {
    ...base,
    id,
    length: base.length + cold,
    coldOpen: cold,
    hookEnd: base.hookEnd + cold,
    captions: caps.captions,
    spells: caps.spells,
    punches: [
      ...base.punches.filter((p) => inCold(p.t0, p.t1)).map((p) => ({ ...p, t0: Math.max(0, into(p.t0)), t1: Math.min(cold, into(p.t1)) })),
      ...base.punches.map((p) => ({ ...p, t0: p.t0 + cold, t1: p.t1 + cold })),
    ],
    rack: base.rack && { t0: base.rack.t0 + cold, t1: base.rack.t1 + cold },
    sfx: [
      ...base.sfx.filter((s) => s.t >= from && s.t < from + cold).map((s) => ({ ...s, t: into(s.t) })),
      ...base.sfx.map((s) => ({ ...s, t: s.t + cold })),
    ],
  };
};

const rummyMine = withColdOpen(rummy, "rummy_mine", rummyMineCaps, 55.2, 3.75);
const checkMine = withColdOpen(check, "check_mine", checkMineCaps, 24.88, 3.25);

export const CLIPS: Record<string, PodClip> = { rummy, check, rummy_mine: rummyMine, check_mine: checkMine };
