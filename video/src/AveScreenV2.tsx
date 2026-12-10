// V1 screen ad, rebuilt: same story and words, redesigned cards, continuous motion. 16:9, 12.03 s, reference track.
// Elements carry across scenes (hero tile -> edit suite, calendar card -> sheet -> export capsule) instead of cutting.
// Rendered at 120 fps, then blended to 60 fps with ffmpeg for real motion blur.
import React from "react";
import { AbsoluteFill, Composition, Easing, Html5Audio, Img, interpolate, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadBric } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadInter } from "@remotion/google-fonts/InterTight";
import FEAT from "../public/ave/desk/features.json";

const { fontFamily: BRIC } = loadBric("normal", { weights: ["700", "800"], subsets: ["latin"] });
const { fontFamily: UI } = loadInter("normal", { weights: ["500", "600", "700"], subsets: ["latin"] });

const RFPS = 120;
const DURATION = 1444;
const W = 1920;
const H = 1080;
const INK = "#060706";
const PAPER_CARD = "#F6F4EE";
const TXT = "#16170F";
const MUTED = "#74736A";

const THEMES = {
  ave: {
    display: BRIC, accent: "#C8FF2E", rgb: "200,255,46", hot: "#F7FFD6", g1: "#E2FF6E", g3: "111,168,0", g4: "20,60,10", paper: "#EFEDE8", on: "#0A0C04", tileX: 815,
    a0: "With", a1: "AVE Studio", b: [["Just", 4.39, 0], ["send", 4.71, 0], ["it", 4.85, 1]] as [string, number, number][],
    c: [["Watch", 6.14, 0], ["it", 6.26, 0], ["land", 6.39, 1]] as [string, number, number][],
    d: [["Edits", 9.61, 0], ["that", 9.78, 0], ["land.", 10.24, 1]] as [string, number, number][],
    project: "Set_Cut_03", caps: ["WAIT", "FOR", "IT", "NOW"], tools: ["Cut", "Captions", "Motion", "Sound", "QA", "Deliver"],
    clips: ["podcast", "mic", "applause"], wide: "wide_mic",
    left: "Raw footage", leftChip: "3 new", rows: [["Full set", "42:10", "Picking"], ["Crowd work", "08:32", "Cutting"], ["The closer", "05:47", "Queued"]],
    right: "Your clips", rightLabels: ["HOLD IT", "WAIT", "THERE IT IS"],
    tiles: [["HOOK", "0:00"], ["PUNCH", "0:21"], ["TAG", "0:48"]], sheet: "Post schedule", sheetSub: "Four weeks, three a week", pill: "Exporting your clip",
  },
  apple: {
    display: UI, accent: "#FF6A13", rgb: "255,106,19", hot: "#FFF1D0", g1: "#FFC56A", g3: "200,30,0", g4: "70,10,0", paper: "#BFE3EE", on: "#120500", tileX: 690,
    a0: "With", a1: "Apple Intelligence", b: [["Just", 4.39, 0], ["Ask", 4.71, 1]] as [string, number, number][],
    c: [["See", 6.14, 0], ["The", 6.26, 0], ["Magic", 6.39, 1]] as [string, number, number][],
    d: [["Pro", 9.61, 0], ["Workflow", 9.78, 0], ["Unleashed", 10.24, 1]] as [string, number, number][],
    project: "Morning notes", caps: ["HI", "THERE", "ASK", "AWAY"], tools: ["Mail", "Notes", "Photos", "Music", "Maps", "Siri"],
    clips: ["creator", "editor", "cursor"], wide: "wide_editor",
    left: "Mail", leftChip: "3 new", rows: [["Summarize this", "Today", "Done"], ["Reply for me", "Today", "Draft"], ["Find the file", "Mon", "Found"]],
    right: "Notes", rightLabels: ["IMAGINE", "REWRITE", "SUMMARIZE"],
    tiles: [["WRITE", "Now"], ["ASK", "Now"], ["CREATE", "Now"]], sheet: "Calendar", sheetSub: "Your week, arranged", pill: "Processing",
  },
};
type Brand = keyof typeof THEMES;
let T = THEMES.ave;
const APPLE_PATH = "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701";
const isApple = () => T === THEMES.apple;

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
const pad3 = (n: number) => String(n).padStart(3, "0");
const still = (name: string, n = 40) => staticFile(`ave/desk/cards/${name}/${pad3(n)}.jpg`);
const live = (name: string, t: number, from: number) => still(name, 1 + (Math.max(0, Math.floor((t - from) * 30)) % 120));

