// Alter-Kashian (YouTube v5kJlI41V2g): four bits in the Jackie style, rendered by JackieBit.tsx.
// Video: public/jackie/alter_<id>.mp4, cut from the 4K special with tools/phrase_cut.py and
// reframed with tools/reframe_916.py. Captions start from tools/make_captions.py (Whisper
// medium.en of the cut) and are checked with tools/caption_verify.py (caption-accuracy skill).
import type { Cap } from "./captions";
import speed2 from "./alter_speed2.json";
import karen from "./alter_karen.json";
import pepper from "./alter_pepper.json";
import movie from "./alter_movie.json";

export type Bit = {
  // Seconds of video used (from `start`); the end card follows on a blurred freeze of the last frame.
  length: number;
  // Seconds into the video where the clip starts (captions in the JSON are already shifted).
  start?: number;
  // Seconds of audio fade at the end, for a clip that ends inside a laugh.
  fadeOut?: number;
  kicker: string;
  hook: { text: string; kind: "white" | "lime" }[];
  hookEnd: number;
  captions: Cap[];
  // Lime counter tag above the captions.
  tags: { t0: number; t1: number; label: string }[];
  // Instagram-safe captions (K*LL, D*E), as in Jackie's revision; audio untouched.
  censor: boolean;
  // Video in public/ (default jackie/alter_<id>.mp4) and the line under the end-card handle.
  video?: string;
  endLine?: string;
  // Click on boxed punchlines; off when the box lands inside a big laugh.
  boxSfx?: boolean;
  // Cover image in public/ shown over the first frames, so Instagram's first frame is the cover.
  cover?: string;
  // Accent colour for JackieBit2 (default Jackie lime), so clips can vary.
  accent?: string;
  // per-clip caption look on the Jackie base (JackieBit2): classic | bar | serif | sticker | stack
  capStyle?: "classic" | "bar" | "serif" | "sticker" | "stack";
  // one hero punchline per clip: a giant word behind the speaker (matte = her cutout from t0 - 0.3 s)
  hero?: { word: string; t0: number; matte: string };
  // a real photo the client sent, shown while she talks about it: keys move the camera onto each
  // detail as it's named (x, y = point in the photo, 0-1; z = zoom; ring = circle that detail)
  photo?: { src: string; label: string; t0: number; t1: number; aspect: number;
    // after the reveal the print shrinks to a corner (card centre x, y in px, and scale) so her face shows again
    shrink?: { t: number; x: number; y: number; scale: number }; keys: { t: number; x: number; y: number; z: number; ring?: number }[] };
};

export const BITS: Record<string, Bit> = {
  speed2: {
    length: 91.8,
    kicker: "LIVING IN SPEED 2",
    hook: [{ text: "THE LAST", kind: "white" }, { text: "10 YEARS", kind: "lime" }, { text: "EXPLAINED...", kind: "white" }],
    hookEnd: 3.8,
    ...speed2,
    censor: false,
  },
  karen: {
    length: 102.2,
    kicker: "MY PACT WITH LIZ",
    hook: [{ text: "THE DAY I GOT", kind: "white" }, { text: "CALLED KAREN", kind: "lime" }, { text: "AT THE AIRPORT...", kind: "white" }],
    hookEnd: 3.8,
    ...karen,
    censor: false,
  },
  // Starts at the pepper story (no pact setup, so it doesn't repeat the Karen clip's opening);
  // the kicker carries the pact instead.
  pepper: {
    length: 26.3,
    start: 48.1,
    kicker: "PACT WITH LIZ: BE RUDE = APOLOGIZE",
    hook: [{ text: "THE", kind: "white" }, { text: "BELL PEPPER", kind: "lime" }, { text: "INCIDENT...", kind: "white" }],
    hookEnd: 3.8,
    ...pepper,
    censor: false,
  },
  movie: {
    length: 87.57,
    kicker: "FIRST FLIGHT AFTER LOCKDOWN",
    hook: [{ text: "MY", kind: "white" }, { text: "SEATMATE", kind: "lime" }, { text: "HAD QUESTIONS...", kind: "white" }],
    hookEnd: 3.8,
    ...movie,
    censor: true,
  },
};
