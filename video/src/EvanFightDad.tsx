// "Fight Night" style (new, for the Evan Hull sample): "Yes, Fight Your Dad", 9:16.
// A 3 s hook title, then only captions, in the Tyrrell caption style (see Caption below).
// Same lime branding and fonts as before. No other graphics.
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
  useVideoConfig,
} from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";
import data from "./evan/fightdad.json";

const { fontFamily: ANTON } = loadAnton();
const { fontFamily: MONT } = loadMont("normal", { weights: ["800", "900"], subsets: ["latin"] });

// Built by tools/block_captions.py: each line carries the time its first word is spoken.
type Line = { kind: "small" | "big" | "lime" | "punch"; text: string; t: number };
type Cap = { t0: number; t1: number; lines: Line[]; text: string };
const CAPTIONS = data.captions as Cap[];

const FPS = 30000 / 1001;
const f = (s: number) => Math.round(s * FPS);
const LIME = "#C8F82C";
const INK = "#0c0c0c";
const SHADOW = "0 3px 6px rgba(0,0,0,0.45), 0 6px 22px rgba(0,0,0,0.55)";
const HOOK_END = 3.0; // the hook title is up for the first 3 s only
const END = 76.3; // end card starts after "I don't know." (next bit starts at 76.48)
const AUDIO_OUT = 76.44;
const DURATION = f(END + 1.9);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Visual-only censoring (audio untouched).
const censor = (s: string) => s.replace(/(fuck|pussy|bitch)/gi, (m) => m[0] + "*" + m.slice(2));

// Hook title: two lines that slam in with a lime brush underline, gone after HOOK_END.
const Headline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: frame - 1, fps, config: { damping: 14, stiffness: 220 } });
  const b = spring({ frame: frame - 6, fps, config: { damping: 14, stiffness: 220 } });
  const draw = interpolate(frame, [12, 24], [1, 0], clamp);
  const out = interpolate(frame, [f(HOOK_END) - 5, f(HOOK_END)], [1, 0], clamp);
  if (frame >= f(HOOK_END)) return null;
  return (
    <div style={{ position: "absolute", top: 70, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: out }}>
      <div style={{ fontFamily: ANTON, fontSize: 92, lineHeight: "96px", color: "#fff", letterSpacing: 1, textShadow: SHADOW, opacity: a, transform: `scale(${1.18 - 0.18 * a})` }}>WHY YOU SHOULD</div>
      <div style={{ position: "relative", fontFamily: ANTON, fontSize: 134, lineHeight: "134px", color: LIME, letterSpacing: 1, textShadow: SHADOW, opacity: b, transform: `scale(${1.18 - 0.18 * b})` }}>
        FIGHT YOUR DAD
        <svg viewBox="0 0 600 30" style={{ position: "absolute", left: "4%", width: "92%", top: 128, height: 30, overflow: "visible" }}>
          <path d="M 6 20 C 140 6 330 4 594 14" pathLength={1} fill="none" stroke={LIME} strokeWidth={7} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} />
          <path d="M 60 27 C 200 18 380 17 520 23" pathLength={1} fill="none" stroke={LIME} strokeWidth={3} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} opacity={0.6} />
        </svg>
      </div>
    </div>
  );
};

// Tyrrell-style caption blocks (from the AVE "Colum Tyrrell - Raining" edit), in our fonts:
// a centred stack, small Montserrat lines for the setup, the key
// words as a big Anton line (white, or lime with an underline that draws in), punch words
// in a solid lime box. Each line blurs/slides in when its first word is spoken; big lines
// slam down from slightly larger. Lines keep their space from the start (no reflow).
const ease = Easing.out(Easing.cubic);
const BLOCK_TOP = 1160;
const TEXT_W = 960;

const CapLine: React.FC<{ line: Line }> = ({ line }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = f(line.t);
  const text = censor(line.text);
  const o = interpolate(frame, [at, at + 2], [0, 1], clamp);
  const blur = interpolate(frame, [at, at + 4], [line.kind === "small" ? 6 : 10, 0], clamp);
  if (line.kind === "small") {
    // Montserrat ExtraBold caps run about 0.7 em per character.
    const size = Math.min(56, Math.floor(TEXT_W / (0.7 * text.length)));
    const y = interpolate(frame, [at, at + 5], [18, 0], { ...clamp, easing: ease });
    return (
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: size, lineHeight: `${Math.round(size * 1.3)}px`, letterSpacing: 0.5, color: "#fff", textShadow: SHADOW, whiteSpace: "nowrap", opacity: o, filter: `blur(${blur}px)`, transform: `translateY(${y}px)` }}>
        {text}
      </div>
    );
  }
  const slam = interpolate(frame, [at, at + 5], [1.22, 1], { ...clamp, easing: ease });
  if (line.kind === "punch") {
    const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 220 } });
    const size = Math.min(170, Math.floor((TEXT_W - 40) / (0.5 * text.length)));
    return (
      <div style={{ display: "inline-block", background: LIME, color: INK, fontFamily: ANTON, fontSize: size, lineHeight: `${Math.round(size * 1.08)}px`, padding: "4px 22px 0", margin: "6px 0", opacity: o, filter: `blur(${blur}px)`, transform: `scale(${1.35 - 0.35 * pop})`, boxShadow: "0 8px 26px rgba(0,0,0,0.4)" }}>
        {text}
      </div>
    );
  }
  // Anton caps run about 0.48 em per character.
  const size = Math.min(132, Math.floor(TEXT_W / (0.48 * text.length)));
  const lime = line.kind === "lime";
  const under = interpolate(frame, [at + 3, at + 11], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "relative", fontFamily: ANTON, fontSize: size, lineHeight: `${Math.round(size * 1.04)}px`, letterSpacing: 1, color: lime ? LIME : "#fff", textShadow: SHADOW, whiteSpace: "nowrap", opacity: o, filter: `blur(${blur}px)`, transform: `scale(${slam})`, paddingBottom: lime ? 10 : 2 }}>
      {text}
      {lime && <div style={{ position: "absolute", left: 2, right: 6, bottom: 2, height: 7, background: LIME, transform: `scaleX(${under})` }} />}
    </div>
  );
};

