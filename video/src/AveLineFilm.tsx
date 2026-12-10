// "The Line": 16:9, 12.03 s, on the track lifted from the reference reel. One line runs through the whole film:
// it slices the opening words, becomes the waveform, traces the clip cards, turns into the export bar and lands
// under the logo. Nothing fades on or hard-cuts. Motion is driven by the music (public/ave/desk/features.json).
// Rendered at 120 fps, then blended to 60 fps with ffmpeg for real motion blur.
import React from "react";
import { AbsoluteFill, Composition, Easing, Html5Audio, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadBric } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadInter } from "@remotion/google-fonts/InterTight";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import FEAT from "../public/ave/desk/features.json";

const { fontFamily: BRIC } = loadBric("normal", { weights: ["800"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: MONO } = loadMono("normal", { weights: ["500"], subsets: ["latin"] });

const RFPS = 120;
const DURATION = 1444;
const W = 1920;
const H = 1080;
const N = 180;
const INK = "#060706";

type W0 = { w: string; at: number; hot?: boolean; drop?: boolean };
const THEMES = {
  ave: {
    display: BRIC, accent: "#C8FF2E", rgb: "200,255,46", hot: "#F7FFD6", g1: "#E2FF6E", g3: "111,168,0", g4: "20,60,10", paper: "#EFEDE8", onAccent: "#0A0C04",
    s1: [{ w: "Funny", at: 0.07 }, { w: "is", at: 0.56 }, { w: "fragile.", at: 1.02, hot: true }] as W0[], s1Size: 204,
    s2: [{ w: "Cut", at: 2.74 }, { w: "on", at: 2.86 }, { w: "the", at: 3.04 }, { w: "laugh.", at: 3.32, hot: true }] as W0[], s2Size: 124,
    tags: ["cut 01  on the laugh", "cut 02  dead air gone", "cut 03  punchline kept"],
    s3: [{ w: "Just", at: 4.39 }, { w: "send", at: 4.71 }, { w: "the", at: 4.85 }, { w: "set.", at: 5.15, hot: true }] as W0[], s3Size: 186,
    s4: [{ w: "Watch", at: 6.14 }, { w: "it", at: 6.26 }, { w: "land.", at: 6.39, hot: true }] as W0[],
    full: [{ w: "Every", at: 7.2 }, { w: "word", at: 7.31 }, { w: "checked.", at: 7.4, hot: true }] as W0[],
    s5: [{ w: "Edits", at: 9.61 }, { w: "that", at: 9.78 }, { w: "land.", at: 10.24, hot: true, drop: true }] as W0[], s5Size: 226,
    cards: [["podcast", "HOLD IT"], ["wide_mic", "WAIT"], ["applause", "THERE IT IS"]] as [string, string][],
  },
  apple: {
    display: INTER, accent: "#FF6A13", rgb: "255,106,19", hot: "#FFF1D0", g1: "#FFC56A", g3: "200,30,0", g4: "70,10,0", paper: "#BFE3EE", onAccent: "#120500",
    s1: [{ w: "With", at: 0.07 }, { w: "Apple", at: 0.56, hot: true }, { w: "Intelligence", at: 1.02, hot: true }] as W0[], s1Size: 168,
    s2: [{ w: "Knows", at: 2.74 }, { w: "what", at: 2.86 }, { w: "you", at: 3.04 }, { w: "mean.", at: 3.32, hot: true }] as W0[], s2Size: 124,
    tags: ["summarize", "rewrite", "create"],
    s3: [{ w: "Just", at: 4.39 }, { w: "Ask.", at: 4.71, hot: true }] as W0[], s3Size: 230,
    s4: [{ w: "See", at: 6.14 }, { w: "The", at: 6.26 }, { w: "Magic.", at: 6.39, hot: true }] as W0[],
    full: [{ w: "Ask", at: 7.2 }, { w: "for", at: 7.31 }, { w: "anything.", at: 7.4, hot: true }] as W0[],
    s5: [{ w: "Pro", at: 9.61 }, { w: "Workflow", at: 9.78 }, { w: "Unleashed.", at: 10.24, hot: true, drop: true }] as W0[], s5Size: 158,
    cards: [["creator", "IMAGINE"], ["wide_editor", "REWRITE"], ["cursor", "SUMMARIZE"]] as [string, string][],
  },
};
type Brand = keyof typeof THEMES;
let T = THEMES.ave; // set at the top of each frame from the composition's brand
const APPLE_PATH = "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const EXPO_IN = Easing.bezier(0.7, 0, 0.84, 0);
const EXPO_IO = Easing.bezier(0.87, 0, 0.13, 1);
const SOFT = Easing.bezier(0.45, 0, 0.55, 1);
const ramp = (t: number, a: number, b: number, e: (x: number) => number = EXPO) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const feat = (arr: number[], t: number) => {
  const x = Math.max(0, Math.min(arr.length - 1.001, t * FEAT.hz));
  const i = Math.floor(x);
  return mix(arr[i], arr[i + 1], x - i);
};

// ---------- light: one light that travels, it never switches on or off ----------
// t, x%, y%, rx%, ry%, strength
const LIGHT: [number, number, number, number, number, number][] = [
  [0, 50, 50, 120, 150, 1], [0.35, 50, 52, 62, 26, 0.85], [0.95, 50, 114, 62, 34, 0.55], [2.0, 50, 114, 62, 34, 0.42], [2.37, 50, 50, 92, 72, 1],
  [2.95, 50, 116, 92, 42, 0.62], [4.25, 50, 116, 80, 36, 0.5], [4.7, 50, 122, 40, 44, 0.7], [5.15, 50, 50, 34, 130, 1], [5.7, 50, 118, 72, 36, 0.52],
  [6.82, 50, 118, 72, 36, 0.46], [7.1, 50, -10, 60, 100, 0.9], [7.5, 50, -10, 60, 100, 0.05], [7.95, 50, 122, 90, 40, 0.2], [8.3, 50, 122, 90, 44, 0.56],
  [9.0, 50, 120, 90, 46, 0.62], [9.42, 50, 50, 122, 150, 1], [9.78, 50, 118, 82, 40, 0.55], [10.7, 50, 118, 82, 40, 0.5], [10.98, 50, -12, 34, 122, 0.95], [12.1, 50, -12, 38, 126, 0.8],
];
const lightAt = (t: number) => {
  const times = LIGHT.map((k) => k[0]);
  const ch = (c: number) => interpolate(t, times, LIGHT.map((k) => k[c]), { ...clamp, easing: SOFT });
  return { x: ch(1), y: ch(2), rx: ch(3), ry: ch(4), a: ch(5) };
};

const glow = (x: number, y: number, rx: number, ry: number) =>
  `radial-gradient(ellipse ${rx}% ${ry}% at ${x}% ${y}%, ${T.hot} 0%, ${T.g1} 10%, ${T.accent} 24%, rgba(${T.rgb},.74) 36%, rgba(${T.g3},.56) 50%, rgba(${T.g3},.3) 62%, rgba(${T.g4},.2) 76%, rgba(${T.g4},.07) 88%, rgba(0,0,0,0) 100%)`;

const Light: React.FC<{ t: number; bass: number }> = ({ t, bass }) => {
  const l = lightAt(t);
  const a = Math.min(1, l.a * (0.86 + bass * 0.26));
  const wob = Math.sin(t * 1.3) * 3;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen" }}>
      <AbsoluteFill style={{ opacity: a, background: glow(l.x + wob, l.y, l.rx * (1 + Math.sin(t * 1.9) * 0.06), l.ry * (1 + bass * 0.08)) }} />
      <AbsoluteFill style={{ opacity: a * 0.42, background: glow(l.x - wob * 4 - 12, l.y + 4, l.rx * 0.8, l.ry * 1.2) }} />
      <AbsoluteFill style={{ opacity: a * 0.42, background: glow(l.x + wob * 5 + 14, l.y + 2, l.rx * 0.7, l.ry * 1.1) }} />
    </AbsoluteFill>
  );
};

// ---------- the line: 180 bars that travel from shape to shape ----------
type Bar = { x: number; y: number; w: number; h: number; lit: number; op: number };
const line = (i: number, a: number, b: number, y: number, h: number, op = 1): Bar => ({ x: mix(a, b, (i + 0.5) / N), y, w: (b - a) / N + 1.6, h, lit: 1, op });

const CARD_W = 430;
const CARD_H = 764;
const RADIUS = 1000;
const SPREAD = 30;
const PERSP = 1500;
function cardPoint(k: number, u: number): [number, number] {
  const p = 2 * (CARD_W + CARD_H);
  let d = u * p;
  let x = -CARD_W / 2, y = -CARD_H / 2;
  if (d < CARD_W) x += d;
  else if ((d -= CARD_W) < CARD_H) { x = CARD_W / 2; y += d; }
  else if ((d -= CARD_H) < CARD_W) { x = CARD_W / 2 - d; y = CARD_H / 2; }
  else { d -= CARD_W; x = -CARD_W / 2; y = CARD_H / 2 - d; }
  const th = ((k - 1) * SPREAD * Math.PI) / 180;
  const cx = x * Math.cos(th) + RADIUS * Math.sin(th);
  const z = -x * Math.sin(th) + RADIUS * Math.cos(th) - RADIUS;
  const s = PERSP / (PERSP - z);
  return [W / 2 + cx * s, H / 2 + y * s];
}

const CUTS: [number, number][] = [[3.04, 45], [3.32, 90], [3.78, 135]];
const cutGap = (t: number, i: number) => CUTS.reduce((n, [at, g]) => n + (i > g ? 1 : -1) * 21 * ramp(t, at, at + 0.5, Easing.out(Easing.back(1.7))), 0);
const waveX = (t: number, i: number) => 120 + (i * 1680) / (N - 1) + cutGap(t, i);
const playhead = (t: number) => ramp(t, 2.6, 4.25, Easing.linear);
const pctAt = (t: number) => 100 * interpolate(t, [8.1, 9.5], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0.12, 0.25, 1) });

