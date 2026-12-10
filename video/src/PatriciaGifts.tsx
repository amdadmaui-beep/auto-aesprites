// Free sample for Patricia Yeazell: "Personal Christmas gifts" from her Laughter Party NYC set, 9:16.
// Caption stack with words landing as they are said, in her own font (Figtree, not the Anton stack of
// the Brenda/Debi clips): plain lines in sentence case, emphasis and punchlines in FULL CAPS and
// yellow. One treatment per punchline: glitter DIVA., marker ring on INSIDE., WRONG -> THONG swap,
// a squiggle under GRANNY'S PANTY LINERS. Typed + slammed hook (same design as before) centred above
// the middle. Thin line-art tags (gift counter, checklist). Accent yellow (user's pick).
// Locked crops, no grade, no cartoons.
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
import data from "./patricia/captions.json";

const { fontFamily: ANTON } = loadAnton();
const { fontFamily: INTER } = loadInter("normal", { weights: ["800"], subsets: ["latin"] });
const { fontFamily: FIG } = loadFig("normal", { weights: ["800", "900"], subsets: ["latin"] });
const { fontFamily: BRUSH } = loadBrush();

type Word = { w: string; t: number; e: number };
type Line = { kind: "small" | "big" | "lime" | "punch" | "dim"; text: string; t: number; words: Word[] };
type Cap = { t0: number; t1: number; lines: Line[]; text: string };
const CAPTIONS = data.captions as Cap[];

const FPS = 30000 / 1001;
const f = (s: number) => Math.round(s * FPS);
const ACC = "#FFD60A";
const ACC_GLOW = "rgba(255,214,10,0.5)";
const OFF = "#F4F1EA";
const INK = "#0c0c0c";
const SHADOW = "0 3px 6px rgba(0,0,0,0.5), 0 6px 22px rgba(0,0,0,0.6)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);

// public/patricia/gifts_src.mp4 = source 6:31.6-7:56.0 (2560x1440). Clip time = source - 391.6.
// Her next bit ("My grandfather") starts at clip 83.28, so the audio is gone by 83.0.
const SRC = "patricia/gifts_src.mp4";
const HOOK_END = 3.4;
const END = 81.2;
const AUDIO_OUT = 83.0;
const DURATION = f(84.0);

// Locked crops, measured from her position in each shot (never following her).
type Crop = { x0: number; y0: number; s: number };
const W = (x0: number): Crop => ({ x0, y0: 0, s: 1920 / 1440 }); // full body
const M = (x0: number): Crop => ({ x0, y0: 330, s: 1920 / 1080 }); // knees up
const C = (x0: number): Crop => ({ x0, y0: 420, s: 1920 / 900 }); // waist up
const SHOTS: { from: number; c: Crop }[] = [
  { from: 0, c: W(1056) },
  { from: 4.7, c: M(1058) }, // "One Christmas"
  { from: 17.2, c: W(872) }, // the Diva laugh -> grandpa
  { from: 23.3, c: M(1006) }, // "And gentlemen"
  { from: 34.8, c: C(1121) }, // "Then my grandmother"
  { from: 46.0, c: W(982) }, // the big laugh
  { from: 51.6, c: M(1118) }, // "Exactly."
  { from: 64.2, c: C(1120) }, // "Like, my grandmother is sexier"
  { from: 73.9, c: W(1008) }, // the granny's-liners laugh
  { from: 75.8, c: C(1139) }, // "It's okay."
  { from: 79.3, c: W(925) }, // the hairline laugh
];
const END_CROP = W(925);

const Plate: React.FC<{ c: Crop; muted?: boolean; startFrom?: number }> = ({ c, muted, startFrom }) => (
  <div style={{ position: "absolute", left: -c.x0 * c.s, top: -c.y0 * c.s, width: 2560 * c.s, height: 1440 * c.s }}>
    <OffthreadVideo
      src={staticFile(SRC)}
      muted={muted}
      startFrom={startFrom}
      style={{ width: "100%", height: "100%" }}
      volume={muted ? 0 : (fr) => interpolate(fr + (startFrom ?? 0), [f(AUDIO_OUT) - 21, f(AUDIO_OUT)], [1, 0], clamp)}
    />
  </div>
);