// ---------- one light that travels through the whole film ----------
const LIGHT: [number, number, number, number, number, number][] = [
  [0, 50, 50, 120, 150, 1], [0.35, 50, 52, 62, 26, 0.85], [0.95, 50, 114, 62, 34, 0.55], [2.0, 50, 114, 62, 34, 0.42], [2.37, 50, 50, 92, 72, 1],
  [2.95, 50, 116, 92, 42, 0.66], [4.2, 50, 116, 80, 36, 0.5], [4.7, 50, 122, 40, 44, 0.7], [5.15, 50, 50, 34, 130, 1], [5.7, 50, 118, 72, 36, 0.52],
  [6.82, 50, 118, 72, 36, 0.46], [7.1, 50, -8, 66, 110, 1], [7.55, 50, 30, 120, 150, 0.68], [8.2, 50, 120, 90, 44, 0.55],
  [9.0, 50, 120, 90, 46, 0.62], [9.42, 50, 50, 122, 150, 1], [9.78, 50, 118, 82, 40, 0.55], [10.7, 50, 118, 82, 40, 0.5], [10.98, 50, -12, 34, 122, 0.95], [12.1, 50, -12, 38, 126, 0.8],
];
const glow = (x: number, y: number, rx: number, ry: number) =>
  `radial-gradient(ellipse ${rx}% ${ry}% at ${x}% ${y}%, ${T.hot} 0%, ${T.g1} 10%, ${T.accent} 24%, rgba(${T.rgb},.74) 36%, rgba(${T.g3},.56) 50%, rgba(${T.g3},.3) 62%, rgba(${T.g4},.2) 76%, rgba(${T.g4},.07) 88%, rgba(0,0,0,0) 100%)`;

const Light: React.FC<{ t: number; bass: number }> = ({ t, bass }) => {
  const times = LIGHT.map((k) => k[0]);
  const ch = (c: number) => interpolate(t, times, LIGHT.map((k) => k[c]), { ...clamp, easing: SOFT });
  const [x, y, rx, ry] = [ch(1), ch(2), ch(3), ch(4)];
  const a = Math.min(1, ch(5) * (0.86 + bass * 0.26));
  const wob = Math.sin(t * 1.3) * 3;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen" }}>
      <AbsoluteFill style={{ opacity: a, background: glow(x + wob, y, rx * (1 + Math.sin(t * 1.9) * 0.06), ry * (1 + bass * 0.08)) }} />
      <AbsoluteFill style={{ opacity: a * 0.42, background: glow(x - wob * 4 - 12, y + 4, rx * 0.8, ry * 1.2) }} />
      <AbsoluteFill style={{ opacity: a * 0.42, background: glow(x + wob * 5 + 14, y + 2, rx * 0.7, ry * 1.1) }} />
    </AbsoluteFill>
  );
};

// ---------- shared surfaces ----------
const Rim: React.FC<{ r: number; angle: number; w?: number; a?: number }> = ({ r, angle, w = 2, a = 1 }) => (
  <div style={{ position: "absolute", inset: 0, borderRadius: r, padding: w, opacity: a, pointerEvents: "none", boxSizing: "border-box", background: `conic-gradient(from ${angle}deg, rgba(255,255,255,.95), rgba(255,255,255,.1) 20%, rgba(${T.rgb},.8) 44%, rgba(255,255,255,.08) 66%, rgba(255,255,255,.95) 100%)`, WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)", WebkitMaskComposite: "xor", maskComposite: "exclude" }} />
);

const HeroMark: React.FC<{ size: number }> = ({ size }) => isApple()
  ? <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24"><path d={APPLE_PATH} fill="#fff" /></svg>
  : <div style={{ width: size * 0.72, height: size * 0.72 * 0.56, overflow: "hidden", position: "relative" }}><Img src={staticFile("ave/intro/logo-white-studio.png")} style={{ width: size * 0.72, position: "absolute", top: 0, left: 0 }} /></div>;

const Tile: React.FC<{ size: number; angle: number; glowA?: number }> = ({ size, angle, glowA = 0.4 }) => {
  const r = size * 0.29;
  return (
    <div style={{ position: "relative", width: size, height: size, borderRadius: r, boxShadow: `0 ${size * 0.16}px ${size * 0.44}px rgba(0,0,0,.55), 0 0 ${size * 0.5}px rgba(${T.rgb},${glowA})` }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: r, backdropFilter: "blur(18px) saturate(1.5)", background: `linear-gradient(155deg, rgba(255,255,255,.3) 0%, rgba(255,255,255,.07) 46%, rgba(${T.rgb},.2) 100%)` }} />
      <div style={{ position: "absolute", left: "9%", right: "9%", top: "5%", height: "38%", borderRadius: `${r}px ${r}px 50% 50%`, background: "linear-gradient(180deg, rgba(255,255,255,.34), rgba(255,255,255,0))" }} />
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><HeroMark size={size} /></div>
      <Rim r={r} angle={angle} w={Math.max(2, size * 0.016)} />
    </div>
  );
};