function barAt(i: number, t: number, bass: number, env: number): Bar {
  const mid = Math.abs(i - N / 2) / (N / 2);
  const steps: { at: number; d: number; lag: number; e?: (x: number) => number; to: () => Bar }[] = [
    { at: 0.2, d: 0.62, lag: mid * 0.1, to: () => line(i, 850, 1070, 742, 5) },
    { at: 2.02, d: 0.26, lag: (i / N) * 0.1, e: EXPO_IO, to: () => line(i, 0, W, 540, 5) },
    {
      at: 2.37, d: 0.72, lag: mid * 0.2, e: EXPO,
      to: () => ({ x: waveX(t, i), y: 540, w: 6.5, h: 12 + FEAT.peaks[i] * (0.62 + bass * 0.62) * 400, lit: i / N < playhead(t) ? 1 : 0, op: 1 }),
    },
    {
      at: 4.42, d: 0.68, lag: (i / N) * 0.32, e: EXPO_IO,
      to: () => {
        const k = Math.floor(i / 60);
        const [x, y] = cardPoint(k, (i % 60) / 60);
        return { x, y, w: 7, h: 7, lit: 1, op: 1 };
      },
    },
    { at: 5.5, d: 0.3, lag: 0, e: SOFT, to: () => { const k = Math.floor(i / 60); const [x, y] = cardPoint(k, (i % 60) / 60); return { x, y, w: 7, h: 7, lit: 1, op: 0 }; } },
    { at: 7.0, d: 0.01, lag: 0, to: () => line(i, 0, W, 540, 4, 0) },
    { at: 8.08, d: 0.08, lag: 0, e: SOFT, to: () => line(i, 0, W, 540, 4, 1) },
    {
      at: 8.16, d: 0.55, lag: (i / N) * 0.12, e: EXPO,
      to: () => {
        const b = line(i, 140, 1780, 900, 10 + bass * 26 * (0.5 + 0.5 * Math.sin(i * 0.23 + t * 9)));
        return { ...b, w: b.w - 2.4, lit: (i + 0.5) / N < pctAt(t) / 100 ? 1 : 0 };
      },
    },
    {
      at: 9.52, d: 0.48, lag: mid * 0.16, e: EXPO_IO,
      to: () => {
        const b = line(i, 250, 1670, 790, 5);
        const dt = t - 10.3;
        if (dt > 0) {
          const dist = Math.abs(b.x - 1420) - dt * 1500;
          b.h += 86 * Math.exp(-(dist * dist) / 7000) * Math.exp(-dt * 2.3);
        }
        return b;
      },
    },
    { at: 10.78, d: 0.42, lag: mid * 0.08, e: EXPO_IO, to: () => line(i, 620, 1300, 776, 5) },
    { at: 11.31, d: 0.14, lag: 0, e: SOFT, to: () => line(i, 620, 1300, 776, 5, 0) },
  ];
  let v = line(i, 0, W, 540, 6 + env * 4);
  for (const s of steps) {
    const p = interpolate(t, [s.at + s.lag, s.at + s.lag + s.d], [0, 1], { ...clamp, easing: s.e ?? EXPO });
    if (p <= 0) break;
    const b = s.to();
    v = { x: mix(v.x, b.x, p), y: mix(v.y, b.y, p), w: mix(v.w, b.w, p), h: mix(v.h, b.h, p), lit: mix(v.lit, b.lit, p), op: mix(v.op, b.op, p) };
  }
  return v;
}

