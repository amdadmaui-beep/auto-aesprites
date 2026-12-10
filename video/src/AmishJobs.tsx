// Spec sample for Amish Patel: "They're stealing our jobs" from his Brampton set (opening for Iliza
// Schlesinger, youtu.be/MzudmUG-LSo), 9:16, 60 fps. Jackie-style Anton caps with a violet accent, plus a
// running "coffee-shop receipt" gag as the motion graphics (order #1 -> order #2 -> STOLEN -> auntie's
// resume -> end-card receipt stamped HIRED) and two Ontario highway signs (410 BRAMPTON / 400 BARRIE).
// Locked crops (no face chasing), no grade, graphics never over his face.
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
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";
import { loadFont as loadCourier } from "@remotion/google-fonts/CourierPrime";
import data from "./amish/captions.json";
import stab from "./amish/stab.json";

const { fontFamily: ANTON } = loadAnton();
const { fontFamily: OUTFIT } = loadOutfit("normal", { weights: ["600", "800"], subsets: ["latin"] });
const { fontFamily: MONO } = loadCourier("normal", { weights: ["400", "700"], subsets: ["latin"] });

type Word = { w: string; t: number; e: number };
type Line = { kind: "small" | "big" | "lime" | "punch" | "dim"; text: string; t: number; words: Word[] };
type Cap = { t0: number; t1: number; lines: Line[]; text: string };
const CAPTIONS = data.captions as Cap[];

const FPS = 60;
const f = (s: number) => Math.round(s * FPS);
const ACC = "#B48CFF";
const OFF = "#F4F1EA";
const PAPER = "#F6F2E8";
const INK = "#2a2622";
const SHADOW = "0 3px 6px rgba(0,0,0,0.55), 0 6px 22px rgba(0,0,0,0.65)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);

// public/amish/jobs_cut.mp4 (1280x704, 23.976 fps) = source 5:00.90-5:13.15 + 5:22.04-6:16.20
// (crowd chat about Brampton cut out at clip 12.25, hidden by a W -> M shot change).
const SRC = "amish/jobs_cut.mp4";
const SW = 1280;
const SH = 704;
const HOOK_END = 3.0;
const END = 64.6; // end card in; the laugh keeps fading under it
const AUDIO_OUT = 66.3;
const DURATION = f(67.6);

// ---------- Crops (source px). h = crop height, width = h * 9/16. Face sits ~20-25 % from the top.
type Crop = { cx: number; y0: number; h: number };
const W = (cx: number): Crop => ({ cx, y0: 12, h: 680 }); // near full height (12 px spare for stabilising)
const M = (cx: number): Crop => ({ cx, y0: 20, h: 500 }); // waist up
const M2 = (cx: number): Crop => ({ cx, y0: 32, h: 430 }); // chest up (punchline)

// The camera zooms out between clip 54.6 and 58.0 (screen width 958 -> 471 px). Measured screen
// left edge / width / bottom edge, used to keep the crop locked to the stage while it zooms.
const ZT = [54.6, 54.85, 55.1, 55.35, 55.6, 55.85, 56.1, 56.35, 56.6, 56.85, 57.1, 57.35, 57.6, 57.85, 58.1];
const ZL = [184, 201, 231, 258, 280, 302, 329, 347, 373, 389, 406, 422, 439, 451, 458];
const ZW = [958, 924, 870, 829, 778, 739, 696, 663, 627, 596, 565, 538, 508, 484, 471];
const ZB = [472, 466, 457, 446, 441, 439, 424, 415, 411, 397, 385, 382, 377, 359, 346];
const zoomCrop = (t: number): Crop => {
  const xl = interpolate(t, ZT, ZL, clamp);
  const w = interpolate(t, ZT, ZW, clamp);
  const yb = interpolate(t, ZT, ZB, clamp);
  const s = w / 958;
  const p = (958 - w) / (958 - 471); // zoom progress 0..1
  // Pre-zoom M crop (centre 830, 270), carried with the camera; the crop eases from 500 px to 400 px
  // high (no more: the source is only 720p), so he pulls back a little instead of halving.
  const h = Math.max(500 * s, interpolate(p, [0, 1], [500, 400]));
  const cx = xl + (830 - 183) * s;
  const cy = yb - (473 - 270) * s + 58 * p; // + measured drift: his face settles at y~193 after the zoom
  return { cx, y0: cy - h / 2 + (h - 500 * s) * 0.0, h };
};
const POST_M: Crop = { cx: 780, y0: 97, h: 400 }; // after the zoom (face ~ (780, 193))
const POST_W: Crop = { cx: 780, y0: 59, h: 560 }; // the closing laugh, whole stage

type Shot = { from: number; c: Crop | ((t: number) => Crop) };
const SHOTS: Shot[] = [
  { from: 0, c: W(840) }, // hook: "But now I feel like the hick"
  { from: 5.0, c: M(850) }, // "and I think, what are these people doing here?"
  { from: 9.2, c: W(855) }, // "Now I'm like a hick. I'll go back to Brampton."
  { from: 12.25, c: M(860) }, // (source cut) "And I'll go back home ... Tim Hortons"
  { from: 24.75, c: W(860) }, // laugh after "feels right to me"
  { from: 26.95, c: M(862) }, // "It's just what I'm used to ... 22-year-old white girl"
  { from: 40.2, c: M2(875) }, // "And I was like, God damn it, they're stealing our jobs"
  { from: 43.25, c: W(866) }, // the big laugh
  { from: 46.85, c: M(808) }, // "Where the hell's my aunt gonna work? Coffee Time?"
  { from: 50.8, c: W(840) }, // laugh
  { from: 52.85, c: (t) => (t < 58.1 ? (t < ZT[0] ? M(830) : zoomCrop(t)) : POST_M) }, // Starbucks -> Barrie (camera zooms out)
  { from: 62.75, c: POST_W }, // the closing laugh
];