const Cursor: React.FC<{ x: number; y: number; press?: number; op?: number }> = ({ x, y, press = 0, op = 1 }) => (
  <svg width={70} height={84} viewBox="0 0 32 38" style={{ position: "absolute", left: x, top: y, opacity: op, transform: `scale(${1 - press * 0.2})`, transformOrigin: "0 0", filter: "drop-shadow(0 8px 14px rgba(0,0,0,.5))" }}>
    <path d="M3 2 L29 19 L17 21 L11 34 Z" fill="#fff" stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

// Letters rise and sharpen; on the way out they lift and soften.
const Rise: React.FC<{ t: number; at: number; text: string; hot?: boolean; exit?: number; color?: string }> = ({ t, at, text, hot, exit, color }) => {
  const focus = ramp(t, at, at + 0.5);
  const out = exit === undefined ? 0 : ramp(t, exit, exit + 0.34, SOFT);
  return (
    <span style={{ display: "inline-block", color: color ?? (hot ? T.accent : "#fff"), filter: `blur(${(1 - focus) * 12 + out * 9}px)` }}>
      {text.split("").map((c, i) => {
        const p = ramp(t, at + i * 0.014, at + i * 0.014 + 0.62);
        const e = exit === undefined ? 0 : ramp(t, exit + i * 0.008, exit + i * 0.008 + 0.3, SOFT);
        return <span key={i} style={{ display: "inline-block", whiteSpace: "pre", opacity: Math.min(1, p * 2.2) * (1 - e), transform: `translateY(${(1 - p) * 42 - e * 30}px)` }}>{c}</span>;
      })}
    </span>
  );
};

const Line_: React.FC<{ y?: number; size?: number; children: React.ReactNode; shadow?: boolean }> = ({ y = 540, size = 104, children, shadow }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, transform: "translateY(-50%)", display: "flex", justifyContent: "center", alignItems: "center", gap: size * 0.26, fontFamily: T.display, fontWeight: isApple() ? 600 : 700, fontSize: size, letterSpacing: "-0.03em", whiteSpace: "nowrap", textShadow: shadow ? "0 6px 40px rgba(0,0,0,.6)" : undefined }}>
    {children}
  </div>
);

// ---------- 0 to 2.4 s: With [tile] Brand ----------
const Intro: React.FC<{ t: number }> = ({ t }) => {
  if (t > 2.6) return null;
  const open = ramp(t, 1.02, 1.5);
  const tint = ramp(t, 1.49, 1.95, SOFT);
  const out = ramp(t, 2.3, 2.52, SOFT);
  return (
    <div style={{ opacity: 1 - out, filter: `blur(${out * 12}px)` }}>
      <Line_>
        <Rise t={t} at={0.07} text={T.a0} />
        <div style={{ width: 8 + open * 190 }} />
        <Rise t={t} at={0.56} text={T.a1} color={interpolateColors(tint, [0, 1], ["#ffffff", T.accent])} />
      </Line_>
    </div>
  );
};

// The tile lives across the intro and the suite, so it is one element.
const HeroTile: React.FC<{ t: number }> = ({ t }) => {
  if (t < 1.0 || t > 4.45) return null;
  const pop = ramp(t, 1.02, 1.62, Easing.out(Easing.back(1.5)));
  const press = interpolate(t, [2.1, 2.17, 2.38], [0, 1, 0], { ...clamp, easing: SOFT });
  const move = ramp(t, 2.37, 3.15, EXPO_IO);
  const out = ramp(t, 4.0, 4.42, EXPO_IN);
  const x = mix(T.tileX, W / 2, move);
  const y = mix(540, 940, move) + Math.sin(t * 2.1) * 5 * move + out * 90;
  const size = mix(180, 150, move);
  const cur = ramp(t, 1.5, 2.12, SOFT);
  // cursor travels on a curve and then rides with the tile
  const cx = mix(mix(1420, T.tileX + 6, cur), W / 2 + 18, move);
  const cy = mix(mix(840, 556, cur) - Math.sin(cur * Math.PI) * 120, 958, move) + out * 90;
  return (
    <>
      <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2, transform: `scale(${pop * (1 - press * 0.12) * (1 - out * 0.3)})`, opacity: Math.min(1, pop * 3) * (1 - out) }}>
        <Tile size={size} angle={t * 120} glowA={0.32 + 0.3 * ramp(t, 1.5, 2.0, SOFT)} />
      </div>
      {t > 1.48 && <Cursor x={cx} y={cy} press={press} op={ramp(t, 1.5, 1.72, SOFT) * (1 - out)} />}
    </>
  );
};

// ---------- 2.4 to 4.4 s: the edit suite ----------
const TOOL_AT = [2.74, 2.86, 3.04, 3.32, 3.78, 3.92];
const CUT_AT = [3.04, 3.32, 3.78];