const Shot: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = [...SHOTS].reverse().find((s) => frame >= f(s.from)) ?? SHOTS[0];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plate c={shot.c} />
    </AbsoluteFill>
  );
};

// ---------- Case: plain lines in sentence case ("She bought me a"), emphasis/punch lines in CAPS.
const PROPER = new Set(["christmas"]);
const SENT = new Map<Word, string>();
{
  let start = true;
  for (const c of CAPTIONS) {
    for (const l of c.lines) {
      for (const wd of l.words) {
        let low = wd.w.toLowerCase();
        const bare = low.replace(/[^a-z']/g, "");
        if (start || /^i('|$)/.test(bare) || PROPER.has(bare)) low = low.replace(/[a-z]/, (ch) => ch.toUpperCase());
        SENT.set(wd, low);
        start = /[.?!]"?$/.test(wd.w);
      }
    }
  }
}
const isPlain = (l: Line) => l.kind === "small" || l.kind === "dim";
const shown = (l: Line, w: Word) => (isPlain(l) ? SENT.get(w) ?? w.w : w.w.toUpperCase());

// ---------- Captions: words land as they are said (short fade + blur + rise / slam).
const WordSpan: React.FC<{ text: string; word: Word; color: string; slam: boolean }> = ({ text, word, color, slam }) => {
  const frame = useCurrentFrame();
  const at = f(word.t);
  const o = interpolate(frame, [at - 1, at + 1], [0, 1], clamp);
  const blur = interpolate(frame, [at - 1, at + 3], [8, 0], clamp);
  const y = slam ? 0 : interpolate(frame, [at - 1, at + 4], [14, 0], { ...clamp, easing: ease });
  const s = slam ? interpolate(frame, [at - 1, at + 4], [1.22, 1], { ...clamp, easing: ease }) : 1;
  return (
    <span style={{ display: "inline-block", color, opacity: o, filter: `blur(${blur}px)`, transform: `translateY(${y}px) scale(${s})`, marginRight: "0.24em" }}>
      {text}
    </span>
  );
};

const BLOCK = { top: 860, height: 420 }; // centred ~y1070: closer to the middle of the frame, still under her face in every shot
const TEXT_W = 960;
const TAG_TOP = 1320; // tags sit under the captions (above them they would cover her face in the wide shots)

const wave = (w: number, y: number, amp: number, step: number) => {
  let d = `M 2 ${y} Q ${2 + step / 2} ${y - amp} ${2 + step} ${y}`;
  for (let x = 2 + step * 2; x <= w; x += step) d += ` T ${x} ${y}`;
  return d;
};

// Figtree Black caps run about 0.68 em per character.
const capSize = (n: number, max: number) => Math.min(max, Math.floor(TEXT_W / (0.68 * n)));

// Punch lines, one treatment each.
const Punch: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const at = f(line.t);
  const last = f(line.words[line.words.length - 1].t);
  const n = line.text.length;
  const size = capSize(n, 140);
  const pop = spring({ frame: frame - at, fps: FPS, config: { damping: 12, stiffness: 220 } });
  const o = interpolate(frame, [at - 1, at + 1], [0, 1], clamp);
  const capStyle: React.CSSProperties = { fontFamily: FIG, fontWeight: 900, letterSpacing: -1, textShadow: SHADOW, whiteSpace: "nowrap" };

  if (line.text === "DIVA.") {
    // Glitter brush type with a shimmer sweep and twinkles.
    const sweep = interpolate(frame, [at, at + 24], [120, -20], clamp);
    const tw = (i: number) => 0.5 + 0.5 * Math.sin(frame / 3 + i * 1.9);
    return (
      <div style={{ position: "relative", display: "inline-block", margin: "0 0 6px", opacity: o, transform: `scale(${0.6 + 0.4 * pop})` }}>
        <div style={{ fontFamily: BRUSH, fontSize: 180, lineHeight: "184px", color: "transparent", backgroundImage: `linear-gradient(100deg, ${ACC} 0%, ${ACC} ${sweep - 14}%, #ffffff ${sweep}%, ${ACC} ${sweep + 14}%, ${ACC} 100%)`, WebkitBackgroundClip: "text", backgroundClip: "text", filter: `drop-shadow(0 0 16px ${ACC_GLOW}) drop-shadow(0 4px 10px rgba(0,0,0,0.6))`, padding: "0 18px", transform: "rotate(-4deg)" }}>
          DIVA.
        </div>
        <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {[[2, 14], [96, 8], [104, 70], [-6, 78], [50, -8], [78, 100]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${0.35 + 0.65 * tw(i)})`}>
              <path d="M 0 -6 Q 1 -1 6 0 Q 1 1 0 6 Q -1 1 -6 0 Q -1 -1 0 -6 Z" fill={i % 2 ? "#FFF3B0" : OFF} />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (line.text === "INSIDE.") {
    // Hand-drawn marker ring drawn round the word.
    const draw = interpolate(frame, [last + 1, last + 11], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
    const cw = n * size * 0.68 + 150;
    const ch = size * 1.05 + 26;
    const P = (x: number, y: number) => `${((x * cw) / 100).toFixed(1)} ${((y * ch) / 100).toFixed(1)}`;
    const ring = `M ${P(16, 16)} C ${P(36, -4)} ${P(88, -2)} ${P(99, 32)} C ${P(107, 72)} ${P(64, 104)} ${P(22, 94)} C ${P(-2, 86)} ${P(-7, 40)} ${P(9, 18)} C ${P(22, 6)} ${P(46, 2)} ${P(66, 6)}`;
    return (
      <div style={{ position: "relative", display: "inline-block", padding: "16px 75px 8px", margin: "2px 0" }}>
        <div style={{ ...capStyle, fontSize: size, lineHeight: `${Math.round(size * 1.05)}px`, color: OFF, marginRight: "-0.24em" }}>
          {line.words.map((w, i) => <WordSpan key={i} text={w.w.toUpperCase()} word={w} color={OFF} slam />)}
        </div>
        <svg width={cw} height={ch} viewBox={`0 0 ${cw} ${ch}`} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <path d={ring} pathLength={1} strokeDasharray="1" strokeDashoffset={draw} fill="none" stroke={ACC} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  if (line.text === "THONG") {
    // Word swap: WRONG shows up (the word you expect), gets struck out, THONG drops in.
    const wrongIn = at - 9;
    const wo = interpolate(frame, [wrongIn, wrongIn + 3], [0, 1], clamp);
    const strike = interpolate(frame, [at, at + 5], [0, 1], { ...clamp, easing: ease });
    const drop = spring({ frame: frame - at - 2, fps: FPS, config: { damping: 11, stiffness: 240 } });
    const sz = 130;
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 30, margin: "4px 0" }}>
        <div style={{ position: "relative", ...capStyle, fontSize: sz * 0.6, lineHeight: `${Math.round(sz * 0.72)}px`, color: "rgba(244,241,234,0.62)", opacity: wo, paddingBottom: 14 }}>
          WRONG
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" style={{ position: "absolute", left: -8, width: "calc(100% + 16px)", top: "40%", height: 22, overflow: "visible" }}>
            <path d="M 2 12 C 30 6 70 14 98 6" fill="none" stroke={ACC} strokeWidth={7} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - strike} />
          </svg>
        </div>
        <div style={{ ...capStyle, fontSize: sz, lineHeight: `${Math.round(sz * 1.04)}px`, color: ACC, opacity: Math.min(1, drop * 2), transform: `translateY(${(1 - drop) * -90}px) rotate(${(1 - drop) * -6}deg)` }}>
          THONG
        </div>
      </div>
    );
  }

  // GRANNY'S PANTY LINERS.: big yellow caps, a marker squiggle wipes on under it after the last word.
  const k = interpolate(frame, [last + 3, last + 13], [0, 1], { ...clamp, easing: ease });
  const k2 = interpolate(frame, [last + 7, last + 16], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "relative", ...capStyle, fontSize: size, lineHeight: `${Math.round(size * 1.08)}px`, paddingBottom: 18, marginRight: "-0.24em" }}>
      {line.words.map((w, i) => <WordSpan key={i} text={w.w.toUpperCase()} word={w} color={ACC} slam />)}
      <svg viewBox="0 0 200 30" preserveAspectRatio="none" style={{ position: "absolute", left: 0, width: "calc(100% - 0.24em)", bottom: -12, height: 26, overflow: "visible", clipPath: `inset(-40% ${100 - k * 100}% -40% -2%)` }}>
        <path d={wave(198, 12, 7, 14)} fill="none" stroke={ACC} strokeWidth={6} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg viewBox="0 0 200 30" preserveAspectRatio="none" style={{ position: "absolute", left: 0, width: "calc(100% - 0.24em)", bottom: -12, height: 26, overflow: "visible", clipPath: `inset(-40% ${100 - k2 * 100}% -40% -2%)` }}>
        <path d="M 30 25 C 80 21 130 23 176 20" fill="none" stroke={ACC} strokeOpacity={0.55} strokeWidth={3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
};

const CapLine: React.FC<{ line: Line }> = ({ line }) => {
  const n = line.text.length;
  if (isPlain(line)) {
    // Sentence case, Figtree ExtraBold (~0.56 em per character).
    const size = Math.min(60, Math.floor(TEXT_W / (0.56 * n)));
    const dim = line.kind === "dim";
    return (
      <div style={{ fontFamily: FIG, fontWeight: 800, fontSize: size, lineHeight: `${Math.round(size * 1.28)}px`, letterSpacing: -0.3, textShadow: SHADOW, whiteSpace: "nowrap", marginRight: "-0.24em", opacity: dim ? 0.72 : 1 }}>
        {line.words.map((w, i) => <WordSpan key={i} text={shown(line, w)} word={w} color={dim ? "#CFCBC3" : OFF} slam={false} />)}
      </div>
    );
  }
  if (line.kind === "punch") return <Punch line={line} />;
  // Emphasis: FULL CAPS, Figtree Black. Key lines yellow, big lines white.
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

// ---------- Hook: same design as before (typed kicker + slammed Anton title, no underline),
// centred above the middle of the frame, over the wall above her head.
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= f(HOOK_END)) return null;
  const k1 = "PATRICIA YEAZELL";
  const k2 = "LAUGHTER PARTY NYC";
  const typed = Math.floor(interpolate(frame, [2, 24], [0, k1.length + k2.length], clamp));
  const a = spring({ frame: frame - 8, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const b = spring({ frame: frame - 13, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const out = interpolate(frame, [f(HOOK_END) - 5, f(HOOK_END)], [1, 0], clamp);
  const cursor = typed < k1.length + k2.length || Math.floor(frame / 6) % 2 === 0;
  const k2t = k2.slice(0, Math.max(0, typed - k1.length));
  return (
    <div style={{ position: "absolute", top: 230, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", opacity: out }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 27, letterSpacing: 7, color: ACC, textShadow: SHADOW, height: 36 }}>{k1.slice(0, typed)}</div>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 18, letterSpacing: 5, color: OFF, textShadow: SHADOW, height: 30 }}>
        {k2t}
        {cursor ? <span style={{ display: "inline-block", width: 10, height: 18, background: ACC, marginLeft: 5 }} /> : null}
      </div>
      <div style={{ fontFamily: ANTON, fontSize: 132, lineHeight: "138px", color: OFF, letterSpacing: 1, textShadow: SHADOW, opacity: a, transform: `scale(${1.18 - 0.18 * a})`, transformOrigin: "center center", marginTop: 14 }}>MY FAMILY'S</div>
      <div style={{ position: "relative", fontFamily: ANTON, fontSize: 132, lineHeight: "138px", color: ACC, letterSpacing: 1, textShadow: SHADOW, opacity: b, transform: `scale(${1.18 - 0.18 * b})`, transformOrigin: "center center", whiteSpace: "nowrap" }}>
        CHRISTMAS GIFTS
      </div>
    </div>
  );
};

// ---------- Gift counter: thin yellow outlined tag under the captions, up for 3 s each (user).
const GIFTS: { a: number; b: number; n: number; who: string }[] = [
  { a: 6.84, b: 9.84, n: 1, who: "SISTER" },
  { a: 36.18, b: 39.18, n: 2, who: "GRANDMA" },
  { a: 77.96, b: 80.96, n: 3, who: "BROTHER" },
];
const GiftTag: React.FC = () => {
  const frame = useCurrentFrame();
  const g = GIFTS.find((x) => frame >= f(x.a) && frame < f(x.b));
  if (!g) return null;
  const s = spring({ frame: frame - f(g.a), fps: FPS, config: { damping: 14, stiffness: 200 } });
  const out = interpolate(frame, [f(g.b) - 5, f(g.b)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: TAG_TOP, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.4) * out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, border: `3px solid ${ACC}`, borderRadius: 10, padding: "8px 18px 8px 10px", background: "rgba(10,10,10,0.38)", transform: `translateY(${(1 - s) * 18}px)`, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
        <svg width={40} height={40} viewBox="0 0 40 40" style={{ overflow: "visible" }}>
          <rect x={5} y={16} width={30} height={20} rx={2} fill="none" stroke={ACC} strokeWidth={3} />
          <rect x={3} y={10} width={34} height={7} rx={2} fill="none" stroke={ACC} strokeWidth={3} />
          <path d="M 20 10 L 20 36" stroke={ACC} strokeWidth={3} />
          <path d="M 20 10 C 12 0 6 6 12 10 M 20 10 C 28 0 34 6 28 10" fill="none" stroke={ACC} strokeWidth={3} strokeLinecap="round" />
        </svg>
        <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: ACC }}>GIFT #{g.n}</span>
        <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: OFF }}>· {g.who}</span>
      </div>
    </div>
  );
};

// ---------- Checklist: COUSINS / MOM / SISTER tick as she names them.
const CHECK = { in: 56.86, out: 63.0, ticks: [57.82, 58.8, 59.6], names: ["COUSINS", "MOM", "SISTER"] };
const Checklist: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(CHECK.in) || frame >= f(CHECK.out)) return null;
  const out = interpolate(frame, [f(CHECK.out) - 5, f(CHECK.out)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: TAG_TOP, width: "100%", display: "flex", justifyContent: "center", gap: 18, opacity: out }}>
      {CHECK.names.map((nm, i) => {
        const at = f(CHECK.ticks[i]);
        const s = spring({ frame: frame - at + 4, fps: FPS, config: { damping: 14, stiffness: 220 } });
        const tick = interpolate(frame, [at, at + 6], [1, 0], { ...clamp, easing: ease });
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, border: `3px solid ${ACC}`, borderRadius: 10, padding: "8px 16px 8px 12px", background: "rgba(10,10,10,0.38)", opacity: Math.min(1, s * 1.4), transform: `scale(${0.8 + 0.2 * s})` }}>
            <svg width={30} height={30} viewBox="0 0 30 30">
              <rect x={2} y={2} width={26} height={26} rx={4} fill="none" stroke={OFF} strokeWidth={3} opacity={0.8} />
              <path d="M 7 15 L 13 21 L 24 8" fill="none" stroke={ACC} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={tick} />
            </svg>
            <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 32, letterSpacing: 4, color: OFF }}>{nm}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- End card: a callback to the gift counter. The counter ticks to GIFT #4 · FOR YOU, then a
// real-looking paper gift tag (kraft paper, stitched edge, yellow eyelet and ribbon bow, twine) swings
// in on its string, hand-labelled "to: you", with her handle as the sender. A few sparkles twinkle
// round it. Behind: her last frame, softly blurred, slowly pushing in. No AVE credit.
const Sparkle: React.FC<{ x: number; y: number; r: number; ph: number; t: number }> = ({ x, y, r, ph, t }) => {
  const k = 0.5 + 0.5 * Math.sin(t / 4 + ph);
  return <path d="M 0 -10 Q 1.6 -1.6 10 0 Q 1.6 1.6 0 10 Q -1.6 1.6 -10 0 Q -1.6 -1.6 0 -10 Z" fill={ph % 2 > 1 ? ACC : "#FFF6D0"} opacity={0.35 + 0.65 * k} transform={`translate(${x} ${y}) scale(${(r / 10) * (0.55 + 0.45 * k)}) rotate(${t * 1.5 + ph * 40})`} />;
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const s0 = f(END);
  if (frame < s0) return null;
  const t = frame - s0;
  const o = interpolate(t, [0, 5], [0, 1], clamp);
  const pill = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const drop = spring({ frame: t - 6, fps: FPS, config: { damping: 9, stiffness: 120 } });
  // Pendulum swing that settles, plus a tiny idle sway.
  const swing = (t > 6 ? 14 * Math.cos((t - 6) / 4.2) * Math.exp(-(t - 6) / 14) : 14) + Math.sin(t / 11) * 0.7 - 2;
  const string = interpolate(t, [4, 10], [0, 1], { ...clamp, easing: ease });
  const bow = interpolate(t, [9, 15], [0, 1], { ...clamp, easing: ease });
  const hand = interpolate(t, [16, 26], [0, 1], { ...clamp, easing: ease });
  const sub = interpolate(t, [22, 30], [0, 1], { ...clamp, easing: ease });
  const spark = interpolate(t, [18, 28], [0, 1], clamp);
  const TAG_W = 880;
  const TAG_H = 380;
  const tagLeft = (1080 - TAG_W) / 2 + 10;
  const tagTop = 800 - (1 - drop) * 260;
  const holeX = tagLeft + 56; // the tag turns round its eyelet, so the eyelet stays put
  const holeY = tagTop + TAG_H / 2;
  const tagPath = `M 92 0 L ${TAG_W - 18} 0 Q ${TAG_W} 0 ${TAG_W} 18 L ${TAG_W} ${TAG_H - 18} Q ${TAG_W} ${TAG_H} ${TAG_W - 18} ${TAG_H} L 92 ${TAG_H} L 0 ${TAG_H / 2 + 92} L 0 ${TAG_H / 2 - 92} Z`;
  const inner = `M 104 16 L ${TAG_W - 26} 16 Q ${TAG_W - 16} 16 ${TAG_W - 16} 26 L ${TAG_W - 16} ${TAG_H - 26} Q ${TAG_W - 16} ${TAG_H - 16} ${TAG_W - 26} ${TAG_H - 16} L 104 ${TAG_H - 16} L 18 ${TAG_H / 2 + 84} L 18 ${TAG_H / 2 - 84} Z`;
  const INKC = "#231d16";
  const SPARKS: [number, number, number, number][] = [[120, 760, 16, 0.3], [960, 740, 20, 1.4], [1010, 1150, 14, 2.2], [80, 1230, 18, 3.1], [700, 700, 12, 4.4], [330, 1260, 13, 5.2]];
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 50% at 50% 52%, rgba(0,0,0,0.42), rgba(0,0,0,0.1))" }} />
      {/* The gift counter from the clip, one more tick. */}
      <div style={{ position: "absolute", top: 540, width: "100%", display: "flex", justifyContent: "center", opacity: Math.min(1, pill * 1.4), transform: `translateY(${(1 - pill) * 20}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, border: `3px solid ${ACC}`, borderRadius: 10, padding: "8px 18px", background: "rgba(10,10,10,0.5)", boxShadow: "0 6px 18px rgba(0,0,0,0.4)" }}>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: ACC }}>GIFT #4</span>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, letterSpacing: 5, color: OFF }}>· FOR YOU</span>
        </div>
      </div>
      {/* Sparkles round the tag. */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: spark }}>
        {SPARKS.map(([x, y, r, ph], i) => <Sparkle key={i} x={x} y={y} r={r} ph={ph} t={t} />)}
      </svg>
      {/* The paper tag, turning round its eyelet. */}
      <div style={{ position: "absolute", left: tagLeft, top: tagTop, width: TAG_W, height: TAG_H, transformOrigin: "56px 50%", transform: `rotate(${swing}deg)`, opacity: Math.min(1, drop * 2) }}>
        <svg width={TAG_W} height={TAG_H} style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 22px 26px rgba(0,0,0,0.55))" }}>
          <defs>
            <linearGradient id="kraft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F4E8CF" />
              <stop offset="0.55" stopColor="#EAD8B4" />
              <stop offset="1" stopColor="#DDC59A" />
            </linearGradient>
            <filter id="paper" x="0" y="0" width="100%" height="100%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={7} result="n" />
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.18  0 0 0 0.16 0" result="grain" />
              <feComposite in="grain" in2="SourceGraphic" operator="in" result="g2" />
              <feMerge>
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="g2" />
              </feMerge>
            </filter>
          </defs>
          <path d={tagPath} fill="url(#kraft)" filter="url(#paper)" />
          <path d={tagPath} fill="none" stroke="#B89B68" strokeWidth={2} />
          <path d={inner} fill="none" stroke={INKC} strokeOpacity={0.28} strokeWidth={2.5} strokeDasharray="10 8" />
          {/* Yellow metal eyelet. */}
          <circle cx={56} cy={TAG_H / 2} r={22} fill={ACC} stroke="#B8900A" strokeWidth={2} />
          <circle cx={56} cy={TAG_H / 2} r={11} fill="#1a1510" />
          <circle cx={50} cy={TAG_H / 2 - 7} r={4} fill="#FFF6C8" opacity={0.8} />
        </svg>
        <div style={{ position: "absolute", right: 40, top: 16, fontFamily: BRUSH, fontSize: 54, color: INKC, opacity: hand, transform: `rotate(-5deg) translateY(${(1 - hand) * 8}px)` }}>to: you</div>
        <div style={{ position: "absolute", left: 110, right: 30, top: 34, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, letterSpacing: 10, color: INKC, opacity: 0.6 }}>FROM</div>
          <div style={{ fontFamily: FIG, fontWeight: 900, fontSize: 66, lineHeight: "82px", letterSpacing: -1, color: INKC, whiteSpace: "nowrap" }}>@PATRICIAYEAZELL</div>
          <div style={{ fontFamily: FIG, fontWeight: 800, fontSize: 34, color: INKC, opacity: 0.72 * sub, marginTop: 4, transform: `translateY(${(1 - sub) * 10}px)` }}>Comedian. Very personal gifts.</div>
        </div>
      </div>
      {/* Twine from the counter to the eyelet, with a yellow ribbon bow at the knot (drawn over the tag). */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {/* Twine: dark brown core with a light top edge so it reads on both the photo and the paper. */}
        <path d={`M 540 610 C 520 740 ${holeX + 40} ${holeY - 240} ${holeX} ${holeY - 70} L ${holeX} ${holeY}`} fill="none" stroke="#6E5532" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - string} />
        <path d={`M 540 610 C 520 740 ${holeX + 40} ${holeY - 240} ${holeX} ${holeY - 70} L ${holeX} ${holeY}`} fill="none" stroke="#D9C29A" strokeWidth={2} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - string} transform="translate(-1 -1)" />
        {/* Ribbon bow tied on the twine just above the eyelet (eyelet stays visible). */}
        <g transform={`translate(${holeX} ${holeY - 74}) scale(${1.25 * bow}) rotate(-8)`}>
          <path d="M -6 2 C -30 -34 -74 -26 -62 4 C -54 22 -24 16 -6 6 Z" fill={ACC} stroke="#A88406" strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M 6 2 C 30 -34 74 -26 62 4 C 54 22 24 16 6 6 Z" fill={ACC} stroke="#A88406" strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M -40 -10 C -30 -6 -20 -2 -8 3" fill="none" stroke="#A88406" strokeWidth={2} opacity={0.6} />
          <path d="M 40 -10 C 30 -6 20 -2 8 3" fill="none" stroke="#A88406" strokeWidth={2} opacity={0.6} />
          <path d="M -5 8 C -14 26 -22 40 -30 54 L -16 50 L -12 62 C -6 44 -2 26 0 10 Z" fill={ACC} stroke="#A88406" strokeWidth={2} strokeLinejoin="round" />
          <path d="M 5 8 C 14 26 22 40 32 52 L 18 50 L 14 62 C 7 44 3 26 0 10 Z" fill={ACC} stroke="#A88406" strokeWidth={2} strokeLinejoin="round" />
          <rect x={-9} y={-4} width={18} height={16} rx={5} fill="#F2C200" stroke="#A88406" strokeWidth={2} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(3)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

export const PatriciaGifts: React.FC = () => {
  const frame = useCurrentFrame();
  const endBlur = interpolate(frame, [f(END), f(END) + 6], [0, 7], clamp);
  const endDim = interpolate(frame, [f(END), f(END) + 6], [1, 0.72], clamp);
  const endPush = interpolate(frame, [f(END), DURATION], [1.04, 1.1], clamp); // slow push-in behind the card
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Sequence durationInFrames={f(END)} layout="none">
        <Shot />
      </Sequence>
      {/* After END: the laugh keeps playing (fading out) under a frozen, blurred frame, her centred. */}
      <Sequence from={f(END)} layout="none">
        <AbsoluteFill style={{ opacity: 0 }}>
          <Plate c={END_CROP} startFrom={f(END)} />
        </AbsoluteFill>
        <AbsoluteFill style={{ overflow: "hidden", filter: `blur(${endBlur}px) brightness(${endDim})`, transform: `scale(${endPush})` }}>
          <Freeze frame={f(END) - 1}>
            <Plate c={END_CROP} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      {/* Soft shade behind the caption area so white text reads on the lit wall. */}
      <div style={{ position: "absolute", top: 700, width: "100%", height: 760, background: "radial-gradient(ellipse 70% 50% at 50% 52%, rgba(0,0,0,0.4), rgba(0,0,0,0))", opacity: interpolate(frame, [f(END), f(END) + 6], [1, 0], clamp) }} />
      {/* Soft shade behind the hook (first 3.4 s only). */}
      <div style={{ position: "absolute", top: 160, width: "100%", height: 560, background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(0,0,0,0.36), rgba(0,0,0,0))", opacity: interpolate(frame, [f(HOOK_END) - 5, f(HOOK_END)], [1, 0], clamp) }} />
      <Hook />
      <GiftTag />
      <Checklist />
      {CAPTIONS.map((c, i) => <Caption key={i} cap={c} />)}
      <EndCard />
      <Sfx at={0.45} file="mixkit-ave/bell-chime.wav" volume={0.22} />
      <Sfx at={61.4} file="mixkit-ave/soft-pop.wav" volume={0.22} />
      <Sfx at={END + 0.1} file="mixkit-ave/bell-chime.wav" volume={0.18} />
    </AbsoluteFill>
  );
};

export const PatriciaGiftsComposition: React.FC = () => (
  <Composition id="PatriciaGifts" component={PatriciaGifts} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);