const Line: React.FC<{ t: number; bass: number; env: number }> = ({ t, bass, env }) => {
  const tilt = ramp(t, 2.55, 3.1, SOFT) * (1 - ramp(t, 3.95, 4.6, SOFT));
  const rx = 24 * tilt;
  const ry = interpolate(t, [2.55, 4.4], [-13, 13], clamp) * tilt;
  const transform = `perspective(1600px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${1 + tilt * 0.06})`;
  const bars = new Array(N).fill(0).map((_, i) => barAt(i, t, bass, env));
  return (
    <AbsoluteFill style={{ transform }}>
      <svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}>
        {bars.map((b, i) => b.op > 0.003 && (
          <rect key={i} x={b.x - b.w / 2} y={b.y - b.h / 2} width={b.w} height={b.h} rx={Math.min(b.w, b.h) / 2} fill={b.lit > 0.5 ? T.accent : "#fff"} opacity={b.op * (0.38 + 0.62 * b.lit)} />
        ))}
      </svg>
      {CUTS.map(([at, g], k) => {
        const p = ramp(t, at, at + 0.42);
        if (t < at || t > 4.5) return null;
        const x = waveX(t, g + 0.5);
        const slash = interpolate(t, [at, at + 0.08, at + 0.4], [0, 1, 0], clamp);
        return (
          <React.Fragment key={k}>
            <div style={{ position: "absolute", left: x - 2, top: 540 - 380 * slash, width: 4, height: 760 * slash, background: "#fff", boxShadow: `0 0 34px 6px rgba(${T.rgb},.9)` }} />
            <div style={{ position: "absolute", left: x, top: k % 2 ? 790 : 262, transform: `translate(-50%,${(1 - p) * 34}px) scale(${0.86 + p * 0.14})`, opacity: p, padding: "9px 20px", borderRadius: 40, background: T.accent, color: T.onAccent, fontFamily: MONO, fontWeight: 500, fontSize: 25, whiteSpace: "nowrap" }}>
              {T.tags[k]}
            </div>
          </React.Fragment>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- type: letters rise out of a mask and leave the same way ----------
const Kinetic: React.FC<{ t: number; words: W0[]; size: number; y: number; exit?: number; shadow?: boolean; hotColor?: string }> = ({ t, words, size, y, exit, shadow, hotColor }) => {
  let n = 0;
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: y, transform: `translateY(-50%) scale(${1 + Math.max(0, t - words[0].at) * 0.018})`, display: "flex", justifyContent: "center", gap: size * 0.25, fontFamily: T.display, fontWeight: T === THEMES.apple ? 700 : 800, fontSize: size, lineHeight: 1, letterSpacing: "-0.035em", whiteSpace: "nowrap", color: "#fff" }}>
      {words.map((w) => (
        <span key={w.w} style={{ display: "inline-block", overflow: w.drop ? "visible" : "hidden", padding: "0.2em 0.14em 0.26em", margin: "-0.2em -0.14em -0.26em", color: w.hot ? hotColor ?? T.accent : "#fff" }}>
          {w.w.split("").map((c, i) => {
            n++;
            const s = i * 0.017;
            const dropE = Easing.out(Easing.back(2.1));
            const p = ramp(t, w.at + s, w.at + s + (w.drop ? 0.46 : 0.68), w.drop ? dropE : EXPO);
            const e = exit === undefined ? 0 : ramp(t, exit + n * 0.006, exit + n * 0.006 + 0.3, EXPO_IN);
            const fromY = w.drop ? -190 : 122;
            return (
              <span key={i} style={{ display: "inline-block", opacity: w.drop ? Math.min(1, p * 5) : 1, transformOrigin: "0 100%", transform: `translateY(${(1 - p) * fromY - e * 122}%) rotate(${(1 - p) * (w.drop ? -4 : 7)}deg)`, textShadow: shadow ? "0 10px 60px rgba(0,0,0,.72), 0 2px 12px rgba(0,0,0,.5)" : undefined }}>
                {c}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};

// The opening line gets sliced in two by the line, on the beat.
const Razor: React.FC<{ t: number }> = ({ t }) => {
  if (t > 3.2) return null;
  const nudge = ramp(t, 2.18, 2.37);
  const open = ramp(t, 2.37, 3.1);
  const half = (top: boolean) => (
    <AbsoluteFill style={{ clipPath: top ? "inset(0 0 50% 0)" : "inset(50% 0 0 0)", transform: `translate(${(top ? 1 : -1) * nudge * 30}px, ${(top ? -1 : 1) * open * 640}px) rotate(${(top ? -1 : 1) * open * 3}deg)` }}>
      <Kinetic t={t} words={T.s1} size={T.s1Size} y={540} />
    </AbsoluteFill>
  );
  return (<>{half(true)}{half(false)}</>);
};

// ---------- clip cards ----------
const seq = (name: string, t: number) => {
  const n = Math.max(1, Math.min(120, 1 + Math.floor((t - 5.2) * 30)));
  return staticFile(`ave/desk/cards/${name}/${String(n).padStart(3, "0")}.jpg`);
};

const Cards: React.FC<{ t: number; bass: number }> = ({ t, bass }) => {
  if (t < 5.25 || t > 8.2) return null;
  const reveal = ramp(t, 5.32, 5.9);
  const drift = interpolate(t, [5.3, 6.9], [-5, 7], { ...clamp, easing: SOFT });
  const go = ramp(t, 6.84, 7.2, EXPO_IO);
  const squash = ramp(t, 7.8, 8.16, EXPO_IO);
  return (
    <AbsoluteFill style={{ perspective: PERSP, perspectiveOrigin: "50% 50%" }}>
      <div style={{ position: "absolute", left: W / 2, top: H / 2, transformStyle: "preserve-3d", transform: `translateZ(${-RADIUS}px)` }}>
        {T.cards.map(([name, cap], k) => {
          const center = k === 1;
          if (!center && go >= 1) return null;
          const th = ((k - 1) * (SPREAD + go * 34) + drift * (1 - go));
          const w = center ? mix(CARD_W, W, go) : CARD_W;
          const h = center ? mix(mix(CARD_H, H, go), 5, squash) : CARD_H;
          const float = Math.sin(t * 1.5 + k * 1.7) * 8 * (1 - go);
          const zoom = 1 + (t - 5.3) * 0.02;
          const capP = ramp(t, 5.78 + k * 0.17, 6.2 + k * 0.17, Easing.out(Easing.back(2.2)));
          const sheen = interpolate(t, [5.4, 6.9], [-70, 170], clamp) + k * 20;
          return (
            <div key={k} style={{ position: "absolute", left: 0, top: 0, width: 0, height: 0, transformStyle: "preserve-3d", transform: `rotateY(${th}deg) translateZ(${RADIUS}px) translateY(${float}px) scale(${1 + bass * 0.012 * (1 - go)})`, opacity: center ? 1 : 1 - ramp(t, 6.95, 7.2, SOFT) }}>
              <div style={{ position: "absolute", left: -w / 2, top: -h / 2, width: w, height: h, borderRadius: mix(36, 0, go), overflow: "hidden", clipPath: `inset(${(1 - reveal) * 50}% 0 round ${mix(36, 0, go)}px)`, boxShadow: `0 40px 110px rgba(0,0,0,.65)`, background: "#000" }}>
                <Img src={seq(name, t)} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 40%", transform: `scale(${zoom})` }} />
                <div style={{ position: "absolute", inset: 0, opacity: 1 - go, background: `linear-gradient(112deg, rgba(255,255,255,0) ${sheen - 30}%, rgba(255,255,255,.2) ${sheen}%, rgba(255,255,255,0) ${sheen + 30}%)` }} />
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 72, textAlign: "center", opacity: (1 - go) * Math.min(1, capP * 2) }}>
                  <span style={{ display: "inline-block", padding: "6px 20px 8px", borderRadius: 12, background: T.accent, color: T.onAccent, fontFamily: T.display, fontWeight: 800, fontSize: 46, letterSpacing: "-0.02em", transform: `scale(${capP}) rotate(${(1 - capP) * -6}deg)` }}>{cap}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- export counter: rolling digits ----------
const DIGIT = 620;
const Digit: React.FC<{ d: number; w: number; kick: number }> = ({ d, w, kick }) => (
  <div style={{ width: w, height: DIGIT, lineHeight: `${DIGIT}px`, textAlign: "center", transform: `translateY(${kick * 26}px)` }}>{d}</div>
);

const Counter: React.FC<{ t: number }> = ({ t }) => {
  if (t < 8.05 || t > 9.74) return null;
  // The number ticks 14 times a second and each changed digit settles, so it is never a blur of two numbers.
  const TICK = 1 / 14;
  const q = Math.floor(t / TICK) * TICK;
  const shown = Math.round(pctAt(q));
  const before = Math.round(pctAt(q - TICK));
  const settle = 1 - ramp(t, q, q + TICK);
  const unit = shown % 10;
  const tens = Math.floor(shown / 10) % 10;
  const unitKick = unit !== before % 10 ? settle : 0;
  const tensKick = tens !== Math.floor(before / 10) % 10 ? settle : 0;
  const hund = ramp(t, 9.3, 9.5, EXPO_IO);
  const rise = ramp(t, 8.1, 8.72);
  const out = ramp(t, 9.5, 9.74, EXPO_IN);
  return (
    <div style={{ position: "absolute", left: 0, width: W, top: 868 - DIGIT, height: DIGIT, overflow: out > 0 ? "visible" : "hidden" }}>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", color: "#fff", fontFamily: T.display, fontWeight: T === THEMES.apple ? 700 : 800, fontSize: DIGIT, letterSpacing: "-0.04em", transformOrigin: "50% 50%", transform: `translateY(${(1 - rise) * 105}%) scale(${1 + out * 7})`, opacity: 1 - ramp(t, 9.62, 9.74, Easing.linear), fontVariantNumeric: "tabular-nums" }}>
        <div style={{ width: hund * DIGIT * 0.64, overflow: "hidden" }}><Digit d={1} w={DIGIT * 0.64} kick={0} /></div>
        <Digit d={tens} w={DIGIT * 0.64} kick={tensKick} />
        <Digit d={unit} w={DIGIT * 0.64} kick={unitKick} />
        <div style={{ fontSize: DIGIT * 0.32, lineHeight: 1, paddingBottom: DIGIT * 0.2, color: T.accent }}>%</div>
      </div>
    </div>
  );
};

// ---------- sign-off ----------
const BrandMark: React.FC<{ ink?: boolean }> = ({ ink }) => T === THEMES.apple
  ? <svg width={330} height={330} viewBox="0 0 24 24" style={{ display: "block" }}><path d={APPLE_PATH} fill={ink ? "#000" : "#fff"} /></svg>
  : <Img src={staticFile("ave/intro/logo-white-studio.png")} style={{ width: 800, display: "block", filter: ink ? "invert(1)" : undefined }} />;

const LogoOut: React.FC<{ t: number }> = ({ t }) => {
  if (t < 10.8) return null;
  const rise = ramp(t, 10.87, 11.45);
  const paper = ramp(t, 11.31, 11.86);
  const scale = 1 + (t - 10.87) * 0.03;
  const place = (ink?: boolean, masked?: boolean) => (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: masked ? undefined : `translateY(${-20}px)` }}>
      <div style={{ overflow: "hidden", padding: "30px 40px 0", transform: masked ? "translateY(-20px)" : undefined }}>
        <div style={{ transform: `translateY(${(1 - rise) * 112}%) scale(${scale})` }}>
          <BrandMark ink={ink} />
        </div>
      </div>
    </AbsoluteFill>
  );
  return (
    <>
      {place(false, true)}
      <AbsoluteFill style={{ background: T.paper, clipPath: `circle(${paper * 1300}px at 50% 48%)` }}>{place(true, true)}</AbsoluteFill>
    </>
  );
};

export const LineFilm: React.FC<{ brand: Brand }> = ({ brand }) => {
  T = THEMES[brand];
  const t = useCurrentFrame() / RFPS;
  const bass = feat(FEAT.bass, t);
  const env = feat(FEAT.env, t);
  const dx = Math.sin(t * 0.73) * 7 + Math.sin(t * 1.9 + 2) * 2.5;
  const dy = Math.sin(t * 0.91 + 1) * 5 + Math.sin(t * 2.3) * 2;
  const rot = Math.sin(t * 0.52 + 0.4) * 0.16;
  const grainStep = Math.floor(t * 24);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${1.02 + bass * 0.011})` }}>
        <Light t={t} bass={bass} />
        <Counter t={t} />
        <Line t={t} bass={bass} env={env} />
        <Cards t={t} bass={bass} />
        <Razor t={t} />
        {t > 2.7 && t < 4.5 && <Kinetic t={t} words={T.s2} size={T.s2Size} y={150} exit={4.02} />}
        {t > 4.35 && t < 6.4 && <Kinetic t={t} words={T.s3} size={T.s3Size} y={540} exit={6.0} shadow hotColor={T.g1} />}
        {t > 6.1 && t < 7.1 && <Kinetic t={t} words={T.s4} size={T.s3Size} y={540} exit={6.74} shadow hotColor={T.g1} />}
        {t > 7.15 && t < 8.0 && <Kinetic t={t} words={T.full} size={150} y={880} exit={7.66} shadow hotColor={T.accent} />}
        {t > 9.55 && t < 11.1 && <Kinetic t={t} words={T.s5} size={T.s5Size} y={540} exit={10.72} />}
        <LogoOut t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.17, backgroundImage: `url(${staticFile("ave/desk/grain.png")})`, backgroundPosition: `${(grainStep * 197) % 512}px ${(grainStep * 311) % 512}px` }} />
      <Html5Audio src={staticFile("ave/desk/audio.wav")} />
    </AbsoluteFill>
  );
};

export const LineFilmCompositions: React.FC = () => (
  <>
    <Composition id="AveLineAd" component={LineFilm} defaultProps={{ brand: "ave" as Brand }} durationInFrames={DURATION} fps={RFPS} width={W} height={H} />
    <Composition id="AppleLineAd" component={LineFilm} defaultProps={{ brand: "apple" as Brand }} durationInFrames={DURATION} fps={RFPS} width={W} height={H} />
  </>
);
