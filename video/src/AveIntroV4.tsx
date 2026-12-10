// AVE Studio brand intro v4, 9:16, 35.6 s: beat for beat on the Solution Wagon reference (same text beats, layout,
// timing and type style: Montserrat, small lead line over a big line, secondary words in grey, focus-pull blur reveals,
// blur cross-dissolves, logo small at top centre, dark logo card at the end). Our own script (AVE words), images and logo.
// Music: "Back to Black" instrumental (user-supplied). Narration: Fish "Narration" voice, public/ave/intro/vo-v4.mp3; word times (narration s) from words-v4.json.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Html5Audio,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";

const { fontFamily: MONT } = loadFont("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] });

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const VO_AT = 0.3;
// Long pauses in the take are tightened: [start, length] (narration s) cut from the middle of each pause.
const CUTS: [number, number][] = [[4.78, 0.6], [8.405, 0.15], [12.555, 0.4], [21.805, 0.2], [27.475, 0.25]];
const cutBefore = (t: number) => CUTS.reduce((acc, [a, l]) => acc + Math.max(0, Math.min(l, t - a)), 0);
const CUT_TOTAL = cutBefore(1e9);
const v = (t: number) => t + VO_AT - cutBefore(t); // narration time -> film time
const film = (t: number) => t - cutBefore(t - VO_AT); // a time on the old (uncut) film timeline -> new film time
const END_T = 35.6 - CUT_TOTAL;

const INK = "#1c1c1c";
const SOFT = "#3d3d3d";
const GREY = "#8c8c8c";
const PAPER = "#EFEDE8";
const BLACK = "#080808";
const LIME = "#C8FF2E";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (fr: number, a: number, d: number) => interpolate(fr, [a, a + d], [0, 1], { ...clamp, easing: EASE });

// Images: B&W cut-outs on the paper. null = not made yet (Fish free plan: 3 a day); that beat is laid out type-only.
const IMG: Record<string, string | null> = {
  boatsFleet: "ave/intro/cut/boats-fleet.png", // the boats image split in two layers
  boatsFront: "ave/intro/cut/boats-front-lime.png", // our boat, in the brand lime
  walkerL: "ave/intro/user/walker-l.png", // user-supplied assets, keyed / cut out, made B&W (no neon)
  walkerR: "ave/intro/user/walker-r.png",
  statue: "ave/intro/user/statue-bw.png",
  crt: "ave/intro/cut/02-crt.png",
  chess: "ave/intro/cut/03-chess.png",
  table: "ave/intro/user/table-bw.png",
  hook: "ave/intro/user/handshake-bw.png",
  trust: "ave/intro/user/hands-bw.png",
  fall: "ave/intro/user/fall-bw.png",
  eyeSmall: "ave/intro/user/eye-small.png",
  eyeBig: "ave/intro/user/eye-big.png",
  logo: "ave/intro/logo-white-studio.png",
};

// ---------- look ----------
const Paper: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: PAPER,
      backgroundImage:
        "linear-gradient(rgba(0,0,0,.035) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(0,0,0,.035) 1.5px,transparent 1.5px)",
      backgroundSize: "96px 96px",
    }}
  >
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 48%,transparent 45%,rgba(40,36,30,.30) 100%)" }} />
  </AbsoluteFill>
);

// Moving background: a faint dashed layout grid that drifts slowly, its dashes crawling (as in the reference).
const GridDrift: React.FC = () => {
  const fr = useCurrentFrame();
  const step = 216;
  const ox = (fr * 0.35) % step, oy = (fr * 0.6) % step;
  const lines: React.ReactNode[] = [];
  for (let k = -1; k <= 6; k++) lines.push(<line key={`v${k}`} x1={k * step + ox} y1={-40} x2={k * step + ox} y2={1960} />);
  for (let k = -1; k <= 10; k++) lines.push(<line key={`h${k}`} x1={-40} y1={k * step + oy} x2={1120} y2={k * step + oy} />);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <g stroke="rgba(40,36,30,.13)" strokeWidth={2} strokeDasharray="14 12" strokeDashoffset={-fr * 0.8}>{lines}</g>
    </svg>
  );
};