const Caption: React.FC<{ cap: Cap }> = ({ cap }) => {
  const frame = useCurrentFrame();
  const from = f(cap.t0);
  const to = f(cap.t1);
  if (frame < from || frame >= to) return null;
  const out = interpolate(frame, [to - 3, to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: BLOCK_TOP, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", opacity: out }}>
      {cap.lines.map((l, i) => (
        <CapLine key={i} line={l} />
      ))}
    </div>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const s = f(END);
  if (frame < s) return null;
  const t = frame - s;
  const o = interpolate(t, [0, 6], [0, 1], clamp);
  const line = interpolate(t, [5, 14], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${interpolate(t, [0, 7], [14, 0], clamp)}px)` }}>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 22, letterSpacing: 8, color: "rgba(255,255,255,0.75)", marginBottom: 10 }}>FOLLOW</div>
        <div style={{ fontFamily: ANTON, fontSize: 112, lineHeight: "116px", color: "#fff", letterSpacing: 1, textShadow: SHADOW }}>@EVANHULLALIVE</div>
        <div style={{ height: 6, width: 640 * line, background: LIME, marginTop: 8 }} />
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 24, letterSpacing: 6, color: LIME, marginTop: 24, textShadow: SHADOW }}>BIG COOL BUG · FULL SPECIAL OUT NOW</div>
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(2)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

// Hand-set locked crops per shot (public/evan/fightdad_crop.json, tools/reframe_keys.py).
const SRC = "evan/fightdad_9x16_v2.mp4";
// Source is -16 LUFS with 0 dBFS peaks: no gain here, the export gets a loudnorm pass to -14 LUFS.
const GAIN = 1.0;
const BLOCKED = [18.75, 19.62];

export const EvanFightDad: React.FC = () => {
  const frame = useCurrentFrame();
  const endBlur = interpolate(frame, [f(END), f(END) + 6], [0, 22], clamp);
  const endDim = interpolate(frame, [f(END), f(END) + 6], [1, 0.55], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <OffthreadVideo src={staticFile(SRC)} volume={(fr) => GAIN * interpolate(fr, [f(AUDIO_OUT) - 5, f(AUDIO_OUT)], [1, 0], clamp)} />
      {/* Shade the top for the hook title (fades with it). */}
      <div style={{ position: "absolute", top: 0, width: "100%", height: 560, background: "linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0))", opacity: interpolate(frame, [f(HOOK_END) - 5, f(HOOK_END)], [1, 0], clamp) }} />
      {/* An audience member's head blocks the camera at 18.76-19.6 s: hold the clean frame before it. */}
      <Sequence from={f(BLOCKED[0])} durationInFrames={f(BLOCKED[1]) - f(BLOCKED[0])} layout="none">
        <AbsoluteFill>
          <Freeze frame={f(BLOCKED[0]) - 1}>
            <OffthreadVideo src={staticFile(SRC)} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      {/* End card: freeze his last frame and blur it. */}
      <Sequence from={f(END)} layout="none">
        <AbsoluteFill style={{ filter: `blur(${endBlur}px) brightness(${endDim})`, transform: "scale(1.04)" }}>
          <Freeze frame={f(END)}>
            <OffthreadVideo src={staticFile(SRC)} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      <Headline />
      {CAPTIONS.map((c, i) => (
        <Caption key={i} cap={c} />
      ))}
      <EndCard />
      <Sfx at={0.03} file="premium-sfx/06-bass-hit.wav" volume={0.14} />
      <Sfx at={END} file="trending-sfx/06-deep-whoosh.wav" volume={0.16} />
    </AbsoluteFill>
  );
};

export const EvanFightDadComposition: React.FC = () => (
  <Composition id="EvanFightDad" component={EvanFightDad} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);
