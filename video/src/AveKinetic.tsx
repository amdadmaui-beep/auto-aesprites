// AVE Studio kinetic word ad: one word per beat on hard background swaps that speed up (structure and motion
// taken from the reference ad), AVE colours and words, our real logo at the end.
// Music: "New Bass 01" by Lily J (Mixkit, 126 BPM), started so its drop lands on "cut".
import React from "react";
import { AbsoluteFill, Composition, Easing, Html5Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/google-fonts/Outfit";

const { fontFamily: OUTFIT } = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] });

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out = { ...clamp, easing: Easing.out(Easing.cubic) };
const INK = "#0E0E0E", OFF = "#F2EFE8", LIME = "#C8FF2E";
const BG = {
  off: `radial-gradient(ellipse at 20% 8%, #fdfcf8 0%, #ece7db 55%, #e1d8c4 100%)`,
  ink: `radial-gradient(ellipse at 80% 6%, #2e2e2b 0%, #141414 45%, ${INK} 100%)`,
};

// Word times sit on the music's grid (126 BPM, beat 0.476 s, drop at 2.00 s): one word a beat, then
// dotted half-beats, then half-beats, so the swaps speed up like the reference.
type Kind = "pop" | "blur" | "stack" | "slam" | "dot" | "type";
type Word = { t: number; text: string; kind: Kind; small?: string };
const WORDS: Word[] = [
  { t: 0.0, text: "we", kind: "pop" },
  { t: 0.81, text: "don't", kind: "stack", small: "we" },
  { t: 1.52, text: "just", kind: "pop" },
  { t: 2.0, text: "cut", kind: "slam", small: "just" },
  { t: 2.48, text: "we", kind: "pop" },
  { t: 2.95, text: "build", kind: "pop" },
  { t: 3.43, text: "hooks", kind: "pop" },
  { t: 3.9, text: "stories", kind: "pop" },
  { t: 4.38, text: "retention", kind: "pop" },
  { t: 4.74, text: "trust", kind: "blur" },
  { t: 5.1, text: "timing", kind: "pop" },
  { t: 5.45, text: "captions", kind: "pop" },
  { t: 5.81, text: "sound", kind: "blur" },
  { t: 6.17, text: "clarity", kind: "dot" },
  { t: 6.52, text: "moments", kind: "pop" },
  { t: 6.76, text: "edits", kind: "pop" },
  { t: 7.0, text: "that", kind: "pop" },
  { t: 7.24, text: "land.", kind: "type" },
];
const LOGO_T = 8.67;
const END_T = 11.0;
const TYPE_STEP = 3; // frames per letter on "land."
const LAND_HIT = WORDS[WORDS.length - 1].t + (5 * TYPE_STEP) / FPS;

const wordStyle = (color: string, size = 150): React.CSSProperties => ({
  fontFamily: OUTFIT, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.03, lineHeight: 1, color, whiteSpace: "nowrap",
});

// Little lime burst of strokes, used on the apostrophe of "don't".
const Spark: React.FC<{ fr: number }> = ({ fr }) => {
  const p = interpolate(fr, [2, 11], [0, 1], out);
  const o = interpolate(fr, [2, 5, 11, 14], [0, 1, 1, 0], clamp);
  return (
    <svg width={160} height={160} viewBox="-80 -80 160 160" style={{ position: "absolute", left: -80, top: -80, opacity: o, overflow: "visible" }}>
      {[-75, -40, -5].map((a) => {
        const r = (a * Math.PI) / 180, r0 = 20 + p * 22, r1 = 34 + p * 34;
        return <line key={a} x1={Math.cos(r) * r0} y1={Math.sin(r) * r0} x2={Math.cos(r) * r1} y2={Math.sin(r) * r1} stroke={LIME} strokeWidth={9} strokeLinecap="round" />;
      })}
    </svg>
  );
};