// Spinning chrome pieces in the corners: a polished metal crescent that turns slowly around the corner.
const Chrome: React.FC<{ x: number; y: number; size: number; speed: number; phase: number; id: string }> = ({ x, y, size, speed, phase, id }) => {
  const fr = useCurrentFrame();
  const rot = phase + fr * speed;
  const tilt = Math.sin((fr + phase) / 40) * 12;
  return (
    <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ position: "absolute", left: x - size / 2, top: y - size / 2, overflow: "visible", filter: "drop-shadow(0 18px 18px rgba(0,0,0,.28))", transform: `rotate(${rot}deg) scaleY(${0.82 + tilt / 100})` }}>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f9f9f8" />
          <stop offset=".22" stopColor="#8d8d8b" />
          <stop offset=".42" stopColor="#ececea" />
          <stop offset=".6" stopColor="#3e3e3c" />
          <stop offset=".78" stopColor="#d9d9d6" />
          <stop offset="1" stopColor="#6a6a68" />
        </linearGradient>
        <linearGradient id={`${id}b`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset=".5" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* crescent: an outer arc minus an offset inner arc */}
      <path d="M -88 10 A 90 90 0 0 1 80 -40 Q 30 -20 10 30 Q -20 80 -88 10 Z" fill={`url(#${id}a)`} />
      <path d="M -70 0 A 72 72 0 0 1 60 -36 Q 20 -24 0 8 Q -30 40 -70 0 Z" fill={`url(#${id}b)`} />
    </svg>
  );
};
const CornerChrome: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <Chrome id="c1" x={20} y={40} size={300} speed={0.5} phase={20} />
    <Chrome id="c2" x={1070} y={60} size={240} speed={-0.42} phase={150} />
    <Chrome id="c3" x={1060} y={1880} size={320} speed={0.38} phase={260} />
    <Chrome id="c4" x={10} y={1890} size={230} speed={-0.55} phase={80} />
  </AbsoluteFill>
);

// Our logo, small, top centre (black on the paper).
const TopLogo: React.FC = () => (
  <div style={{ position: "absolute", top: 96, width: "100%", textAlign: "center" }}>
    <Img src={staticFile(IMG.logo!)} style={{ width: 230, filter: "brightness(0)", opacity: 0.92 }} />
  </div>
);

// ---------- type ----------
type Size = "s" | "m" | "l" | "xl" | "xxl";
const SIZE: Record<Size, [number, number, string]> = {
  // [font px, weight, colour]
  s: [44, 600, SOFT],
  m: [64, 700, INK],
  l: [96, 700, INK],
  xl: [116, 700, GREY],
  xxl: [190, 800, GREY],
};

// One text line with the reference's focus-pull: out of a blur, slight scale-down and rise.
const T: React.FC<{ text: string; at: number; size?: Size; color?: string; heavyBlur?: boolean; style?: React.CSSProperties }> = ({ text, at, size = "l", color, heavyBlur, style }) => {
  const fr = useCurrentFrame();
  const p = ease(fr, at, heavyBlur ? 26 : 16);
  const [px, wt, col] = SIZE[size];
  return (
    <div
      style={{
        fontFamily: MONT, fontSize: px, fontWeight: wt, color: color ?? col, lineHeight: 1.08, letterSpacing: size === "s" ? -0.3 : -1.5,
        whiteSpace: "nowrap", opacity: p, filter: `blur(${(1 - p) * (heavyBlur ? 22 : 12)}px)`,
        transform: `translateY(${(1 - p) * 16}px) scale(${1.06 - 0.06 * p})`, ...style,
      }}
    >
      {text}
    </div>
  );
};

// ---------- scene frame ----------
// Scenes overlap by DISSOLVE so one blurs out while the next focuses in, as in the reference.
const DISSOLVE = 0.45;
type Tr = "left" | "right" | "up" | "down" | "zoom" | "iris" | "wipe" | "through";
// Transition into scene k+1 (the cut after scene k): pushes, an iris, a diagonal wipe, a fly-through, a drop.
const TR: Tr[] = ["left", "iris", "up", "through", "wipe", "left", "right", "iris", "zoom", "down", "through", "wipe", "left"];
const SceneIdx = React.createContext(0);
const W = 1080, H = 1920;
// Pushes: both scenes travel together. p: 0 = in place, 1 = fully off; dir 1 = arriving, -1 = leaving.
const move = (tr: Tr, p: number, dir: 1 | -1) =>
  tr === "left" ? `translateX(${dir * p * W}px)`
  : tr === "right" ? `translateX(${-dir * p * W}px)`
  : tr === "up" ? `translateY(${dir * p * H}px)`
  : tr === "down" ? `translateY(${-dir * p * H}px)`
  : tr === "through" ? `scale(${dir === 1 ? 1 - p * 0.18 : 1 + p * 0.6})`
  : tr === "zoom" ? `scale(${1 + dir * p * 0.06})`
  : tr === "wipe" && dir === -1 ? `translateX(${-p * 120}px)`
  : "";
