// Brenda in comic-book style, no generated art: the animated cartoon (BrendaCartoon's motion system) is turned into
// comic art frame by frame (out/brenda/_work/comic/comic_pass.py: flat print colours, ink lines, halftone dots),
// then laid over a comic stage with speech bubbles, HA HA bursts, a narration title box and comic captions.
import React from "react";
import { AbsoluteFill, Composition, Html5Audio, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadBangers } from "@remotion/google-fonts/Bangers";
import { Audience, Camera } from "./BrendaCartoon";
import caps from "./brenda/cartoon/magician_captions.json";
import { FPS, clamp, f } from "./brenda/holiday/kit";

const { fontFamily: BANGERS } = loadBangers();
const INKC = "#1a1214";
const YEL = "#FFD84A", RED = "#E8322E", CREAM = "#FFF8E6";

const Stage: React.FC = () => (
  <AbsoluteFill>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r="4.5" fill="#E8781E" opacity="0.55" />
        </pattern>
        <radialGradient id="glow" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#FFE9A0" />
          <stop offset="100%" stopColor="#F7A93A" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#glow)" />
      {Array.from({ length: 24 }, (_, k) => {
        const a0 = (k * 2 * Math.PI) / 24, a1 = a0 + Math.PI / 24;
        return <path key={k} d={`M540 900 L${540 + 3000 * Math.cos(a0)} ${900 + 3000 * Math.sin(a0)} L${540 + 3000 * Math.cos(a1)} ${900 + 3000 * Math.sin(a1)} Z`} fill="#F59A2E" opacity={0.45} />;
      })}
      <rect width="1080" height="1920" fill="url(#dots)" />
      {/* stage */}
      <rect x="0" y="1560" width="1080" height="360" fill="#8C4A26" />
      {Array.from({ length: 13 }, (_, i) => <line key={i} x1={i * 90} y1={1560} x2={i * 90 - 70} y2={1920} stroke="#5E2E14" strokeWidth={6} />)}
      <line x1="0" y1="1560" x2="1080" y2="1560" stroke={INKC} strokeWidth={10} />
    </svg>
  </AbsoluteFill>
);

const Border: React.FC = () => <AbsoluteFill style={{ border: `20px solid ${INKC}`, boxShadow: `inset 0 0 0 6px ${CREAM}` }} />;

// narration box title, like a comic caption
const TitleBox: React.FC<{ until: number }> = ({ until }) => {
  const frame = useCurrentFrame();
  if (frame > f(until) + 10) return null;
  const s = spring({ frame, fps: FPS, config: { damping: 11, stiffness: 160 } });
  const out = interpolate(frame, [f(until), f(until) + 10], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 60, top: 120, transform: `rotate(-3deg) scale(${s * out})`, transformOrigin: "0 0" }}>
      <div style={{ background: YEL, border: `7px solid ${INKC}`, padding: "10px 26px", fontFamily: BANGERS, fontSize: 40, letterSpacing: 3, color: INKC, boxShadow: `10px 10px 0 ${INKC}`, display: "inline-block" }}>BRENDA PONTIFF · LIVE IN TEXAS</div>
      <div style={{ marginTop: 18, fontFamily: BANGERS, fontSize: 150, lineHeight: 0.95, color: CREAM, WebkitTextStroke: `8px ${INKC}`, paintOrder: "stroke", textShadow: `10px 10px 0 ${INKC}` }}>I DATED A</div>
      <div style={{ fontFamily: BANGERS, fontSize: 170, lineHeight: 0.95, color: RED, WebkitTextStroke: `8px ${INKC}`, paintOrder: "stroke", textShadow: `10px 10px 0 ${INKC}` }}>MAGICIAN!</div>
    </div>
  );
};

