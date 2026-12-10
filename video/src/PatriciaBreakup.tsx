// Patricia Yeazell paid order: "Breakup bouquet" as a 2-part series from her Laughter Party NYC set, 9:16.
// Same look as her free gifts clip (PatriciaGifts.tsx): Figtree caption stack with words landing as said,
// plain lines in sentence case, emphasis/punch lines in FULL CAPS, yellow accent, typed + slammed hook,
// thin yellow line-art tags under the captions, swinging paper-tag end card. Locked crops, no grade.
// Part 1 ends on the cliffhanger ("you want to know what he said?") with a PART 2 card.
// Part 2 counts her football puns (PUN #1-#3) and ends on FINAL SCORE · 3 PUNS.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Freeze,
  Html5Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadFig } from "@remotion/google-fonts/Figtree";
import { loadFont as loadBrush } from "@remotion/google-fonts/CaveatBrush";
import caps1 from "./patricia/breakup_solo_captions.json";
import caps2 from "./patricia/tainted_captions.json";
import caps3 from "./patricia/catcall_captions.json";
import caps4 from "./patricia/sexed_full_captions.json";
import TRACKS from "./patricia/tracks.json";
import { loadFont as loadFell } from "@remotion/google-fonts/IMFellEnglish";
import { loadFont as loadType } from "@remotion/google-fonts/SpecialElite";
import { loadFont as loadPlay } from "@remotion/google-fonts/PlayfairDisplay";

const { fontFamily: ANTON } = loadAnton();
const { fontFamily: INTER } = loadInter("normal", { weights: ["800"], subsets: ["latin"] });
const { fontFamily: FIG } = loadFig("normal", { weights: ["800", "900"], subsets: ["latin"] });
const { fontFamily: BRUSH } = loadBrush();
const { fontFamily: FELL } = loadFell("normal");
const { fontFamily: TYPE } = loadType();
const { fontFamily: PLAY } = loadPlay("normal", { weights: ["900"], subsets: ["latin"] });

type Word = { w: string; t: number; e: number };
type Line = { kind: "small" | "big" | "lime" | "punch" | "dim"; text: string; t: number; words: Word[] };
type Cap = { t0: number; t1: number; lines: Line[]; text: string };

const FPS = 30000 / 1001;
const f = (s: number) => Math.round(s * FPS);
const ACC = "#FFD60A";
const ACC_GLOW = "rgba(255,214,10,0.5)";
const OFF = "#F4F1EA";
const INK = "#0c0c0c";
const SHADOW = "0 3px 6px rgba(0,0,0,0.5), 0 6px 22px rgba(0,0,0,0.6)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);

// public/patricia/breakup_src.mp4 = source 1:18.0-3:52.0 of the set (2560x1440). Part time = clip time - start.
// public/patricia/sexed_src.mp4 = 5 trimmed pieces of the same set (sexed_edl.json), 2560x1440.
// public/patricia/catcall_src.mp4 = 3 pieces of her Dec 2023 Laughter Party set, cut out of the Standup Analysis 15
// video (catcall_edl.json): 1920x1080 frames with her set in the left panel (x 0-980). Letterboxed (y 62-968) until
// clip 17.12, then the panel fills the height.

type Crop = { x0: number; y0: number; s: number };
const W = (x0: number): Crop => ({ x0, y0: 0, s: 1920 / 1440 }); // full body
const M = (x0: number): Crop => ({ x0, y0: 330, s: 1920 / 1080 }); // knees up
const C = (x0: number): Crop => ({ x0, y0: 420, s: 1920 / 900 }); // waist up
// Catcall source (left panel of a 1920x1080 frame):
const L = (x0: number): Crop => ({ x0, y0: 62, s: 1920 / 906 }); // letterboxed panel, full height of the picture
const Z = (x0: number): Crop => ({ x0, y0: 5, s: 1920 / 1040 }); // zoomed panel, full height
const T = (x0: number): Crop => ({ x0, y0: 60, s: 1920 / 880 }); // zoomed panel, a little closer

type Tag = { word: string; label: string; value: string };
type Part = {
  n: 0 | 1 | 2; // 1/2 = breakup parts, 0 = standalone clip
  src: string;
  srcW: number;
  srcH: number;
  kicker2: string;
  tags?: Tag[]; // thin yellow tags under the captions, 3 s each, keyed to a spoken word
  flower?: boolean; // florist-card flower on the end tag
  ending: "florist" | "scoreboard" | "calling" | "library" | "heart" | "credits";
  score?: [string, number][]; // scoreboard rows
  track: "breakup" | "tainted" | "catcall" | "sexed"; // smooth camera from src/patricia/make_track.py
  start: number; // clip time where the part starts
  caps: Cap[];
  hookEnd: number;
  end: number; // freeze + end card (part time)
  audioOut: number; // her next line starts after this (part time)
  duration: number;
  shots: { from: number; c: Crop }[]; // part time; measured from her dress position, locked per shot
  endCrop: Crop;
  title: [string, string];
  pill: [string, string];
  tagLine: string;
};

const BU = { src: "patricia/breakup_src.mp4", srcW: 2560, srcH: 1440, flower: true, ending: "credits" as const }; // Patricia asked for neutral credits
const PARTS: Record<string, Part> = {
  breakup: {
    n: 1,
    ...BU,
    src: "patricia/breakup_src.mp4",
    kicker2: "LAUGHTER PARTY NYC",
    track: "breakup",
    start: 2.8, // "So" starts at 2.9 (one uncut take from here)
    caps: (caps1 as { captions: Cap[] }).captions,
    hookEnd: 3.4,
    end: 107.6, // the "fumbled this breakup" laugh at its peak
    audioOut: 110.3, // "There's more." starts at part 110.6
    duration: 110.6,
    shots: [],
    endCrop: W(0),
    title: ["HE SENT ME", "FLOWERS"], // neutral: "my ex" gave away the breakup (Patricia)
    pill: ["SENT WITH LOVE", "· AND A BREAKUP"],
    tagLine: "Comedian. Dumped by bouquet.",
  },
  tainted: {
    n: 0,
    src: "patricia/tainted_src.mp4",
    srcW: 2560,
    srcH: 1440,
    ending: "heart",
    kicker2: "LAUGHTER PARTY NYC",
    track: "tainted",
    start: 0.2,
    caps: (caps2 as { captions: Cap[] }).captions,
    hookEnd: 3.4,
    end: 86.15, // the big laugh after "This is my show. Come on."
    audioOut: 86.8, // "So I said to him" starts at clip 87.2
    duration: 89.0,
    shots: [],
    endCrop: W(0),
    title: ["MY PANDEMIC", "BREAKUP"],
    tags: [
      { word: "COUNSELOR", label: "COUPLES THERAPY", value: "· SESSION 1" },
      { word: "SHOW", label: "MIME CLASS", value: "· LESSON 1" },
    ],
    pill: ["", ""],
    tagLine: "Comedian. Fluent in mime.",
  },
  catcall: {
    n: 0,
    src: "patricia/catcall_src.mp4",
    srcW: 1920,
    srcH: 1080,
    kicker2: "LAUGHTER PARTY NYC",
    ending: "credits", // was the calling card; Patricia asked for neutral credits
    track: "catcall",
    start: 0, // v3 source starts 0.2 s before "I will say"
    caps: (caps3 as { captions: Cap[] }).captions,
    hookEnd: 3.4,
    end: 55.75, // after her "Right." (applause runs under the card)
    audioOut: 59.5, // the coach starts talking at clip 60.1 (source ends 59.82)
    duration: 59.7,
    shots: [
      { from: 0, c: L(139) },
      { from: 10.82, c: L(214) }, // "I'm walking down the street" (she starts to walk right)
      { from: 12.52, c: L(354) }, // join: "Damn, slut!"
      { from: 17.12, c: Z(328) }, // join: "If someone catcalled you" (panel zooms in)
      { from: 23.4, c: Z(390) }, // she walks into the crowd to ask
      { from: 28.68, c: Z(150) }, // back on stage
      { from: 37.34, c: T(233) }, // "Hello, strumpet!"
      { from: 40.7, c: Z(198) },
      { from: 48.52, c: T(253) }, // "That's just lazy."
      { from: 50.8, c: Z(228) }, // "And also..."
    ],
    endCrop: Z(228),
    title: ["MY IDEAL", "CATCALL"],
    tags: [
      { word: "DAMN", label: "CATCALL #1", value: "· THE STREET" },
      { word: "HELLO", label: "CATCALL #2", value: "· MY IDEAL" },
    ],
    pill: ["CATCALL #3", "· FOR YOU"],
    tagLine: "Comedian. Accepts compliments.",
  },
  sexed: {
    n: 0,
    src: "patricia/sexed_full_src.mp4",
    srcW: 2560,
    srcH: 1440,
    kicker2: "LAUGHTER PARTY NYC",
    ending: "credits", // was the library card; Patricia asked for neutral credits
    track: "sexed",
    start: 0.45, // one uncut take from just before "My grandfather"
    caps: (caps4 as { captions: Cap[] }).captions,
    hookEnd: 3.4,
    end: 155.3, // after "Thank you, everyone. That's my song."
    audioOut: 158.0,
    duration: 158.2,
    shots: [
      { from: 0, c: W(945) },
      { from: 5.8, c: M(1096) }, // "I work as a sexual consent educator" (join at 6.3)
      { from: 10.9, c: C(1147) },
      { from: 15.48, c: M(1086) },
      { from: 19.6, c: W(995) }, // join: "Male sperm..."
      { from: 24.82, c: M(1096) },
      { from: 31.94, c: C(1147) }, // "...the female sperm is in the kitchen."
      { from: 36.0, c: W(995) }, // the kitchen laugh
      { from: 40.3, c: M(1056) }, // join: "Orgasm is not even listed."
      { from: 44.9, c: C(1107) }, // "I guess they spoke to my ex."
      { from: 47.6, c: W(960) }, // the laugh
      { from: 52.1, c: M(1076) }, // join: "Apparently..."
      { from: 55.92, c: C(1127) }, // urine into a frog
      { from: 62.12, c: W(975) }, // "Animal testing really pisses me off."
      { from: 64.74, c: C(1127) }, // "riveting"
      { from: 69.56, c: W(935) }, // the laugh
      { from: 73.96, c: M(1026) }, // "And lastly"
      { from: 77.38, c: C(1057) }, // "Modern Woman, written by an ancient man."
      { from: 83.06, c: W(1155) }, // "Thank you, everyone." (walking off right)
    ],
    endCrop: W(1155),
    title: ["MY GRANDPA GAVE ME", "THE WEIRDEST GIFT"], // a question, no spoiler ("sex ed book" jumped the punchline, Patricia)
    tags: [
      { word: "MALE", label: "CH. 1", value: "· SPERM" },
      { word: "APPARENTLY", label: "CH. 3", value: "· PREGNANCY" },
    ],
    pill: ["THE END", "· CLASS DISMISSED"],
    tagLine: "Comedian. S*xual consent educator.",
  },
};

