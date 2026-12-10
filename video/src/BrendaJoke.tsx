// "My Joke, My Choice" (paid clip for Brenda Pontiff, Asheville Comedy Festival), 9:16.
// Built on the Debi "Googly" caption stack (words landing as they are said) with Brenda's own emphasis
// set: hand-drawn marker squiggles on key lines, and a different punch treatment per
// punchline (marker circle, rubber stamp, glitter type, rally placard). Collage motion cards, a big
// stacked hook and a poster end card with her centred.
// New here: full-colour cartoon characters drawn in code for the client's three asks
// (two angry crows on "kill two birds", an auntie fairy who blesses her on "great aunt",
// protesters with rally signs on "My joke, my choice"). All original designs.
// Client rules: every "abortion" is captioned ABSORPTION (audio untouched); steady locked crops
// that always keep the festival's donkey logo in frame; no colour grade.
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
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMarker } from "@remotion/google-fonts/PermanentMarker";
import { loadFont as loadBrush } from "@remotion/google-fonts/CaveatBrush";
import data from "./brenda/captions.json";

// Caption theme (default = Brenda lime squiggle). The holiday clips swap the accent colour and the
// key-line underline: "candy" (red + candy-cane stripe, Santa part 1), "gold" (gold + shining star, part 2).
export type CapThemeT = { accent: string; underline: "squiggle" | "candy" | "gold" };
export const CapTheme = React.createContext<CapThemeT>({ accent: "#C8FF2E", underline: "squiggle" });

const { fontFamily: ANTON } = loadAnton();
const { fontFamily: MONT } = loadMont("normal", { weights: ["800", "900"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["800"], subsets: ["latin"] });
const { fontFamily: MARKER } = loadMarker();
const { fontFamily: BRUSH } = loadBrush();

// Built from src/brenda/blocks.txt with Whisper word timings (clip timeline).
type Word = { w: string; t: number; e: number };
type Line = { kind: "small" | "big" | "lime" | "punch"; text: string; t: number; words: Word[] };
type Cap = { t0: number; t1: number; lines: Line[]; text: string };
const CAPTIONS = data.captions as Cap[];

const FPS = 30000 / 1001;
const f = (s: number) => Math.round(s * FPS);
const LIME = "#C8FF2E";
const OFF = "#F4F1EA";
const INK = "#0c0c0c";
const SHADOW = "0 3px 6px rgba(0,0,0,0.45), 0 6px 22px rgba(0,0,0,0.55)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// public/brenda/bit_src.mov = source 2:11.40-3:52.40 (2560x1440). The next bit starts at 3:52.5.
const SRC = "brenda/bit_src.mov";
const HOOK_END = 3.0;
const END = 99.6; // end card on a blurred freeze, after the protesters had their moment
const AUDIO_OUT = 100.5; // the laugh plays on under the end card, fading out before her next bit starts (~101.1)
const DURATION = f(102.0);

// Locked crops (no face-chasing). W keeps her full body and the donkey logo; M is a punch-in
// that still keeps the whole logo. Every cut sits in a pause or a laugh.
const CROP = {
  W: { x0: 880, y0: 60, s: 1920 / 1320 },
  M: { x0: 946.25, y0: 70, s: 1920 / 1080 },
};
const SHOTS: { from: number; k: keyof typeof CROP }[] = [
  { from: 0, k: "W" },
  { from: 6.55, k: "M" }, // after "for a while?"
  { from: 23.05, k: "W" }, // wide for "kill two birds" and the crows
  { from: 32.3, k: "M" }, // "And let me tell you"
  { from: 46.6, k: "W" }, // the "abortion clinic" laugh
  { from: 53.5, k: "M" }, // "But you know, no matter where..."
  { from: 64.0, k: "W" }, // wide for the fairy and the big laugh
  { from: 75.3, k: "M" }, // "I had a seasoned comic"
  { from: 93.0, k: "W" }, // wide for "My joke, my choice" and the protesters
];

// ---------- Captions (Tyrrell stack), words landing as they are said.
// Brenda's own emphasis set (not the lime box / straight underline of the other clips):
// key lines are lime with a hand-drawn marker squiggle drawn on under them,
// and each punch line gets its own treatment, matched to the joke (see PUNCH).
const PURPLE = "#7B4DFF";
const PAPER = "#F4EEDF";
const WordSpan: React.FC<{ word: Word; color: string; slam: boolean }> = ({ word, color, slam }) => {
  const frame = useCurrentFrame();
  const at = f(word.t);
  const o = interpolate(frame, [at - 1, at + 1], [0, 1], clamp);
  const blur = interpolate(frame, [at - 1, at + 3], [8, 0], clamp);
  const y = slam ? 0 : interpolate(frame, [at - 1, at + 4], [14, 0], { ...clamp, easing: ease });
  const s = slam ? interpolate(frame, [at - 1, at + 4], [1.25, 1], { ...clamp, easing: ease }) : 1;
  // A censor asterisk (B*TTHOLE in the bonus clip) is drawn in lime so it reads as intentional.
  const parts = word.w.split(/(\*)/);
  return (
    <span style={{ display: "inline-block", color, opacity: o, filter: `blur(${blur}px)`, transform: `translateY(${y}px) scale(${s})`, marginRight: "0.24em" }}>
      {parts.map((p, i) => (p === "*" ? <span key={i} style={{ color: LIME }}>*</span> : p))}
    </span>
  );
};

// The block sits on the curtain between the donkey logo and her head (both crops).
const BLOCK = { top: 640, height: 420 };
const TEXT_W = 960;

// A hand-drawn marker squiggle, two strokes, drawn on under the word.
const wave = (w: number, y: number, amp: number, step: number) => {
  let d = `M 2 ${y} Q ${2 + step / 2} ${y - amp} ${2 + step} ${y}`;
  for (let x = 2 + step * 2; x <= w; x += step) d += ` T ${x} ${y}`;
  return d;
};
const Squiggle: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const theme = React.useContext(CapTheme);
  if (theme.underline === "candy") {
    // A candy-cane bar (red and white diagonal stripes) wipes in under the line.
    const k = interpolate(frame, [at, at + 9], [0, 1], { ...clamp, easing: ease });
    return (
      <div style={{ position: "absolute", left: 4, width: "calc(100% - 0.24em - 8px)", bottom: -10, height: 18, borderRadius: 9, border: `3px solid ${INK}`, background: "repeating-linear-gradient(-45deg, #E8322E 0 12px, #FFFFFF 12px 24px)", backgroundPosition: `${frame * 1.2}px 0`, clipPath: `inset(-4px ${100 - k * 100}% -4px -4px round 9px)`, boxShadow: "0 3px 8px rgba(0,0,0,0.45)" }} />
    );
  }
  if (theme.underline === "gold") {
    // A gold line draws on, then a four-point star pops at its end and twinkles.
    const k = interpolate(frame, [at, at + 9], [0, 1], { ...clamp, easing: ease });
    const st = spring({ frame: frame - at - 8, fps: FPS, config: { damping: 9, stiffness: 220 } });
    const tw = 0.85 + 0.15 * Math.sin(frame / 3);
    return (
      <>
        <div style={{ position: "absolute", left: 4, width: "calc(100% - 0.24em - 8px)", bottom: -6, height: 8, borderRadius: 4, background: "linear-gradient(90deg, #B8860B, #FFE27A 45%, #FFF6C8 55%, #D4A017)", clipPath: `inset(-4px ${100 - k * 100}% -4px -4px)`, boxShadow: "0 0 14px rgba(255,210,74,0.7)" }} />
        {frame >= at + 8 && (
          <svg width={60} height={60} viewBox="-30 -30 60 60" style={{ position: "absolute", right: "calc(0.24em - 30px)", bottom: -32, transform: `scale(${st * tw}) rotate(${frame * 1.5}deg)`, overflow: "visible" }}>
            <path d="M 0 -26 Q 4 -4 26 0 Q 4 4 0 26 Q -4 4 -26 0 Q -4 -4 0 -26 Z" fill="#FFE27A" stroke={INK} strokeWidth={2.5} />
          </svg>
        )}
      </>
    );
  }
  const k = interpolate(frame, [at, at + 9], [0, 1], { ...clamp, easing: ease });
  const k2 = interpolate(frame, [at + 4, at + 12], [0, 1], { ...clamp, easing: ease });
  return (
    <>
      <svg viewBox="0 0 200 30" preserveAspectRatio="none" style={{ position: "absolute", left: 0, width: "calc(100% - 0.24em)", bottom: -14, height: 26, overflow: "visible", clipPath: `inset(-40% ${100 - k * 100}% -40% -2%)` }}>
        <path d={wave(198, 12, 7, 14)} fill="none" stroke={LIME} strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg viewBox="0 0 200 30" preserveAspectRatio="none" style={{ position: "absolute", left: 0, width: "calc(100% - 0.24em)", bottom: -14, height: 26, overflow: "visible", clipPath: `inset(-40% ${100 - k2 * 100}% -40% -2%)` }}>
        <path d="M 30 25 C 80 21 130 23 176 20" fill="none" stroke={LIME} strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </>
  );
};

// Punch lines, one treatment each: crows -> marker circle, theme park -> rubber stamp,
// the fairy line -> glowing glitter type, "my choice" -> a rally placard.
const PUNCH: Record<string, "circle" | "stamp" | "glow" | "placard" | "tag"> = {
  "KILL TWO BIRDS.": "circle",
  "ABSORPTION.": "stamp",
  "ABSORPTIONS.": "glow",
  "MY CHOICE.": "placard",
  // bonus clip (BrendaBonus): the job reveal gets the stamp, "he likes mine" the glitter
  "COLONOSCOPIST.": "stamp",
  "HE LIKES MINE.": "glow",
  // Nov 2026 order (BrendaDuck.tsx, BrendaSanta.tsx): one treatment per punch line in each clip
  "LITTLE LIBERTARIANS!": "glow",
  "LIBERAL MEN.": "stamp",
  "NEEDS TO COME TOGETHER.": "placard",
  "GET GOOD C*CK.": "circle",
  "LIKE GETTING MILKED?": "glow",
  "A REPUBLICAN.": "stamp",
  "A VERY FRUSTRATED DEMOCRAT.": "stamp",
  "GREAT GIFT FOR A BABY.": "circle",
  "A GREAT GIFT FOR A BABY.": "tag", // holiday clip: a hanging gift tag
};