// speech bubble on a punchline
const Bubble: React.FC<{ a: number; b: number; text: string; x: number; y: number; tailX: number; tailY: number }> = ({ a, b, text, x, y, tailX, tailY }) => {
  const frame = useCurrentFrame();
  if (frame < f(a) || frame > f(b) + 8) return null;
  const s = spring({ frame: frame - f(a), fps: FPS, config: { damping: 10, stiffness: 220 } });
  const o = interpolate(frame, [f(b), f(b) + 8], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s * o})`, transformOrigin: `${tailX - x}px ${tailY - y}px` }}>
      <svg width={1080} height={1920} style={{ position: "absolute", left: -x, top: -y, overflow: "visible" }}>
        <path d={`M${x + 150} ${y + 150} L${tailX} ${tailY} L${x + 250} ${y + 140} Z`} fill={CREAM} stroke={INKC} strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "relative", background: CREAM, border: `8px solid ${INKC}`, borderRadius: "50%", padding: "44px 60px", fontFamily: BANGERS, fontSize: 64, lineHeight: 1, color: INKC, textAlign: "center", minWidth: 380 }}>{text}</div>
    </div>
  );
};

// HA HA burst on the audience laughs
const Burst: React.FC<{ at: number; dur: number; text: string; x: number; y: number; rot?: number }> = ({ at, dur, text, x, y, rot = -8 }) => {
  const frame = useCurrentFrame();
  if (frame < f(at) || frame > f(at + dur)) return null;
  const s = spring({ frame: frame - f(at), fps: FPS, config: { damping: 8, stiffness: 260 } });
  const o = interpolate(frame, [f(at + dur) - 8, f(at + dur)], [1, 0], clamp);
  const pts = Array.from({ length: 28 }, (_, k) => { const r = k % 2 ? 120 : 200; const a = (k * Math.PI * 2) / 28; return `${200 + r * Math.cos(a)},${150 + r * 0.72 * Math.sin(a)}`; }).join(" ");
  return (
    <div style={{ position: "absolute", left: x - 200, top: y - 150, width: 400, height: 300, transform: `scale(${s * o}) rotate(${rot + Math.sin(frame * 0.6) * 2}deg)` }}>
      <svg width={400} height={300} style={{ position: "absolute" }}><polygon points={pts} fill={RED} stroke={INKC} strokeWidth={8} strokeLinejoin="round" /></svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BANGERS, fontSize: 92, color: YEL, WebkitTextStroke: `6px ${INKC}`, paintOrder: "stroke" }}>{text}</div>
    </div>
  );
};

// comic captions: the current caption block, word by word, the spoken word in red
type CapWord = { w: string; t: number; e: number };
type CapBlock = { t0: number; lines: { words: CapWord[] }[] };
const ComicCaptions: React.FC<{ until: number }> = ({ until }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t > until) return null;
  const blocks = (caps as { captions: CapBlock[] }).captions;
  const bi = blocks.findIndex((b, i) => t >= b.t0 && (i === blocks.length - 1 || t < blocks[i + 1].t0));
  if (bi < 0) return null;
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1150, textAlign: "center" }}>
      {blocks[bi].lines.map((ln, li) => (
        <div key={li} style={{ fontFamily: BANGERS, fontSize: 78, lineHeight: 1.05, letterSpacing: 2 }}>
          {ln.words.filter((w) => t >= w.t - 0.05).map((w, k) => {
            const on = t >= w.t && t < w.e + 0.1;
            return <span key={k} style={{ color: on ? RED : CREAM, WebkitTextStroke: `7px ${INKC}`, paintOrder: "stroke", textShadow: `6px 6px 0 ${INKC}`, display: "inline-block", transform: on ? "scale(1.08) rotate(-2deg)" : undefined, marginRight: 14 }}>{w.w}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

const ComicTest: React.FC = () => (
  <AbsoluteFill style={{ background: "#F7A93A" }}>
    <Html5Audio src={staticFile("brenda/cartoon/magician.wav")} />
    <Camera><Stage /></Camera>
    <OffthreadVideo src={staticFile("brenda/comic/brenda_comic_0-10.webm")} transparent style={{ position: "absolute", inset: 0, width: 1080, height: 1920 }} />
    <Camera><Audience /></Camera>
    <TitleBox until={4.3} />
    <Bubble a={4.6} b={5.8} text="THAT WAS WEIRD." x={560} y={300} tailX={600} tailY={640} />
    <Burst at={5.3} dur={0.9} text="HA!" x={230} y={1350} />
    <ComicCaptions until={10} />
    <Border />
  </AbsoluteFill>
);

export const BrendaComicCompositions: React.FC = () => (
  <Composition id="BrendaComicTest" component={ComicTest} durationInFrames={300} fps={FPS} width={1080} height={1920} />
);