const PartCtx = React.createContext<Part>(PARTS.breakup);
const usePart = () => React.useContext(PartCtx);

// Time of the first spoken word matching `w` (after `after`), from the caption data.
const wordAt = (p: Part, w: string, after = 0) => {
  for (const c of p.caps) for (const l of c.lines) for (const x of l.words) if (x.t >= after && x.w.toUpperCase().replace(/[^A-Z']/g, "") === w) return x.t;
  return -100;
};

const Plate: React.FC<{ c: Crop; muted?: boolean; startFrom?: number }> = ({ c, muted, startFrom }) => {
  const p = usePart();
  const sf = f(p.start) + (startFrom ?? 0);
  return (
    <div style={{ position: "absolute", left: -c.x0 * c.s, top: -c.y0 * c.s, width: p.srcW * c.s, height: p.srcH * c.s }}>
      <OffthreadVideo
        src={staticFile(p.src)}
        muted={muted}
        startFrom={sf}
        style={{ width: "100%", height: "100%" }}
        volume={muted ? 0 : (fr) => interpolate(fr + (startFrom ?? 0), [f(p.audioOut) - 21, f(p.audioOut)], [1, 0], clamp)}
      />
    </div>
  );
};

// Smooth camera (src/patricia/make_track.py, the same idea as the Jackie clips' smooth_crop.py): one framing per
// take, holds still while she is near the middle, glides when she drifts toward an edge. Zoom changes only at a cut.
type Track = { start: number; takes: { from: number; y0: number; h: number }[]; x0: number[]; base?: { y0: number; h: number }; map?: [number, number, number][] };
const cropAt = (p: Part, frame: number): Crop => {
  const tr = (TRACKS as unknown as Record<string, Track>)[p.track];
  const i = Math.max(0, Math.min(tr.x0.length - 1, frame));
  if (tr.map && tr.base) {
    // Catcall: the camera lives in the letterboxed panel's coordinates; map it onto the frame actually shown
    // (the coach's view zooms at clip ~16.5), so the framing never jumps.
    const [s, tx, ty] = tr.map[i];
    return { x0: s * tr.x0[i] + tx, y0: Math.max(0, s * tr.base.y0 + ty), s: 1920 / (s * tr.base.h) };
  }
  const take = [...tr.takes].reverse().find((t) => frame >= f(t.from)) ?? tr.takes[0];
  return { x0: tr.x0[i], y0: take.y0, s: 1920 / take.h };
};

const Shot: React.FC = () => {
  const p = usePart();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plate c={cropAt(p, frame)} />
    </AbsoluteFill>
  );
};

// ---------- Case: plain lines in sentence case, emphasis/punch lines in CAPS.
const PROPER = new Set(["florida's", "stark", "christmas"]);
const sentMap = (caps: Cap[]) => {
  const m = new Map<Word, string>();
  let start = true;
  for (const c of caps)
    for (const l of c.lines)
      for (const wd of l.words) {
        let low = wd.w.toLowerCase();
        const bare = low.replace(/[^a-z']/g, "");
        if (start || /^i('|$)/.test(bare) || PROPER.has(bare)) low = low.replace(/[a-z]/, (ch) => ch.toUpperCase());
        m.set(wd, low);
        start = /[.?!]"?$/.test(wd.w);
      }
  return m;
};
const SENT = new Map<Word, string>(Object.values(PARTS).flatMap((q) => [...sentMap(q.caps)]));
const isPlain = (l: Line) => l.kind === "small" || l.kind === "dim";
const shown = (l: Line, w: Word) => (isPlain(l) ? SENT.get(w) ?? w.w : w.w.toUpperCase());

// ---------- Vulgar words are starred on screen (user, 2026-11-17: "SEX" -> "S*X"). Audio is untouched.
const CENSOR: [RegExp, (m: string) => string][] = [
  [/\b(s)(e)(x)/gi, (m) => m[0] + "*" + m[2]],
  [/\b(sl)(u)(t)/gi, (m) => m.slice(0, 2) + "*" + m[3]],
  [/\b(t)(i)(tt?(ies|s|y)?)\b/gi, (m) => m[0] + "*" + m.slice(2)],
  [/\b(d)(a)(mn)/gi, (m) => m[0] + "*" + m.slice(2)],
  [/\b(p)(i)(ss)/gi, (m) => m[0] + "*" + m.slice(2)],
  [/\b(org)(a)(sm)/gi, (m) => m.slice(0, 3) + "*" + m.slice(4)],
  [/\b(t)(a)(int)\b/gi, (m) => m[0] + "*" + m.slice(2)],
  [/\b(c)(u)(nnilingus)/gi, (m) => m[0] + "*" + m.slice(2)],
  [/\b(c)(u)(nnilinctus)/gi, (m) => m[0] + "*" + m.slice(2)],
  [/\b(m)(a)(sturbat)/gi, (m) => m[0] + "*" + m.slice(2)],
];
const censor = (text: string) => CENSOR.reduce((acc, [re, fn]) => acc.replace(re, fn), text);

// ---------- Captions: words land as they are said (short fade + blur + rise / slam).
const WordSpan: React.FC<{ text: string; word: Word; color: string; slam: boolean; style?: React.CSSProperties }> = ({ text, word, color, slam, style }) => {
  const frame = useCurrentFrame();
  const at = f(word.t);
  const o = interpolate(frame, [at, at + 1], [0, 1], clamp);
  const blur = interpolate(frame, [at, at + 3], [8, 0], clamp);
  const y = slam ? 0 : interpolate(frame, [at, at + 4], [14, 0], { ...clamp, easing: ease });
  const s = slam ? interpolate(frame, [at, at + 4], [1.22, 1], { ...clamp, easing: ease }) : 1;
  return (
    <span style={{ display: "inline-block", color, opacity: o, filter: `blur(${blur}px)`, transform: `translateY(${y}px) scale(${s})`, marginRight: "0.24em", ...style }}>
      {censor(text)}
    </span>
  );
};

const BLOCK = { top: 1130, height: 400 }; // under her face in the new smooth framing (user: captions were covering her face)
const TEXT_W = 960;
const TAG_TOP = 1555;

const wave = (w: number, y: number, amp: number, step: number) => {
  let d = `M 2 ${y} Q ${2 + step / 2} ${y - amp} ${2 + step} ${y}`;
  for (let x = 2 + step * 2; x <= w; x += step) d += ` T ${x} ${y}`;
  return d;
};
const capSize = (n: number, max: number) => Math.min(max, Math.floor(TEXT_W / (0.68 * n)));
const capStyle: React.CSSProperties = { fontFamily: FIG, fontWeight: 900, letterSpacing: -1, textShadow: SHADOW, whiteSpace: "nowrap" };

// Squiggle under a line, wiped on after its last word.
const Squiggle: React.FC<{ last: number }> = ({ last }) => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [last + 3, last + 13], [0, 1], { ...clamp, easing: ease });
  const k2 = interpolate(frame, [last + 7, last + 16], [0, 1], { ...clamp, easing: ease });
  return (
    <>
      <svg viewBox="0 0 200 30" preserveAspectRatio="none" style={{ position: "absolute", left: 0, width: "calc(100% - 0.24em)", bottom: -12, height: 26, overflow: "visible", clipPath: `inset(-40% ${100 - k * 100}% -40% -2%)` }}>
        <path d={wave(198, 12, 7, 14)} fill="none" stroke={ACC} strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg viewBox="0 0 200 30" preserveAspectRatio="none" style={{ position: "absolute", left: 0, width: "calc(100% - 0.24em)", bottom: -12, height: 26, overflow: "visible", clipPath: `inset(-40% ${100 - k2 * 100}% -40% -2%)` }}>
        <path d="M 30 25 C 80 21 130 23 176 20" fill="none" stroke={ACC} strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </>
  );
};

// A small line-art football (used by the fumble and the pun counter).
const Football: React.FC<{ size: number; stroke?: string }> = ({ size, stroke = ACC }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 60 37" style={{ overflow: "visible" }}>
    <path d="M 3 18.5 C 12 2 48 2 57 18.5 C 48 35 12 35 3 18.5 Z" fill="none" stroke={stroke} strokeWidth={3.4} strokeLinejoin="round" />
    <path d="M 20 18.5 L 40 18.5" stroke={stroke} strokeWidth={3} strokeLinecap="round" />
    {[24, 28, 32, 36].map((x) => <path key={x} d={`M ${x} 14.5 L ${x} 22.5`} stroke={stroke} strokeWidth={2.6} strokeLinecap="round" />)}
  </svg>
);

const Punch: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const at = f(line.t);
  const last = f(line.words[line.words.length - 1].t);
  const n = line.text.length;
  const size = capSize(n, 140);

  if (line.text === "THANKS FOR ALL THE MEMORIES.") {
    // The florist's card: a small cream card drops in, her words written on it as she says them.
    const s = spring({ frame: frame - at, fps: FPS, config: { damping: 13, stiffness: 190 } });
    return (
      <div style={{ position: "relative", margin: "4px 0", opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px) rotate(${-3 + (1 - s) * -5}deg)` }}>
        <div style={{ width: 760, padding: "34px 40px 30px", background: "linear-gradient(160deg, #FFFDF7, #F1E9DA)", borderRadius: 8, boxShadow: "0 20px 40px rgba(0,0,0,0.55), 0 2px 0 rgba(255,255,255,0.6) inset", border: "1px solid #D9CDB6" }}>
          <svg width={74} height={74} viewBox="0 0 74 74" style={{ position: "absolute", right: 22, top: -30, transform: "rotate(14deg)" }}>
            {/* Line-art flower in the corner of the card. */}
            {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={37} cy={22} rx={10} ry={15} fill="#FFF6C8" stroke="#B8900A" strokeWidth={2.5} transform={`rotate(${r} 37 37)`} />)}
            <circle cx={37} cy={37} r={8} fill={ACC} stroke="#B8900A" strokeWidth={2.5} />
          </svg>
          <div style={{ fontFamily: BRUSH, fontSize: 82, lineHeight: "88px", color: "#231d16", textAlign: "center" }}>
            {line.words.map((w, i) => (
              <WordSpan key={i} text={i === 0 ? "Thanks" : w.w.toLowerCase()} word={w} color="#231d16" slam={false} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (line.text === "BOO IN THE BOUQUET.") {
    // The pun, spelled out: BOO and the BOU of BOUQUET light up together.
    const lit = interpolate(frame, [last + 2, last + 8], [0, 1], clamp);
    const sz = capSize(n, 128);
    return (
      <div style={{ position: "relative", ...capStyle, fontSize: sz, lineHeight: `${Math.round(sz * 1.08)}px`, paddingBottom: 18, marginRight: "-0.24em" }}>
        {line.words.slice(0, -1).map((w, i) =>
          w.w === "BOO" ? (
            <WordSpan key={i} text="BOO" word={w} color={ACC} slam style={{ textShadow: `${SHADOW}, 0 0 24px ${ACC_GLOW}` }} />
          ) : (
            <WordSpan key={i} text={w.w} word={w} color={OFF} slam />
          ),
        )}
        <BouquetWord word={line.words[line.words.length - 1]} lit={lit} />
        <Squiggle last={last} />
      </div>
    );
  }

  if (line.text === "FUMBLED THIS BREAKUP.") {
    // FUMBLED wobbles like a dropped ball; a little football tumbles out of it.
    const fw = line.words[0];
    const t0 = f(fw.t);
    const wob = (i: number) => Math.sin((frame - t0) / 1.6 + i * 1.3) * 10 * Math.exp(-(frame - t0) / 12) * (frame >= t0 ? 1 : 0);
    const ball = interpolate(frame, [t0 + 2, t0 + 26], [0, 1], clamp);
    const sz = capSize(n, 118);
    return (
      <div style={{ position: "relative", ...capStyle, fontSize: sz, lineHeight: `${Math.round(sz * 1.08)}px`, paddingBottom: 6, marginRight: "-0.24em" }}>
        <span style={{ display: "inline-block", marginRight: "0.24em" }}>
          {fw.w.split("").map((ch, i) => (
            <WordSpan key={i} text={ch} word={fw} color={ACC} slam style={{ marginRight: 0, transform: `rotate(${wob(i)}deg) translateY(${wob(i + 2) * 0.6}px)` }} />
          ))}
        </span>
        {line.words.slice(1).map((w, i) => <WordSpan key={i} text={w.w} word={w} color={OFF} slam />)}
        <div style={{ position: "absolute", left: sz * 2.2 + ball * 260, top: -40 + Math.sin(ball * Math.PI) * -70 + ball * 150, opacity: ball > 0 && ball < 1 ? 1 : 0, transform: `rotate(${ball * 540}deg)` }}>
          <Football size={64} />
        </div>
      </div>
    );
  }

  if (line.text === "END ZONE.") {
    // Marker ring round END ZONE (the pun lands on it).
    const draw = interpolate(frame, [last + 1, last + 11], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
    const sz = 140;
    const cw = n * sz * 0.68 + 150;
    const ch = sz * 1.05 + 26;
    const P = (x: number, y: number) => `${((x * cw) / 100).toFixed(1)} ${((y * ch) / 100).toFixed(1)}`;
    const ring = `M ${P(16, 16)} C ${P(36, -4)} ${P(88, -2)} ${P(99, 32)} C ${P(107, 72)} ${P(64, 104)} ${P(22, 94)} C ${P(-2, 86)} ${P(-7, 40)} ${P(9, 18)} C ${P(22, 6)} ${P(46, 2)} ${P(66, 6)}`;
    return (
      <div style={{ position: "relative", display: "inline-block", padding: "16px 75px 8px", margin: "2px 0" }}>
        <div style={{ ...capStyle, fontSize: sz, lineHeight: `${Math.round(sz * 1.05)}px`, color: ACC, marginRight: "-0.24em" }}>
          {line.words.map((w, i) => <WordSpan key={i} text={w.w} word={w} color={ACC} slam />)}
        </div>
        <svg width={cw} height={ch} viewBox={`0 0 ${cw} ${ch}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={ring} pathLength={1} strokeDasharray="1" strokeDashoffset={draw} fill="none" stroke={OFF} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  if (line.text === "TWICE.") {
    // TWICE. with a little yellow "x2" sticker slapped on its corner.
    const st = spring({ frame: frame - last - 4, fps: FPS, config: { damping: 10, stiffness: 260 } });
    const sz = 150;
    return (
      <div style={{ position: "relative", ...capStyle, fontSize: sz, lineHeight: `${Math.round(sz * 1.05)}px`, marginRight: "-0.24em" }}>
        {line.words.map((w, i) => <WordSpan key={i} text={w.w} word={w} color={ACC} slam />)}
        <div style={{ position: "absolute", right: -70, top: -24, fontFamily: BRUSH, fontSize: 70, color: INK, background: ACC, borderRadius: 12, padding: "0 16px", transform: `rotate(12deg) scale(${st})`, boxShadow: "0 6px 16px rgba(0,0,0,0.45)", letterSpacing: 0 }}>x2</div>
      </div>
    );
  }

  if (line.text === "IT WAS TAINTED LOVE.") {
    // A line-art heart beside the line; a zigzag crack runs down it once the pun lands.
    const k = interpolate(frame, [last + 2, last + 10], [0, 1], { ...clamp, easing: ease });
    const pop = spring({ frame: frame - at, fps: FPS, config: { damping: 12, stiffness: 220 } });
    const sz = capSize(n, 112);
    return (
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 18, marginRight: "-0.24em" }}>
        <svg width={110} height={100} viewBox="0 0 110 100" style={{ overflow: "visible", transform: `scale(${pop})` }}>
          <path d="M 55 92 C 20 66 4 46 6 28 C 8 10 30 2 44 12 C 50 16 54 22 55 26 C 56 22 60 16 66 12 C 80 2 102 10 104 28 C 106 46 90 66 55 92 Z" fill="none" stroke={ACC} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 55 26 L 47 42 L 60 52 L 49 66 L 57 80" fill="none" stroke={OFF} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - k} />
        </svg>
        <div style={{ position: "relative", ...capStyle, fontSize: sz, lineHeight: `${Math.round(sz * 1.08)}px`, paddingBottom: 18 }}>
          {line.words.map((w, i) => <WordSpan key={i} text={w.w} word={w} color={i >= 2 ? ACC : OFF} slam />)}
          <Squiggle last={last} />
        </div>
      </div>
    );
  }

  if (line.text === "DAMN, SLUT! YOU GOT THEM FAT TITTIES!") {
    // The street catcall, in a thin yellow speech bubble (someone else's voice, not hers).
    const s = spring({ frame: frame - at, fps: FPS, config: { damping: 12, stiffness: 230 } });
    const sz = 74;
    return (
      <div style={{ position: "relative", margin: "6px 0 26px", opacity: Math.min(1, s * 1.6), transform: `scale(${0.7 + 0.3 * s}) rotate(-2deg)` }}>
        <div style={{ width: 820, padding: "26px 34px", border: `5px solid ${ACC}`, borderRadius: 46, background: "rgba(10,10,10,0.55)", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
          <div style={{ ...capStyle, fontSize: sz, lineHeight: `${Math.round(sz * 1.12)}px`, color: OFF, whiteSpace: "normal", fontStyle: "italic" }}>
            {line.words.map((w, i) => <WordSpan key={i} text={w.w} word={w} color={i < 2 ? ACC : OFF} slam />)}
          </div>
        </div>
        <svg width={90} height={60} viewBox="0 0 90 60" style={{ position: "absolute", left: 120, bottom: -50, overflow: "visible" }}>
          <path d="M 4 2 L 40 54 L 58 2" fill="rgba(10,10,10,0.55)" stroke={ACC} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 8 0 L 54 0" stroke="rgba(10,10,10,0.55)" strokeWidth={7} />
        </svg>
      </div>
    );
  }

  if (["HELLO, STRUMPET!", "IF I WAS YOUR GENT, I WOULD NEVER COMBINE YOUR BIRTHDAY AND CHRISTMAS PRESENT.", "THAT'S JUST LAZY."].includes(line.text)) {
    // Her ideal catcall: old-fashioned, on a Victorian calling card in an engraved serif.
    const s = spring({ frame: frame - at, fps: FPS, config: { damping: 14, stiffness: 190 } });
    const first = line.text === "HELLO, STRUMPET!";
    const sz = first ? 104 : line.text.length > 40 ? 58 : 84;
    return (
      <div style={{ margin: "4px 0", opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 30}px)` }}>
        <div style={{ position: "relative", width: 860, padding: first ? "34px 40px" : "28px 46px", background: "linear-gradient(160deg, #FBF6EA, #EFE4CC)", borderRadius: 6, boxShadow: "0 20px 40px rgba(0,0,0,0.55)" }}>
          <div style={{ position: "absolute", inset: 10, border: "2px solid #8A6F3E", borderRadius: 3 }} />
          <div style={{ position: "absolute", inset: 17, border: "1px solid #8A6F3E", borderRadius: 2, opacity: 0.6 }} />
          <div style={{ fontFamily: FELL, fontSize: sz, lineHeight: `${Math.round(sz * 1.18)}px`, color: "#2a1f12", textAlign: "center", fontStyle: first ? "italic" : "normal" }}>
            {line.words.map((w, i) => {
              const t = SENT.get(w) ?? w.w.toLowerCase();
              return <WordSpan key={i} text={t} word={w} color={"#2a1f12"} slam={false} />;
            })}
          </div>
        </div>
      </div>
    );
  }

  if (line.text === "WAS RIBBETING.") {
    // The ribbit pun: a line-art frog hops up beside the line with a little "ribbit".
    const hop = spring({ frame: frame - last - 3, fps: FPS, config: { damping: 9, stiffness: 160 } });
    const rib = interpolate(frame, [last + 10, last + 16], [0, 1], clamp);
    const sz = capSize(n, 118);
    return (
      <div style={{ position: "relative", ...capStyle, fontSize: sz, lineHeight: `${Math.round(sz * 1.08)}px`, paddingBottom: 18, marginRight: "-0.24em" }}>
        {line.words.map((w, i) => <WordSpan key={i} text={w.w} word={w} color={i === line.words.length - 1 ? ACC : OFF} slam />)}
        <Squiggle last={last} />
        <svg width={110} height={92} viewBox="0 0 120 100" style={{ position: "absolute", right: 150, top: -205 - hop * 22, opacity: Math.min(1, hop * 2), overflow: "visible" }}>
          <ellipse cx={60} cy={66} rx={44} ry={26} fill="none" stroke={ACC} strokeWidth={5} />
          <circle cx={36} cy={38} r={14} fill="none" stroke={ACC} strokeWidth={5} />
          <circle cx={84} cy={38} r={14} fill="none" stroke={ACC} strokeWidth={5} />
          <circle cx={38} cy={38} r={5} fill={ACC} />
          <circle cx={82} cy={38} r={5} fill={ACC} />
          <path d="M 42 70 Q 60 82 78 70" fill="none" stroke={ACC} strokeWidth={4.5} strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", right: 0, top: -262, fontFamily: BRUSH, fontSize: 56, color: ACC, opacity: rib, transform: `rotate(-8deg) scale(${0.8 + 0.2 * rib})`, textShadow: SHADOW, letterSpacing: 0 }}>ribbit!</div>
      </div>
    );
  }

  if (line.text === "MODERN WOMAN,") {
    // The book's title, set like a 1950s cover: cream board, double rule, heavy serif.
    const s = spring({ frame: frame - at, fps: FPS, config: { damping: 13, stiffness: 200 } });
    return (
      <div style={{ margin: "4px 0 12px", opacity: Math.min(1, s * 1.5), transform: `rotate(-2deg) scale(${0.85 + 0.15 * s})` }}>
        <div style={{ position: "relative", padding: "22px 54px 18px", background: "linear-gradient(160deg, #F3E7C9, #DCC79A)", borderRadius: 4, boxShadow: "0 16px 34px rgba(0,0,0,0.5)" }}>
          <div style={{ position: "absolute", inset: 8, border: "3px double #6B4E22" }} />
          <div style={{ fontFamily: PLAY, fontWeight: 900, fontSize: 92, lineHeight: "100px", color: "#3a2a12", letterSpacing: 2, whiteSpace: "nowrap" }}>
            {line.words.map((w, i) => <WordSpan key={i} text={w.w.replace(",", "")} word={w} color="#3a2a12" slam />)}
          </div>
        </div>
      </div>
    );
  }

  // Default (I HAVE ALL THREE., TOUCH DOWN ON MYSELF,, THAT'S THE END OF MY PUNS.): big yellow caps + squiggle.
  return (
    <div style={{ position: "relative", ...capStyle, fontSize: size, lineHeight: `${Math.round(size * 1.08)}px`, paddingBottom: 18, marginRight: "-0.24em" }}>
      {line.words.map((w, i) => <WordSpan key={i} text={w.w.toUpperCase()} word={w} color={ACC} slam />)}
      <Squiggle last={last} />
    </div>
  );
};

// BOUQUET with its first three letters lighting up yellow once the line lands.
const BouquetWord: React.FC<{ word: Word; lit: number }> = ({ word, lit }) => {
  const frame = useCurrentFrame();
  const at = f(word.t);
  const o = interpolate(frame, [at, at + 1], [0, 1], clamp);
  const s = interpolate(frame, [at, at + 4], [1.22, 1], { ...clamp, easing: ease });
  const mix = (a: number) => `rgb(${Math.round(244 + (255 - 244) * a)}, ${Math.round(241 + (214 - 241) * a)}, ${Math.round(234 + (10 - 234) * a)})`;
  return (
    <span style={{ display: "inline-block", opacity: o, transform: `scale(${s})`, marginRight: "0.24em" }}>
      <span style={{ color: mix(lit) }}>BOU</span>
      <span style={{ color: OFF }}>QUET.</span>
    </span>
  );
};

const CapLine: React.FC<{ line: Line }> = ({ line }) => {
  const n = line.text.length;
  if (isPlain(line)) {
    const size = Math.min(60, Math.floor(TEXT_W / (0.56 * n)));
    const dim = line.kind === "dim";
    return (
      <div style={{ fontFamily: FIG, fontWeight: 800, fontSize: size, lineHeight: `${Math.round(size * 1.28)}px`, letterSpacing: -0.3, textShadow: SHADOW, whiteSpace: "nowrap", marginRight: "-0.24em", opacity: dim ? 0.72 : 1 }}>
        {line.words.map((w, i) => <WordSpan key={i} text={shown(line, w)} word={w} color={dim ? "#CFCBC3" : OFF} slam={false} />)}
      </div>
    );
  }
  if (line.kind === "punch") return <Punch line={line} />;
  const size = capSize(n, 112);
  const key = line.kind === "lime";
  return (
    <div style={{ fontFamily: FIG, fontWeight: 900, fontSize: size, lineHeight: `${Math.round(size * 1.08)}px`, letterSpacing: -1, textShadow: SHADOW, whiteSpace: "nowrap", marginRight: "-0.24em" }}>
      {line.words.map((w, i) => <WordSpan key={i} text={shown(line, w)} word={w} color={key ? ACC : OFF} slam />)}
    </div>
  );
};

const Caption: React.FC<{ cap: Cap }> = ({ cap }) => {
  const frame = useCurrentFrame();
  const from = f(cap.t0);
  const to = f(cap.t1);
  if (frame < from || frame >= to) return null;
  const out = interpolate(frame, [to - 3, to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: BLOCK.top, height: BLOCK.height, width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", opacity: out }}>
      {cap.lines.map((l, i) => <CapLine key={i} line={l} />)}
    </div>
  );
};

// ---------- Hook: same design as the gifts clip (typed kicker + slammed Anton title), plus the part number.
const Hook: React.FC = () => {
  const p = usePart();
  const frame = useCurrentFrame();
  if (frame >= f(p.hookEnd)) return null;
  const k1 = "PATRICIA YEAZELL";
  const k2 = p.kicker2;
  const typed = Math.floor(interpolate(frame, [2, 26], [0, k1.length + k2.length], clamp));
  const a = spring({ frame: frame - 8, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const b = spring({ frame: frame - 13, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const out = interpolate(frame, [f(p.hookEnd) - 5, f(p.hookEnd)], [1, 0], clamp);
  const cursor = typed < k1.length + k2.length || Math.floor(frame / 6) % 2 === 0;
  const k2t = k2.slice(0, Math.max(0, typed - k1.length));
  const hs = Math.min(132, Math.floor(940 / (0.47 * Math.max(p.title[0].length, p.title[1].length)))); // Anton ~0.47 em/char
  return (
    <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", opacity: out }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 27, letterSpacing: 7, color: ACC, textShadow: SHADOW, height: 36 }}>{k1.slice(0, typed)}</div>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 18, letterSpacing: 5, color: OFF, textShadow: SHADOW, height: 30 }}>
        {k2t}
        {cursor ? <span style={{ display: "inline-block", width: 10, height: 18, background: ACC, marginLeft: 5 }} /> : null}
      </div>
      <div style={{ fontFamily: ANTON, fontSize: hs, lineHeight: `${Math.round(hs * 1.05)}px`, color: OFF, letterSpacing: 1, textShadow: SHADOW, opacity: a, transform: `scale(${1.18 - 0.18 * a})`, marginTop: 14, whiteSpace: "nowrap" }}>{p.title[0]}</div>
      <div style={{ fontFamily: ANTON, fontSize: hs, lineHeight: `${Math.round(hs * 1.05)}px`, color: ACC, letterSpacing: 1, textShadow: SHADOW, opacity: b, transform: `scale(${1.18 - 0.18 * b})`, whiteSpace: "nowrap" }}>{p.title[1]}</div>
    </div>
  );
};

// ---------- Part 1: the feel-better list ticks as each thing is named (hard liquor, therapy, voodoo doll).
const FeelBetter: React.FC = () => {
  const p = usePart();
  const frame = useCurrentFrame();
  if (p.track !== "breakup") return null;
  const ticks = [wordAt(p, "LIQUOR"), wordAt(p, "THERAPY"), wordAt(p, "DOLL")];
  const names = ["HARD LIQUOR", "THERAPY", "VOODOO DOLL"];
  const inAt = f(ticks[0]) - 4;
  const outAt = f(wordAt(p, "THREE") + 2.2);
  if (frame < inAt || frame >= outAt) return null;
  const out = interpolate(frame, [outAt - 5, outAt], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: TAG_TOP, width: "100%", display: "flex", justifyContent: "center", gap: 16, opacity: out }}>
      {names.map((nm, i) => {
        const at = f(ticks[i]);
        const s = spring({ frame: frame - at, fps: FPS, config: { damping: 14, stiffness: 220 } });
        const tick = interpolate(frame, [at, at + 6], [1, 0], { ...clamp, easing: ease });
        if (frame < at - 4) return null;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, border: `3px solid ${ACC}`, borderRadius: 10, padding: "8px 16px 8px 12px", background: "rgba(10,10,10,0.38)", opacity: Math.min(1, s * 1.4), transform: `scale(${0.8 + 0.2 * s})` }}>
            <svg width={30} height={30} viewBox="0 0 30 30">
              <rect x={2} y={2} width={26} height={26} rx={4} fill="none" stroke={OFF} strokeWidth={3} opacity={0.8} />
              <path d="M 7 15 L 13 21 L 24 8" fill="none" stroke={ACC} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={tick} />
            </svg>
            <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: OFF, whiteSpace: "nowrap" }}>{nm}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- Part 2: pun counter, a thin yellow tag under the captions for 3 s per pun.
const PunTag: React.FC = () => {
  const p = usePart();
  const frame = useCurrentFrame();
  if (p.n !== 2 || p.n === 2) return null; // Part 2 dropped (user, 2026-11-17)
  const puns = [
    { a: wordAt(p, "FUMBLED"), who: "FUMBLED" },
    { a: wordAt(p, "TOUCH"), who: "TOUCHDOWN" },
    { a: wordAt(p, "ZONE"), who: "END ZONE" },
  ];
  const i = puns.findIndex((x) => frame >= f(x.a) && frame < f(x.a + 3));
  if (i < 0) return null;
  const g = puns[i];
  const s = spring({ frame: frame - f(g.a), fps: FPS, config: { damping: 14, stiffness: 200 } });
  const out = interpolate(frame, [f(g.a + 3) - 5, f(g.a + 3)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: TAG_TOP, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.4) * out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, border: `3px solid ${ACC}`, borderRadius: 10, padding: "8px 18px 8px 14px", background: "rgba(10,10,10,0.38)", transform: `translateY(${(1 - s) * 18}px)`, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
        <Football size={46} />
        <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: ACC }}>PUN #{i + 1}</span>
        <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: OFF }}>· {g.who}</span>
      </div>
    </div>
  );
};

// ---------- Standalone clips: thin yellow tag under the captions for 3 s, keyed to a spoken word.
const WordTags: React.FC = () => {
  const p = usePart();
  const frame = useCurrentFrame();
  if (!p.tags) return null;
  const tg = p.tags.map((x) => ({ ...x, a: wordAt(p, x.word) })).find((x) => frame >= f(x.a) && frame < f(x.a + 3));
  if (!tg) return null;
  const s = spring({ frame: frame - f(tg.a), fps: FPS, config: { damping: 14, stiffness: 200 } });
  const out = interpolate(frame, [f(tg.a + 3) - 5, f(tg.a + 3)], [1, 0], clamp);
  const book = p.src.includes("sexed");
  return (
    <div style={{ position: "absolute", top: TAG_TOP, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.4) * out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, border: `3px solid ${ACC}`, borderRadius: 10, padding: "8px 18px", background: "rgba(10,10,10,0.38)", transform: `translateY(${(1 - s) * 18}px)`, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
        <span style={{ fontFamily: book ? TYPE : INTER, fontWeight: 800, fontSize: 36, letterSpacing: book ? 3 : 5, color: ACC }}>{tg.label}</span>
        <span style={{ fontFamily: book ? TYPE : INTER, fontWeight: 800, fontSize: 36, letterSpacing: book ? 3 : 5, color: OFF }}>{tg.value}</span>
      </div>
    </div>
  );
};

// ---------- End card: same swinging paper tag as the gifts clip, in florist-card cream, with a pill above it
// (Part 1: PART 2 → WHY HE DUMPED ME; Part 2: FINAL SCORE · 3 PUNS).
const Sparkle: React.FC<{ x: number; y: number; r: number; ph: number; t: number }> = ({ x, y, r, ph, t }) => {
  const k = 0.5 + 0.5 * Math.sin(t / 4 + ph);
  return <path d="M 0 -10 Q 1.6 -1.6 10 0 Q 1.6 1.6 0 10 Q -1.6 1.6 -10 0 Q -1.6 -1.6 0 -10 Z" fill={ph % 2 > 1 ? ACC : "#FFF6D0"} opacity={0.35 + 0.65 * k} transform={`translate(${x} ${y}) scale(${(r / 10) * (0.55 + 0.45 * k)}) rotate(${t * 1.5 + ph * 40})`} />;
};

const TagEnd: React.FC = () => {
  const p = usePart();
  const frame = useCurrentFrame();
  const s0 = f(p.end);
  if (frame < s0) return null;
  const t = frame - s0;
  const o = interpolate(t, [0, 5], [0, 1], clamp);
  const pill = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const drop = spring({ frame: t - 6, fps: FPS, config: { damping: 9, stiffness: 120 } });
  const swing = (t > 6 ? 14 * Math.cos((t - 6) / 4.2) * Math.exp(-(t - 6) / 14) : 14) + Math.sin(t / 11) * 0.7 - 2;
  const string = interpolate(t, [4, 10], [0, 1], { ...clamp, easing: ease });
  const bow = interpolate(t, [9, 15], [0, 1], { ...clamp, easing: ease });
  const hand = interpolate(t, [16, 26], [0, 1], { ...clamp, easing: ease });
  const sub = interpolate(t, [22, 30], [0, 1], { ...clamp, easing: ease });
  const spark = interpolate(t, [18, 28], [0, 1], clamp);
  const arrow = p.n === 1 ? Math.sin(t / 5) * 6 : 0;
  const TAG_W = 880;
  const TAG_H = 380;
  const tagLeft = (1080 - TAG_W) / 2 + 10;
  const tagTop = 800 - (1 - drop) * 260;
  const holeX = tagLeft + 56;
  const holeY = tagTop + TAG_H / 2;
  const tagPath = `M 92 0 L ${TAG_W - 18} 0 Q ${TAG_W} 0 ${TAG_W} 18 L ${TAG_W} ${TAG_H - 18} Q ${TAG_W} ${TAG_H} ${TAG_W - 18} ${TAG_H} L 92 ${TAG_H} L 0 ${TAG_H / 2 + 92} L 0 ${TAG_H / 2 - 92} Z`;
  const inner = `M 104 16 L ${TAG_W - 26} 16 Q ${TAG_W - 16} 16 ${TAG_W - 16} 26 L ${TAG_W - 16} ${TAG_H - 26} Q ${TAG_W - 16} ${TAG_H - 16} ${TAG_W - 26} ${TAG_H - 16} L 104 ${TAG_H - 16} L 18 ${TAG_H / 2 + 84} L 18 ${TAG_H / 2 - 84} Z`;
  const INKC = "#231d16";
  const SPARKS: [number, number, number, number][] = [[120, 760, 16, 0.3], [960, 740, 20, 1.4], [1010, 1150, 14, 2.2], [80, 1230, 18, 3.1], [700, 700, 12, 4.4], [330, 1260, 13, 5.2]];
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 50% at 50% 52%, rgba(0,0,0,0.42), rgba(0,0,0,0.1))" }} />
      <div style={{ position: "absolute", top: 540, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(1, pill * 1.4), transform: `translateY(${(1 - pill) * 20}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, border: `3px solid ${ACC}`, borderRadius: 10, padding: "8px 18px", background: "rgba(10,10,10,0.5)", boxShadow: "0 6px 18px rgba(0,0,0,0.4)" }}>
          {p.n === 2 ? <Football size={44} /> : null}
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: ACC, display: "inline-block", transform: `translateX(${arrow}px)` }}>{p.pill[0]}</span>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: OFF }}>{p.pill[1]}</span>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: spark }}>
        {SPARKS.map(([x, y, r, ph], i) => <Sparkle key={i} x={x} y={y} r={r} ph={ph} t={t} />)}
      </svg>
      <div style={{ position: "absolute", left: tagLeft, top: tagTop, width: TAG_W, height: TAG_H, transformOrigin: "56px 50%", transform: `rotate(${swing}deg)`, opacity: Math.min(1, drop * 2) }}>
        <svg width={TAG_W} height={TAG_H} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 22px 26px rgba(0,0,0,0.55))" }}>
          <defs>
            <linearGradient id="cream" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FFFDF6" />
              <stop offset="0.55" stopColor="#F6EEDD" />
              <stop offset="1" stopColor="#EADFC8" />
            </linearGradient>
            <filter id="paper2" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={11} result="n" />
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.26  0 0 0 0.1 0" result="grain" />
              <feComposite in="grain" in2="SourceGraphic" operator="in" result="g2" />
              <feMerge>
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="g2" />
              </feMerge>
            </filter>
          </defs>
          <path d={tagPath} fill="url(#cream)" filter="url(#paper2)" />
          <path d={tagPath} fill="none" stroke="#C9B58C" strokeWidth={2} />
          <path d={inner} fill="none" stroke={INKC} strokeOpacity={0.24} strokeWidth={2.5} strokeDasharray="10 8" />
          <circle cx={56} cy={TAG_H / 2} r={22} fill={ACC} stroke="#B8900A" strokeWidth={2} />
          <circle cx={56} cy={TAG_H / 2} r={11} fill="#1a1510" />
          <circle cx={50} cy={TAG_H / 2 - 7} r={4} fill="#FFF6C8" opacity={0.8} />
          {/* Line-art flower in the top-right corner (it's the florist's card). */}
          {p.flower ? (
            <g transform={`translate(${TAG_W - 70} 64) scale(${0.9 * hand + 0.0001})`}>
              {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={0} cy={-15} rx={9} ry={14} fill="#FFF6C8" stroke="#B8900A" strokeWidth={2.4} transform={`rotate(${r})`} />)}
              <circle cx={0} cy={0} r={7} fill={ACC} stroke="#B8900A" strokeWidth={2.4} />
            </g>
          ) : null}
        </svg>
        <div style={{ position: "absolute", right: p.flower ? 120 : 40, top: 16, fontFamily: BRUSH, fontSize: 54, color: INKC, opacity: hand, transform: `rotate(-5deg) translateY(${(1 - hand) * 8}px)` }}>to: you</div>
        <div style={{ position: "absolute", left: 110, right: 30, top: 34, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, letterSpacing: 10, color: INKC, opacity: 0.6 }}>FROM</div>
          <div style={{ fontFamily: FIG, fontWeight: 900, fontSize: 66, lineHeight: "82px", letterSpacing: -1, color: INKC, whiteSpace: "nowrap" }}>@PATRICIAYEAZELL</div>
          <div style={{ fontFamily: FIG, fontWeight: 800, fontSize: 34, color: INKC, opacity: 0.72 * sub, marginTop: 4, transform: `translateY(${(1 - sub) * 10}px)`, whiteSpace: "nowrap" }}>{p.tagLine}</div>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <path d={`M 540 610 C 520 740 ${holeX + 40} ${holeY - 240} ${holeX} ${holeY - 70} L ${holeX} ${holeY}`} fill="none" stroke="#6E5532" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - string} />
        <path d={`M 540 610 C 520 740 ${holeX + 40} ${holeY - 240} ${holeX} ${holeY - 70} L ${holeX} ${holeY}`} fill="none" stroke="#D9C29A" strokeWidth={2} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - string} transform="translate(-1 -1)" />
        <g transform={`translate(${holeX} ${holeY - 74}) scale(${1.25 * bow}) rotate(-8)`}>
          <path d="M -6 2 C -30 -34 -74 -26 -62 4 C -54 22 -24 16 -6 6 Z" fill={ACC} stroke="#A88406" strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M 6 2 C 30 -34 74 -26 62 4 C 54 22 24 16 6 6 Z" fill={ACC} stroke="#A88406" strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M -5 8 C -14 26 -22 40 -30 54 L -16 50 L -12 62 C -6 44 -2 26 0 10 Z" fill={ACC} stroke="#A88406" strokeWidth={2} strokeLinejoin="round" />
          <path d="M 5 8 C 14 26 22 40 32 52 L 18 50 L 14 62 C 7 44 3 26 0 10 Z" fill={ACC} stroke="#A88406" strokeWidth={2} strokeLinejoin="round" />
          <rect x={-9} y={-4} width={18} height={16} rx={5} fill="#F2C200" stroke="#A88406" strokeWidth={2} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Endings: each clip gets its own end card, from its own joke (user, 2026-11-17).