const Scene: React.FC<{ len: number; children: React.ReactNode; push?: number }> = ({ len, children, push = 0.05 }) => {
  const fr = useCurrentFrame();
  const i = React.useContext(SceneIdx);
  const d = f(DISSOLVE);
  const curve = { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) };
  const inP = i === 0 ? 1 : interpolate(fr, [0, d], [0, 1], curve);
  const out = i === TR.length ? 0 : interpolate(fr, [len - d, len], [0, 1], curve);
  const tin: Tr = i === 0 ? "zoom" : TR[i - 1];
  const tout: Tr = i === TR.length ? "zoom" : TR[i];
  const fades = (t: Tr) => t === "zoom" || t === "through";
  const fadeIn = fades(tin) ? inP : 1;
  const fadeOut = fades(tout) ? 1 - out : tout === "iris" || tout === "wipe" ? 1 - out * 0.35 : 1;
  const soft = (t: Tr, p: number) => (fades(t) ? p * 14 : t === "iris" || t === "wipe" ? 0 : Math.sin(Math.PI * p) * 5);
  const blur = soft(tin, 1 - inP) + soft(tout, out);
  // iris / wipe reveal the arriving scene through a growing mask
  const clip =
    tin === "iris" ? `circle(${inP * 120}% at 50% 52%)`
    : tin === "wipe" ? `polygon(0 0, ${inP * 230}% 0, ${inP * 230 - 60}% 100%, 0 100%)`
    : undefined;
  return (
    <AbsoluteFill
      style={{
        opacity: fadeIn * fadeOut,
        filter: `blur(${blur}px)`,
        clipPath: clip,
        transform: `${move(tin, 1 - inP, 1)} ${move(tout, out, -1)} scale(${1 + (fr / len) * push})`,
      }}
    >
      {/* masked reveals carry their own paper, so the circle / diagonal edge reads over the old scene */}
      {(tin === "iris" || tin === "wipe") && inP < 1 && <Paper />}
      {children}
    </AbsoluteFill>
  );
};

// B&W cut-out with a slow drift. fadeTop hides the top edge of images that fill their frame (the chessboard).
const FADE_TOP = "linear-gradient(180deg,transparent 0%,transparent 30%,#000 52%)";
const FEATHER = "linear-gradient(90deg,transparent 0%,#000 16%,#000 84%,transparent 100%),linear-gradient(180deg,transparent 0%,#000 30%,#000 100%)";
const Pic: React.FC<{ src: string | null; top: number; width: number; len: number; from?: number; to?: number; rot?: number; feather?: boolean; fadeTop?: boolean }> = ({ src, top, width, len: L, from = 1, to = 1.08, rot = 0, feather, fadeTop }) => {
  const fr = useCurrentFrame();
  if (!src) return null;
  const s = ease(fr, 0, 24);
  return (
    <div style={{ position: "absolute", top, left: (1080 - width) / 2, width, height: width, opacity: s, transform: `translateY(${(1 - s) * 50 - (fr / L) * 24}px) scale(${interpolate(fr, [0, L], [from, to])}) rotate(${(fr / L) * rot}deg)` }}>
      <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "contain", ...(feather ? { WebkitMaskImage: FEATHER, WebkitMaskComposite: "source-in", maskImage: FEATHER, maskComposite: "intersect" } : {}), ...(fadeTop ? { WebkitMaskImage: FADE_TOP, maskImage: FADE_TOP } : {}) }} />
    </div>
  );
};