// Handheld-camera shake (src/amish/stab.py): per source frame, the fast jitter of the stage in source px.
// Each crop moves with it, so the stage holds still; slow camera moves stay.
const SRC_FPS = stab.fps;
const shakeAt = (frame: number) => {
  const i = Math.min(stab.x.length - 1, Math.floor((frame / FPS) * SRC_FPS + 1e-6));
  return { jx: stab.x[i] ?? 0, jy: stab.y[i] ?? 0 };
};

const fit = (c: Crop, jx = 0, jy = 0) => {
  const cw = (c.h * 9) / 16;
  const x0 = Math.min(SW - cw, Math.max(0, c.cx - cw / 2 + jx));
  const y0 = Math.min(SH - c.h, Math.max(0, c.y0 + jy));
  return { x0, y0, s: 1920 / c.h };
};

const Plate: React.FC<{ c: Crop; muted?: boolean; startFrom?: number; jx?: number; jy?: number }> = ({ c, muted, startFrom, jx, jy }) => {
  const { x0, y0, s } = fit(c, jx, jy);
  return (
    <div style={{ position: "absolute", left: -x0 * s, top: -y0 * s, width: SW * s, height: SH * s }}>
      <OffthreadVideo
        src={staticFile(SRC)}
        muted={muted}
        startFrom={startFrom}
        style={{ width: "100%", height: "100%" }}
        volume={muted ? 0 : (fr) => interpolate(fr + (startFrom ?? 0), [f(END) + 30, f(AUDIO_OUT)], [1, 0], clamp)}
      />
    </div>
  );
};

const shotAt = (frame: number) => [...SHOTS].reverse().find((s) => frame >= f(s.from)) ?? SHOTS[0];
const cropAt = (frame: number) => {
  const sh = shotAt(frame);
  return typeof sh.c === "function" ? sh.c(frame / FPS) : sh.c;
};

const ShotLayer: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plate c={cropAt(frame)} {...shakeAt(frame)} />
    </AbsoluteFill>
  );
};

// ---------- Captions: Anton caps, words land as they are said.
const TEXT_W = 960;
const BLOCK = { top: 930, height: 430 }; // centred ~y1145, under his face in every shot
// Anton caps run about 0.47 em per character.
const capSize = (n: number, max: number) => Math.min(max, Math.floor(TEXT_W / (0.47 * n)));

const WordSpan: React.FC<{ text: string; word: Word; color: string; slam: boolean }> = ({ text, word, color, slam }) => {
  const frame = useCurrentFrame();
  const at = f(word.t);
  const o = frame >= at - 1 ? 1 : 0; // a word is either not said yet or fully solid
  const blur = 0;
  const y = slam ? 0 : interpolate(frame, [at - 2, at + 8], [16, 0], { ...clamp, easing: ease });
  const s = slam ? interpolate(frame, [at - 2, at + 8], [1.25, 1], { ...clamp, easing: ease }) : 1;
  return (
    <span style={{ display: "inline-block", color, opacity: o, filter: `blur(${blur}px)`, transform: `translateY(${y}px) scale(${s})`, marginRight: "0.22em" }}>
      {text}
    </span>
  );
};

const lineStyle = (size: number, lh = 1.06): React.CSSProperties => ({
  fontFamily: ANTON,
  fontSize: size,
  lineHeight: `${Math.round(size * lh)}px`,
  letterSpacing: 0.5,
  textShadow: SHADOW,
  whiteSpace: "nowrap",
  marginRight: "-0.22em",
});

const wave = (w: number, y: number, amp: number, step: number) => {
  let d = `M 2 ${y} Q ${2 + step / 2} ${y - amp} ${2 + step} ${y}`;
  for (let x = 2 + step * 2; x <= w; x += step) d += ` T ${x} ${y}`;
  return d;
};