const WordCard: React.FC<{ w: Word; dark: boolean; len: number }> = ({ w, dark, len }) => {
  const fr = useCurrentFrame();
  const col = dark ? OFF : INK;
  const drift = 1 + (fr / Math.max(len, 1)) * 0.035;
  let main: React.ReactNode;
  let scale = interpolate(fr, [0, 5], [0.82, 1], out);
  let blur = interpolate(fr, [0, 4], [10, 0], out);
  let opacity = interpolate(fr, [0, 2], [0, 1], clamp);
  let y = interpolate(fr, [0, 5], [24, 0], out);

  if (w.kind === "blur") {
    // arrives out of focus, like the reference's "trust" and "sales"
    scale = interpolate(fr, [0, 9], [1.1, 1], out);
    blur = interpolate(fr, [0, 9], [30, 0], out);
    opacity = interpolate(fr, [0, 4], [0, 1], clamp);
    y = 0;
  }
  if (w.kind === "stack") {
    main = (
      <span style={{ position: "relative", display: "inline-block" }}>
        don<span style={{ color: LIME, position: "relative" }}>'
          <span style={{ position: "absolute", left: "50%", top: 28 }}><Spark fr={fr} /></span>
        </span>t
      </span>
    );
  } else if (w.kind === "slam") {
    const k = interpolate(fr, [0, 5], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
    scale = 1.9 - 0.9 * k;
    blur = interpolate(fr, [0, 3], [14, 0], clamp);
    y = 0;
    main = <span style={{ ...wordStyle(LIME, 330), letterSpacing: -12 }}>cut</span>;
  } else if (w.kind === "dot") {
    // dotless i with a lime dot that pops on a beat later
    const d = interpolate(fr, [3, 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
    main = (
      <span>
        clar
        <span style={{ position: "relative", display: "inline-block" }}>
          ı
          <span style={{ position: "absolute", left: "50%", top: 8, width: 30, height: 30, marginLeft: -15, borderRadius: 15, background: LIME, transform: `scale(${d})` }} />
        </span>
        ty
      </span>
    );
  } else if (w.kind === "type") {
    const n = Math.min(5, Math.floor(fr / TYPE_STEP) + 1);
    const hit = fr - 5 * TYPE_STEP;
    scale = hit >= 0 ? 1 + interpolate(hit, [0, 2, 8], [0, 0.06, 0], clamp) : 1;
    blur = 0; opacity = 1; y = 0;
    main = (
      <span>
        {"land".slice(0, Math.min(n, 4))}
        <span style={{ color: LIME, opacity: n >= 5 ? 1 : 0 }}>.</span>
      </span>
    );
  } else {
    main = w.text;
  }

  // a short camera shake on the slam
  const shake = w.kind === "slam" ? interpolate(fr, [3, 12], [1, 0], clamp) : 0;
  const sx = Math.sin(fr * 2.7) * 14 * shake, sy = Math.cos(fr * 3.1) * 10 * shake;

  return (
    <AbsoluteFill style={{ background: dark ? BG.ink : BG.off, alignItems: "center", justifyContent: "center", transform: `translate(${sx}px, ${sy}px)` }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${drift})` }}>
        {w.small && <div style={{ ...wordStyle(col, 78), marginBottom: w.kind === "slam" ? -18 : -6 }}>{w.small}</div>}
        <div style={{ ...wordStyle(col), opacity, filter: `blur(${blur}px)`, transform: `translateY(${y}px) scale(${scale})` }}>{main}</div>
      </div>
    </AbsoluteFill>
  );
};

// Our logo on black: focus-pull in, plain white (no lime on the logo).
const LogoCard: React.FC = () => {
  const fr = useCurrentFrame();
  const len = f(END_T - LOGO_T);
  const inP = interpolate(fr, [0, 14], [0, 1], out);
  const fadeOut = interpolate(fr, [len - 10, len], [1, 0], clamp);
  const logo = staticFile("ave/intro/logo-white-studio.png");
  const W = 780, H = Math.round((W * 652) / 1570);
  return (
    <AbsoluteFill style={{ background: BG.ink, alignItems: "center", justifyContent: "center", opacity: fadeOut }}>
      <div style={{ position: "relative", width: W, height: H, opacity: inP, filter: `blur(${(1 - inP) * 22}px)`, transform: `scale(${1.14 - 0.14 * inP + (fr / len) * 0.03})` }}>
        <Img src={logo} style={{ width: W, height: H }} />
      </div>
    </AbsoluteFill>
  );
};

// Sound design (real Mixkit recordings, public/sfx/mixkit-ave): the music carries the word swaps; only five
// moments get a sound, each placed so its peak lands on the frame. [time the peak lands, file, peak offset s, volume]
const KEYS = ["key-a", "key-b", "key-c", "key-a", "key-hard"];
const KEY_PEAK: Record<string, number> = { "key-a": 0.014, "key-b": 0.012, "key-c": 0.127, "key-hard": 0.113 };
const LAND_T = WORDS[WORDS.length - 1].t;
const SFX: [number, string, number, number][] = [
  [2.0, "impact-swell", 1.224, 0.55], // swells through "just", hits with the drop on "cut"
  [6.17 + 5 / FPS, "soft-pop", 0.048, 0.35], // the lime dot on "clarity"
  ...KEYS.map((k, i): [number, string, number, number] => [LAND_T + (i * TYPE_STEP) / FPS, k, KEY_PEAK[k], i === 4 ? 0.7 : 0.55]), // each letter of "land."
  [LAND_HIT, "whoosh-impact", 1.028, 0.6], // whooshes in over "that", hits as "land." completes; the music stops here
  [LOGO_T + 0.27, "bell-chime", 0.102, 0.5], // one soft note as the logo reads
];

const MUSIC_START = 20.9; // source drop at 22.90 s lands on "cut" (2.00 s)

const AveKinetic: React.FC = () => {
  const end = f(END_T);
  // music stops dead on the "land." boom, leaving the boom's tail and the chime for the logo
  const stop = f(LAND_HIT);
  const music = (fr: number) => 0.5 * interpolate(fr, [0, 3, stop - 1, stop + 2], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: INK }}>
      {WORDS.map((w, i) => {
        const next = i + 1 < WORDS.length ? WORDS[i + 1].t : LOGO_T;
        const len = f(next) - f(w.t);
        return (
          <Sequence key={i} from={f(w.t)} durationInFrames={len}>
            <WordCard w={w} dark={i % 2 === 1} len={len} />
          </Sequence>
        );
      })}
      <Sequence from={f(LOGO_T)} durationInFrames={end - f(LOGO_T)}>
        <LogoCard />
      </Sequence>
      <Html5Audio src={staticFile("ave/music/new-bass-01_lily-j_mixkit-720.mp3")} trimBefore={f(MUSIC_START)} volume={music} />
      {SFX.map(([t, file, peak, vol], i) => (
        <Sequence key={`s${i}`} from={f(t - peak)} durationInFrames={f(5)}>
          <Html5Audio src={staticFile(`sfx/mixkit-ave/${file}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const AveKineticComposition: React.FC = () => (
  <Composition id="AveKinetic" component={AveKinetic} durationInFrames={f(END_T)} fps={FPS} width={1080} height={1920} />
);