const ToolIcon: React.FC<{ i: number; color: string }> = ({ i, color }) => {
  const c = { stroke: color, strokeWidth: 2.6, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const shapes = [
    <g key="0" {...c}><circle cx="13" cy="35" r="5" /><circle cx="35" cy="35" r="5" /><path d="M16.5 31L35 9M31.5 31L13 9" /></g>,
    <g key="1" {...c}><rect x="6" y="11" width="36" height="26" rx="6" /><path d="M13 22h12M29 22h6M13 29h7M24 29h11" /></g>,
    <g key="2" {...c}><path d="M7 37C15 37 15 11 24 11s9 26 17 26" /><circle cx="24" cy="11" r="3.4" fill={color} /></g>,
    <g key="3" {...c}><path d="M8 21v6M16 14v20M24 8v32M32 15v18M40 21v6" /></g>,
    <g key="4" {...c}><circle cx="24" cy="24" r="17" /><path d="M16 24.5l6 6 11-12" /></g>,
    <g key="5" {...c}><path d="M24 7v23M15 21.5l9 9 9-9M9 40h30" /></g>,
  ];
  return <svg width={40} height={40} viewBox="0 0 48 48">{shapes[i]}</svg>;
};

const PANEL_W = 1400;
const PANEL_H = 700;
const TL_X = 322;
const TL_W = 1030;

const Suite: React.FC<{ t: number; bass: number }> = ({ t, bass }) => {
  if (t < 2.4 || t > 4.46) return null;
  const rise = ramp(t, 2.42, 3.25);
  const out = ramp(t, 4.0, 4.44, EXPO_IN);
  const play = ramp(t, 2.72, 4.2, SOFT);
  const rx = mix(26, 13, rise) + out * 26;
  const ry = interpolate(t, [2.6, 4.2], [-5, 5], { ...clamp, easing: SOFT });
  const item = (at: number, d = 0.55) => ramp(t, at, at + d);
  const lay = (z: number, p: number): React.CSSProperties => ({ transform: `translateZ(${z * p}px) translateY(${(1 - p) * 34}px)`, opacity: Math.min(1, p * 1.8) });

  // sliding highlight on the dock, from tool to tool
  const active = interpolate(t, TOOL_AT, TOOL_AT.map((_, i) => i), { ...clamp, easing: EXPO });
  const cuts = CUT_AT.map((c) => ramp(t, c, c + 0.5));
  const segs = [0, 0.27, 0.52, 0.78, 1];
  const capP = TOOL_AT.slice(0, 4).map((a) => ramp(t, a, a + 0.42, Easing.out(Easing.back(2))));
  const shown = [0.3, 0.56, 0.81].filter((x) => play >= x).length; // the caption under the playhead
  const bars = new Array(118).fill(0).map((_, i) => FEAT.peaks[Math.floor((i / 118) * 180)]);
  const sec = play * 48;
  const clipNames = [T.clips[0], T.clips[1], T.clips[2], T.clips[1]];
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1700, perspectiveOrigin: "50% 42%" }}>
      <div style={{ position: "absolute", left: (W - PANEL_W) / 2, top: 88 + (1 - rise) * 500 - out * 40, width: PANEL_W, height: PANEL_H, transformOrigin: "50% 100%", transformStyle: "preserve-3d", opacity: 1 - out, transform: `translateZ(${-out * 620}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${mix(0.8, 1, rise)})`, fontFamily: UI, color: "#fff" }}>
        {/* glass base */}
        <div style={{ position: "absolute", inset: 0, borderRadius: 48, backdropFilter: "blur(30px) saturate(1.5)", background: "linear-gradient(165deg, rgba(40,44,34,.66) 0%, rgba(13,15,11,.8) 58%, rgba(13,15,11,.7) 100%)", boxShadow: "0 60px 130px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.2)" }} />
        <div style={{ position: "absolute", inset: 0 }}><Rim r={48} angle={t * 70 + 40} /></div>

        {/* title bar */}
        <div style={{ position: "absolute", left: 44, right: 44, top: 30, height: 44, display: "flex", alignItems: "center", gap: 18, ...lay(24, item(2.62)) }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: T.accent, boxShadow: `0 0 16px rgba(${T.rgb},.9)` }} />
          <div style={{ fontWeight: 600, fontSize: 28, letterSpacing: "-0.01em" }}>{T.project}</div>
          <div style={{ flex: 1 }} />
          <div style={{ fontWeight: 500, fontSize: 25, color: "rgba(255,255,255,.62)", fontVariantNumeric: "tabular-nums" }}>{`00:${String(Math.floor(sec)).padStart(2, "0")}:${String(Math.floor((sec % 1) * 24)).padStart(2, "0")}`}</div>
        </div>

        {/* preview */}
        <div style={{ position: "absolute", left: 44, top: 96, width: 246, height: 437, borderRadius: 26, overflow: "hidden", background: "#000", boxShadow: `0 26px 54px rgba(0,0,0,.55), 0 0 0 2px rgba(${T.rgb},.9), 0 0 46px rgba(${T.rgb},.34)`, ...lay(90, item(2.66)) }}>
          <Img src={live(T.clips[1], t, 2.4)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.04 + play * 0.05})` }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 56%, rgba(0,0,0,.55) 100%)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 44, textAlign: "center" }}>
            <span style={{ display: "inline-block", padding: "4px 18px 6px", borderRadius: 11, background: T.accent, color: T.on, fontFamily: T.display, fontWeight: 800, fontSize: 48, letterSpacing: "-0.02em", transform: `scale(${0.8 + capP[shown] * 0.2})`, opacity: t > TOOL_AT[0] ? 1 : 0 }}>{T.caps[shown]}</span>
          </div>
        </div>

        {/* video track */}
        <div style={{ position: "absolute", left: TL_X, top: 110, width: TL_W, height: 128, ...lay(44, item(2.74)) }}>
          {segs.slice(0, -1).map((s, i) => {
            const offs = cuts.reduce((n, c, k) => n + (i > k ? c * 8 : -c * 8), 0);
            const w = (segs[i + 1] - s) * TL_W - 12;
            return (
              <div key={i} style={{ position: "absolute", left: s * TL_W + offs + 6, top: 0, width: w, height: 128, borderRadius: 16, overflow: "hidden", boxShadow: "inset 0 0 0 2px rgba(255,255,255,.28)", backgroundImage: `url(${still(clipNames[i], 20 + i * 18)})`, backgroundSize: "96px 128px", backgroundPosition: `${-i * 30}px 0` }}>
                <div style={{ position: "absolute", left: 10, top: 8, padding: "2px 10px", borderRadius: 8, background: "rgba(0,0,0,.6)", fontSize: 20, fontWeight: 600 }}>{`Clip ${i + 1}`}</div>
              </div>
            );
          })}
        </div>

        {/* caption track */}
        <div style={{ position: "absolute", left: TL_X, top: 254, width: TL_W, height: 60, ...lay(34, item(2.8)) }}>
          {T.caps.map((c, i) => (
            <div key={c} style={{ position: "absolute", left: [0.04, 0.3, 0.56, 0.81][i] * TL_W, width: 168, height: 56, borderRadius: 14, background: `rgba(${T.rgb},.16)`, boxShadow: `inset 0 0 0 2px rgba(${T.rgb},.82)`, color: T.accent, fontWeight: 700, fontSize: 25, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(1, capP[i] * 2), transform: `scale(${capP[i]})` }}>{c}</div>
          ))}
        </div>

        {/* audio track */}
        <div style={{ position: "absolute", left: TL_X + 6, top: 332, width: TL_W - 12, height: 108, display: "flex", alignItems: "center", justifyContent: "space-between", ...lay(24, item(2.86)) }}>
          {bars.map((b, i) => {
            const on = i / bars.length < play;
            return <div key={i} style={{ width: 4.5, borderRadius: 3, height: 8 + b * (0.7 + bass * 0.5) * 92, background: on ? T.accent : "rgba(255,255,255,.34)" }} />;
          })}
        </div>

        {/* playhead */}
        <div style={{ position: "absolute", left: TL_X + 6 + play * (TL_W - 12), top: 96, width: 3, height: 356, background: "#fff", boxShadow: "0 0 20px rgba(255,255,255,.8)", transform: "translateZ(70px)", opacity: item(2.74, 0.3) }}>
          <div style={{ position: "absolute", left: -9, top: -10, width: 21, height: 21, borderRadius: 11, background: "#fff" }} />
        </div>

        {/* dock */}
        <div style={{ position: "absolute", left: 320, width: 760, bottom: 34, height: 128, ...lay(110, item(2.72)) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 40, background: "rgba(255,255,255,.08)", boxShadow: "inset 0 1px 0 rgba(255,255,255,.26), 0 20px 44px rgba(0,0,0,.5)" }} />
          <div style={{ position: "absolute", top: 10, width: 106, height: 108, borderRadius: 30, left: 12 + active * 123.6, background: T.accent, boxShadow: `0 0 34px rgba(${T.rgb},.6)` }} />
          {T.tools.map((n, i) => {
            const on = Math.abs(active - i) < 0.5;
            return (
              <div key={n} style={{ position: "absolute", left: 12 + i * 123.6, top: 10, width: 106, height: 108, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5 }}>
                <ToolIcon i={i} color={on ? T.on : "#fff"} />
                <div style={{ fontSize: 20, fontWeight: 600, color: on ? T.on : "rgba(255,255,255,.76)" }}>{n}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ---------- 5.3 to 7.1 s: four cards around the line ----------
const Chip: React.FC<{ children: React.ReactNode; on?: boolean }> = ({ children, on }) => (
  <span style={{ padding: "5px 15px 6px", borderRadius: 30, fontSize: 24, fontWeight: 600, background: on ? T.accent : "#E6E3DA", color: on ? T.on : MUTED }}>{children}</span>
);

const Paper: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) => (
  <div style={{ position: "relative", width: w, height: h, borderRadius: 52, background: `linear-gradient(165deg, #FFFFFF 0%, ${PAPER_CARD} 46%, #EAE7DE 100%)`, boxShadow: "0 40px 100px rgba(0,0,0,.55), inset 0 2px 0 #fff, inset 0 0 0 1.5px rgba(0,0,0,.05)", overflow: "hidden", fontFamily: UI, color: TXT }}>
    {children}
  </div>
);