const Punch: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const last = f(line.words[line.words.length - 1].e);
  const size = capSize(line.text.length, 150);

  if (line.text === "STEALING OUR JOBS.") {
    // Word-by-word slam, each word kicks the line with a short shake.
    const hits = line.words.map((w) => f(w.t));
    const since = Math.min(...hits.map((h) => (frame >= h ? frame - h : 999)));
    const amp = since < 10 ? (10 - since) * 1.6 : 0;
    const dx = Math.sin(frame * 2.7) * amp;
    const dy = Math.cos(frame * 3.3) * amp * 0.6;
    const sz = 168;
    return (
      <div style={{ transform: `translate(${dx}px, ${dy}px)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ ...lineStyle(sz, 0.98), marginRight: 0 }}>
          <WordSpan text={line.words[0].w} word={line.words[0]} color={OFF} slam />
        </div>
        <div style={lineStyle(sz, 0.98)}>
          {line.words.slice(1).map((w, i) => <WordSpan key={i} text={w.w} word={w} color={ACC} slam />)}
        </div>
      </div>
    );
  }

  if (line.text === "BUTTERING THAT BAGEL.") {
    // Big violet line, a butter-knife swipe (wavy stroke) spreads under it after the last word.
    const k = interpolate(frame, [last, last + 16], [0, 1], { ...clamp, easing: ease });
    return (
      <div style={{ position: "relative", ...lineStyle(size), paddingBottom: 16 }}>
        {line.words.map((w, i) => <WordSpan key={i} text={w.w} word={w} color={ACC} slam />)}
        <svg viewBox="0 0 200 30" preserveAspectRatio="none" style={{ position: "absolute", left: 0, width: "calc(100% - 0.22em)", bottom: -10, height: 26, overflow: "visible", clipPath: `inset(-40% ${100 - k * 100}% -40% -2%)` }}>
          <path d={wave(198, 14, 6, 16)} fill="none" stroke="#FFE7A3" strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    );
  }

  // GO BACK TO BARRIE.: "GO BACK TO" small white, BARRIE. huge violet with a marker ring drawing round it.
  const [w0, w1, w2, w3] = line.words;
  const draw = interpolate(frame, [last + 2, last + 20], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const big = 200;
  const cw = 640;
  const ch = 250;
  const P = (x: number, y: number) => `${((x * cw) / 100).toFixed(1)} ${((y * ch) / 100).toFixed(1)}`;
  const ring = `M ${P(14, 18)} C ${P(36, -4)} ${P(90, -2)} ${P(99, 34)} C ${P(106, 74)} ${P(62, 104)} ${P(22, 94)} C ${P(-2, 86)} ${P(-6, 40)} ${P(9, 20)} C ${P(22, 6)} ${P(46, 2)} ${P(68, 6)}`;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={lineStyle(96)}>
        {[w0, w1, w2].map((w, i) => <WordSpan key={i} text={w.w} word={w} color={OFF} slam={false} />)}
      </div>
      <div style={{ position: "relative", width: cw, height: ch, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ ...lineStyle(big, 1), marginRight: 0 }}>
          <WordSpan text={w3.w} word={w3} color={ACC} slam />
        </div>
        <svg width={cw} height={ch} viewBox={`0 0 ${cw} ${ch}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <path d={ring} pathLength={1} strokeDasharray="1" strokeDashoffset={draw} fill="none" stroke={OFF} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

const CapLine: React.FC<{ line: Line }> = ({ line }) => {
  if (line.kind === "punch") return <Punch line={line} />;
  const n = line.text.length;
  if (line.kind === "small" || line.kind === "dim") {
    const size = capSize(n, 84);
    const dim = line.kind === "dim";
    return (
      <div style={{ ...lineStyle(size, 1.12) }}>
        {line.words.map((w, i) => <WordSpan key={i} text={w.w} word={w} color={dim ? "#E8E2F7" : OFF} slam={false} />)}
      </div>
    );
  }
  const size = capSize(n, 140);
  const key = line.kind === "lime";
  return (
    <div style={lineStyle(size)}>
      {line.words.map((w, i) => <WordSpan key={i} text={w.w} word={w} color={key ? ACC : OFF} slam />)}
    </div>
  );
};

const Caption: React.FC<{ cap: Cap }> = ({ cap }) => {
  const frame = useCurrentFrame();
  const from = f(cap.t0) - 2;
  const to = f(cap.t1);
  if (frame < from || frame >= to) return null;
  const out = interpolate(frame, [to - 2, to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: BLOCK.top, height: BLOCK.height, width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", opacity: out }}>
      {cap.lines.map((l, i) => <CapLine key={i} line={l} />)}
    </div>
  );
};

// ---------- Hook: centred, in the middle of the frame between his face and the captions.
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= f(HOOK_END)) return null;
  const kicker = "AMISH PATEL · BRAMPTON'S OWN";
  const typed = Math.floor(interpolate(frame, [3, 40], [0, kicker.length], clamp));
  const a = spring({ frame: frame - 14, fps: FPS, config: { damping: 14, stiffness: 200 } });
  const b = spring({ frame: frame - 26, fps: FPS, config: { damping: 12, stiffness: 220 } });
  const out = interpolate(frame, [f(HOOK_END) - 10, f(HOOK_END)], [1, 0], clamp);
  const cursor = typed < kicker.length || Math.floor(frame / 12) % 2 === 0;
  return (
    <div style={{ position: "absolute", top: 560, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", opacity: out }}>
      <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 30, letterSpacing: 7, color: OFF, textShadow: SHADOW, height: 42 }}>
        {kicker.slice(0, typed)}
        {cursor ? <span style={{ display: "inline-block", width: 12, height: 26, background: ACC, marginLeft: 6, verticalAlign: -3 }} /> : null}
      </div>
      <div style={{ fontFamily: ANTON, fontSize: 128, lineHeight: "132px", color: OFF, textShadow: SHADOW, opacity: a, transform: `scale(${1.2 - 0.2 * a})`, marginTop: 8 }}>NOW I'M</div>
      <div style={{ fontFamily: ANTON, fontSize: 176, lineHeight: "178px", color: ACC, textShadow: SHADOW, opacity: b, transform: `scale(${1.25 - 0.25 * b}) rotate(${(1 - b) * -4}deg)` }}>THE HICK.</div>
    </div>
  );
};

// ---------- Ontario highway sign: King's-Highway-style shield + destination, slides in beside his shoulder.
const HwySign: React.FC<{ at: number; until: number; route: string; dest: string; dir: string }> = ({ at, until, route, dest, dir }) => {
  const frame = useCurrentFrame();
  if (frame < f(at) || frame >= f(until)) return null;
  const s = spring({ frame: frame - f(at), fps: FPS, config: { damping: 13, stiffness: 180 } });
  const out = interpolate(frame, [f(until) - 10, f(until)], [1, 0], clamp);
  const sway = Math.sin((frame - f(at)) / 14) * 0.8;
  return (
    <div style={{ position: "absolute", right: 46, top: 690, opacity: Math.min(1, s * 1.5) * out, transform: `translateX(${(1 - s) * 160}px) rotate(${2 + sway}deg)`, transformOrigin: "top center" }}>
      {/* the post */}
      <div style={{ position: "absolute", left: "50%", top: 150, width: 12, height: 120, marginLeft: -6, background: "linear-gradient(90deg,#7d7d7d,#c9c9c9,#7d7d7d)" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 18, background: "#16301f", border: `4px solid ${OFF}`, borderRadius: 12, padding: "14px 22px 14px 16px", boxShadow: "0 10px 26px rgba(0,0,0,0.55), inset 0 0 0 3px #16301f, inset 0 0 0 5px rgba(244,241,234,0.35)" }}>
        <svg width={86} height={98} viewBox="0 0 86 98">
          <path d="M3 14 L22 2 L43 12 L64 2 L83 14 L83 56 Q83 80 43 96 Q3 80 3 56 Z" fill={OFF} stroke="#16301f" strokeWidth={3} />
          <path d="M18 18 L30 13 L43 19 L56 13 L68 18" fill="none" stroke="#16301f" strokeWidth={3} strokeLinecap="round" />
          <text x={43} y={66} textAnchor="middle" fontFamily={ANTON} fontSize={34} fill="#16301f">{route}</text>
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: ACC }}>{dir}</span>
          <span style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 50, lineHeight: "54px", letterSpacing: 2, color: OFF }}>{dest}</span>
        </div>
      </div>
    </div>
  );
};