const Punch: React.FC<{ line: Line }> = ({ line }) => {
  const acc = React.useContext(CapTheme).accent;
  const frame = useCurrentFrame();
  const at = f(line.t);
  const last = f(line.words[line.words.length - 1].t);
  const n = line.text.length;
  const style = PUNCH[line.text] ?? "circle";
  const title = line.text.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase()); // "MY CHOICE." -> "My Choice."
  const size = Math.min(140, Math.floor((TEXT_W - 120) / (0.5 * n)));
  const pop = spring({ frame: frame - at, fps: FPS, config: { damping: 12, stiffness: 220 } });
  const o = interpolate(frame, [at - 1, at + 1], [0, 1], clamp);
  if (style === "circle") {
    const draw = interpolate(frame, [last + 1, last + 11], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
    const ticks = interpolate(frame, [last + 9, last + 14], [1, 0], clamp);
    // Approximate box of the word block (Anton caps ~0.45 em per character, plus the padding).
    const cw = n * size * 0.45 + 184;
    const ch = size * 1.05 + 26;
    const P = (x: number, y: number) => `${((x * cw) / 100).toFixed(1)} ${((y * ch) / 100).toFixed(1)}`;
    const ring = `M ${P(16, 16)} C ${P(36, -4)} ${P(88, -2)} ${P(99, 32)} C ${P(107, 72)} ${P(64, 104)} ${P(22, 94)} C ${P(-2, 86)} ${P(-7, 40)} ${P(9, 18)} C ${P(22, 6)} ${P(46, 2)} ${P(66, 6)}`;
    return (
      <div style={{ position: "relative", display: "inline-block", padding: "18px 92px 8px", margin: "4px 0" }}>
        <div style={{ fontFamily: ANTON, fontSize: size, lineHeight: `${Math.round(size * 1.05)}px`, letterSpacing: 1, color: OFF, textShadow: SHADOW, whiteSpace: "nowrap", marginRight: "-0.24em" }}>
          {line.words.map((w, i) => <WordSpan key={i} word={w} color={OFF} slam />)}
        </div>
        <svg width={cw} height={ch} viewBox={`0 0 ${cw} ${ch}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={ring} pathLength={1} strokeDasharray="1" strokeDashoffset={draw} fill="none" stroke={acc} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <svg width={70} height={70} viewBox="0 0 70 70" style={{ position: "absolute", right: -40, top: -36, overflow: "visible" }}>
          {["M 14 56 L 4 40", "M 30 48 L 32 26", "M 44 58 L 62 46"].map((d, i) => (
            <path key={i} d={d} pathLength={1} strokeDasharray="1" strokeDashoffset={ticks} stroke={LIME} strokeWidth={6} strokeLinecap="round" />
          ))}
        </svg>
      </div>
    );
  }
  if (style === "stamp") {
    // Slams down like a rubber stamp, rough inked edges, a short shake.
    const k = interpolate(frame, [at - 1, at + 4], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
    const shake = frame > at + 3 && frame < at + 9 ? Math.sin(frame * 3.1) * 4 : 0;
    return (
      <div style={{ display: "inline-block", margin: "14px 0", opacity: Math.min(1, k * 2), transform: `translateX(${shake}px) rotate(-7deg) scale(${2 - k})`, filter: "url(#rough)" }}>
        <div style={{ border: `8px solid ${acc}`, outline: `3px solid ${acc}`, outlineOffset: 7, borderRadius: 12, padding: "2px 28px 0", fontFamily: ANTON, fontSize: size, lineHeight: `${Math.round(size * 1.08)}px`, letterSpacing: 4, color: acc, textShadow: "0 0 1px rgba(0,0,0,0.6)" }}>{line.text}</div>
      </div>
    );
  }
  if (style === "glow") {
    // Fairy-dust type: a shimmer sweeps across, sparkles twinkle round it.
    const sweep = interpolate(frame, [at, at + 24], [120, -20], clamp);
    const tw = (i: number) => 0.5 + 0.5 * Math.sin(frame / 3 + i * 1.9);
    return (
      <div style={{ position: "relative", display: "inline-block", margin: "10px 0", opacity: o, transform: `scale(${0.6 + 0.4 * pop})` }}>
        <div style={{ fontFamily: BRUSH, fontSize: size * 1.25, lineHeight: `${Math.round(size * 1.2)}px`, color: "transparent", backgroundImage: `linear-gradient(100deg, ${LIME} 0%, ${LIME} ${sweep - 14}%, #ffffff ${sweep}%, ${LIME} ${sweep + 14}%, ${LIME} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", filter: "drop-shadow(0 0 16px rgba(200,255,46,0.55)) drop-shadow(0 4px 10px rgba(0,0,0,0.6))", padding: "0 14px", transform: "rotate(-4deg)" }}>
          {title}
        </div>
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[[2, 10], [96, 6], [104, 70], [-6, 78], [50, -12], [74, 104]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${0.35 + 0.65 * tw(i)}, ${(0.35 + 0.65 * tw(i)) * 1.0})`}>
              <path d="M 0 -6 Q 1 -1 6 0 Q 1 1 0 6 Q -1 1 -6 0 Q -1 -1 0 -6 Z" fill={i % 2 ? "#FFE27A" : OFF} />
            </g>
          ))}
        </svg>
      </div>
    );
  }
  if (style === "tag") {
    // A paper gift tag on a red string drops in and swings (holiday clips).
    const drop = spring({ frame: frame - at, fps: FPS, config: { damping: 9, stiffness: 160 } });
    const sw = Math.sin((frame - at) / 4) * 9 * Math.exp(-(frame - at) / 26);
    return (
      <div style={{ position: "relative", display: "inline-block", margin: "18px 0 6px", opacity: o, transform: `translateY(${(1 - drop) * -120}px) rotate(${-4 + sw}deg)`, transformOrigin: "8% 50%" }}>
        <div style={{ position: "relative", background: PAPER, border: `6px solid ${INK}`, padding: "8px 34px 4px 70px", fontFamily: MARKER, fontSize: size * 0.8, lineHeight: `${Math.round(size * 1.0)}px`, color: "#B71C1C", clipPath: "polygon(44px 0, 100% 0, 100% 100%, 44px 100%, 0 50%)", boxShadow: "0 12px 26px rgba(0,0,0,0.5)" }}>
          {title}
          <div style={{ position: "absolute", left: 30, top: "50%", width: 22, height: 22, marginTop: -11, borderRadius: 11, background: INK }} />
        </div>
        <svg width={140} height={40} style={{ position: "absolute", left: -120, top: "50%", marginTop: -20, overflow: "visible" }}>
          <path d="M 0 6 C 40 30 90 34 136 20" stroke="#D7262E" strokeWidth={6} fill="none" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  // placard: her punchline on a hand-lettered rally sign that swings into place.
  const swing = Math.sin((frame - at) / 5) * 4 * Math.exp(-(frame - at) / 30);
  return (
    <div style={{ display: "inline-block", margin: "10px 0", opacity: o, transform: `translateY(${(1 - pop) * 80}px) rotate(${-3 + swing}deg)`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "relative", background: PAPER, border: `6px solid ${INK}`, borderRadius: 8, padding: "6px 34px 2px", fontFamily: MARKER, fontSize: size * 0.82, lineHeight: `${Math.round(size * 1.02)}px`, color: INK, boxShadow: `0 14px 30px rgba(0,0,0,0.5)` }}>
        {title}
        <div style={{ position: "absolute", left: -18, top: -14, width: 70, height: 26, background: "rgba(200,255,46,0.85)", transform: "rotate(-24deg)" }} />
        <div style={{ position: "absolute", right: -18, top: -12, width: 70, height: 26, background: "rgba(200,255,46,0.85)", transform: "rotate(20deg)" }} />
      </div>
    </div>
  );
};

const CapLine: React.FC<{ line: Line }> = ({ line }) => {
  const accent = React.useContext(CapTheme).accent;
  const n = line.text.length;
  if (line.kind === "small") {
    const size = Math.min(56, Math.floor(TEXT_W / (0.7 * n)));
    return (
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: size, lineHeight: `${Math.round(size * 1.3)}px`, letterSpacing: 0.5, textShadow: SHADOW, whiteSpace: "nowrap", marginRight: "-0.24em" }}>
        {line.words.map((w, i) => <WordSpan key={i} word={w} color={OFF} slam={false} />)}
      </div>
    );
  }
  if (line.kind === "punch") return <Punch line={line} />;
  const size = Math.min(124, Math.floor(TEXT_W / (0.48 * n)));
  const key = line.kind === "lime";
  const last = f(line.words[line.words.length - 1].t);
  return (
    <div style={{ position: "relative", fontFamily: ANTON, fontSize: size, lineHeight: `${Math.round(size * 1.04)}px`, letterSpacing: 1, textShadow: SHADOW, whiteSpace: "nowrap", paddingBottom: key ? 14 : 2, marginRight: "-0.24em" }}>
      {line.words.map((w, i) => <WordSpan key={i} word={w} color={key ? accent : OFF} slam />)}
      {key && <Squiggle at={last + 2} />}
    </div>
  );
};

const Caption: React.FC<{ cap: Cap }> = ({ cap }) => {
  const frame = useCurrentFrame();
  const from = f(cap.t0) - 1;
  const to = f(cap.t1);
  if (frame < from || frame >= to) return null;
  const out = interpolate(frame, [to - 3, to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: BLOCK.top, height: BLOCK.height, width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", opacity: out }}>
      {cap.lines.map((l, i) => <CapLine key={i} line={l} />)}
    </div>
  );
};

// ---------- Motion cards (top-left, beside the logo): collage stickers on a dark purple card.
// Spring in with a tilt, a slow float while up, a quick tuck-away at the end; strip of tape on top.
const G = { left: 36, top: 140 };
const CARD_W = 404;
const Card: React.FC<{ a: number; b: number; tag: React.ReactNode; tilt?: number; children: React.ReactNode }> = ({ a, b, tag, tilt = -2, children }) => {
  const frame = useCurrentFrame();
  if (frame < f(a) || frame >= f(b)) return null;
  const s = spring({ frame: frame - f(a), fps: FPS, config: { damping: 13, stiffness: 170 } });
  const out = interpolate(frame, [f(b) - 7, f(b)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const t = frame / FPS;
  const float = Math.sin(t * 2.2) * 4;
  const rot = tilt - 9 * (1 - s) + 7 * out + Math.sin(t * 1.7) * 0.5;
  return (
    <div style={{ position: "absolute", left: G.left, top: G.top + float + (1 - s) * 50, width: CARD_W, opacity: Math.min(1, s * 1.5) * (1 - out), transform: `rotate(${rot}deg) scale(${(0.72 + 0.28 * s) * (1 - 0.15 * out)})`, transformOrigin: "30% 0%" }}>
      <div style={{ position: "relative", borderRadius: 26, background: "linear-gradient(160deg, #221737 0%, #120d1d 70%)", border: "2px solid rgba(255,255,255,0.10)", boxShadow: `0 0 0 3px ${INK}, 0 18px 40px rgba(0,0,0,0.55)`, padding: "40px 24px 22px", overflow: "visible" }}>
        <div style={{ position: "absolute", left: 22, top: -18, background: LIME, color: INK, fontFamily: INTER, fontWeight: 800, fontSize: 18, letterSpacing: 4, padding: "8px 16px", borderRadius: 999, boxShadow: `0 0 0 3px ${INK}`, whiteSpace: "nowrap" }}>{tag}</div>
        <div style={{ position: "absolute", right: 26, top: -14, width: 92, height: 30, background: "rgba(244,238,223,0.6)", transform: "rotate(9deg)", boxShadow: "0 2px 4px rgba(0,0,0,0.3)" }} />
        {children}
      </div>
    </div>
  );
};
const Star4: React.FC<{ x: number; y: number; r: number; fill: string; rot?: number; opacity?: number }> = ({ x, y, r, fill, rot = 0, opacity = 1 }) => (
  <path d={`M 0 ${-r} Q ${r * 0.18} ${-r * 0.18} ${r} 0 Q ${r * 0.18} ${r * 0.18} 0 ${r} Q ${-r * 0.18} ${r * 0.18} ${-r} 0 Q ${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`} fill={fill} opacity={opacity} transform={`translate(${x} ${y}) rotate(${rot})`} />
);

// ---------- Hook: typed kicker (Jackie) + slammed title (Evan), left of the logo, big.
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= f(HOOK_END)) return null;
  const k1 = "BRENDA PONTIFF";
  const k2 = "ASHEVILLE COMEDY FESTIVAL";
  const typed = Math.floor(interpolate(frame, [2, 26], [0, k1.length + k2.length], clamp));
  const a = spring({ frame: frame - 8, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const b = spring({ frame: frame - 13, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const draw = interpolate(frame, [20, 32], [1, 0], clamp);
  const out = interpolate(frame, [f(HOOK_END) - 5, f(HOOK_END)], [1, 0], clamp);
  const cursor = typed < k1.length + k2.length || Math.floor(frame / 6) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 40, top: 150, opacity: out }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 27, letterSpacing: 7, color: LIME, textShadow: SHADOW, height: 36 }}>{k1.slice(0, typed)}</div>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 17, letterSpacing: 4.5, color: OFF, textShadow: SHADOW, height: 30 }}>
        {k2.slice(0, Math.max(0, typed - k1.length))}
        {cursor ? <span style={{ display: "inline-block", width: 10, height: 18, background: LIME, marginLeft: 5 }} /> : null}
      </div>
      <div style={{ fontFamily: ANTON, fontSize: 140, lineHeight: "146px", color: OFF, letterSpacing: 1, textShadow: SHADOW, opacity: a, transform: `scale(${1.18 - 0.18 * a})`, transformOrigin: "left center", marginTop: 14 }}>AUNT OF</div>
      <div style={{ position: "relative", fontFamily: ANTON, fontSize: 140, lineHeight: "146px", color: LIME, letterSpacing: 1, textShadow: SHADOW, opacity: b, transform: `scale(${1.18 - 0.18 * b})`, transformOrigin: "left center" }}>
        THE YEAR
        <svg viewBox="0 0 400 30" style={{ position: "absolute", left: 0, width: 420, top: 146, height: 34, overflow: "visible" }}>
          <path d="M 6 20 C 100 6 230 4 394 14" pathLength={1} fill="none" stroke={LIME} strokeWidth={8} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} />
          <path d="M 40 27 C 140 18 260 17 350 23" pathLength={1} fill="none" stroke={LIME} strokeWidth={4} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} opacity={0.6} />
        </svg>
      </div>
    </div>
  );
};

// ---------- Road trip: Texas -> California (California is west, so the car drives left).
const ROUTE = { in: 9.9, drive: [10.8, 12.3] as [number, number], out: 14.4 };
const CA_PATH = "M 20 40 L 70 40 L 70 92 L 118 150 L 114 166 L 96 182 L 72 180 L 66 160 L 44 134 L 34 104 L 22 72 Z";
const TX_PATH = "M 222 50 L 250 50 L 250 98 L 282 102 L 312 108 L 336 112 L 340 150 L 326 162 L 304 178 L 282 192 L 276 172 L 256 154 L 240 144 L 222 152 L 200 132 L 190 110 L 222 110 Z";
const Route: React.FC = () => {
  const frame = useCurrentFrame();
  const draw = interpolate(frame, [f(ROUTE.in) + 2, f(ROUTE.in) + 14], [1, 0], { ...clamp, easing: ease });
  const u = interpolate(frame, [f(ROUTE.drive[0]), f(ROUTE.drive[1])], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const P0 = { x: 268, y: 128 }, C = { x: 170, y: 0 }, P2 = { x: 72, y: 118 };
  const B = (k: number) => ({ x: (1 - k) ** 2 * P0.x + 2 * (1 - k) * k * C.x + k * k * P2.x, y: (1 - k) ** 2 * P0.y + 2 * (1 - k) * k * C.y + k * k * P2.y });
  const p = B(u);
  const q = B(Math.min(1, u + 0.02));
  const ang = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 180;
  const pin = spring({ frame: frame - f(ROUTE.drive[1]), fps: FPS, config: { damping: 9, stiffness: 200 } });
  const arrived = frame >= f(ROUTE.drive[1]);
  const bounce = u > 0 && u < 1 ? Math.abs(Math.sin(frame / 1.6)) * 3 : 0;
  return (
    <Card a={ROUTE.in} b={ROUTE.out} tag="THE NIECE ROAD TRIP">
      <svg width={356} height={220} viewBox="0 0 356 220" style={{ overflow: "visible", display: "block" }}>
        <path d={CA_PATH} pathLength={1} strokeDasharray="1" strokeDashoffset={draw} fill={arrived ? LIME : PURPLE} fillOpacity={arrived ? 0.9 : 0.35} stroke={LIME} strokeWidth={4} strokeLinejoin="round" />
        <path d={TX_PATH} pathLength={1} strokeDasharray="1" strokeDashoffset={draw} fill={PURPLE} fillOpacity={0.35} stroke={LIME} strokeWidth={4} strokeLinejoin="round" />
        <text x={66} y={212} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={15} letterSpacing={3} fill={OFF}>CALIFORNIA</text>
        <text x={266} y={212} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={15} letterSpacing={3} fill={OFF}>TEXAS</text>
        {/* the trail behind the car */}
        {Array.from({ length: 20 }, (_, i) => i / 20).filter((k) => k < u).map((k, i) => {
          const d = B(k);
          return <circle key={i} cx={d.x} cy={d.y} r={3.2} fill={OFF} opacity={0.75} />;
        })}
        <circle cx={P0.x} cy={P0.y} r={7} fill={LIME} stroke={INK} strokeWidth={3} />
        {/* a little lime car, nose along the route */}
        <g transform={`translate(${p.x} ${p.y - 16 - bounce}) rotate(${ang}) scale(1.25)`}>
          <path d="M -26 6 L -24 -6 L -12 -8 L -6 -18 L 12 -18 L 20 -8 L 28 -6 L 28 6 Z" fill={LIME} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M -4 -15 L 10 -15 L 15 -8 L -8 -8 Z" fill="#9fd3ff" stroke={INK} strokeWidth={2} />
          <circle cx={-14} cy={8} r={6} fill={INK} />
          <circle cx={16} cy={8} r={6} fill={INK} />
        </g>
        {arrived && (
          <g transform={`translate(${P2.x} ${P2.y - 22 - 12 * pin}) scale(${pin})`}>
            <path d="M 0 24 C -20 0 -18 -20 0 -20 C 18 -20 20 0 0 24 Z" fill={OFF} stroke={INK} strokeWidth={3.5} />
            <circle cy={-4} r={7} fill={PURPLE} />
          </g>
        )}
      </svg>
    </Card>
  );
};

// ---------- Two angry crows ("kill two birds"): swoop in, hover and glare down at her.
const BIRDS = { in: 23.05, land: 23.75, vein: 24.5, swear: 25.35, off: 27.0, out: 27.75 };
const Crow: React.FC<{ flip: boolean; seed: number; squawk: boolean; size: number }> = ({ flip, seed, squawk, size }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const flap = 20 + 38 * Math.sin(t * 2 * Math.PI * 4.2 + seed);
  const blink = Math.floor(frame + seed * 7) % 70 < 3;
  const fury = interpolate(frame, [f(BIRDS.land), f(BIRDS.land) + 6], [0.4, 1], clamp);
  const jaw = squawk ? 8 + 6 * Math.abs(Math.sin(t * 22)) : 0;
  const BODY = "#1c1c22";
  const BEAK = "#F5A524";
  return (
    <svg width={size} height={size * 0.85} viewBox="-130 -110 260 220" style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
      {/* far wing */}
      <g transform={`translate(26 -2) rotate(${-flap * 0.8})`}>
        <path d="M 0 0 C 8 -40 48 -72 96 -80 L 82 -60 L 96 -54 L 74 -40 L 84 -30 C 52 -10 26 -2 0 0 Z" fill="#111116" stroke={OFF} strokeWidth={4} strokeLinejoin="round" />
      </g>
      {/* legs dangling while hovering */}
      <g stroke={BEAK} strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M -4 60 L -10 86 M -10 86 L -20 92 M -10 86 L -2 94" />
        <path d="M 18 60 L 14 88 M 14 88 L 4 94 M 14 88 L 22 96" />
      </g>
      {/* tail */}
      <path d="M 52 14 L 118 -4 L 108 16 L 122 30 L 104 34 L 112 50 L 50 40 Z" fill="#111116" stroke={OFF} strokeWidth={4} strokeLinejoin="round" />
      {/* body + belly */}
      <ellipse cx={10} cy={20} rx={64} ry={48} fill={BODY} stroke={OFF} strokeWidth={5} />
      <ellipse cx={-6} cy={36} rx={36} ry={24} fill="#34343e" />
      {/* head with a ruffled tuft */}
      <path d="M -62 -58 L -54 -84 L -44 -60 L -36 -88 L -28 -58" fill={BODY} stroke={OFF} strokeWidth={4} strokeLinejoin="round" />
      <circle cx={-48} cy={-24} r={42} fill={BODY} stroke={OFF} strokeWidth={5} />
      {/* beak, opens when it swears */}
      <path d={`M -80 -26 L -124 ${-10} L -82 -8 Z`} fill={BEAK} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M -82 -8 L -116 ${-6 + jaw} L -80 ${4 + jaw * 0.3} Z`} fill="#d98a12" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {/* eyes: white, pupils down and forward (at her), heavy angry lids */}
      {[-64, -36].map((ex, i) => (
        <g key={i}>
          <circle cx={ex} cy={-30} r={13} fill={OFF} />
          {!blink && <circle cx={ex - 4} cy={-25} r={5.5} fill={INK} />}
          <path d={i === 0 ? `M ${ex - 16} ${-50 + 4 * (1 - fury)} L ${ex + 16} ${-34 + 8 * (1 - fury)} L ${ex + 16} -50 L ${ex - 16} -50 Z` : `M ${ex - 16} ${-34 + 8 * (1 - fury)} L ${ex + 16} ${-50 + 4 * (1 - fury)} L ${ex + 16} -50 L ${ex - 16} -50 Z`} fill={BODY} />
          <path d={i === 0 ? `M ${ex - 18} ${-52 + 4 * (1 - fury)} L ${ex + 15} ${-35 + 8 * (1 - fury)}` : `M ${ex - 15} ${-35 + 8 * (1 - fury)} L ${ex + 18} ${-52 + 4 * (1 - fury)}`} stroke={OFF} strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      {/* near wing, flapping */}
      <g transform={`translate(18 4) rotate(${-flap})`}>
        <path d="M 0 0 C 8 -40 48 -72 96 -80 L 82 -60 L 96 -54 L 74 -40 L 84 -30 C 52 -10 26 -2 0 0 Z" fill="#26262e" stroke={OFF} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 20 -14 C 40 -30 60 -44 78 -52" stroke={OFF} strokeOpacity={0.35} strokeWidth={3} fill="none" />
      </g>
    </svg>
  );
};

const Birds: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(BIRDS.in) || frame >= f(BIRDS.out)) return null;
  const t = frame / FPS;
  const swoop = interpolate(frame, [f(BIRDS.in), f(BIRDS.land)], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const leave = interpolate(frame, [f(BIRDS.off), f(BIRDS.out)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  // Hover spots either side of the donkey logo, above the caption block.
  const spots = [
    { x: 40, y: 290, size: 300, flip: true, from: { x: -420, y: -380 }, seed: 0.3 },
    { x: 850, y: 320, size: 250, flip: false, from: { x: 1300, y: -360 }, seed: 1.7 },
  ];
  const vein = spring({ frame: frame - f(BIRDS.vein), fps: FPS, config: { damping: 9, stiffness: 260 } });
  const swear = frame >= f(BIRDS.swear) && frame < f(BIRDS.off);
  const bub = spring({ frame: frame - f(BIRDS.swear), fps: FPS, config: { damping: 11, stiffness: 240 } });
  return (
    <>
      {spots.map((s, i) => {
        const bob = Math.sin(t * 2 * Math.PI * 2.1 + s.seed) * 10;
        const x = lerp(s.from.x, s.x, swoop) + leave * (s.flip ? -700 : 700);
        const y = lerp(s.from.y, s.y, swoop) + bob - leave * 520;
        // Lean towards her head: the crows glare down at her.
        const lean = (s.flip ? 1 : -1) * 14;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `rotate(${lean}deg)`, transformOrigin: "center" }}>
            <Crow flip={s.flip} seed={s.seed * 3} squawk={swear && i === 0} size={s.size} />
            {/* anger vein, lime, pulsing */}
            {frame >= f(BIRDS.vein) && (
              <svg width={60} height={60} viewBox="-30 -30 60 60" style={{ position: "absolute", left: s.flip ? s.size * 0.62 : s.size * 0.18, top: -6, transform: `scale(${vein * (1 + 0.12 * Math.sin(t * 18))})` }}>
                <path d="M -6 -22 Q -4 -6 -22 -6 M 6 -22 Q 4 -6 22 -6 M -6 22 Q -4 6 -22 6 M 6 22 Q 4 6 22 6" stroke={LIME} strokeWidth={6} strokeLinecap="round" fill="none" />
              </svg>
            )}
          </div>
        );
      })}
      {/* the big crow swears (grawlix) on the laugh */}
      {swear && (
        <div style={{ position: "absolute", left: 150, top: 150, transform: `scale(${bub}) rotate(-6deg)`, transformOrigin: "left bottom" }}>
          <div style={{ position: "relative", background: OFF, border: `5px solid ${INK}`, borderRadius: 30, padding: "4px 22px 0", fontFamily: ANTON, fontSize: 64, lineHeight: "80px", color: INK, boxShadow: "0 8px 20px rgba(0,0,0,0.45)" }}>
            #@%&!
            <svg width={40} height={34} style={{ position: "absolute", left: 6, bottom: -30 }}>
              <path d="M 4 0 L 10 30 L 30 0" fill={OFF} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M 6 -4 L 30 -4" stroke={OFF} strokeWidth={8} />
            </svg>
          </div>
        </div>
      )}
      {/* motion lines as they swoop in */}
      {frame < f(BIRDS.land) + 3 && (
        <svg width={1080} height={700} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - swoop * 0.7 }}>
          {[0, 1, 2].map((j) => (
            <g key={j} stroke={OFF} strokeOpacity={0.6} strokeWidth={4} strokeLinecap="round">
              <path d={`M ${lerp(-300, 120, swoop) - 60 - j * 26} ${lerp(-260, 360, swoop) - 50 + j * 28} l -70 -60`} />
              <path d={`M ${lerp(1380, 960, swoop) + 50 + j * 26} ${lerp(-240, 380, swoop) - 50 + j * 28} l 70 -60`} />
            </g>
          ))}
        </svg>
      )}
    </>
  );
};

// ---------- Receipt: she paid for everything, and the theme park cost more than the "absorption".
// Prints out of a little till, line by line, then gets a purple rubber stamp.
const RECEIPT = { in: 30.35, out: 39.35, stamp: 37.0, total: 36.85 };
const ITEMS: { at: number; name: string; cost: string; hot?: boolean }[] = [
  { at: 34.15, name: "THEME PARK X2", cost: "$$$$" },
  { at: 34.75, name: "HOTEL", cost: "$$$" },
  { at: 35.3, name: "CHURROS", cost: "$$" },
  { at: 35.8, name: "PARKING", cost: "$$" },
  { at: 36.5, name: "ABSORPTION", cost: "$", hot: true },
];
const Receipt: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(RECEIPT.in) || frame >= f(RECEIPT.out)) return null;
  const s = spring({ frame: frame - f(RECEIPT.in), fps: FPS, config: { damping: 13, stiffness: 170 } });
  const out = interpolate(frame, [f(RECEIPT.out) - 7, f(RECEIPT.out)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  // Paper feeds out of the till: a bit for the header, then a bit more with each line.
  const lines = ITEMS.filter((it) => frame >= f(it.at)).length + (frame >= f(RECEIPT.total) ? 1 : 0);
  const feed = interpolate(frame, [f(RECEIPT.in) + 6, f(RECEIPT.in) + 16], [0, 160], { ...clamp, easing: ease }) + lines * 46;
  const shown = spring({ frame: frame - f(RECEIPT.in) - 6, fps: FPS, config: { damping: 20, stiffness: 120 } });
  const stamp = spring({ frame: frame - f(RECEIPT.stamp), fps: FPS, config: { damping: 12, stiffness: 260 } });
  const t = frame / FPS;
  const led = Math.floor(frame / 4) % 2 === 0 && frame < f(RECEIPT.total) + 6;
  return (
    <div style={{ position: "absolute", left: G.left + 10, top: G.top - 6 + Math.sin(t * 2.2) * 3 + (1 - s) * 40, width: 390, opacity: Math.min(1, s * 1.5) * (1 - out), transform: `rotate(${-2 - 8 * (1 - s) + 7 * out}deg) scale(${0.75 + 0.25 * s})`, transformOrigin: "30% 0%" }}>
      {/* the till */}
      <div style={{ position: "relative", zIndex: 2, height: 58, borderRadius: 18, background: "linear-gradient(180deg, #2b2142, #171124)", boxShadow: `0 0 0 3px ${INK}, 0 10px 24px rgba(0,0,0,0.5)`, display: "flex", alignItems: "center", padding: "0 20px", gap: 12 }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: led ? LIME : "#3c3550", boxShadow: led ? `0 0 12px ${LIME}` : undefined }} />
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 16, letterSpacing: 4, color: OFF }}>AUNT BRENDA PAYS</div>
        <div style={{ position: "absolute", left: 24, right: 24, bottom: 8, height: 8, borderRadius: 4, background: INK }} />
      </div>
      {/* the paper */}
      <div style={{ position: "relative", zIndex: 1, margin: "-14px 18px 0", height: Math.min(feed * shown, 470), overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, background: PAPER, color: INK, padding: "26px 24px 26px", fontFamily: INTER, fontWeight: 800, boxShadow: "0 14px 30px rgba(0,0,0,0.5)", clipPath: "polygon(0 0, 100% 0, 100% 96%, 94% 100%, 88% 96%, 82% 100%, 76% 96%, 70% 100%, 64% 96%, 58% 100%, 52% 96%, 46% 100%, 40% 96%, 34% 100%, 28% 96%, 22% 100%, 16% 96%, 10% 100%, 4% 96%, 0 100%)" }}>
          <div style={{ fontFamily: ANTON, fontSize: 38, lineHeight: "42px", textAlign: "center", letterSpacing: 1 }}>THE NIECE TRIP</div>
          <div style={{ fontSize: 13, letterSpacing: 5, textAlign: "center", marginBottom: 10, opacity: 0.65 }}>PAID FOR: EVERYTHING</div>
          <div style={{ borderTop: `3px dashed ${INK}`, marginBottom: 6 }} />
          {ITEMS.filter((it) => frame >= f(it.at)).map((it, i) => (
            <div key={i} style={{ display: "flex", alignItems: "baseline", fontSize: 22, lineHeight: "40px", background: it.hot ? LIME : undefined, margin: it.hot ? "4px -10px 0" : 0, padding: it.hot ? "0 10px" : 0 }}>
              <span>{it.name}</span>
              <span style={{ flex: 1, borderBottom: `3px dotted ${INK}`, margin: "0 8px", opacity: 0.45, transform: "translateY(-6px)" }} />
              <span style={{ fontFamily: ANTON, fontSize: 28 }}>{it.cost}</span>
            </div>
          ))}
          {frame >= f(RECEIPT.total) && (
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: `3px solid ${INK}`, marginTop: 10, paddingTop: 6, fontFamily: ANTON, fontSize: 32, lineHeight: "40px" }}>
              <span>TOTAL</span>
              <span>A LOT</span>
            </div>
          )}
        </div>
        {frame >= f(RECEIPT.stamp) && (
          <div style={{ position: "absolute", right: 10, top: 140, transform: `rotate(-14deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 1.4) * 0.92, border: `6px solid ${INK}`, outline: `2px solid ${INK}`, outlineOffset: 4, borderRadius: 10, padding: "2px 14px 0", fontFamily: ANTON, fontSize: 46, lineHeight: "54px", color: INK, filter: "url(#rough)" }}>
            WORTH IT?
          </div>
        )}
      </div>
    </div>
  );
};

// ---------- The auntie fairy (original: curly red bun, cat-eye glasses, purple dress).
const FAIRY = { in: 66.96, orbit: [67.4, 70.6] as [number, number], hover: 71.3, tap: 71.5, exit: 74.55, out: 75.25 };
// Her body in the wide crop for this stretch (output px).
const BODY_W = { x: 470, y: 1420, rx: 330, ry: 210, head: { x: 455, y: 1050 } };
const HOVER = { x: 760, y: 1090 };
const fairyPos = (t: number) => {
  // She loops a figure-8 in front of Brenda's waist and legs, never across her face (the face
  // must stay clear while she delivers the punchline), smaller while she loops.
  const O = { x: BODY_W.x, y: 1500, rx: 330, ry: 150 };
  if (t < FAIRY.orbit[0]) {
    const k = Easing.out(Easing.cubic)(Math.max(0, (t - FAIRY.in) / (FAIRY.orbit[0] - FAIRY.in)));
    return { x: lerp(1250, O.x + O.rx, k), y: lerp(1300, O.y, k), depth: lerp(1, 0.8, k) };
  }
  if (t < FAIRY.orbit[1]) {
    const th = ((t - FAIRY.orbit[0]) / (FAIRY.orbit[1] - FAIRY.orbit[0])) * Math.PI * 3;
    return { x: O.x + O.rx * Math.cos(th), y: O.y + O.ry * Math.sin(2 * th), depth: 0.8 };
  }
  if (t < FAIRY.hover) {
    // From her left side up to the hover spot on her right, dipping in front of her legs.
    const k = Easing.inOut(Easing.cubic)((t - FAIRY.orbit[1]) / (FAIRY.hover - FAIRY.orbit[1]));
    const end = { x: O.x - O.rx, y: O.y };
    // Stay low until she is past Brenda's face, then rise to the hover spot.
    return { x: lerp(end.x, HOVER.x, k), y: end.y + (HOVER.y - end.y) * Math.pow(k, 3) + Math.sin(k * Math.PI) * 100, depth: lerp(0.8, 1, k) };
  }
  if (t < FAIRY.exit) return { x: HOVER.x + 8 * Math.sin(t * 3), y: HOVER.y + 14 * Math.sin(t * 4.4), depth: 1 };
  const k = Easing.in(Easing.cubic)(Math.min(1, (t - FAIRY.exit) / (FAIRY.out - FAIRY.exit)));
  return { x: lerp(HOVER.x, 1300, k), y: lerp(HOVER.y, 500, k), depth: 1 };
};

const FairyFigure: React.FC<{ t: number; wink: boolean; tap: number }> = ({ t, wink, tap }) => {
  const wing = 0.55 + 0.45 * Math.abs(Math.cos(t * 2 * Math.PI * 9));
  const SKIN = "#F2C29E";
  const HAIR = "#E2582F";
  const DRESS = "#8E5CFF";
  const wandRot = -20 - 50 * tap; // swings down towards her on the blessing
  return (
    <svg width={220} height={260} viewBox="-110 -140 220 260" style={{ overflow: "visible" }}>
      {/* wings */}
      <g opacity={0.9}>
        {[-1, 1].map((s) => (
          <g key={s} transform={`scale(${s * wing} 1)`}>
            <ellipse cx={46} cy={-36} rx={56} ry={30} transform="rotate(-28 46 -36)" fill="rgba(214,236,255,0.55)" stroke={OFF} strokeWidth={3} />
            <ellipse cx={36} cy={4} rx={38} ry={20} transform="rotate(22 36 4)" fill="rgba(214,236,255,0.45)" stroke={OFF} strokeWidth={3} />
            <path d="M 8 -20 C 30 -36 60 -50 88 -58 M 8 -6 C 26 2 44 10 62 14" stroke={LIME} strokeOpacity={0.7} strokeWidth={2} fill="none" />
          </g>
        ))}
      </g>
      {/* legs and pointy boots */}
      <g stroke={SKIN} strokeWidth={8} strokeLinecap="round">
        <path d="M -12 40 L -16 72" />
        <path d="M 12 40 L 18 70" />
      </g>
      <path d="M -24 70 Q -16 64 -10 74 L -28 80 Z M 12 68 Q 20 62 26 72 L 34 66 L 28 80 Z" fill={DRESS} stroke={INK} strokeWidth={3} />
      {/* dress */}
      <path d="M -24 -24 L 24 -24 L 46 36 L 34 44 L 22 36 L 10 46 L -2 36 L -14 46 L -26 36 L -38 44 L -46 36 Z" fill={DRESS} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -20 -10 L 20 -10" stroke={LIME} strokeWidth={4} />
      {/* hand on hip */}
      <path d="M 22 -18 L 40 2 L 24 14" stroke={SKIN} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {/* hair behind */}
      {[[-28, -66, 17], [-18, -86, 17], [2, -94, 17], [22, -86, 17], [30, -64, 16], [-34, -48, 13], [34, -46, 12]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={HAIR} stroke={INK} strokeWidth={3} />
      ))}
      <circle cx={2} cy={-112} r={17} fill={HAIR} stroke={INK} strokeWidth={3} />
      {/* head */}
      <circle cx={0} cy={-58} r={30} fill={SKIN} stroke={INK} strokeWidth={4} />
      {/* fringe curls */}
      {[-16, -2, 12].map((x, i) => <circle key={i} cx={x} cy={-84} r={10} fill={HAIR} />)}
      {/* cheeks */}
      <circle cx={-18} cy={-46} r={6} fill="#ff8fa3" opacity={0.65} />
      <circle cx={18} cy={-46} r={6} fill="#ff8fa3" opacity={0.65} />
      {/* eyes behind lime cat-eye glasses */}
      <circle cx={-11} cy={-60} r={3.8} fill={INK} />
      {wink ? <path d="M 6 -60 Q 11 -55 17 -60" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" /> : <circle cx={11} cy={-60} r={3.8} fill={INK} />}
      {[-1, 1].map((s) => (
        <path key={s} transform={`scale(${s} 1)`} d="M 2 -64 Q 3 -52 12 -52 Q 22 -52 24 -62 L 30 -70 Q 16 -66 2 -64 Z" fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      ))}
      {[-1, 1].map((s) => (
        <path key={s} transform={`scale(${s} 1)`} d="M 2 -64 Q 3 -52 12 -52 Q 22 -52 24 -62 L 30 -70 Q 16 -66 2 -64 Z" fill="none" stroke={LIME} strokeWidth={2} strokeLinejoin="round" />
      ))}
      {/* big cheeky grin */}
      <path d="M -11 -42 Q 0 -30 11 -42 Z" fill="#7a1f2b" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      {/* wand arm */}
      <g transform={`rotate(${wandRot} -22 -18)`}>
        <path d="M -22 -18 L -42 -40" stroke={SKIN} strokeWidth={9} strokeLinecap="round" />
        <path d="M -42 -40 L -64 -82" stroke={OFF} strokeWidth={4} strokeLinecap="round" />
        <g transform={`translate(-66 -88) rotate(${t * 220})`}>
          <path d="M 0 -16 L 4.6 -6.4 L 15.2 -4.9 L 7.6 2.6 L 9.4 13 L 0 8 L -9.4 13 L -7.6 2.6 L -15.2 -4.9 L -4.6 -6.4 Z" fill={LIME} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
};

const Fairy: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(FAIRY.in) || frame >= f(FAIRY.out)) return null;
  const t = frame / FPS;
  const p = fairyPos(t);
  const q = fairyPos(t + 0.04);
  const facingLeft = q.x < p.x - 0.5 || (t >= FAIRY.hover && t < FAIRY.exit);
  const tap = interpolate(frame, [f(FAIRY.tap) - 4, f(FAIRY.tap), f(FAIRY.tap) + 8], [0, 1, 0.2], clamp);
  const wink = t >= FAIRY.tap + 0.4 && t < FAIRY.exit + 0.2;
  // Sparkle trail behind her.
  const trail = Array.from({ length: 16 }, (_, i) => {
    const pt = fairyPos(Math.max(FAIRY.in, t - (i + 1) * 0.035));
    return { ...pt, i };
  });
  // The blessing: a burst at her head, a ring, a shower of sparkles over her, BLESSED.
  const bt = t - FAIRY.tap;
  const ring = interpolate(bt, [0, 0.6], [0, 1], { ...clamp, easing: ease });
  const shower = bt > 0 && t < FAIRY.out;
  const word = spring({ frame: frame - f(FAIRY.tap + 0.3), fps: FPS, config: { damping: 10, stiffness: 200 } });
  const wordOut = interpolate(frame, [f(FAIRY.exit) - 2, f(FAIRY.exit) + 6], [1, 0], clamp);
  const sc = 1.6 * p.depth;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        {trail.map(({ x, y, i }) => (
          <Star4 key={i} x={x + Math.sin(i * 2.3) * 14 + (facingLeft ? 40 : -40)} y={y + 40 + Math.cos(i * 1.7) * 12} r={Math.max(2, 16 - i)} fill={[LIME, OFF, "#FFE27A"][i % 3]} rot={i * 25 + t * 90} opacity={1 - i / 17} />
        ))}
        {bt > 0 && bt < 0.8 && (
          <g transform={`translate(${BODY_W.head.x} ${BODY_W.head.y})`}>
            <circle r={40 + 220 * ring} fill="none" stroke={LIME} strokeWidth={10 * (1 - ring) + 1} opacity={1 - ring} />
            {Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <Star4 key={i} x={Math.cos(a) * (30 + 200 * ring)} y={Math.sin(a) * (30 + 200 * ring)} r={18 * (1 - ring) + 4} fill={i % 2 ? LIME : "#FFE27A"} rot={i * 30} opacity={1 - ring * 0.8} />;
            })}
          </g>
        )}
        {shower &&
          Array.from({ length: 34 }, (_, i) => {
            const st = bt - (i % 17) * 0.09;
            if (st < 0) return null;
            const life = (st % 1.6) / 1.6;
            const x = BODY_W.x - 190 + ((i * 97) % 380) + Math.sin(st * 4 + i) * 18;
            const y = BODY_W.head.y - 120 + life * 820;
            return <Star4 key={i} x={x} y={y} r={7 + (i % 4) * 3} fill={[LIME, "#FFE27A", OFF][i % 3]} rot={st * 200 + i * 20} opacity={(1 - life) * 0.95} />;
          })}
      </svg>
      <div style={{ position: "absolute", left: p.x - 110, top: p.y - 130, transform: `scale(${sc}) scaleX(${facingLeft ? 1 : -1}) rotate(${Math.sin(t * 5) * 6}deg)`, transformOrigin: "110px 130px" }}>
        <FairyFigure t={t} wink={wink} tap={tap} />
      </div>
      {bt > 0.3 && t < FAIRY.exit + 0.3 && (
        <div style={{ position: "absolute", top: BLOCK.top + 70, width: "100%", textAlign: "center", opacity: wordOut }}>
          <div style={{ display: "inline-block", fontFamily: BRUSH, fontSize: 150, lineHeight: "150px", color: LIME, textShadow: "0 0 28px rgba(200,255,46,0.55), 0 6px 18px rgba(0,0,0,0.6)", transform: `scale(${0.4 + 0.6 * word}) rotate(-5deg)` }}>Blessed!</div>
        </div>
      )}
    </>
  );
};

// ---------- Salt shaker: a "seasoned" comic. A cartoon shaker seasons a microphone.
const SALT = { in: 76.4, out: 80.6 };
const Salt: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shake = Math.sin(t * 24) * 12;
  const seasoned = interpolate(frame, [f(SALT.in) + 20, f(SALT.in) + 50], [0, 1], clamp);
  return (
    <Card a={SALT.in} b={SALT.out} tag="SEASONED COMIC" tilt={2}>
      <svg width={356} height={250} viewBox="0 0 356 250" style={{ overflow: "visible", display: "block" }}>
        {/* salt falling */}
        {Array.from({ length: 22 }, (_, i) => {
          const life = (t * 1.6 + i * 0.137) % 1;
          return <rect key={i} x={196 + Math.sin(i * 2.7) * 18 + life * 10} y={96 + life * 92} width={5} height={5} rx={1} fill={OFF} opacity={(1 - life) * 0.95} transform={`rotate(${i * 40} ${198 + life * 10} ${98 + life * 92})`} />;
        })}
        {/* the shaker, tipped and shaking */}
        <g transform={`translate(150 70) rotate(${125 + shake})`}>
          <path d="M -34 -46 L 34 -46 L 40 44 Q 0 58 -40 44 Z" fill="rgba(244,241,234,0.92)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={-28 + ((i * 23) % 56)} cy={8 + ((i * 13) % 32)} r={2.4} fill="#b8b2a6" />)}
          <path d="M -30 -10 L -26 30" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
          <path d="M -36 -46 Q 0 -86 36 -46 Z" fill="#cfd1da" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {[[-12, -58], [0, -66], [12, -58], [0, -54]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.4} fill={INK} />)}
          <rect x={-18} y={-30} width={36} height={30} rx={6} fill={PURPLE} stroke={INK} strokeWidth={3} />
          <text x={0} y={-7} textAnchor="middle" fontFamily={ANTON} fontSize={26} fill={OFF}>S</text>
        </g>
        {/* the mic getting seasoned */}
        <g transform="translate(222 196)">
          <rect x={-12} y={10} width={24} height={60} rx={8} fill={INK} stroke={LIME} strokeWidth={3} />
          <circle r={34} fill="#b9bbc6" stroke={INK} strokeWidth={5} />
          <path d="M -26 -16 L 26 -16 M -32 0 L 32 0 M -26 16 L 26 16 M -16 -28 L -16 28 M 0 -34 L 0 34 M 16 -28 L 16 28" stroke={INK} strokeOpacity={0.45} strokeWidth={2.5} />
          <rect x={-30} y={22} width={60} height={12} rx={4} fill={LIME} stroke={INK} strokeWidth={3} />
          {/* salt piling on top */}
          <path d={`M -26 -24 Q 0 ${-24 - 22 * seasoned} 26 -24 Z`} fill={OFF} />
        </g>
        {[[290, 150], [168, 210], [300, 230]].map(([x, y], i) => <Star4 key={i} x={x} y={y} r={10 * seasoned * (0.6 + 0.4 * Math.abs(Math.sin(t * 5 + i)))} fill={i % 2 ? LIME : "#FFE27A"} />)}
      </svg>
    </Card>
  );
};

// ---------- Counter (Jackie): the seasoned comic's advice, "GET RID OF IT" x1 -> x2 on an odometer.
const RID = { in: 83.95, hits: [84.2, 84.82], out: 86.6 };
const RidTag: React.FC = () => {
  const frame = useCurrentFrame();
  const n = RID.hits.filter((h) => frame >= f(h)).length;
  const last = RID.hits[Math.max(0, n - 1)];
  const roll = spring({ frame: frame - f(RID.hits[1]), fps: FPS, config: { damping: 12, stiffness: 220 } });
  const jolt = n > 0 && frame - f(last) < 8 ? Math.sin((frame - f(last)) * 2.4) * 6 * (1 - (frame - f(last)) / 8) : 0;
  return (
    <Card a={RID.in} b={RID.out} tag="PRO ADVICE" tilt={-1.5}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ position: "relative", background: PAPER, border: `5px solid ${INK}`, borderRadius: 22, padding: "8px 18px 2px", transform: `rotate(${jolt}deg)` }}>
          <div style={{ fontFamily: ANTON, fontSize: 46, lineHeight: "52px", color: INK }}>GET RID</div>
          <div style={{ fontFamily: ANTON, fontSize: 46, lineHeight: "52px", color: INK }}>OF IT!</div>
          <svg width={40} height={30} style={{ position: "absolute", left: 30, bottom: -28 }}>
            <path d="M 2 0 L 6 26 L 30 0" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M 5 -4 L 28 -4" stroke={PAPER} strokeWidth={8} />
          </svg>
        </div>
        <div>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 15, letterSpacing: 4, color: OFF, marginBottom: 6 }}>TIMES SAID</div>
          <div style={{ display: "flex", alignItems: "center", fontFamily: ANTON, fontSize: 84, lineHeight: "92px", color: INK, background: LIME, border: `5px solid ${INK}`, borderRadius: 14, padding: "0 14px", boxShadow: "0 6px 14px rgba(0,0,0,0.45)" }}>
            <span>X</span>
            <span style={{ display: "inline-block", height: 92, overflow: "hidden" }}>
              <span style={{ display: "flex", flexDirection: "column", transform: `translateY(${-92 * roll}px)` }}>
                <span>1</span>
                <span>2</span>
              </span>
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

// ---------- A little joke that grows into a full-blown bit (it blooms on "full-blown bit").
const SPROUT = { in: 89.25, grow: [90.5, 91.25] as [number, number], out: 93.0 };
const Sprout: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const g = interpolate(frame, [f(SPROUT.grow[0]), f(SPROUT.grow[1])], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const bloom = spring({ frame: frame - f(SPROUT.grow[1]), fps: FPS, config: { damping: 9, stiffness: 170 } });
  const big = frame >= f(SPROUT.grow[1]);
  const stem = 34 + 112 * g;
  const sway = Math.sin(t * 2.6) * 3;
  const leaf = (y: number, s: number, side: number) => (
    <path d={`M 0 ${-y} C ${side * 16 * s} ${-y - 26 * s} ${side * 50 * s} ${-y - 22 * s} ${side * 62 * s} ${-y - 8 * s} C ${side * 40 * s} ${-y + 8 * s} ${side * 14 * s} ${-y + 6 * s} 0 ${-y} Z`} fill={LIME} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
  );
  return (
    <Card a={SPROUT.in} b={SPROUT.out} tag={big ? "FULL-BLOWN BIT" : "JUST A LITTLE JOKE"} tilt={1.5}>
      <svg width={356} height={270} viewBox="-178 -250 356 270" style={{ overflow: "visible", display: "block" }}>
        <g transform={`rotate(${sway} 0 -30)`}>
          <path d={`M 0 -30 C -10 ${-30 - stem * 0.4} 10 ${-30 - stem * 0.7} 0 ${-30 - stem}`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
          <path d={`M 0 -30 C -10 ${-30 - stem * 0.4} 10 ${-30 - stem * 0.7} 0 ${-30 - stem}`} fill="none" stroke={LIME} strokeWidth={6} strokeLinecap="round" />
          <g transform="translate(0 -6)">{leaf(30, 0.75, -1)}{leaf(36, 0.75, 1)}</g>
          <g transform={`scale(${g})`} style={{ transformOrigin: "0px -30px" }}>{leaf(30 + stem * 0.45, 1.1, 1)}{leaf(30 + stem * 0.7, 1.0, -1)}</g>
          {/* the bloom: petals around a little microphone */}
          <g transform={`translate(0 ${-30 - stem}) scale(${0.15 + 0.85 * bloom}) rotate(${(1 - bloom) * -90 + t * 12})`}>
            {Array.from({ length: 10 }, (_, i) => (
              <ellipse key={i} cx={0} cy={-34} rx={15} ry={30} transform={`rotate(${i * 36})`} fill={i % 2 ? PURPLE : LIME} stroke={INK} strokeWidth={3.5} />
            ))}
            <circle r={20} fill="#b9bbc6" stroke={INK} strokeWidth={4} />
            <path d="M -14 -6 L 14 -6 M -16 4 L 16 4 M -6 -16 L -6 16 M 6 -16 L 6 16" stroke={INK} strokeOpacity={0.45} strokeWidth={2.5} />
          </g>
        </g>
        {big && [[-120, -190], [110, -210], [-90, -110], [130, -120], [0, -248]].map(([x, y], i) => (
          <Star4 key={i} x={x} y={y} r={12 * bloom * (0.5 + 0.5 * Math.abs(Math.sin(t * 6 + i)))} fill={i % 2 ? OFF : "#FFE27A"} />
        ))}
        {/* terracotta pot with the JOKE label */}
        <path d="M -66 -34 L 66 -34 L 66 -18 L -66 -18 Z" fill="#E07A4F" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -58 -18 L 58 -18 L 46 18 L -46 18 Z" fill="#C8643C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <rect x={-34} y={-12} width={68} height={24} rx={5} fill={PAPER} stroke={INK} strokeWidth={3} />
        <text x={0} y={8} textAnchor="middle" fontFamily={ANTON} fontSize={20} fill={INK} letterSpacing={2}>{big ? "BIT" : "JOKE"}</text>
      </svg>
    </Card>
  );
};

// ---------- Protesters across the bottom with the client's three rally signs (exact wording).
// They march in once "my choice" has landed (95.54), not over the line, and the signs go up on the laugh.
const RALLY = { in: 95.5, signs: 95.7, out: END };
const PEOPLE: { cx: number; sign?: string; w: number; h: number; fs: number; board: string; tilt: number; shirt: string; skin: string; hair: "afro" | "bob" | "beanie" | "bald" | "bun"; hairC: string; from: "left" | "right" | "up"; d: number; phase: number }[] = [
  { cx: 175, sign: "Joke Rights are Human Rights", w: 320, h: 240, fs: 50, board: OFF, tilt: -5, shirt: "#FF7A45", skin: "#8D5A3B", hair: "afro", hairC: "#1a1a1a", from: "left", d: 0, phase: 0 },
  { cx: 368, w: 0, h: 0, fs: 0, board: "", tilt: 0, shirt: "#3FB6A8", skin: "#F1C7A3", hair: "beanie", hairC: "#C8FF2E", from: "up", d: 0.25, phase: 1.2 },
  { cx: 545, sign: "My Joke My Choice", w: 350, h: 210, fs: 54, board: LIME, tilt: 3, shirt: "#8E5CFF", skin: "#D9A47A", hair: "bob", hairC: "#5a2d16", from: "up", d: 0.15, phase: 0.6 },
  { cx: 725, w: 0, h: 0, fs: 0, board: "", tilt: 0, shirt: "#F4F1EA", skin: "#6B4127", hair: "bald", hairC: "#000", from: "up", d: 0.35, phase: 2.0 },
  { cx: 905, sign: "If you can't trust me with a joke, how can you trust me with a bit?", w: 350, h: 290, fs: 35, board: OFF, tilt: -3, shirt: "#FFC83D", skin: "#F6D2B8", hair: "bun", hairC: "#c9c3b8", from: "right", d: 0.05, phase: 1.6 },
];
const Person: React.FC<{ p: (typeof PEOPLE)[number]; chant: number; holds: boolean }> = ({ p, chant, holds }) => {
  const mouth = 6 + 12 * chant;
  return (
    <svg width={240} height={330} viewBox="0 -130 240 330" style={{ overflow: "visible" }}>
      {holds ? (
        <>
          <path d="M 120 -130 L 120 60" stroke="#8b5a2b" strokeWidth={14} strokeLinecap="round" />
          <path d="M 48 170 Q 56 40 112 -6" stroke={INK} strokeWidth={30} strokeLinecap="round" fill="none" />
          <path d="M 48 170 Q 56 40 112 -6" stroke={p.skin} strokeWidth={22} strokeLinecap="round" fill="none" />
          <path d="M 196 170 Q 186 70 128 26" stroke={INK} strokeWidth={30} strokeLinecap="round" fill="none" />
          <path d="M 196 170 Q 186 70 128 26" stroke={p.skin} strokeWidth={22} strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          {/* a raised fist */}
          <path d="M 196 170 Q 214 60 200 -20" stroke={INK} strokeWidth={30} strokeLinecap="round" fill="none" />
          <path d="M 196 170 Q 214 60 200 -20" stroke={p.skin} strokeWidth={22} strokeLinecap="round" fill="none" />
          <rect x={182} y={-56} width={40} height={44} rx={14} fill={p.skin} stroke={INK} strokeWidth={5} />
        </>
      )}
      {/* shoulders */}
      <path d="M 6 210 Q 14 120 120 116 Q 226 120 234 210 Z" fill={p.shirt} stroke={INK} strokeWidth={6} />
      {/* head */}
      {p.hair === "afro" && <circle cx={120} cy={60} r={74} fill={p.hairC} stroke={INK} strokeWidth={5} />}
      {p.hair === "bob" && <path d="M 56 96 Q 50 0 120 2 Q 190 0 184 96 Z" fill={p.hairC} stroke={INK} strokeWidth={5} />}
      {p.hair === "bun" && <circle cx={120} cy={-2} r={24} fill={p.hairC} stroke={INK} strokeWidth={5} />}
      <circle cx={120} cy={70} r={54} fill={p.skin} stroke={INK} strokeWidth={6} />
      {p.hair === "beanie" && <path d="M 64 56 Q 70 4 120 4 Q 170 4 176 56 Z" fill={p.hairC} stroke={INK} strokeWidth={5} />}
      {p.hair === "bun" && <path d="M 68 58 Q 80 18 120 18 Q 160 18 172 58 Q 150 36 120 36 Q 90 36 68 58 Z" fill={p.hairC} stroke={INK} strokeWidth={4} />}
      {p.hair === "bald" && <path d="M 82 44 Q 92 34 104 40" stroke={OFF} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.6} />}
      {/* determined eyes, shouting mouth */}
      <path d="M 92 58 L 108 64 M 148 58 L 132 64" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <circle cx={102} cy={72} r={5} fill={INK} />
      <circle cx={138} cy={72} r={5} fill={INK} />
      <ellipse cx={120} cy={100} rx={14} ry={mouth} fill="#5a1620" stroke={INK} strokeWidth={4} />
    </svg>
  );
};

const Protest: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(RALLY.in) || frame >= f(RALLY.out)) return null;
  const t = frame / FPS;
  return (
    <>
      {/* soft shade so the crowd and signs read over the stage */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 560, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.55))", opacity: interpolate(frame, [f(RALLY.in), f(RALLY.in) + 10], [0, 1], clamp) }} />
      {PEOPLE.map((p, i) => {
        const at = RALLY.in + p.d;
        const k = interpolate(frame, [f(at), f(at) + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.2)) });
        const dx = p.from === "left" ? (1 - k) * -520 : p.from === "right" ? (1 - k) * 520 : 0;
        const dy = p.from === "up" ? (1 - k) * 520 : 0;
        const beat = Math.abs(Math.sin((t - RALLY.in) * Math.PI * 2.0 + p.phase));
        const bob = k >= 1 ? -beat * 18 : -Math.abs(Math.sin(t * 14)) * 10;
        // Signs shoot up into the air on the laugh, after "my choice".
        const raise = p.sign ? spring({ frame: frame - f(RALLY.signs + i * 0.05), fps: FPS, config: { damping: 11, stiffness: 180 } }) : 0;
        const lift = interpolate(raise, [0, 1], [70, 0]);
        const sway = Math.sin((t - RALLY.in) * 3.2 + p.phase) * 2.5;
        return (
          <div key={i} style={{ position: "absolute", left: p.cx - 120 + dx, top: 1600 + dy + bob, zIndex: p.sign ? 2 : 1 }}>
            {p.sign && (
              <div style={{ position: "absolute", left: 120 - p.w / 2, top: -p.h + 8 + lift, width: p.w, height: p.h, transform: `rotate(${p.tilt + sway}deg)`, transformOrigin: "50% 100%" }}>
                <div style={{ width: "100%", height: "100%", boxSizing: "border-box", background: p.board, border: `6px solid ${INK}`, borderRadius: 10, boxShadow: "0 10px 26px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "10px 14px", fontFamily: MARKER, fontSize: p.fs, lineHeight: 1.05, color: INK }}>
                  {p.sign}
                </div>
              </div>
            )}
            <div style={{ transform: p.sign ? undefined : "scale(0.9)", transformOrigin: "50% 100%" }}>
              <Person p={p} chant={beat} holds={!!p.sign} />
            </div>
          </div>
        );
      })}
    </>
  );
};

// Letters slam in one by one (used on the end card).
const Slam: React.FC<{ text: string; at: number; color: string }> = ({ text, at, color }) => {
  const frame = useCurrentFrame();
  return (
    <span style={{ display: "inline-flex" }}>
      {text.split("").map((ch, i) => {
        const k = spring({ frame: frame - at - i * 1.5, fps: FPS, config: { damping: 11, stiffness: 260 } });
        return <span key={i} style={{ display: "inline-block", color, opacity: Math.min(1, k * 2), transform: `translateY(${(1 - k) * -50}px) scale(${1.4 - 0.4 * k}) rotate(${(1 - k) * (i % 2 ? 10 : -10)}deg)`, whiteSpace: "pre" }}>{ch}</span>;
      })}
    </span>
  );
};

// ---------- End card on the blurred freeze (no AVE credit): Brenda centred behind it, the tagline
// in marker, her name slamming in letter by letter, a hand-drawn lime underline, the festival.
const END_CROP = { x0: 929, y0: 60, s: 1920 / 1320 }; // the wide crop, shifted so she sits centre
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const s0 = f(END);
  if (frame < s0) return null;
  const t = frame - s0;
  const o = interpolate(t, [0, 6], [0, 1], clamp);
  const tag = spring({ frame: t - 2, fps: FPS, config: { damping: 12, stiffness: 200 } });
  const draw = interpolate(t, [14, 24], [1, 0], { ...clamp, easing: ease });
  const sub = interpolate(t, [18, 26], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 45% at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0.15))" }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={{ fontFamily: MARKER, fontSize: 58, lineHeight: "70px", color: LIME, textShadow: SHADOW, opacity: tag, transform: `rotate(-3deg) scale(${0.7 + 0.3 * tag})`, marginBottom: 10 }}>My Joke My Choice</div>
        <div style={{ fontFamily: ANTON, fontSize: 158, lineHeight: "166px", letterSpacing: 2, textShadow: SHADOW, whiteSpace: "nowrap" }}>
          <Slam text="BRENDA PONTIFF" at={s0 + 5} color={OFF} />
        </div>
        <svg viewBox="0 0 400 30" style={{ width: 880, height: 40, overflow: "visible", marginTop: 4 }}>
          <path d={wave(396, 14, 6, 18)} pathLength={1} fill="none" stroke={LIME} strokeWidth={7} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} />
        </svg>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 30, letterSpacing: 7, color: OFF, marginTop: 24, textShadow: SHADOW, opacity: sub, transform: `translateY(${(1 - sub) * 16}px)` }}>
          LIVE AT THE <span style={{ color: LIME }}>ASHEVILLE COMEDY FESTIVAL</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(3)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

const Plate: React.FC<{ k: keyof typeof CROP; muted?: boolean; startFrom?: number }> = ({ k, muted, startFrom }) => {
  const c = CROP[k];
  return (
    <div style={{ position: "absolute", left: -c.x0 * c.s, top: -c.y0 * c.s, width: 2560 * c.s, height: 1440 * c.s }}>
      <OffthreadVideo src={staticFile(SRC)} muted={muted} startFrom={startFrom} style={{ width: "100%", height: "100%" }} volume={muted ? 0 : (fr) => interpolate(fr + (startFrom ?? 0), [f(AUDIO_OUT) - 18, f(AUDIO_OUT)], [1, 0], clamp)} />
    </div>
  );
};

const Shot: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = [...SHOTS].reverse().find((s) => frame >= f(s.from)) ?? SHOTS[0];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plate k={shot.k} />
    </AbsoluteFill>
  );
};

export const BrendaJoke: React.FC = () => {
  const frame = useCurrentFrame();
  const endBlur = interpolate(frame, [f(END), f(END) + 6], [0, 22], clamp);
  const endDim = interpolate(frame, [f(END), f(END) + 6], [1, 0.45], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} />
            <feDisplacementMap in="SourceGraphic" scale={5} />
          </filter>
        </defs>
      </svg>
      <Sequence durationInFrames={f(END)} layout="none">
        <Shot />
      </Sequence>
      {/* After END: the laugh keeps playing under a frozen, blurred wide frame. */}
      <Sequence from={f(END)} layout="none">
        <AbsoluteFill style={{ opacity: 0 }}>
          <Plate k="W" startFrom={f(END)} />
        </AbsoluteFill>
        <AbsoluteFill style={{ overflow: "hidden", filter: `blur(${endBlur}px) brightness(${endDim})`, transform: "scale(1.04)" }}>
          <Freeze frame={f(END) - 1}>
            <div style={{ position: "absolute", left: -END_CROP.x0 * END_CROP.s, top: -END_CROP.y0 * END_CROP.s, width: 2560 * END_CROP.s, height: 1440 * END_CROP.s }}>
              <OffthreadVideo src={staticFile(SRC)} muted style={{ width: "100%", height: "100%" }} />
            </div>
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      {/* Light shade behind the caption block and the hook so the type reads on the curtain. */}
      <div style={{ position: "absolute", top: 560, width: "100%", height: 560, background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(0,0,0,0.42), rgba(0,0,0,0))", opacity: interpolate(frame, [f(END), f(END) + 6], [1, 0], clamp) }} />
      <Hook />
      <Route />
      <Birds />
      <Receipt />
      <Fairy />
      <Salt />
      <RidTag />
      <Sprout />
      <Protest />
      {CAPTIONS.map((c, i) => <Caption key={i} cap={c} />)}
      <EndCard />
      {/* SFX from the library on every graphic, short and soft under her voice, and never on a
          punchline or key word (each cue checked against the word timings). Louder hits only in laughs. */}
      <Sfx at={0.05} file="saas-ui-sfx/01-phone-typing.wav" volume={0.05} />
      <Sfx at={0.42} file="typography-sfx/04-blur-up.wav" volume={0.06} />
      <Sfx at={ROUTE.in} file="typography-sfx/04-blur-up.wav" volume={0.06} />
      <Sfx at={ROUTE.drive[1]} file="saas-ui-sfx/04-click-08.wav" volume={0.07} />
      <Sfx at={BIRDS.in} file="premium-sfx/03-depth-whoosh-hit.wav" volume={0.08} />
      <Sfx at={BIRDS.vein + 0.08} file="meme-sfx/08-cartoon-pop.wav" volume={0.14} />
      <Sfx at={BIRDS.swear} file="meme-sfx/04-bamboo-hit.wav" volume={0.16} />
      <Sfx at={BIRDS.off - 0.1} file="trending-sfx/06-deep-whoosh.wav" volume={0.07} />
      <Sfx at={RECEIPT.in - 0.05} file="saas-ui-sfx/01-phone-typing.wav" volume={0.05} />
      {ITEMS.slice(1, 4).map((it, i) => <Sfx key={i} at={it.at} file="saas-ui-sfx/05-click-09-10.wav" volume={0.045} />)}
      <Sfx at={RECEIPT.stamp + 0.05} file="premium-sfx/06-bass-hit.wav" volume={0.12} />
      <Sfx at={FAIRY.in} file="trending-sfx/05-sparkle.wav" volume={0.06} />
      <Sfx at={FAIRY.tap} file="trending-sfx/05-sparkle.wav" volume={0.2} />
      <Sfx at={FAIRY.tap + 0.3} file="typography-sfx/03-bouncy.wav" volume={0.12} />
      <Sfx at={FAIRY.exit + 0.05} file="trending-sfx/06-deep-whoosh.wav" volume={0.06} />
      <Sfx at={SALT.in} file="typography-sfx/02-pop.wav" volume={0.06} />
      <Sfx at={SALT.in + 0.4} file="saas-ui-sfx/01-phone-typing.wav" volume={0.04} />
      <Sfx at={RID.in} file="typography-sfx/04-blur-up.wav" volume={0.05} />
      {[84.74, 85.38].map((h, i) => <Sfx key={i} at={h} file="saas-ui-sfx/07-click-digital-2.wav" volume={0.06} />)}
      <Sfx at={SPROUT.in} file="typography-sfx/02-pop.wav" volume={0.05} />
      <Sfx at={90.55} file="ui-saas-sfx-2/03-ui-03.wav" volume={0.05} />
      <Sfx at={92.15} file="typography-sfx/03-bouncy.wav" volume={0.1} />
      <Sfx at={RALLY.in} file="motion-sfx/05-motion-05.wav" volume={0.07} />
      <Sfx at={RALLY.signs} file="typography-sfx/02-pop.wav" volume={0.12} />
      <Sfx at={END} file="trending-sfx/06-deep-whoosh.wav" volume={0.16} />
    </AbsoluteFill>
  );
};

// Shared with the bonus clip (BrendaBonus.tsx).
export const BrendaKit = { Caption, CapLine, CapTheme, Slam, wave, LIME, OFF, INK, SHADOW, ANTON, MONT, INTER, MARKER, FPS };

export const BrendaJokeComposition: React.FC = () => (
  <Composition id="BrendaJoke" component={BrendaJoke} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);