const RawCard: React.FC<{ t: number }> = ({ t }) => (
  <Paper w={1080} h={600}>
    <div style={{ position: "absolute", left: 590, right: 44, top: 40, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ fontSize: 48, fontWeight: 700, letterSpacing: "-0.02em" }}>{T.left}</div>
      <Chip on>{T.leftChip}</Chip>
    </div>
    {T.rows.map(([a, b, c], i) => (
      <div key={a} style={{ position: "absolute", left: 590, right: 44, top: 128 + i * 150, height: 130, display: "flex", alignItems: "center", gap: 22 }}>
        <div style={{ width: 96, height: 124, borderRadius: 18, overflow: "hidden", flexShrink: 0, boxShadow: "0 10px 22px rgba(0,0,0,.2)" }}>
          <Img src={still(T.clips[i], 30 + i * 22)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 33, fontWeight: 700, letterSpacing: "-0.01em" }}>{a}</div>
          <div style={{ fontSize: 25, fontWeight: 500, color: MUTED, margin: "2px 0 11px" }}>{`${b}  ·  ${c}`}</div>
          <div style={{ height: 9, borderRadius: 5, background: "#E0DDD3", overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 5, background: TXT, width: `${[92, 58, 22][i] * ramp(t, 5.5 + i * 0.1, 6.7, SOFT)}%` }} />
          </div>
        </div>
      </div>
    ))}
  </Paper>
);