// ---------- Starbucks coffee cup (user's request): white paper cup, kraft sleeve, green badge with the
// name in plain type. Not the real siren logo (trademark; could get his post flagged).
const CoffeeCup: React.FC<{ at: number; until: number }> = ({ at, until }) => {
  const frame = useCurrentFrame();
  if (frame < f(at) || frame >= f(until)) return null;
  const t = frame - f(at);
  const s = spring({ frame: t, fps: FPS, config: { damping: 10, stiffness: 210 } });
  const out = interpolate(frame, [f(until) - 10, f(until)], [1, 0], clamp);
  const wob = Math.sin(t / 9) * 2.5 * Math.exp(-t / 50);
  const steam = (k: number) => Math.sin(t / 10 + k * 2) * 6;
  const GREEN = "#00704A";
  return (
    <div style={{ position: "absolute", right: 70, top: 600, opacity: Math.min(1, s * 1.6) * out, transform: `scale(${0.4 + 0.6 * s}) rotate(${8 + wob}deg)`, transformOrigin: "50% 100%", filter: "drop-shadow(0 14px 22px rgba(0,0,0,0.55))" }}>
      <svg width={250} height={360} viewBox="0 0 250 360">
        {[70, 125, 180].map((x, k) => (
          <path key={k} d={`M ${x} 70 C ${x + steam(k)} 50 ${x - steam(k)} 30 ${x + steam(k) * 0.5} 6`} fill="none" stroke={OFF} strokeOpacity={0.4 + 0.15 * Math.sin(t / 7 + k)} strokeWidth={5} strokeLinecap="round" strokeDasharray="14 10" strokeDashoffset={-t * 0.8} />
        ))}
        {/* lid */}
        <path d="M 30 92 L 220 92 L 214 74 Q 125 60 36 74 Z" fill="#F2F0EA" stroke="#C9C4B8" strokeWidth={3} />
        <rect x={22} y={90} width={206} height={20} rx={6} fill="#FBFAF7" stroke="#C9C4B8" strokeWidth={3} />
        {/* cup body */}
        <path d="M 34 110 L 216 110 L 196 352 Q 125 360 54 352 Z" fill="#FBFAF7" stroke="#C9C4B8" strokeWidth={3} />
        {/* kraft sleeve */}
        <path d="M 44 190 L 206 190 L 198 290 L 52 290 Z" fill="#B9925B" />
        <path d="M 44 190 L 206 190 L 205 200 L 45 200 Z M 52 280 L 198 280 L 198 290 L 52 290 Z" fill="#9C7744" />
        {/* green badge with the name */}
        <circle cx={125} cy={240} r={56} fill={GREEN} stroke={OFF} strokeWidth={5} />
        <circle cx={125} cy={240} r={40} fill="none" stroke={OFF} strokeWidth={2} strokeOpacity={0.7} />
        <defs>
          <path id="sbTop" d="M 79 240 A 46 46 0 0 1 171 240" />
          <path id="sbBot" d="M 81 244 A 44 44 0 0 0 169 244" />
        </defs>
        <text fontFamily={OUTFIT} fontWeight={800} fontSize={15} letterSpacing={2} fill={OFF}>
          <textPath href="#sbTop" startOffset="50%" textAnchor="middle">STARBUCKS</textPath>
        </text>
        <text fontFamily={OUTFIT} fontWeight={800} fontSize={14} letterSpacing={3} fill={OFF}>
          <textPath href="#sbBot" startOffset="50%" textAnchor="middle" dominantBaseline="hanging">COFFEE</textPath>
        </text>
        <path d="M 125 222 L 130 235 L 144 235 L 133 243 L 137 257 L 125 249 L 113 257 L 117 243 L 106 235 L 120 235 Z" fill={OFF} />
      </svg>
      {/* "NOT HIRING" tag hangs off the cup when he says "not gonna hire her" */}
      <div style={{ position: "absolute", left: -40, bottom: 34, fontFamily: ANTON, fontSize: 40, color: ACC, border: `5px solid ${ACC}`, borderRadius: 8, padding: "0 12px", background: "rgba(12,10,18,0.55)", transform: `rotate(-12deg) scale(${interpolate(frame, [f(53.85), f(53.85) + 6], [1.8, 1], { ...clamp, easing: Easing.in(Easing.quad) })})`, opacity: interpolate(frame, [f(53.85), f(53.85) + 3], [0, 1], clamp) }}>
        NOT HIRING
      </div>
    </div>
  );
};

