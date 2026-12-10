// Fat Cow Skincare trial edit: "Your Skin Needs Fat" voiceover video (9:16, 30 fps).
// Footage: Fat Cow's own B-roll (public/fatcow/shots, cut from public/fatcow/broll).
// Voice: cut + cleaned in ffmpeg (public/fatcow/vo/vo_clean.wav). Captions: src/fatcow_caps.json.
import React from "react";
import {
  AbsoluteFill, Audio, Composition, Easing, Sequence, OffthreadVideo,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import capsData from "./fatcow_caps.json";

const { fontFamily } = loadFont("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });

const FPS = 30;
const END = 40.3; // seconds
const BUTTER = "#F6D46A"; // the colour of the balm itself
const CREAM = "#F4EFE4";
const INK = "#1B1A17";
const SAGE = "#B9C29E"; // Fat Cow packaging green
const f = (s: number) => Math.round(s * FPS);

type Shot = { src: string; from: number; to: number; zoom?: number; ox?: number; oy?: number };
// zoom / origin push the frame toward the hands (the 0667 clip has them low-left).
const HANDS = { zoom: 1.45, ox: 38, oy: 78 };
const SHOTS: Shot[] = [
  { src: "s01_jar", from: 0, to: 1.56, zoom: 1.6, ox: 30, oy: 78 },
  { src: "s02_open", from: 1.56, to: 3.5, ...HANDS },
  { src: "s03_rub", from: 3.5, to: 6.6, ...HANDS },
  // 6.6 - 19.51: skin barrier diagram
  { src: "s07_molten", from: 19.51, to: 21.0 },
  { src: "s08_pipe", from: 21.0, to: 23.69 },
  { src: "s09_scoop", from: 23.69, to: 25.68, ...HANDS },
  { src: "s10_rub", from: 25.68, to: 28.2, ...HANDS },
  // 28.2 - 30.93: barrier diagram with a balm layer
  { src: "s12a_lid", from: 30.93, to: 32.6 },
  { src: "s12b_tub", from: 32.6, to: 34.13 },
  { src: "s13_tins", from: 34.13, to: 36.48 },
  { src: "s14_hero", from: 36.48, to: END, zoom: 1.35, ox: 45, oy: 72 },
];

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const dur = f(shot.to - shot.from);
  const punch = interpolate(frame, [0, 7], [1.1, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const drift = interpolate(frame, [0, dur], [1, 1.06]);
  const z = (shot.zoom ?? 1) * punch * drift;
  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: INK }}>
      <OffthreadVideo
        src={staticFile(`fatcow/shots/${shot.src}.mp4`)}
        muted
        style={{
          width: "100%", height: "100%", objectFit: "cover",
          transform: `scale(${z})`, transformOrigin: `${shot.ox ?? 50}% ${shot.oy ?? 50}%`,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- skin barrier diagram ("bricks and mortar") ----------
const COLS = 5, ROWS = 3, BW = 150, BH = 92, GAP = 18;
const WALL_W = COLS * BW + (COLS - 1) * GAP + BW / 2; // odd rows sit half a brick right
const WALL_X = (1080 - WALL_W) / 2, WALL_Y = 820;

const Droplet: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -26 C 10 -10 18 0 18 10 A 18 18 0 0 1 -18 10 C -18 0 -10 -10 0 -26 Z"
    fill="#6FB7E8" opacity={o}
  />
);

const Label: React.FC<{ text: string; x: number; y: number; at: number; color?: string }> = ({ text, x, y, at, color = INK }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 180 } });
  return (
    <div style={{
      position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`,
      fontFamily, fontWeight: 900, fontSize: 54, letterSpacing: 1, color, background: "white",
      padding: "10px 26px", borderRadius: 40, border: `5px solid ${INK}`, whiteSpace: "nowrap",
    }}>{text}</div>
  );
};

// t0 = timeline second the diagram starts at; frames below are relative to it.
const Barrier: React.FC<{ mode: "story" | "balm"; t0: number }> = ({ mode, t0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const r = (s: number) => f(s - t0); // timeline second -> local frame
  const inT = spring({ frame, fps, config: { damping: 16 } });

  // lipids (mortar) fill in on "lipids", drain on "isn't doing its job"
  const lipid = mode === "balm" ? 1
    : interpolate(frame, [r(8.6), r(9.6), r(15.3), r(16.6)], [0, 1, 1, 0.08], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const crack = mode === "balm" ? 0 : interpolate(frame, [r(15.6), r(17.0)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const showWater = mode === "balm" || frame >= r(11.2);
  const showOutside = mode === "story" && frame >= r(13.7) && frame < r(15.4);
  const balm = mode === "balm" ? interpolate(frame, [4, 22], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) }) : 0;

  const bricks: React.ReactNode[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let c = 0; c < COLS; c++) {
      const off = row % 2 ? BW / 2 : 0;
      const x = WALL_X + c * (BW + GAP) + off;
      const y = WALL_Y + row * (BH + GAP);
      const jitter = crack * ((c * 37 + row * 17) % 9 - 4) * 2.2;
      bricks.push(
        <rect key={`${row}-${c}`} x={x + jitter} y={y + jitter * 0.6} width={BW} height={BH} rx={18}
          fill={crack > 0.5 ? "#E7D9C4" : "#F0C9B4"} stroke={INK} strokeWidth={5}
          transform={`rotate(${jitter * 0.5} ${x + BW / 2} ${y + BH / 2})`} />,
      );
    }
  }
  const wallH = ROWS * BH + (ROWS - 1) * GAP;

  // droplets under the wall: bob up and bounce off the barrier, or escape when it's broken
  const drops = [0, 1, 2, 3, 4].map((i) => {
    const phase = (frame + i * 11) % 44;
    const baseY = WALL_Y + wallH + 150;
    const x = WALL_X + 70 + i * (WALL_W - 140) / 4;
    const escaping = mode === "story" && frame > r(16.0);
    if (escaping) {
      const k = Math.max(0, frame - r(16.0) - i * 5);
      return <Droplet key={i} x={x + Math.sin(k / 6 + i) * 10} y={baseY - k * 16} o={interpolate(k, [0, 40], [1, 0], { extrapolateRight: "clamp" })} />;
    }
    const bounce = Math.sin((phase / 44) * Math.PI) * 95;
    return <Droplet key={i} x={x} y={baseY - bounce} />;
  });

  const outside = [0, 1, 2, 3].map((i) => {
    const k = frame - r(13.7) - i * 4;
    const y = interpolate(k, [0, 9, 20], [WALL_Y - 330, WALL_Y - 40, WALL_Y - 260], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const x = WALL_X + 120 + i * 220;
    return <circle key={i} cx={x} cy={y} r={20} fill="#8A8A86" stroke={INK} strokeWidth={4} opacity={k < 0 ? 0 : 1} />;
  });

  // DRY / TIGHT / ROUGH
  const words: [string, number][] = [["DRY", 17.72], ["TIGHT", 18.38], ["ROUGH", 18.94]];

  return (
    <AbsoluteFill style={{ backgroundColor: mode === "balm" ? CREAM : CREAM, transform: `scale(${0.9 + 0.1 * inT})`, opacity: inT }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <pattern id="dots" width="36" height="36" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="3" fill={SAGE} opacity={0.45} />
          </pattern>
        </defs>
        <rect width={1080} height={1920} fill="url(#dots)" />
        {/* mortar (lipids) */}
        <rect x={WALL_X - 30} y={WALL_Y - 12} width={WALL_W + 60} height={wallH + 24} rx={24}
          fill={BUTTER} opacity={lipid} />
        {bricks}
        {/* cracks */}
        {crack > 0 && (
          <path d={`M ${WALL_X + 200} ${WALL_Y - 10} l 30 60 l -24 50 l 34 70 l -20 60 M ${WALL_X + 640} ${WALL_Y - 10} l -26 70 l 30 60 l -30 90`}
            stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round"
            strokeDasharray={600} strokeDashoffset={600 * (1 - crack)} />
        )}
        {/* balm layer */}
        {mode === "balm" && (
          <path d={`M ${WALL_X - 40} ${WALL_Y - 20} Q ${540} ${WALL_Y - 120} ${WALL_X + WALL_W + 40} ${WALL_Y - 20} L ${WALL_X + WALL_W + 40} ${WALL_Y - 70} Q 540 ${WALL_Y - 170} ${WALL_X - 40} ${WALL_Y - 70} Z`}
            fill={BUTTER} stroke={INK} strokeWidth={6}
            transform={`translate(${(1 - balm) * -1200} 0)`} />
        )}
        {showWater && drops}
        {showOutside && outside}
      </svg>

      {mode === "story" && <>
        {frame < r(15.3) && <Label text="SKIN CELLS" x={540} y={WALL_Y - 120} at={r(7.1)} />}
        {frame < r(16.2) && <Label text="LIPIDS" x={300} y={WALL_Y + wallH + 70} at={r(8.9)} color="#A26A00" />}
        {frame >= r(10.4) && frame < r(15.3) && <Label text="SKIN BARRIER" x={540} y={560} at={r(10.66)} />}
        {frame >= r(11.2) && frame < r(15.3) && <Label text="MOISTURE IN" x={740} y={WALL_Y + wallH + 300} at={r(12.4)} color="#2F7FB8" />}
        {words.map(([w, t], i) => {
          const p = spring({ frame: frame - r(t), fps, config: { damping: 10, stiffness: 220 } });
          if (frame < r(t)) return null;
          return (
            <div key={w} style={{
              position: "absolute", left: 540, top: 250 + i * 165, fontFamily, fontWeight: 900,
              fontSize: 150, color: INK, transform: `translate(-50%,-50%) scale(${p}) rotate(${(i - 1) * 4}deg)`,
              WebkitTextStroke: "0px", textShadow: `8px 8px 0 ${BUTTER}`,
            }}>{w}</div>
          );
        })}
      </>}
      {mode === "balm" && <>
        <Label text="TALLOW BALM" x={540} y={WALL_Y - 250} at={14} color="#A26A00" />
        <Label text="MOISTURE STAYS IN" x={540} y={WALL_Y + wallH + 320} at={34} color="#2F7FB8" />
      </>}
    </AbsoluteFill>
  );
};

// ---------- captions ----------
type Cap = { t0: number; t1: number; text: string };
const CAPS: Cap[] = (capsData as { captions: Cap[] }).captions;

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cap = CAPS.find((c) => t >= c.t0 && t < c.t1);
  if (!cap) return null;
  const local = frame - f(cap.t0);
  const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 260 } });
  const parts = cap.text.split(/(\*[^*]+\*)/).filter(Boolean);
  // on the cream diagram cards: dark text, lower, clear of the labels
  const onCard = (t >= 6.6 && t < 19.51) || (t >= 28.2 && t < 30.93);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: onCard ? 190 : 430 }}>
      <div style={{
        maxWidth: 900, textAlign: "center", fontFamily, fontWeight: 800, fontSize: 66, lineHeight: 1.12,
        color: onCard ? INK : "white", transform: `scale(${0.85 + 0.15 * pop})`,
        textShadow: onCard ? "none" : "0 0 3px #000, 0 4px 14px rgba(0,0,0,.75), 3px 3px 0 #000",
      }}>
        {parts.map((p, i) => p.startsWith("*")
          ? <span key={i} style={{ color: INK, background: BUTTER, padding: "0 14px", borderRadius: 12, textShadow: "none", display: "inline-block", transform: "rotate(-2deg)" }}>{p.slice(1, -1)}</span>
          : <span key={i}>{p}</span>)}
      </div>
    </AbsoluteFill>
  );
};

// ---------- hook title + end card ----------
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: { damping: 15 } });
  return (
    <AbsoluteFill style={{ background: `rgba(27,26,23,${0.55 * p})`, justifyContent: "center", alignItems: "center" }}>
      <div style={{ fontFamily, fontWeight: 900, fontSize: 120, lineHeight: 1, color: "white", textAlign: "center", transform: `translateY(${(1 - p) * 60}px)`, opacity: p }}>
        YOUR SKIN<br />NEEDS <span style={{ color: INK, background: BUTTER, padding: "0 18px", borderRadius: 16 }}>FAT.</span>
      </div>
      <div style={{ marginTop: 40, fontFamily, fontWeight: 600, fontSize: 44, color: CREAM, letterSpacing: 6, opacity: interpolate(frame, [12, 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
        FAT COW SKINCARE
      </div>
    </AbsoluteFill>
  );
};

const PROGRESS: React.FC = () => {
  const frame = useCurrentFrame();
  return <div style={{ position: "absolute", left: 0, top: 0, height: 10, width: `${(frame / f(END)) * 100}%`, background: BUTTER }} />;
};

// ---------- sound ----------
const SFX: [string, number, number][] = [ // file, second, volume
  ["sfx/premium-sfx/03-depth-whoosh-hit.wav", 0.0, 0.35],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 6.45, 0.3],
  ["sfx/typography-sfx/02-pop.wav", 7.1, 0.35],
  ["sfx/typography-sfx/02-pop.wav", 8.9, 0.35],
  ["sfx/typography-sfx/02-pop.wav", 10.66, 0.35],
  ["sfx/cine-sfx/04-basscrack.wav", 15.6, 0.3],
  ["sfx/typography-sfx/02-pop.wav", 17.72, 0.45],
  ["sfx/typography-sfx/02-pop.wav", 18.38, 0.45],
  ["sfx/typography-sfx/02-pop.wav", 18.94, 0.45],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 19.4, 0.3],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 28.05, 0.3],
  ["sfx/typography-sfx/02-pop.wav", 28.67, 0.35],
  ["sfx/premium-sfx/03-depth-whoosh-hit.wav", 38.95, 0.3],
];

export const FatCow: React.FC = () => {
  const frame = useCurrentFrame();
  // music: under the voice at -22 dB-ish, dips on the key line, lifts for the end card
  const musicVol = (fr: number) => interpolate(fr,
    [0, 10, f(30.9), f(31.2), f(34.0), f(34.3), f(38.9), f(39.3), f(END) - 20, f(END)],
    [0, 0.12, 0.12, 0.06, 0.06, 0.12, 0.12, 0.3, 0.3, 0], { extrapolateRight: "clamp" });
  void frame;
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {SHOTS.map((s) => (
        <Sequence key={s.src} from={f(s.from)} durationInFrames={f(s.to) - f(s.from)}>
          <ShotView shot={s} />
        </Sequence>
      ))}
      <Sequence from={f(6.6)} durationInFrames={f(19.51) - f(6.6)}><Barrier mode="story" t0={6.6} /></Sequence>
      <Sequence from={f(28.2)} durationInFrames={f(30.93) - f(28.2)}><Barrier mode="balm" t0={28.2} /></Sequence>
      <Sequence durationInFrames={f(39.0)}><Captions /></Sequence>
      <Sequence from={f(39.0)}><EndCard /></Sequence>
      <PROGRESS />

      <Audio src={staticFile("fatcow/vo/vo_clean.wav")} />
      <Audio src={staticFile("fatcow/music/mk-1038.mp3")} volume={musicVol} />
      {SFX.map(([file, t, v], i) => (
        <Sequence key={i} from={f(t)} durationInFrames={f(2)}><Audio src={staticFile(file)} volume={v} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const FatCowComposition: React.FC = () => (
  <Composition id="FatCow" component={FatCow} durationInFrames={f(END)} fps={FPS} width={1080} height={1920} />
);