const ClipsCard: React.FC<{ t: number }> = ({ t }) => (
  <Paper w={1080} h={600}>
    <div style={{ position: "absolute", left: 46, top: 40, fontSize: 48, fontWeight: 700, letterSpacing: "-0.02em" }}>{T.right}</div>
    {T.clips.map((c, i) => (
      <div key={c} style={{ position: "absolute", left: 46 + i * 182, top: 122, width: 168, height: 298, borderRadius: 24, overflow: "hidden", boxShadow: "0 16px 32px rgba(0,0,0,.28)" }}>
        <Img src={i === 0 ? live(c, t, 5.3) : still(c, 26 + i * 30)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center" }}>
          <span style={{ padding: "2px 8px 4px", borderRadius: 7, background: T.accent, color: T.on, fontSize: 19, fontWeight: 700, whiteSpace: "nowrap" }}>{T.rightLabels[i]}</span>
        </div>
      </div>
    ))}
    <div style={{ position: "absolute", left: 46, top: 446, display: "flex", gap: 12 }}><Chip on>3 ready</Chip><Chip>Checked</Chip></div>
  </Paper>
);

const MomentsCard: React.FC<{ bass: number }> = ({ bass }) => (
  <Paper w={984} h={348}>
    <div style={{ position: "absolute", left: 40, right: 40, bottom: 34, display: "flex", gap: 22 }}>
      {T.tiles.map(([s, time], i) => {
        const dark = i === 1;
        const on = i === 0;
        return (
          <div key={s} style={{ flex: 1, height: 178, borderRadius: 30, padding: "18px 24px", boxSizing: "border-box", position: "relative", overflow: "hidden", background: on ? `linear-gradient(150deg, ${T.g1}, ${T.accent})` : dark ? "linear-gradient(150deg, #2B2D26, #111210)" : "#E4E1D7", color: on ? T.on : dark ? "#fff" : TXT }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 23, fontWeight: 600, opacity: 0.74 }}><span>{`0${i + 1}`}</span><span>{time}</span></div>
            <div style={{ fontFamily: T.display, fontWeight: 800, fontSize: 56, letterSpacing: "-0.02em", marginTop: 4 }}>{s}</div>
            <div style={{ position: "absolute", left: 24, right: 24, bottom: 16, height: 24, display: "flex", alignItems: "center", gap: 5 }}>
              {new Array(26).fill(0).map((_, k) => (
                <div key={k} style={{ flex: 1, borderRadius: 2, background: "currentColor", opacity: 0.55, height: 4 + FEAT.peaks[(k * 6 + i * 40) % 180] * (0.6 + bass * 0.6) * 20 }} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  </Paper>
);

const DAYS = "MON TUE WED THU FRI SAT SUN".split(" ");
const BOOKED = [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26];
const SchedGrid: React.FC<{ scale: number; t: number }> = ({ scale: s, t }) => (
  <>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 11 * s, marginBottom: 10 * s }}>
      {DAYS.map((d) => <div key={d} style={{ fontSize: 22 * s, fontWeight: 600, textAlign: "center", color: MUTED }}>{d}</div>)}
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 11 * s }}>
      {new Array(28).fill(0).map((_, i) => {
        const b = BOOKED.indexOf(i);
        const pop = b < 0 ? 1 : ramp(t, 7.08 + b * 0.035, 7.48 + b * 0.035, Easing.out(Easing.back(2)));
        return (
          <div key={i} style={{ height: 112 * s, borderRadius: 20 * s, position: "relative", overflow: "hidden", background: "#E9E6DD", color: "#6B6A61", fontSize: 26 * s, fontWeight: 600 }}>
            {b >= 0 && (
              <div style={{ position: "absolute", inset: 0, borderRadius: 20 * s, overflow: "hidden", transform: `scale(${pop})` }}>
                <Img src={still(T.clips[b % 3], b % 3 === 0 ? 16 + (b % 2) * 24 : 16 + b * 8)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", inset: 0, boxShadow: `inset 0 0 0 ${4 * s}px ${T.accent}`, borderRadius: 20 * s }} />
              </div>
            )}
            <span style={{ position: "absolute", left: 13 * s, top: 8 * s, ...(b >= 0 ? { color: T.on, background: T.accent, borderRadius: 9 * s, padding: `0 ${8 * s}px` } : {}) }}>{i + 1}</span>
          </div>
        );
      })}
    </div>
  </>
);

const CalendarCard: React.FC<{ t: number }> = ({ t }) => (
  <Paper w={984} h={396}>
    <div style={{ padding: "20px 90px 0" }}>
      <div style={{ fontSize: 34, fontWeight: 700, marginBottom: 8, letterSpacing: "-0.02em" }}>{T.sheet}</div>
      <SchedGrid scale={0.5} t={t + 3} />
    </div>
  </Paper>
);

const Tunnel: React.FC<{ t: number; bass: number }> = ({ t, bass }) => {
  if (t < 5.25 || t > 7.2) return null;
  const go = ramp(t, 6.84, 7.18, EXPO_IN);
  const dolly = interpolate(t, [5.4, 6.86], [-90, 40], { ...clamp, easing: SOFT }) + go * 760;
  const swayX = interpolate(t, [5.4, 6.9], [-2.4, 2.4], { ...clamp, easing: SOFT });
  const wall = (x: number, y: number, ry: number, rx: number, at: number, seed: number) => {
    const p = ramp(t, at, at + 0.82);
    const k = 1 - p;
    const fx = Math.sin(t * 1.4 + seed) * 7;
    const fy = Math.cos(t * 1.15 + seed * 2) * 7;
    return `translate(-50%,-50%) translate3d(${x * (1 + k * 1.1) + fx}px,${y * (1 + k * 1.1) + fy}px,${-k * 300}px) rotateY(${ry + k * (ry > 0 ? 18 : -18)}deg) rotateX(${rx + k * (rx > 0 ? 18 : rx < 0 ? -18 : 0)}deg)`;
  };
  const box = (tr: string, child: React.ReactNode) => <div style={{ position: "absolute", left: "50%", top: "50%", transform: tr }}>{child}</div>;
  return (
    <AbsoluteFill style={{ perspective: 912, opacity: 1 - ramp(t, 7.08, 7.18, SOFT) }}>
      <AbsoluteFill style={{ transformStyle: "preserve-3d", transform: `translateZ(${dolly}px) rotateY(${swayX}deg)` }}>
        {box(wall(-828, 0, 62, 0, 5.3, 1), <RawCard t={t} />)}
        {box(wall(828, 0, -62, 0, 5.36, 2), <ClipsCard t={t} />)}
        {box(wall(0, -402, 0, -60, 5.42, 3), <MomentsCard bass={bass} />)}
        {box(wall(0, 402, 0, 60, 5.48, 4), <CalendarCard t={t} />)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 7.0 to 9.7 s: the calendar lifts into a sheet, and the sheet becomes the export capsule ----------
const pctAt = (t: number) => 100 * interpolate(t, [8.16, 9.5], [0.04, 1], { ...clamp, easing: Easing.bezier(0.3, 0.12, 0.25, 1) });

const SheetCapsule: React.FC<{ t: number; bass: number }> = ({ t, bass }) => {
  if (t < 7.0 || t > 9.74) return null;
  const p = ramp(t, 7.0, 7.86);
  const m = ramp(t, 7.74, 8.26, EXPO_IO);
  const out = ramp(t, 9.48, 9.72, EXPO_IN);
  const w = mix(1240, 1650, m);
  const h = mix(910, 264, m);
  const r = mix(58, 132, m);
  const cx = mix(mix(1060, 800, p), W / 2, m);
  const cy = mix(mix(1290, 590, p), H / 2, m) + Math.sin(t * 1.6) * 6 * (1 - m);
  const rotX = mix(mix(54, 16, p), 0, m);
  const rotZ = mix(mix(-22, 7, p), 0, m);
  // Paper and glass overlap, so the sheet never disappears while it changes shape.
  const sheet = 1 - ramp(t, 7.86, 8.1, SOFT);
  const glass = ramp(t, 7.74, 7.98, SOFT);
  const sheetInk = 1 - ramp(t, 7.72, 7.9, SOFT);

  const TICK = 1 / 14;
  const q = Math.floor(t / TICK) * TICK;
  const shown = Math.round(pctAt(q));
  const settle = 1 - ramp(t, q, q + TICK);
  const fill = pctAt(t);
  const lines = ramp(t, 8.85, 9.42, SOFT);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", opacity: lines * (1 - out * 0.7) }}>
        {new Array(8).fill(0).map((_, i) => {
          const wv = Math.sin(t * 2.2 + i * 0.5) * 34;
          return <path key={i} d={`M ${720 + i * 42} 1090 C ${1060 + i * 34} ${820 + i * 20 + wv}, ${1450 + i * 14} ${870 + i * 16 - wv}, 1930 ${610 + i * 52 + wv * 0.5}`} stroke={i % 3 ? T.accent : T.hot} strokeWidth={5} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lines} strokeLinecap="round" />;
        })}
      </svg>
      <AbsoluteFill style={{ perspective: 1500 }}>
        <div style={{ position: "absolute", left: cx - w / 2, top: cy - h / 2, width: w, height: h, transform: `rotateX(${rotX}deg) rotateZ(${rotZ}deg) scale(${1 - out * 0.1 + bass * 0.006 * m})`, opacity: 1 - out, fontFamily: UI }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: r, boxShadow: "0 60px 130px rgba(0,0,0,.6)", background: PAPER_CARD, opacity: sheet }} />
          <div style={{ position: "absolute", inset: 0, borderRadius: r, overflow: "hidden", opacity: glass, backdropFilter: "blur(28px) saturate(1.5)", background: "linear-gradient(170deg, rgba(38,42,32,.62), rgba(12,14,10,.82))" }}>
            {/* liquid fill */}
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill}%`, borderRadius: `${r}px`, background: `linear-gradient(90deg, rgba(${T.rgb},.05) 0%, rgba(${T.rgb},.34) 58%, rgba(${T.rgb},.92) 100%)`, boxShadow: `18px 0 70px rgba(${T.rgb},.72)` }} />
            <div style={{ position: "absolute", left: 40, right: 40, top: 12, height: 86, borderRadius: 60, background: "linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0))" }} />
          </div>
          {glass > 0.01 && <Rim r={r} angle={t * 90} a={glass} />}
          {/* sheet content */}
          {sheetInk > 0.005 && (
            <div style={{ position: "absolute", inset: 0, padding: "46px 58px", color: TXT, opacity: sheetInk, overflow: "hidden", borderRadius: r }}>
              <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 26 }}>
                <div>
                  <div style={{ fontSize: 66, fontWeight: 700, letterSpacing: "-0.025em", lineHeight: 1.05 }}>{T.sheet}</div>
                  <div style={{ fontSize: 30, fontWeight: 500, color: MUTED, marginTop: 6 }}>{T.sheetSub}</div>
                </div>
                <Chip on>12 booked</Chip>
              </div>
              <SchedGrid scale={1.14} t={t} />
            </div>
          )}
          {/* capsule content */}
          <div style={{ position: "absolute", left: 90, right: 90, top: 0, bottom: 0, display: "flex", alignItems: "center", justifyContent: "space-between", color: "#fff", opacity: ramp(t, 8.06, 8.34, SOFT) }}>
            <div style={{ fontSize: 46, fontWeight: 600, letterSpacing: "-0.01em" }}>{T.pill}</div>
            <div style={{ fontFamily: T.display, fontWeight: isApple() ? 600 : 700, fontSize: 138, letterSpacing: "-0.03em", fontVariantNumeric: "tabular-nums", transform: `translateY(${settle * 7}px)` }}>{shown}%</div>
          </div>
        </div>
      </AbsoluteFill>
    </>
  );
};

const Sign: React.FC<{ t: number }> = ({ t }) => {
  if (t < 10.8) return null;
  const p = ramp(t, 10.87, 11.5);
  const paper = ramp(t, 11.31, 11.86);
  const mark = (ink: boolean) => (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: Math.min(1, p * 2.2), filter: `blur(${(1 - p) * 14}px)`, transform: `scale(${mix(0.8, 1, p) * (1 + (t - 10.87) * 0.026)})` }}>
        {isApple()
          ? <svg width={300} height={300} viewBox="0 0 24 24" style={{ display: "block" }}><path d={APPLE_PATH} fill={ink ? "#000" : "#fff"} /></svg>
          : <Img src={staticFile("ave/intro/logo-white-studio.png")} style={{ width: 680, display: "block", filter: ink ? "invert(1)" : undefined }} />}
      </div>
    </AbsoluteFill>
  );
  return (
    <>
      {mark(false)}
      <AbsoluteFill style={{ background: T.paper, clipPath: `circle(${paper * 1300}px at 50% 50%)` }}>{mark(true)}</AbsoluteFill>
    </>
  );
};

export const ScreenV2: React.FC<{ brand: Brand }> = ({ brand }) => {
  T = THEMES[brand];
  const t = useCurrentFrame() / RFPS;
  const bass = feat(FEAT.bass, t);
  const dx = Math.sin(t * 0.73) * 6 + Math.sin(t * 1.9 + 2) * 2;
  const dy = Math.sin(t * 0.91 + 1) * 4 + Math.sin(t * 2.3) * 1.6;
  const rot = Math.sin(t * 0.52 + 0.4) * 0.12;
  const grainStep = Math.floor(t * 24);
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${1.02 + bass * 0.009})` }}>
        <Light t={t} bass={bass} />
        <Intro t={t} />
        <Suite t={t} bass={bass} />
        <HeroTile t={t} />
        <Tunnel t={t} bass={bass} />
        {t > 4.3 && t < 6.45 && <Line_ shadow>{T.b.map(([w, at, hot]) => <Rise key={w} t={t} at={at} text={w} hot={!!hot} exit={6.0} />)}</Line_>}
        {t > 6.1 && t < 7.15 && <Line_ shadow>{T.c.map(([w, at, hot]) => <Rise key={w} t={t} at={at} text={w} hot={!!hot} exit={6.8} />)}</Line_>}
        <SheetCapsule t={t} bass={bass} />
        {t > 9.55 && t < 11.2 && <Line_ size={132}>{T.d.map(([w, at, hot]) => <Rise key={w} t={t} at={at} text={w} hot={!!hot} exit={10.72} />)}</Line_>}
        <Sign t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.13, backgroundImage: `url(${staticFile("ave/desk/grain.png")})`, backgroundPosition: `${(grainStep * 197) % 512}px ${(grainStep * 311) % 512}px` }} />
      <Html5Audio src={staticFile("ave/desk/audio.wav")} />
    </AbsoluteFill>
  );
};

export const ScreenV2Compositions: React.FC = () => (
  <>
    <Composition id="AveScreenV2" component={ScreenV2} defaultProps={{ brand: "ave" as Brand }} durationInFrames={DURATION} fps={RFPS} width={W} height={H} />
    <Composition id="AppleScreenV2" component={ScreenV2} defaultProps={{ brand: "apple" as Brand }} durationInFrames={DURATION} fps={RFPS} width={W} height={H} />
  </>
);