// ---------- Coffee-shop receipt: thermal paper, torn bottom edge, typewriter text, rises in from below.
type Row = { l: string; r: string; at: number; strike?: number };
const Receipt: React.FC<{ at: number; until: number; title: string; rows: Row[]; side: "left" | "right"; tilt: number; width?: number; children?: React.ReactNode }> = ({ at, until, title, rows, side, tilt, width = 430, children }) => {
  const frame = useCurrentFrame();
  if (frame < f(at) || frame >= f(until)) return null;
  const s = spring({ frame: frame - f(at), fps: FPS, config: { damping: 15, stiffness: 170 } });
  const out = interpolate(frame, [f(until) - 10, f(until)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", [side]: 56, top: 1420, width, opacity: Math.min(1, s * 2) * out, transform: `translateY(${(1 - s) * 260}px) rotate(${tilt * s}deg)` }}>
      <div
        style={{
          background: `linear-gradient(180deg, ${PAPER} 0%, #EFE9DA 100%)`,
          color: INK,
          padding: "16px 20px 26px",
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 30,
          lineHeight: "40px",
          boxShadow: "0 14px 30px rgba(0,0,0,0.55)",
          WebkitMaskImage: "linear-gradient(#000,#000), conic-gradient(from 135deg at 50% 0, #000 90deg, transparent 0)",
          WebkitMaskSize: "100% calc(100% - 12px), 22px 12px",
          WebkitMaskPosition: "top, bottom",
          WebkitMaskRepeat: "no-repeat, repeat-x",
        }}
      >
        <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 26, letterSpacing: 2, textAlign: "center", whiteSpace: "nowrap", borderBottom: "2px dashed #8a847a", paddingBottom: 6, marginBottom: 8 }}>{title}</div>
        {rows.map((r, i) => {
          const o = interpolate(frame, [f(r.at), f(r.at) + 4], [0, 1], clamp);
          const typedL = Math.floor(interpolate(frame, [f(r.at), f(r.at) + 14], [0, r.l.length], clamp));
          const k = r.strike !== undefined ? interpolate(frame, [f(r.strike), f(r.strike) + 8], [0, 1], { ...clamp, easing: ease }) : 0;
          return (
            <div key={i} style={{ position: "relative", display: "flex", justifyContent: "space-between", gap: 12, opacity: o, color: k > 0.5 ? "#8a847a" : INK }}>
              <span>{r.l.slice(0, typedL)}</span>
              <span>{typedL >= r.l.length ? r.r : ""}</span>
              {k > 0 ? <div style={{ position: "absolute", left: -4, top: "52%", height: 4, width: `calc(${k * 100}% + 8px)`, background: ACC, borderRadius: 2 }} /> : null}
            </div>
          );
        })}
      </div>
      {children}
    </div>
  );
};

