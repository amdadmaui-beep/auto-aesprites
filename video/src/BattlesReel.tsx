// Battles Insights reel (graphic-design exam practice): talking head cut tight, punch-ins on every
// cut, kinetic captions where the key ideas get their own typography (serif italic, gold, a rose
// highlight swipe), the client's logo throughout, chapter tags, the 3-phase method, the 100% stat
// and an end card. Data: src/battles_caps.json (caption groups, checked wording),
// src/battles_dwords.json (display words on the cut timeline, with emphasis levels),
// public/battles/ (cut, logos, music/). Music is a prop: one composition per track.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Freeze,
  Html5Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import capsData from "./battles_caps.json";
import dwords from "./battles_dwords.json";
import { CommentBubble } from "./battles/effects";
import { CultureGlass, IntroGlass, MethodGlass, StatGlass } from "./battles/glass";

const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });
const { fontFamily: SERIF } = loadSerif("italic");

const FPS = 30;
const CUT_LEN = 135.3; // public/battles/cut.mp4
const END = 3.4; // end card
export const BATTLES_DURATION = Math.round((CUT_LEN + END) * FPS);
const f = (s: number) => Math.round(s * FPS);
const EASE = Easing.bezier(0.22, 1, 0.36, 1); // smooth ease-out for every entrance
const ease = (frame: number, from: number, len: number) =>
  interpolate(frame, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

// Brand colours sampled from the supplied logo files.
const NAVY = "#4C5D81";
const ROSE = "#BE7B8E";
const MUSTARD = "#A68D52";
const PINE = "#4B6453";
const INK = "#14171F";
const CREAM = "#F7F3EA";

const ZOOM = { at: 21.55, dur: 1.75 }; // punch-in on "I noticed one thing."
const METHOD_AT = 44.9;
const CUTS = [6.74, 11.33, 29.55, 39.45, 48.16, 53.92, 77.7, 92.37, 95.05, 101.28, 117.23, 129.28, 133.1];

type DW = { w: string; s: number; e: number; em?: number; emStart?: boolean };
type Cap = { t0: number; t1: number; text: string };
const CAPS = (capsData as { captions: Cap[] }).captions;
const WORDS = dwords as DW[];

// Talking head with a punch-in that alternates on every cut (hides the jump), plus a slow drift.
const Head: React.FC<{ src: string; transparent?: boolean }> = ({ src, transparent }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const idx = CUTS.filter((c) => c <= t).length;
  const segStart = idx === 0 ? 0 : CUTS[idx - 1];
  const base = [1.0, 1.1, 1.04, 1.12][idx % 4];
  const drift = interpolate(t - segStart, [0, 12], [0, 0.025], { extrapolateRight: "clamp" });
  const zin = ease(frame, f(ZOOM.at), 7);
  const zout = ease(frame, f(ZOOM.at + ZOOM.dur) - 7, 7);
  const zoom = 1 + 0.42 * zin * (1 - zout);
  const zblur = (zin > 0 && zin < 1) || (zout > 0 && zout < 1) ? 3 : 0;
  return (
    <AbsoluteFill style={{ transform: `scale(${(base + drift) * zoom})`, transformOrigin: "50% 26%", filter: `blur(${zblur}px)` }}>
      <OffthreadVideo src={staticFile(src)} muted transparent={transparent} />
    </AbsoluteFill>
  );
};

const Shade: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        "linear-gradient(180deg, rgba(10,12,18,.5) 0%, rgba(10,12,18,0) 15%, rgba(10,12,18,0) 52%, rgba(10,12,18,.55) 72%, rgba(10,12,18,.8) 100%)",
    }}
  />
);