const Center: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>{children}</div>
);
const Left: React.FC<{ top: number; left?: number; children: React.ReactNode }> = ({ top, left = 120, children }) => (
  <div style={{ position: "absolute", top, left, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>{children}</div>
);

// Lime push-pin (the reference's blue pins, in our accent), drops in and lands.
const Pin: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const p = ease(fr, at, 14);
  return (
    <svg width={70} height={110} viewBox="0 0 70 110" style={{ transform: `translateY(${(1 - p) * -70}px) rotate(${(1 - p) * -25}deg)`, opacity: p, marginBottom: 6, overflow: "visible" }}>
      <ellipse cx="35" cy="104" rx="10" ry="3" fill="rgba(0,0,0,.25)" />
      <path d="M35 58 L35 104" stroke="#9a9a9a" strokeWidth={4} strokeLinecap="round" />
      <path d="M18 54 h34 l-6 -14 h-22 z" fill={LIME} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <rect x="25" y="8" width="20" height="32" rx="5" fill={LIME} stroke={INK} strokeWidth={3} />
      <rect x="20" y="2" width="30" height="10" rx="5" fill={LIME} stroke={INK} strokeWidth={3} />
    </svg>
  );
};

// Arrow-cursor bullet for the list beat.
const Cursor: React.FC = () => (
  <svg width={38} height={38} viewBox="0 0 24 24" style={{ marginRight: 18, flex: "none" }}>
    <path d="M4 3 L19 11 L12 12.5 L9 19 Z" fill={INK} />
  </svg>
);

// "Swipe to keep watching" pill (our take on the reference's slide-to-answer): the knob slides across.
const Slider: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const p = ease(fr, at, 14);
  const k = interpolate(fr, [at + 10, at + 34], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <div style={{ position: "relative", width: 560, height: 116, borderRadius: 58, marginTop: 40, background: "linear-gradient(180deg,#f7f6f2,#dcdad4)", boxShadow: "0 22px 40px rgba(0,0,0,.18), inset 0 2px 0 #fff", opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${58 + k * 444}px`, borderRadius: 58, background: "rgba(200,255,46,.55)" }} />
      <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONT, fontWeight: 600, fontSize: 36, color: "#8a8a86", opacity: 1 - k * 0.8 }}>swipe to keep watching</div>
      <div style={{ position: "absolute", top: 10, left: 10 + k * 444, width: 96, height: 96, borderRadius: 48, background: "#fff", boxShadow: "0 6px 14px rgba(0,0,0,.25)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={38} height={38} viewBox="0 0 24 24"><path d="M8 5 L19 12 L8 19 Z" fill={INK} /></svg>
      </div>
    </div>
  );
};

// ---------- beats ----------
// [start, end] in film s; each cuts a beat before the line that opens the next.
// (written on the uncut timeline, mapped through the pause cuts)
const BEATS: [number, number][] = ([
  [0, 2.8], [2.8, 5.85], [5.85, 8.95], [8.95, 13.2], [13.2, 16.2], [16.2, 18.0], [18.0, 19.2],
  [19.2, 20.9], [20.9, 22.3], [22.3, 23.8], [23.8, 26.1], [26.1, 27.5], [27.5, 29.4], [29.4, 31.0],
] as [number, number][]).map(([a, b]) => [film(a), film(b)]);
const END_CARD = film(31.0);
const len = (i: number) => f(BEATS[i][1] + DISSOLVE) - f(BEATS[i][0]);
const at = (i: number, vo: number) => f(v(vo)) - f(BEATS[i][0]); // narration time -> frame inside beat i

// Boats: the fleet drifts as one layer (wider than the frame, so no cut edges); the front boat sails in and bobs.
const Boats: React.FC<{ len: number; faint?: boolean; sailOut?: boolean }> = ({ len: L, faint, sailOut }) => {
  const fr = useCurrentFrame();
  const inP = ease(fr, 0, 30);
  const fleetW = 1320, fleetH = (fleetW * 553) / 944;
  const boatW = 560;
  const bobY = Math.sin(fr / 9) * 7, bobR = Math.sin(fr / 13) * 2.5;
  const sail = sailOut ? ease(fr, 6, L) : 0;
  return (
    <AbsoluteFill style={{ opacity: faint ? 0.32 : 1, filter: faint ? "blur(3px)" : undefined }}>
      <div style={{ position: "absolute", left: (1080 - fleetW) / 2, top: 470, width: fleetW, height: fleetH, opacity: inP, transform: `translateY(${(1 - inP) * 40 - (fr / L) * 26 + Math.sin(fr / 17) * 3}px) scale(${1 + (fr / L) * 0.06})` }}>
        <Img src={staticFile(IMG.boatsFleet!)} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "absolute", left: (1080 - boatW) / 2, top: 1300, width: boatW, opacity: ease(fr, 6, 24), transform: `translate(${sail * 700}px,${(1 - ease(fr, 6, 30)) * 160 + bobY - sail * 120}px) rotate(${bobR - sail * 6}deg) scale(${1 + (fr / L) * 0.1 - sail * 0.3})` }}>
        <Img src={staticFile(IMG.boatsFront!)} style={{ width: "100%" }} />
      </div>
    </AbsoluteFill>
  );
};

// Walkers: the two men walk apart (left one left, right one right), with a small step bob.
const Walkers: React.FC<{ len: number }> = ({ len: L }) => {
  const fr = useCurrentFrame();
  const sc = 1000 / 1266, H = 947 * sc, left = 40, top = 630;
  const inP = ease(fr, 0, 24);
  const walk = (fr / L) * 46;
  const step = (k: number) => -Math.abs(Math.sin(fr / 6 + k)) * 5;
  return (
    <AbsoluteFill style={{ opacity: inP }}>
      {/* a soft ground shadow under each man, moving with him */}
      {[[left + 8 * sc + 225, -walk], [left + 653 * sc + 240, walk]].map(([cx, dx], k) => (
        <div key={k} style={{ position: "absolute", left: cx - 230, top: top + H - 34, width: 460, height: 64, borderRadius: "50%", background: "radial-gradient(ellipse at center,rgba(0,0,0,.38) 0%,rgba(0,0,0,.16) 45%,transparent 72%)", transform: `translateX(${dx}px) scaleX(${1 + Math.sin(fr / 6 + k * 1.6) * 0.05})` }} />
      ))}
      <Img src={staticFile(IMG.walkerL!)} style={{ position: "absolute", left: left + 8 * sc, top, height: H, transform: `translate(${-walk}px,${step(0)}px)` }} />
      <Img src={staticFile(IMG.walkerR!)} style={{ position: "absolute", left: left + 653 * sc, top, height: H, transform: `translate(${walk}px,${step(1.6)}px)` }} />
    </AbsoluteFill>
  );
};

// Eyes: two separate eyeballs drift in from opposite corners and keep floating (as in the reference).
const Eyes: React.FC = () => {
  const fr = useCurrentFrame();
  const a = ease(fr, 0, 30), b = ease(fr, 4, 34);
  return (
    <AbsoluteFill>
      <Img src={staticFile(IMG.eyeSmall!)} style={{ position: "absolute", left: -70, top: 400, width: 400, opacity: a, transform: `translate(${(1 - a) * -260 + Math.sin(fr / 20) * 8}px,${(1 - a) * -200 + Math.cos(fr / 23) * 10}px) rotate(${(1 - a) * -40 + Math.sin(fr / 30) * 4}deg)` }} />
      <Img src={staticFile(IMG.eyeBig!)} style={{ position: "absolute", left: 520, top: 1160, width: 720, opacity: b, transform: `translate(${(1 - b) * 320 + Math.cos(fr / 22) * 10}px,${(1 - b) * 260 + Math.sin(fr / 19) * 12}px) rotate(${(1 - b) * 50 + Math.cos(fr / 28) * 3}deg)` }} />
    </AbsoluteFill>
  );
};

// A big word lying on the floor in perspective, so the walkers' feet stand on it (as in the reference).
const FloorWord: React.FC<{ text: string; at: number }> = ({ text, at: a }) => {
  const fr = useCurrentFrame();
  const p = ease(fr, a, 26);
  return (
    <div style={{ position: "absolute", top: 1400, left: -100, right: -100, height: 230, perspective: 900, perspectiveOrigin: "50% 0%" }}>
      <div
        style={{
          textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 200, letterSpacing: -5, color: "#3f3f3f", lineHeight: 1,
          transform: `rotateX(${22 + (1 - p) * 30}deg) translateY(${(1 - p) * 60}px)`, transformOrigin: "50% 100%",
          opacity: p, filter: `blur(${(1 - p) * 16}px)`, textShadow: "0 18px 24px rgba(0,0,0,.18)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// A thin rule that draws out under a line.
const Rule: React.FC<{ at: number; width?: number }> = ({ at: a, width = 360 }) => {
  const fr = useCurrentFrame();
  return <div style={{ width, height: 4, marginTop: 18, background: INK, transform: `scaleX(${ease(fr, a, 20)})` }} />;
};

const SCENES: React.FC[] = [
  // 1. If you're / Comparing ... Us with other / Agencies
  () => (
    <Scene len={len(0)}>
      <Boats len={len(0)} />
      <Center top={290}><T text="If you're" at={at(0, 0)} size="s" /><T text="Comparing" at={at(0, 0.38)} /></Center>
      <Center top={1640}><T text="Us with other" at={at(0, 0.74)} size="s" /><T text="Agencies" at={at(0, 1.52)} size="xl" /></Center>
    </Scene>
  ),
  // 2. We're probably not / In the same ... Category (huge, grey, low)
  () => (
    <Scene len={len(1)}>
      <FloorWord text="Category" at={at(1, 3.62)} />
      <Walkers len={len(1)} />
      <Center top={360}><T text="We're probably not" at={at(1, 2.58)} size="s" /><T text="In the same" at={at(1, 3.32)} /></Center>
    </Scene>
  ),
  // 3. Agencies usually compete / On deliverables
  () => (
    <Scene len={len(2)}>
      <Pic src={IMG.statue} top={680} width={960} len={len(2)} from={1.0} to={1.07} />
      <Center top={380}><T text="Agencies usually compete" at={at(2, 5.66)} size="s" /><T text="On deliverables" at={at(2, 7.14)} size="l" color={GREY} /></Center>
    </Scene>
  ),
  // 4. List: Number of clips / Posting schedules / Turnaround time, over the monitor-head man
  () => (
    <Scene len={len(3)}>
      <Pic src={IMG.crt} top={760} width={1060} len={len(3)} to={1.1} />
      <Left top={360} left={150}>
        {([["Number of clips", 8.78], ["Posting schedules", 10.44], ["Turnaround time", 11.48]] as [string, number][]).map(([w, t]) => (
          <div key={w} style={{ display: "flex", alignItems: "center", margin: "10px 0" }}>
            <Cursor />
            <T text={w} at={at(3, t)} size="m" style={{ fontWeight: 600, fontSize: 58 }} />
          </div>
        ))}
      </Left>
    </Scene>
  ),
  // 5. But most / Content / Problems / Don't live there. (left-aligned over the chessboard)
  () => (
    <Scene len={len(4)} push={0.03}>
      <Pic src={IMG.chess} top={560} width={1420} len={len(4)} from={1.1} to={1.0} />
      <Left top={460}>
        <T text="But most" at={at(4, 13.0)} size="s" />
        <T text="Content" at={at(4, 13.54)} size="xl" color={GREY} heavyBlur />
        <T text="Problems" at={at(4, 14.1)} size="l" />
        <T text="Don't live there." at={at(4, 14.72)} size="s" />
      </Left>
    </Scene>
  ),
  // 6. They live / Inside the / Story
  () => (
    <Scene len={len(5)}>
      <Pic src={IMG.table} top={430} width={1120} len={len(5)} from={1.06} to={1.0} />
      <Center top={830}><T text="They live" at={at(5, 16.02)} size="s" /><T text="Inside the" at={at(5, 16.38)} size="m" /><T text="Story" at={at(5, 17.04)} size="xl" color={GREY} /></Center>
    </Scene>
  ),
  // 7. (pin) Hook / Clarity
  () => (
    <Scene len={len(6)}>
      <Pic src={IMG.hook} top={860} width={860} len={len(6)} rot={-3} />
      <Center top={460}><Pin at={at(6, 17.7)} /><T text="Hook" at={at(6, 17.82)} size="l" /><T text="Clarity" at={at(6, 17.92)} size="s" /></Center>
    </Scene>
  ),
  // 8. (pin) Retention / Systems + swipe pill
  () => (
    <Scene len={len(7)}>
      <Center top={460}><Pin at={at(7, 18.9)} /><T text="Retention" at={at(7, 18.98)} size="l" /><T text="Systems" at={at(7, 19.34)} size="s" /><Slider at={at(7, 19.5)} /></Center>
    </Scene>
  ),
  // 9. (pin) Audience / trust
  () => (
    <Scene len={len(8)}>
      <Pic src={IMG.trust} top={700} width={1200} len={len(8)} from={1.0} to={1.05} />
      <Center top={460}><Pin at={at(8, 20.62)} /><T text="Audience" at={at(8, 20.72)} size="l" /><T text="trust" at={at(8, 20.98)} size="s" /></Center>
    </Scene>
  ),
  // 10. When   those   are / Unclear (type only, big blur-to-sharp)
  () => (
    <Scene len={len(9)} push={0.02}>
      <div style={{ position: "absolute", top: 860, left: 130, right: 130, display: "flex", justifyContent: "space-between" }}>
        <T text="When" at={at(9, 22.14)} size="s" style={{ fontSize: 34 }} />
        <T text="those" at={at(9, 22.28)} size="s" style={{ fontSize: 34 }} />
        <T text="are" at={at(9, 22.5)} size="s" style={{ fontSize: 34 }} />
      </div>
      <Center top={920}><T text="Unclear" at={at(9, 22.66)} size="xl" color={INK} heavyBlur style={{ fontSize: 150 }} /></Center>
    </Scene>
  ),
  // 11. Better / Editing / Doesn't solve / The problem
  () => (
    <Scene len={len(10)}>
      <Pic src={IMG.fall} top={900} width={900} len={len(10)} rot={8} />
      <Left top={IMG.fall ? 520 : 720} left={150}>
        <T text="Better" at={at(10, 23.62)} size="s" />
        <T text="Editing" at={at(10, 23.82)} size="l" />
        <T text="Doesn't solve" at={at(10, 24.28)} size="s" />
        <T text="The problem" at={at(10, 24.98)} size="l" color={GREY} />
      </Left>
    </Scene>
  ),
  // 12. It just / Exposes it
  () => (
    <Scene len={len(11)}>
      <Eyes />
      <Center top={840}><T text="It just" at={at(11, 25.92)} size="s" /><T text="Exposes it" at={at(11, 26.36)} size="l" /></Center>
    </Scene>
  ),
  // 13. That's why / We're not / Competing
  () => (
    <Scene len={len(12)}>
      {/* callback to the opening: the fleet returns faintly while our boat sails off on its own */}
      <Boats len={len(12)} faint sailOut />
      <Center top={760}><T text="That's why" at={at(12, 27.28)} size="s" /><T text="We're not" at={at(12, 28.18)} size="xl" color={INK} /><T text="Competing" at={at(12, 28.7)} size="m" style={{ fontWeight: 600, color: SOFT }} /></Center>
    </Scene>
  ),
  // 14. For the / Same work
  () => (
    <Scene len={len(13)}>
      <Center top={820}><T text="For the" at={at(13, 29.18)} size="s" /><T text="Same work" at={at(13, 29.62)} size="xl" color={INK} heavyBlur /><Rule at={at(13, 29.9)} /></Center>
    </Scene>
  ),
];

// Logo card: black, the mark focuses in, a lime light sweep, tagline under it.
const EndCard: React.FC = () => {
  const fr = useCurrentFrame();
  const L = f(END_T - END_CARD);
  const inP = ease(fr, 0, 12);
  const mark = ease(fr, 4, 26);
  const wipe = ease(fr, 2, 22);
  const push = interpolate(fr, [0, L], [1, 1.07]);
  const sweep = interpolate(fr, [18, 50], [-40, 140], clamp);
  const rule = ease(fr, 24, 22);
  const fadeOut = interpolate(fr, [L - 12, L], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: BLACK, opacity: inP }}>
      <AbsoluteFill style={{ opacity: fadeOut, background: "radial-gradient(ellipse at 50% 46%,#1d1d1d 0%,#080808 60%)" }}>
        <div style={{ position: "absolute", top: 780, width: "100%", textAlign: "center", opacity: mark, filter: `blur(${(1 - mark) * 14}px)`, transform: `scale(${(0.94 + 0.06 * mark) * push})` }}>
          <div style={{ display: "inline-block", position: "relative", clipPath: `inset(-10% ${(1 - wipe) * 100}% -10% 0)` }}>
            <Img src={staticFile(IMG.logo!)} style={{ width: 560 }} />
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg,transparent ${sweep - 18}%,rgba(200,255,46,.85) ${sweep}%,transparent ${sweep + 18}%)`, mixBlendMode: "multiply" }} />
          </div>
        </div>
        <div style={{ position: "absolute", top: 1085, left: "50%", width: 420, height: 3, marginLeft: -210, background: "#5c5c58", transform: `scaleX(${rule})` }} />
        <div style={{ position: "absolute", top: 1120, width: "100%", display: "flex", justifyContent: "center", gap: 14, fontFamily: MONT, fontWeight: 600, fontSize: 42, letterSpacing: 1, color: "#d9d9d4" }}>
          {["Every", "frame,", "on", "purpose."].map((w, i) => {
            const p = ease(fr, 30 + i * 5, 18);
            return <span key={w} style={{ display: "inline-block", opacity: p, filter: `blur(${(1 - p) * 8}px)`, transform: `translateY(${(1 - p) * 18}px)`, color: i === 3 ? LIME : undefined }}>{w}</span>;
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- sound ----------
const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at: t, file, volume }) => (
  <Sequence from={f(t)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);
// "Back to Black" (instrumental), supplied by the user, who confirmed they are authorised to use it.
// The song's intro carries beats 1-9; its first full hit (source 21.65 s) lands on the cut to "Unclear" (beat 10).
// Low under the voice, lifts on the logo card, fades out.
const MUSIC_HIT = 21.65;
const DROP = BEATS[9][0];
const MUSIC_AT = DROP - MUSIC_HIT; // film time where the song starts
const musicVolume = (fr: number) => {
  const t = fr / FPS + MUSIC_AT;
  const lift = interpolate(t, [END_CARD, END_CARD + 0.5], [1, 1.7], clamp);
  const tail = interpolate(t, [END_T - 2.6, END_T], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  return MUSIC_GAIN * lift * tail;
};
const MUSIC_GAIN = 0.085;

// "Hook clarity" retake (vo-hook.mp3, speech starts 0.06 s in) placed so it starts where the old line did.
const HOOK_OUT = 17.62;
const HOOK_AT = 17.7;
const HOOK_BACK = 18.9;
// Kept ranges of the main take (narration s): everything except the pause cuts and the replaced hook line.
const VO_PIECES: [number, number][] = (() => {
  const gaps: [number, number][] = CUTS.map(([a, l]): [number, number] => [a, a + l]);
  gaps.push([HOOK_OUT, HOOK_BACK]);
  gaps.sort((x, y) => x[0] - y[0]);
  const out: [number, number][] = [];
  let t = 0;
  for (const [a, b] of gaps) {
    out.push([t, a]);
    t = b;
  }
  out.push([t, 31]);
  return out;
})();

const Bed: React.FC = () => (
  <>
    <Sequence from={f(MUSIC_AT)} layout="none">
      <Html5Audio src={staticFile("ave/music/back-to-black-instrumental.mp3")} volume={musicVolume} />
    </Sequence>
    {BEATS.slice(1).map(([t]) => (
      <Sfx key={t} at={t - 0.2} file="trending-sfx/06-deep-whoosh.wav" volume={0.05} />
    ))}
    {[8.78, 10.44, 11.48].map((t) => (
      <Sfx key={t} at={v(t)} file="premium-sfx/05-mac-click.wav" volume={0.3} />
    ))}
    {[17.7, 18.9, 20.62].map((t) => (
      <Sfx key={t} at={v(t) + 0.3} file="typography-sfx/02-pop.wav" volume={0.22} />
    ))}
    <Sfx at={DROP - 0.12} file="premium-sfx/03-depth-whoosh-hit.wav" volume={0.28} />
    <Sfx at={v(22.66)} file="typography-sfx/04-blur-up.wav" volume={0.2} />
    <Sfx at={END_CARD + 0.5} file="trending-sfx/05-sparkle.wav" volume={0.14} />
  </>
);

export const AveIntroV4: React.FC<{ stem?: "vo" | "bed" }> = ({ stem }) => (
  <AbsoluteFill style={{ background: PAPER }}>
    <Sequence durationInFrames={f(END_CARD + DISSOLVE)}>
      <Paper />
      <GridDrift />
      {SCENES.map((S, i) => (
        <Sequence key={i} from={f(BEATS[i][0])} durationInFrames={len(i)}>
          <SceneIdx.Provider value={i}>
            <S />
          </SceneIdx.Provider>
        </Sequence>
      ))}
      <CornerChrome />
      <TopLogo />
    </Sequence>
    <Sequence from={f(END_CARD)}>
      <EndCard />
    </Sequence>
    {stem !== "bed" && (
      <>
        {/* main take in pieces (pauses tightened), with "Hook clarity" (17.62-18.9 s, H dropped) swapped for a retake */}
        {VO_PIECES.map(([a, b]) => (
          <Sequence key={a} from={f(v(a))} durationInFrames={f(b - a)}>
            <Html5Audio src={staticFile("ave/intro/vo-v4-clear.wav")} trimBefore={f(a)} />
          </Sequence>
        ))}
        <Sequence from={f(v(HOOK_AT))}>
          <Html5Audio src={staticFile("ave/intro/vo-hook-clear.wav")} />
        </Sequence>
      </>
    )}
    {stem !== "vo" && <Bed />}
  </AbsoluteFill>
);

export const AveIntroV4Composition: React.FC = () => (
  <Composition id="AveIntroV4" component={AveIntroV4} defaultProps={{}} durationInFrames={f(END_T)} fps={FPS} width={1080} height={1920} />
);