// Violet rubber-ink stamp that slams onto a receipt.
const Stamp: React.FC<{ at: number; text: string; size?: number; style?: React.CSSProperties }> = ({ at, text, size = 64, style }) => {
  const frame = useCurrentFrame();
  if (frame < f(at)) return null;
  const s = interpolate(frame, [f(at), f(at) + 6], [1.9, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const o = interpolate(frame, [f(at), f(at) + 3], [0, 0.94], clamp);
  return (
    <div style={{ position: "absolute", fontFamily: ANTON, fontSize: size, lineHeight: `${size * 1.1}px`, color: ACC, border: `6px solid ${ACC}`, borderRadius: 8, padding: "0 16px", letterSpacing: 2, opacity: o, transform: `rotate(-12deg) scale(${s})`, mixBlendMode: "multiply", ...style }}>
      {text}
    </div>
  );
};

// ---------- End card: blurred freeze, a last receipt prints up into the centre, then HIRED lands on it.
const EndReceipt: React.FC = () => {
  const frame = useCurrentFrame();
  const s0 = f(END);
  if (frame < s0) return null;
  const t = frame - s0;
  const o = interpolate(t, [0, 10], [0, 1], clamp);
  const rise = spring({ frame: t - 4, fps: FPS, config: { damping: 16, stiffness: 120 } });
  const row = (i: number) => interpolate(t, [24 + i * 9, 30 + i * 9], [0, 1], clamp);
  const hired = f(1.55);
  const st = interpolate(t, [hired, hired + 7], [2.1, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const so = interpolate(t, [hired, hired + 3], [0, 0.95], clamp);
  const kick = t >= hired && t < hired + 10 ? Math.sin(t * 3.1) * (hired + 10 - t) * 1.2 : 0;
  const ROWS: [string, string][] = [
    ["1 AMISH PATEL", "COMEDIAN"],
    ["1 DIRTBALLS", "FIBE TV1"],
    ["+ DIRTBALLS TOUR", "LIVE"],
  ];
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 50%, rgba(8,6,14,0.62), rgba(8,6,14,0.3))" }} />
      <div style={{ position: "absolute", left: 140, width: 800, top: 520, transform: `translate(${kick}px, ${(1 - rise) * 1100}px) rotate(${-2.5 + (1 - rise) * 4}deg)` }}>
        <div
          style={{
            background: `linear-gradient(180deg, ${PAPER} 0%, #ECE5D3 100%)`,
            color: INK,
            padding: "34px 46px 60px",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: 40,
            lineHeight: "60px",
            boxShadow: "0 30px 60px rgba(0,0,0,0.6)",
            WebkitMaskImage: "linear-gradient(#000,#000), conic-gradient(from 135deg at 50% 0, #000 90deg, transparent 0), conic-gradient(from -45deg at 50% 100%, #000 90deg, transparent 0)",
            WebkitMaskSize: "100% calc(100% - 36px), 34px 18px, 34px 18px",
            WebkitMaskPosition: "50% 18px, bottom, top",
            WebkitMaskRepeat: "no-repeat, repeat-x, repeat-x",
          }}
        >
          <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 34, letterSpacing: 6, textAlign: "center" }}>BRAMPTON'S OWN</div>
          <div style={{ fontFamily: MONO, fontSize: 28, textAlign: "center", opacity: 0.7, borderBottom: "3px dashed #8a847a", paddingBottom: 12, marginBottom: 14 }}>ORDER #3 · DANFORTH MUSIC HALL</div>
          {ROWS.map(([l, r], i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", opacity: row(i), transform: `translateY(${(1 - row(i)) * 8}px)` }}>
              <span>{l}</span>
              <span>{r}</span>
            </div>
          ))}
          <div style={{ borderTop: "3px dashed #8a847a", marginTop: 16, paddingTop: 18, textAlign: "center", opacity: row(3) }}>
            <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 26, letterSpacing: 6, opacity: 0.65 }}>FOLLOW</div>
            <div style={{ fontFamily: ANTON, fontSize: 104, lineHeight: "116px", letterSpacing: 1, color: "#16121f" }}>@FADETOBROWN</div>
          </div>
          <div style={{ textAlign: "center", fontSize: 28, opacity: 0.75 * row(4), marginTop: 6 }}>THANK YOU · COME AGAIN</div>
        </div>
        <div style={{ position: "absolute", right: -50, top: -86, fontFamily: ANTON, fontSize: 112, lineHeight: "122px", color: ACC, border: `9px solid ${ACC}`, borderRadius: 12, padding: "0 26px", letterSpacing: 4, opacity: so, transform: `rotate(-14deg) scale(${st})`, mixBlendMode: "multiply" }}>HIRED</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Ending B: coffee-shop staff name badge (callback to the jobs joke). Swings in on a violet