//   florist    (Part 1): the florist's card on twine (above), PART 2 → WHY HE DUMPED ME.
//   scoreboard (Part 2): a stadium scoreboard, the final score of her dating life.
//   calling    (Catcall): her own Victorian calling card, the "Hello, strumpet" world.
//   library    (Sex-ed): the 1950s book's library checkout card, stamped CLASS DISMISSED.
const useEndT = () => {
  const p = usePart();
  const frame = useCurrentFrame();
  return { p, t: frame - f(p.end), on: frame >= f(p.end) };
};

const Scoreboard: React.FC = () => {
  const { p, t, on } = useEndT();
  if (!on) return null;
  const o = interpolate(t, [0, 5], [0, 1], clamp);
  const s = spring({ frame: t, fps: FPS, config: { damping: 13, stiffness: 170 } });
  const rows = p.score ?? [];
  const tick = (i: number) => Math.min(rows[i][1], Math.floor(interpolate(t, [10 + i * 6, 22 + i * 6], [0, rows[i][1] + 0.99], clamp)));
  const bulb = (on2: boolean): React.CSSProperties => ({ color: on2 ? ACC : "#3a3210", textShadow: on2 ? `0 0 14px ${ACC_GLOW}, 0 0 2px ${ACC}` : "none" });
  const ticker = "FOLLOW @PATRICIAYEAZELL FOR THE REMATCH   ·   ";
  const tx = (t * 6) % (ticker.length * 22);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 55% at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0.2))" }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 560, transform: `translateY(${(1 - s) * 140}px)`, opacity: Math.min(1, s * 1.6) }}>
        {/* Two posts holding the board */}
        <div style={{ position: "absolute", left: 120, top: 520, width: 26, height: 400, background: "linear-gradient(90deg,#222,#444,#222)" }} />
        <div style={{ position: "absolute", right: 120, top: 520, width: 26, height: 400, background: "linear-gradient(90deg,#222,#444,#222)" }} />
        <div style={{ position: "relative", background: "#0d0d0b", border: "10px solid #26241c", borderRadius: 18, boxShadow: "0 30px 60px rgba(0,0,0,0.7), inset 0 0 40px rgba(0,0,0,0.9)", padding: "26px 40px 30px" }}>
          <div style={{ textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: 40, letterSpacing: 14, ...bulb(true) }}>FINAL</div>
          <div style={{ height: 3, background: "#26241c", margin: "16px 0 10px" }} />
          {rows.map(([name, val], i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 6px" }}>
              <span style={{ fontFamily: ANTON, fontSize: 88, letterSpacing: 4, ...bulb(true) }}>{name}</span>
              <span style={{ fontFamily: ANTON, fontSize: 120, minWidth: 120, textAlign: "center", background: "#050504", borderRadius: 8, padding: "0 20px", ...bulb(t > 10 + i * 6) }}>{tick(i)}</span>
            </div>
          ))}
          <div style={{ marginTop: 14, overflow: "hidden", whiteSpace: "nowrap", background: "#050504", borderRadius: 8, padding: "8px 0" }}>
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 34, letterSpacing: 4, transform: `translateX(${-tx}px)`, ...bulb(true) }}>{ticker.repeat(4)}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const CallingCard: React.FC = () => {
  const { t, on } = useEndT();
  if (!on) return null;
  const o = interpolate(t, [0, 5], [0, 1], clamp);
  const s = spring({ frame: t - 3, fps: FPS, config: { damping: 15, stiffness: 140 } });
  const line = (a: number) => interpolate(t, [a, a + 8], [0, 1], { ...clamp, easing: ease });
  const INKC = "#2a1f12";
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 55% at 50% 50%, rgba(0,0,0,0.5), rgba(0,0,0,0.15))" }} />
      <div style={{ position: "absolute", left: 100, right: 100, top: 640, height: 560, transform: `translateY(${(1 - s) * 220}px) rotate(${-3 + (1 - s) * 6}deg)`, opacity: Math.min(1, s * 1.5) }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, #FBF6EA, #EADCC0)", borderRadius: 8, boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }} />
        <div style={{ position: "absolute", inset: 16, border: `3px solid #8A6F3E`, borderRadius: 4 }} />
        <div style={{ position: "absolute", inset: 26, border: `1px solid #8A6F3E`, borderRadius: 2, opacity: 0.6 }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: INKC }}>
          <div style={{ fontFamily: FELL, fontStyle: "italic", fontSize: 40, opacity: 0.75 * line(10) }}>with the compliments of</div>
          <div style={{ fontFamily: FELL, fontSize: 92, lineHeight: "104px", marginTop: 6, opacity: line(14) }}>Miss Patricia Yeazell</div>
          <svg width={420} height={30} viewBox="0 0 420 30" style={{ margin: "8px 0 4px", opacity: line(18) }}>
            <path d="M 10 15 L 170 15 M 250 15 L 410 15" stroke="#8A6F3E" strokeWidth={2} />
            <path d="M 186 15 C 196 3 206 3 210 15 C 214 27 224 27 234 15 C 224 3 214 3 210 15 C 206 27 196 27 186 15 Z" fill={ACC} stroke="#8A6F3E" strokeWidth={1.5} />
          </svg>
          <div style={{ fontFamily: FELL, fontSize: 44, opacity: line(20) }}>Comedienne · New York</div>
          <div style={{ fontFamily: FIG, fontWeight: 900, fontSize: 58, marginTop: 18, letterSpacing: -0.5, opacity: line(26), transform: `translateY(${(1 - line(26)) * 10}px)` }}>@PATRICIAYEAZELL</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LibraryCard: React.FC = () => {
  const { t, on } = useEndT();
  if (!on) return null;
  const o = interpolate(t, [0, 5], [0, 1], clamp);
  const s = spring({ frame: t - 2, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const typed = (txt: string, a: number) => txt.slice(0, Math.floor(interpolate(t, [a, a + txt.length * 0.9], [0, txt.length], clamp)));
  const stamp = spring({ frame: t - 34, fps: FPS, config: { damping: 9, stiffness: 260 } });
  const INKC = "#2b2418";
  const rows: [string, string][] = [["MAR 4 1952", "Grandpa"], ["NOV 17 2026", "@PATRICIAYEAZELL"]];
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 55% at 50% 50%, rgba(0,0,0,0.5), rgba(0,0,0,0.15))" }} />
      <div style={{ position: "absolute", left: 130, right: 130, top: 520, height: 820, transform: `translateY(${(1 - s) * 260}px) rotate(${2 - (1 - s) * 5}deg)`, opacity: Math.min(1, s * 1.5) }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(170deg, #F5EBD2, #E4D2A8)", borderRadius: 6, boxShadow: "0 30px 60px rgba(0,0,0,0.6)" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 40, background: "rgba(80,60,30,0.12)", borderRadius: "6px 6px 0 0" }} />
        <div style={{ position: "absolute", left: 40, right: 40, top: 70, color: INKC }}>
          <div style={{ fontFamily: TYPE, fontSize: 26, letterSpacing: 4, opacity: 0.7 }}>LIBRARY CARD · NOT FOR CIRCULATION</div>
          <div style={{ fontFamily: PLAY, fontWeight: 900, fontSize: 84, lineHeight: "92px", marginTop: 14 }}>MODERN WOMAN</div>
          <div style={{ fontFamily: TYPE, fontSize: 30, marginTop: 6, opacity: 0.8 }}>by an ancient man</div>
          <div style={{ display: "flex", fontFamily: TYPE, fontSize: 26, letterSpacing: 3, borderBottom: `3px solid ${INKC}`, marginTop: 40, paddingBottom: 8 }}>
            <span style={{ width: 300 }}>DATE DUE</span>
            <span>BORROWER'S NAME</span>
          </div>
          {rows.map(([d, n], i) => (
            <div key={i} style={{ display: "flex", fontFamily: TYPE, fontSize: 38, borderBottom: `1.5px solid rgba(43,36,24,0.45)`, padding: "18px 0 10px", minHeight: 50 }}>
              <span style={{ width: 300 }}>{typed(d, 10 + i * 12)}</span>
              <span style={{ fontWeight: 800 }}>{typed(n, 14 + i * 12)}</span>
            </div>
          ))}
          {[0, 1].map((i) => <div key={i} style={{ borderBottom: `1.5px solid rgba(43,36,24,0.45)`, height: 66 }} />)}
        </div>
        <div style={{ position: "absolute", right: 30, bottom: 70, transform: `rotate(-12deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 2), border: `6px solid ${ACC}`, borderRadius: 10, padding: "10px 22px", fontFamily: TYPE, fontSize: 52, letterSpacing: 4, color: ACC, background: "rgba(20,16,8,0.82)", boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }}>
          CLASS DISMISSED
        </div>
      </div>
    </AbsoluteFill>
  );
};

const HeartEnd: React.FC = () => {
  const { p, t, on } = useEndT();
  if (!on) return null;
  const o = interpolate(t, [0, 5], [0, 1], clamp);
  const s = spring({ frame: t, fps: FPS, config: { damping: 12, stiffness: 170 } });
  const crack = interpolate(t, [8, 16], [0, 1], { ...clamp, easing: ease });
  const aid = spring({ frame: t - 20, fps: FPS, config: { damping: 10, stiffness: 240 } });
  const txt = interpolate(t, [26, 34], [0, 1], { ...clamp, easing: ease });
  const beat = 1 + 0.03 * Math.max(0, Math.sin(t / 3.2)) * (t > 30 ? 1 : 0);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 55% at 50% 48%, rgba(0,0,0,0.55), rgba(0,0,0,0.2))" }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(540 860) scale(${s * beat}) translate(-220 -200)`}>
          <path d="M 220 384 C 80 280 16 196 24 120 C 32 44 120 8 176 48 C 200 64 216 88 220 104 C 224 88 240 64 264 48 C 320 8 408 44 416 120 C 424 196 360 280 220 384 Z" fill="rgba(255,214,10,0.12)" stroke={ACC} strokeWidth={14} strokeLinejoin="round" />
          <path d="M 220 104 L 188 168 L 240 208 L 196 264 L 228 320" fill="none" stroke={OFF} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - crack} />
          {/* Band-aid across the crack */}
          <g transform={`translate(214 216) rotate(-28) scale(${aid})`} opacity={Math.min(1, aid * 2)}>
            <rect x={-130} y={-34} width={260} height={68} rx={34} fill="#F2D3A6" stroke="#B88E5A" strokeWidth={4} />
            <rect x={-46} y={-26} width={92} height={52} rx={8} fill="#E5BE88" />
            {[-100, -78, 78, 100].map((x) => [-12, 12].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={4} fill="#B88E5A" />))}
          </g>
        </g>
      </svg>
      <div style={{ position: "absolute", top: 1300, width: "100%", textAlign: "center", opacity: txt, transform: `translateY(${(1 - txt) * 20}px)` }}>
        <div style={{ fontFamily: FIG, fontWeight: 900, fontSize: 78, color: OFF, textShadow: SHADOW, letterSpacing: -1 }}>@PATRICIAYEAZELL</div>
        <div style={{ fontFamily: FIG, fontWeight: 800, fontSize: 40, color: ACC, textShadow: SHADOW, marginTop: 6 }}>{p.tagLine}</div>
      </div>
    </AbsoluteFill>
  );
};

// Neutral credits (Patricia, 2026-12-10: "a more neutral title card or credits at the end"): her name, handle and the
// show, calmly, over the softly blurred last frame. No jokes, no props.
const Credits: React.FC = () => {
  const { t, on } = useEndT();
  if (!on) return null;
  const o = interpolate(t, [0, 6], [0, 1], clamp);
  const line = (a: number) => interpolate(t, [a, a + 10], [0, 1], { ...clamp, easing: ease });
  const rule = interpolate(t, [8, 20], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "rgba(0,0,0,0.45)" }} />
      <div style={{ position: "absolute", top: 780, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={{ fontFamily: FIG, fontWeight: 900, fontSize: 96, letterSpacing: -1, color: OFF, textShadow: SHADOW, opacity: line(4), transform: `translateY(${(1 - line(4)) * 16}px)` }}>Patricia Yeazell</div>
        <div style={{ width: 360 * rule, height: 4, background: ACC, borderRadius: 2, margin: "22px 0 24px" }} />
        <div style={{ fontFamily: FIG, fontWeight: 800, fontSize: 54, color: ACC, textShadow: SHADOW, opacity: line(12), transform: `translateY(${(1 - line(12)) * 12}px)` }}>@patriciayeazell</div>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, letterSpacing: 8, color: OFF, opacity: 0.75 * line(18), marginTop: 26 }}>LAUGHTER PARTY NYC</div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const p = usePart();
  if (p.ending === "credits") return <Credits />;
  if (p.ending === "heart") return <HeartEnd />;
  if (p.ending === "scoreboard") return <Scoreboard />;
  if (p.ending === "calling") return <CallingCard />;
  if (p.ending === "library") return <LibraryCard />;
  return <TagEnd />;
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(2)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

const Body: React.FC = () => {
  const p = usePart();
  const frame = useCurrentFrame();
  const endBlur = interpolate(frame, [f(p.end), f(p.end) + 6], [0, 7], clamp);
  const endDim = interpolate(frame, [f(p.end), f(p.end) + 6], [1, 0.72], clamp);
  const endPush = interpolate(frame, [f(p.end), f(p.duration)], [1.04, 1.1], clamp);
  const card = p.track === "breakup" ? wordAt(p, "THANKS") : -1;
  const fumble = p.track === "breakup" ? wordAt(p, "FUMBLED") : -1;
  const bubble = p.src.includes("catcall") ? wordAt(p, "DAMN") : -1;
  const frog = p.src.includes("sexed") ? wordAt(p, "RIBBETING") : -1;
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Sequence durationInFrames={f(p.end)} layout="none">
        <Shot />
      </Sequence>
      <Sequence from={f(p.end)} layout="none">
        <AbsoluteFill style={{ opacity: 0 }}>
          <Plate c={cropAt(p, f(p.end) - 1)} startFrom={f(p.end)} />
        </AbsoluteFill>
        <AbsoluteFill style={{ overflow: "hidden", filter: `blur(${endBlur}px) brightness(${endDim})`, transform: `scale(${endPush})` }}>
          <Freeze frame={f(p.end) - 1}>
            <Plate c={cropAt(p, f(p.end) - 1)} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      <div style={{ position: "absolute", top: 700, width: "100%", height: 760, background: "radial-gradient(ellipse 70% 50% at 50% 52%, rgba(0,0,0,0.4), rgba(0,0,0,0))", opacity: interpolate(frame, [f(p.end), f(p.end) + 6], [1, 0], clamp) }} />
      <div style={{ position: "absolute", top: 160, width: "100%", height: 560, background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(0,0,0,0.36), rgba(0,0,0,0))", opacity: interpolate(frame, [f(p.hookEnd) - 5, f(p.hookEnd)], [1, 0], clamp) }} />
      <Hook />
      <FeelBetter />
      <PunTag />
      <WordTags />
      {p.caps.map((c, i) => <Caption key={i} cap={c} />)}
      <EndCard />
      <Sfx at={0.45} file="mixkit-ave/soft-pop.wav" volume={0.2} />
      {card > 0 ? <Sfx at={card - 0.12} file="mixkit-ave/soft-pop.wav" volume={0.22} /> : null}
      {fumble > 0 ? <Sfx at={fumble + 0.05} file="meme-sfx/07-cartoon-slip.wav" volume={0.08} /> : null}
      {bubble > 0 ? <Sfx at={bubble - 0.12} file="mixkit-ave/soft-pop.wav" volume={0.22} /> : null}
      {frog > 0 ? <Sfx at={frog + 0.55} file="mixkit-ave/soft-pop.wav" volume={0.2} /> : null}
      <Sfx at={p.end + 0.1} file="mixkit-ave/soft-pop.wav" volume={0.18} />
    </AbsoluteFill>
  );
};

const Breakup: React.FC = () => (
  <PartCtx.Provider value={PARTS.breakup}>
    <Body />
  </PartCtx.Provider>
);
const Tainted: React.FC = () => (
  <PartCtx.Provider value={PARTS.tainted}>
    <Body />
  </PartCtx.Provider>
);

const Catcall: React.FC = () => (
  <PartCtx.Provider value={PARTS.catcall}>
    <Body />
  </PartCtx.Provider>
);
const SexEd: React.FC = () => (
  <PartCtx.Provider value={PARTS.sexed}>
    <Body />
  </PartCtx.Provider>
);

export const PatriciaBreakupCompositions: React.FC = () => (
  <>
    <Composition id="PatriciaCatcall" component={Catcall} durationInFrames={f(PARTS.catcall.duration)} fps={FPS} width={1080} height={1920} />
    <Composition id="PatriciaSexEd" component={SexEd} durationInFrames={f(PARTS.sexed.duration)} fps={FPS} width={1080} height={1920} />
    <Composition id="PatriciaBreakup" component={Breakup} durationInFrames={f(PARTS.breakup.duration)} fps={FPS} width={1080} height={1920} />
    <Composition id="PatriciaTainted" component={Tainted} durationInFrames={f(PARTS.tainted.duration)} fps={FPS} width={1080} height={1920} />
  </>
);