const LogoBar: React.FC = () => {
  const frame = useCurrentFrame();
  const p = ease(frame, 0, 18);
  return (
    <div style={{ position: "absolute", top: 86, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * -24}px)`, filter: `blur(${(1 - p) * 8}px)` }}>
      <div style={{ background: CREAM, borderRadius: 22, padding: "16px 30px", boxShadow: "0 10px 30px rgba(0,0,0,.25)" }}>
        <Img src={staticFile("battles/logo-battles-bug-bp-x.png")} style={{ width: 300, display: "block" }} />
      </div>
    </div>
  );
};

// Chapter tag under the logo; each new one slides up while the old one blurs away.
const CHAPTERS: { t: number; label: string; color: string }[] = [
  { t: 6.9, label: "Why Battles exists", color: NAVY },
  { t: 12.1, label: "The problem", color: ROSE },
  { t: 39.6, label: "The method", color: PINE },
  { t: 77.8, label: "The result", color: MUSTARD },
  { t: 92.5, label: "Why I started", color: NAVY },
  { t: 117.3, label: "Your move", color: ROSE },
];
const Chapter: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {CHAPTERS.map((c, i) => {
        const next = CHAPTERS[i + 1]?.t ?? CUT_LEN;
        const pin = ease(frame, f(c.t), 14);
        const pout = ease(frame, f(next) - 8, 10);
        if (pin <= 0 || pout >= 1) return null;
        return (
          <div key={c.label} style={{ position: "absolute", top: 232, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: pin * (1 - pout), transform: `translateY(${(1 - pin) * 18 - pout * 18}px)`, filter: `blur(${(1 - pin + pout) * 6}px)` }}>
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 28, letterSpacing: ".14em", textTransform: "uppercase", color: "#fff", background: c.color, borderRadius: 999, padding: "12px 28px", boxShadow: "0 8px 24px rgba(0,0,0,.25)" }}>
              {c.label}
            </div>
          </div>
        );
      })}
    </>
  );
};

// Kinetic captions. Each word eases in (rise + fade + de-blur) the moment it is said; words not yet
// said keep their space so nothing reflows. Emphasis level 1: serif italic in gold, inline.
// Level 2 (the key ideas): its own line, big serif italic, with a rose highlight swiping in behind.
type Line = { em: number; words: DW[] };
const toLines = (ws: DW[]): Line[] => {
  const lines: Line[] = [];
  for (const w of ws) {
    const em2 = w.em === 2;
    const last = lines[lines.length - 1];
    if (em2) {
      if (last && last.em === 2 && !w.emStart) last.words.push(w);
      else lines.push({ em: 2, words: [w] });
    } else if (last && last.em !== 2) last.words.push(w);
    else lines.push({ em: 0, words: [w] });
  }
  return lines;
};

const Word: React.FC<{ w: DW; frame: number; big: boolean }> = ({ w, frame, big }) => {
  const at = f(w.s) - 1;
  const p = ease(frame, at, big ? 12 : 8);
  const bar = ease(frame, at + 2, 10);
  const em = !!w.em;
  return (
    <span
      style={{
        position: "relative",
        display: "inline-block",
        margin: big ? "0" : "0 8px",
        padding: big ? "0 14px" : em ? "0 4px" : "0",
        opacity: p,
        transform: `translateY(${(1 - p) * (big ? 40 : 26)}px) scale(${big ? 0.88 + 0.12 * p : 1})`,
        filter: `blur(${(1 - p) * 10}px)`,
        fontFamily: em ? SERIF : INTER,
        fontStyle: em ? "italic" : "normal",
        fontWeight: em ? 400 : 700,
        fontSize: big ? 112 : em ? 80 : 58,
        lineHeight: big ? 1.08 : 1.2,
        color: "#fff",
        letterSpacing: em ? "-.005em" : "0",
      }}
    >
      {big && <span style={{ position: "absolute", inset: "8% -1px 2% -1px", background: NAVY, transform: `scaleX(${bar})`, transformOrigin: "left center", zIndex: -1 }} />}
      {!big && em && <span style={{ position: "absolute", left: 4, right: 4, bottom: "10%", height: 7, borderRadius: 4, background: ROSE, transform: `scaleX(${bar})`, transformOrigin: "left center", zIndex: -1 }} />}
      {w.w}
    </span>
  );
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cap = CAPS.find((c) => c.t0 <= t + 0.05 && t < c.t1);
  if (!cap) return null;
  const ws = WORDS.filter((w) => (w.s + w.e) / 2 >= cap.t0 && (w.s + w.e) / 2 < cap.t1);
  if (!ws.length) return null;
  const out = ease(frame, f(cap.t1) - 5, 5);
  const lines = toLines(ws);
  return (
    <div style={{ position: "absolute", left: 60, right: 60, bottom: 440, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - out, filter: `blur(${out * 8}px)`, transform: `translateY(${out * -14}px)`, textShadow: "0 3px 18px rgba(0,0,0,.65), 0 1px 3px rgba(0,0,0,.5)" }}>
      {lines.map((l, i) => {
        const big = l.em === 2;
        return (
          <div key={i} style={{ position: "relative", zIndex: 0, textAlign: "center", margin: big ? "8px 0 10px" : "2px 0", textShadow: big ? "none" : undefined }}>
            {l.words.map((w, k) => <Word key={k} w={w} frame={frame} big={big} />)}
          </div>
        );
      })}
    </div>
  );
};

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const p = Math.min(1, frame / f(CUT_LEN));
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 8, background: "rgba(255,255,255,.16)" }}>
      <div style={{ width: `${p * 100}%`, height: "100%", background: `linear-gradient(90deg,${NAVY},${ROSE},${MUSTARD},${PINE})` }} />
    </div>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const p = ease(frame, 0, 22);
  const blur = interpolate(frame, [0, 18], [0, 22], { extrapolateRight: "clamp", easing: EASE });
  return (
    <AbsoluteFill>
      <Freeze frame={f(CUT_LEN) - 2}>
        <AbsoluteFill style={{ filter: `blur(${blur}px) brightness(${1 - 0.45 * p})`, transform: `scale(${1 + 0.08 * p})` }}>
          <OffthreadVideo src={staticFile("battles/cut.mp4")} muted />
        </AbsoluteFill>
      </Freeze>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: p }}>
        <div style={{ background: CREAM, borderRadius: 36, padding: "54px 60px", textAlign: "center", transform: `translateY(${(1 - p) * 40}px)`, boxShadow: "0 20px 50px rgba(0,0,0,.35)" }}>
          <Img src={staticFile("battles/logo-battles-bug-bp-x.png")} style={{ width: 540 }} />
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 72, color: INK, marginTop: 30 }}>Anything can change.</div>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: NAVY, marginTop: 12 }}>Questions? Drop them in the comments.</div>
          <div style={{ display: "flex", height: 8, borderRadius: 4, overflow: "hidden", marginTop: 32 }}>
            {[NAVY, ROSE, MUSTARD, PINE].map((c) => <div key={c} style={{ flex: 1, background: c }} />)}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// Music ducks under her voice and lifts in the gaps and on the end card.
const speaking = (t: number) => WORDS.some((w) => w.s - 0.25 <= t && t <= w.e + 0.35);
const musicVolume = (base: number, lift: number) => (fr: number) => {
  const t = fr / FPS;
  const fadeIn = interpolate(fr, [0, f(1.2)], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(fr, [f(CUT_LEN + END - 1.6), f(CUT_LEN + END)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const v = t >= CUT_LEN ? lift : speaking(t) ? base : base * 1.6;
  return v * fadeIn * fadeOut;
};

const POPS = [0.9, 6.9, 12.1, 39.6, 47.1, 48.6, 50.5, 77.8, 88.0, 92.5, 111.5, 113.95, 117.3, 124.8, 125.7];

export const BattlesReel: React.FC<{ music: string | null; musicStart: number; base: number }> = ({ music, musicStart, base }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {/* plate -> graphics behind her -> her cutout -> shade -> front graphics */}
    <Sequence durationInFrames={f(CUT_LEN)}>
      <Head src="battles/cut.mp4" />
      <Html5Audio src={staticFile("battles/cut.mp4")} />
    </Sequence>
    <Sequence from={f(0.9)} durationInFrames={f(5.6)}><IntroGlass dur={5.6} /></Sequence>
    <Sequence from={f(METHOD_AT)} durationInFrames={f(11.4)}><MethodGlass at={METHOD_AT} dur={11.4} /></Sequence>
    <Sequence from={f(88.0)} durationInFrames={f(6.2)}><StatGlass dur={6.2} /></Sequence>
    <Sequence from={f(111.3)} durationInFrames={f(5.9)}><CultureGlass at={111.3} dur={5.9} /></Sequence>
    <Sequence durationInFrames={f(CUT_LEN)}>
      <Head src="battles/person.webm" transparent />
      <Shade />
    </Sequence>
    {music && <Html5Audio src={staticFile(music)} trimBefore={f(musicStart)} volume={musicVolume(base, base * 2.4)} />}
    <Sequence durationInFrames={f(CUT_LEN)}>
      <LogoBar />
      <Chapter />
      <Progress />
    </Sequence>
    <Sequence from={f(124.8)} durationInFrames={f(4.3)}><CommentBubble dur={4.3} /></Sequence>
    <Sequence durationInFrames={f(CUT_LEN)}><Captions /></Sequence>
    <Sequence from={f(CUT_LEN)} durationInFrames={f(END)}><EndCard /></Sequence>
    {POPS.map((t) => (
      <Sequence key={t} from={f(t)} durationInFrames={f(1)}>
        <Html5Audio src={staticFile("sfx/saas-ui-sfx/07-click-digital-2.wav")} volume={0.25} />
      </Sequence>
    ))}
    <Sequence from={f(ZOOM.at)} durationInFrames={f(1)}>
      <Html5Audio src={staticFile("sfx/saas-ui-sfx/10-zoom-3.wav")} volume={0.3} />
    </Sequence>
  </AbsoluteFill>
);

// One composition per music version. Files go in public/battles/music/ (supplied by the user).
export const BattlesReelComposition: React.FC = () => (
  <>
    <Composition id="BattlesReel" component={BattlesReel} durationInFrames={BATTLES_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ music: null as string | null, musicStart: 0, base: 0.1 }} />
    <Composition id="BattlesReel-Timeless" component={BattlesReel} durationInFrames={BATTLES_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ music: "battles/music/timeless.mp3" as string | null, musicStart: 25, base: 0.011 }} />
    <Composition id="BattlesReel-GoneGone" component={BattlesReel} durationInFrames={BATTLES_DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ music: "battles/music/gone-gone.mp3" as string | null, musicStart: 0, base: 0.1 }} />
  </>
);