// lanyard, then a gold EMPLOYEE OF THE MONTH sticker slaps on.
const EndBadge: React.FC = () => {
  const frame = useCurrentFrame();
  const s0 = f(END);
  if (frame < s0) return null;
  const t = frame - s0;
  const o = interpolate(t, [0, 10], [0, 1], clamp);
  const drop = spring({ frame: t - 4, fps: FPS, config: { damping: 9, stiffness: 110 } });
  const swing = (t > 4 ? 9 * Math.cos((t - 4) / 7) * Math.exp(-(t - 4) / 26) : 9) + Math.sin(t / 22) * 0.6;
  const line = (i: number) => interpolate(t, [26 + i * 8, 34 + i * 8], [0, 1], { ...clamp, easing: ease });
  const st = f(1.5);
  const sk = interpolate(t, [st, st + 7], [2.2, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const so = interpolate(t, [st, st + 3], [0, 1], clamp);
  const GOLD = "#F2C14E";
  const top = 560 - (1 - drop) * 900;
  const star = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2;
    const r = i % 2 ? 104 : 115;
    return `${i ? "L" : "M"} ${(115 + r * Math.cos(a)).toFixed(1)} ${(115 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ") + " Z";
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 50%, rgba(8,6,14,0.6), rgba(8,6,14,0.28))" }} />
      <div style={{ position: "absolute", left: 120, width: 840, top, transformOrigin: "50% -600px", transform: `rotate(${swing * 0.25}deg)` }}>
        {/* lanyard */}
        <div style={{ position: "absolute", left: 420 - 9, top: -620, width: 18, height: 590, background: `linear-gradient(90deg, #4b2f86, ${ACC}, #4b2f86)` }} />
        <div style={{ position: "absolute", left: 420 - 40, top: -46, width: 80, height: 60, borderRadius: 12, background: "linear-gradient(180deg,#e2e2e2,#9a9a9a)", boxShadow: "0 4px 8px rgba(0,0,0,0.4)" }} />
        <div style={{ borderRadius: 34, overflow: "hidden", background: OFF, boxShadow: "0 30px 60px rgba(0,0,0,0.6), inset 0 0 0 6px rgba(255,255,255,0.7)" }}>
          <div style={{ background: ACC, padding: "22px 0 18px", textAlign: "center", fontFamily: OUTFIT, fontWeight: 800, fontSize: 40, letterSpacing: 10, color: "#16121f" }}>HI, MY NAME IS</div>
          <div style={{ padding: "22px 40px 34px", textAlign: "center", color: "#16121f" }}>
            <div style={{ fontFamily: ANTON, fontSize: 210, lineHeight: "220px", letterSpacing: 2, opacity: line(0), transform: `translateY(${(1 - line(0)) * 14}px)` }}>AMISH</div>
            <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 36, letterSpacing: 1, opacity: line(1) * 0.8 }}>TRAINEE · BAGEL BUTTERER</div>
            <div style={{ height: 3, background: "repeating-linear-gradient(90deg,#8a847a 0 14px,transparent 14px 24px)", margin: "24px 30px 20px", opacity: line(2) }} />
            <div style={{ fontFamily: ANTON, fontSize: 92, lineHeight: "100px", color: "#4b2f86", opacity: line(2) }}>@FADETOBROWN</div>
            <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 30, letterSpacing: 5, opacity: line(3) * 0.7, marginTop: 8 }}>DIRTBALLS · NOW ON FIBE TV1</div>
          </div>
        </div>
        <div style={{ position: "absolute", right: -70, top: -70, width: 230, height: 230, opacity: so, transform: `rotate(14deg) scale(${sk})` }}>
          <svg width={230} height={230} viewBox="0 0 230 230" style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 8px 12px rgba(0,0,0,0.45))" }}>
            <path d={star} fill={GOLD} />
            <circle cx={115} cy={115} r={86} fill="none" stroke="#9C7420" strokeWidth={3} strokeDasharray="6 6" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#3d2a06", textAlign: "center" }}>
            <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 22, letterSpacing: 3 }}>EMPLOYEE</div>
            <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 16, letterSpacing: 3 }}>OF THE</div>
            <div style={{ fontFamily: ANTON, fontSize: 52, lineHeight: "56px" }}>MONTH</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- Ending C: big green Ontario overhead highway sign (callback to the 410 / 400 signs).
const SignArrow: React.FC<{ rot: number }> = ({ rot }) => (
  <svg width={84} height={84} viewBox="0 0 90 90" style={{ transform: `rotate(${rot}deg)` }}>
    <path d="M45 6 L78 42 L56 42 L56 84 L34 84 L34 42 L12 42 Z" fill={OFF} />
  </svg>
);
const EndHighway: React.FC = () => {
  const frame = useCurrentFrame();
  const s0 = f(END);
  if (frame < s0) return null;
  const t = frame - s0;
  const o = interpolate(t, [0, 10], [0, 1], clamp);
  const drop = spring({ frame: t - 2, fps: FPS, config: { damping: 11, stiffness: 120 } });
  const sway = t > 2 ? 2.2 * Math.cos((t - 2) / 8) * Math.exp(-(t - 2) / 30) : 0;
  const row = (i: number) => interpolate(t, [24 + i * 10, 32 + i * 10], [0, 1], { ...clamp, easing: ease });
  const tab = spring({ frame: t - f(1.45), fps: FPS, config: { damping: 10, stiffness: 220 } });
  const blink = t > f(1.45) && Math.floor(t / 15) % 2 === 0 ? 1 : 0.55;
  const GREEN = "#0F5A33";
  const post: React.CSSProperties = { position: "absolute", top: 0, width: 22, height: 1250, background: "linear-gradient(90deg,#6f6f6f,#bdbdbd,#6f6f6f)", opacity: drop };
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 45%, rgba(8,6,14,0.6), rgba(8,6,14,0.3))" }} />
      <div style={{ ...post, left: 70 }} />
      <div style={{ ...post, right: 70 }} />
      <div style={{ position: "absolute", left: 50, width: 980, top: 560 - (1 - drop) * 900, transformOrigin: "50% 0", transform: `rotate(${sway}deg)` }}>
        <div style={{ position: "absolute", right: 40, top: -76, background: GREEN, border: `6px solid ${OFF}`, borderBottom: "none", borderRadius: "16px 16px 0 0", padding: "8px 26px", fontFamily: OUTFIT, fontWeight: 800, fontSize: 38, letterSpacing: 4, color: OFF, transform: `translateY(${(1 - tab) * 60}px)`, opacity: Math.min(1, tab * 2) }}>
          EXIT <span style={{ color: ACC, opacity: blink }}>NOW</span>
        </div>
        <div style={{ background: GREEN, border: `8px solid ${OFF}`, borderRadius: 26, padding: "32px 40px 34px", boxShadow: `0 30px 60px rgba(0,0,0,0.6), inset 0 0 0 10px ${GREEN}, inset 0 0 0 13px rgba(244,241,234,0.35)`, color: OFF }}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, opacity: row(0) }}>
            <svg width={116} height={132} viewBox="0 0 86 98">
              <path d="M3 14 L22 2 L43 12 L64 2 L83 14 L83 56 Q83 80 43 96 Q3 80 3 56 Z" fill={OFF} stroke={GREEN} strokeWidth={3} />
              <path d="M18 18 L30 13 L43 19 L56 13 L68 18" fill="none" stroke={GREEN} strokeWidth={3} strokeLinecap="round" />
              <text x={43} y={64} textAnchor="middle" fontFamily={ANTON} fontSize={26} fill={GREEN}>LOL</text>
            </svg>
            <div>
              <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 32, letterSpacing: 8, color: ACC }}>BRAMPTON'S OWN</div>
              <div style={{ fontFamily: ANTON, fontSize: 100, lineHeight: "108px", letterSpacing: 1 }}>@FADETOBROWN</div>
            </div>
          </div>
          <div style={{ height: 5, background: "rgba(244,241,234,0.6)", margin: "24px 0 20px", borderRadius: 3, opacity: row(1) }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", opacity: row(1) }}>
            <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 56, letterSpacing: 2 }}>DIRTBALLS</div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontFamily: OUTFIT, fontWeight: 600, fontSize: 38, opacity: 0.85 }}>FIBE TV1</span>
              <SignArrow rot={45} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, opacity: row(2) }}>
            <div style={{ fontFamily: OUTFIT, fontWeight: 800, fontSize: 56, letterSpacing: 2 }}>DIRTBALLS TOUR</div>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span style={{ fontFamily: OUTFIT, fontWeight: 600, fontSize: 38, opacity: 0.85 }}>LIVE</span>
              <SignArrow rot={0} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

type Ending = "receipt" | "badge" | "highway";
const EndCard: React.FC<{ ending: Ending }> = ({ ending }) =>
  ending === "badge" ? <EndBadge /> : ending === "highway" ? <EndHighway /> : <EndReceipt />;

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(2.5)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

// Receipt timings (clip seconds, from the word timings in amish/captions.json).
const T = {
  brampton: 11.45, // "BRAMPTON." (11.62)
  bagel: 20.45, // "buttering" 20.45
  girl: 36.9, // "22" 36.89
  jobs: 42.64, // "jobs." 42.85
  aunt: 47.15, // "Where the hell's my aunt"
  coffee: 49.95,
  starbucks: 53.07,
  hire: 53.9, // "hire her?"
  barrie: 60.55, // "Go back to Barrie."
};

export const AmishJobs: React.FC<{ ending: Ending }> = ({ ending }) => {
  const frame = useCurrentFrame();
  const endBlur = interpolate(frame, [f(END), f(END) + 12], [0, 9], clamp);
  const endDim = interpolate(frame, [f(END), f(END) + 12], [1, 0.75], clamp);
  const endPush = interpolate(frame, [f(END), DURATION], [1.03, 1.09], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c0c0c" }}>
      <Sequence durationInFrames={f(END)} layout="none">
        <ShotLayer />
      </Sequence>
      {/* After END: the laugh keeps playing (fading) under a frozen, blurred frame. */}
      <Sequence from={f(END)} layout="none">
        <AbsoluteFill style={{ opacity: 0 }}>
          <Plate c={POST_W} startFrom={f(END)} />
        </AbsoluteFill>
        <AbsoluteFill style={{ overflow: "hidden", filter: `blur(${endBlur}px) brightness(${endDim})`, transform: `scale(${endPush})` }}>
          <Freeze frame={f(END) - 1}>
            <Plate c={POST_W} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      {/* Soft shade behind the captions (the projector screen behind him is bright). */}
      <div style={{ position: "absolute", top: 820, width: "100%", height: 680, background: "radial-gradient(ellipse 72% 50% at 50% 50%, rgba(0,0,0,0.45), rgba(0,0,0,0))", opacity: interpolate(frame, [f(END), f(END) + 8], [1, 0], clamp) }} />
      <div style={{ position: "absolute", top: 480, width: "100%", height: 560, background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(0,0,0,0.4), rgba(0,0,0,0))", opacity: interpolate(frame, [f(HOOK_END) - 10, f(HOOK_END)], [1, 0], clamp) }} />
      <Hook />
      <HwySign at={T.brampton} until={T.brampton + 2.6} route="410" dest="BRAMPTON" dir="NORTH" />
      <HwySign at={T.barrie} until={63.4} route="400" dest="BARRIE" dir="NORTH" />
      <CoffeeCup at={T.starbucks - 0.05} until={55.4} />
      {CAPTIONS.map((c, i) => <Caption key={i} cap={c} />)}
      <EndCard ending={ending} />
      <Sfx at={T.brampton + 0.08} file="mixkit-ave/soft-pop.wav" volume={0.2} />
      <Sfx at={T.barrie + 0.08} file="mixkit-ave/soft-pop.wav" volume={0.2} />
      <Sfx at={END + 0.12} file="saas-ui-sfx/06-click-digital-1.wav" volume={0.14} />
      <Sfx at={END + 1.55} file="mixkit-ave/bell-chime.wav" volume={0.2} />
    </AbsoluteFill>
  );
};

export const AmishJobsComposition: React.FC = () => (
  <Composition id="AmishJobs" component={AmishJobs} defaultProps={{ ending: "badge" as Ending }} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);
