// Free bonus clip for Brenda Pontiff: her colonoscopist closer from the Asheville set, 9:16.
// Captions only (no story graphics), with its own "editorial" caption style (not the Debi/paid-clip
// stack): sentence case in Bricolage Grotesque, key words and punchlines in lime Instrument Serif
// italic, every word rising out of a mask as it is said. Same typed hook and blurred-freeze end card
// as the paid clip. No AVE credit. The old stack is still there: <BrendaBonus captions="stack" />.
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
import { loadFont as loadBricolage } from "@remotion/google-fonts/BricolageGrotesque";
import { loadFont as loadInstrument } from "@remotion/google-fonts/InstrumentSerif";
import { BrendaKit } from "./BrendaJoke";
import data from "./brenda/bonus_captions.json";

const { fontFamily: GROTESK } = loadBricolage("normal", { weights: ["800"], subsets: ["latin"] });
const { fontFamily: SERIF } = loadInstrument("italic", { weights: ["400"], subsets: ["latin"] });

const { Caption, Slam, wave, LIME, OFF, SHADOW, ANTON, MONT, INTER, MARKER, FPS } = BrendaKit;
type Cap = Parameters<typeof Caption>[0]["cap"];
const CAPTIONS = data.captions as Cap[];

const f = (s: number) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);

// public/brenda/bonus_src.mov = source 9:07.72-10:24.72. "I love you." ends at 73.36; the MC
// comes back on at 81.6, so the applause plays out under the end card.
const SRC = "brenda/bonus_src.mov";
const HOOK_END = 3.0;
const END = 74.2;
const AUDIO_OUT = 76.9;
const DURATION = f(AUDIO_OUT + 0.1);

// Same locked crops as the paid clip; cuts sit in pauses and laughs.
const CROP = {
  W: { x0: 880, y0: 60, s: 1920 / 1320 },
  M: { x0: 946.25, y0: 70, s: 1920 / 1080 },
};
const SHOTS: { from: number; k: keyof typeof CROP }[] = [
  { from: 0, k: "W" },
  { from: 9.76, k: "M" }, // "And now when I look at guys"
  { from: 26.3, k: "W" }, // the "doctor" laugh
  { from: 37.0, k: "M" }, // "He gave me my very first colonoscopy"
  { from: 52.4, k: "W" }, // the "light and a camera" laugh
  { from: 61.0, k: "M" }, // "It makes me feel pretty"
  { from: 65.3, k: "W" }, // wide for the closer and the applause
];
const END_CROP = { x0: 955, y0: 60, s: 1920 / 1320 }; // the wide crop, shifted so she sits centre

const Plate: React.FC<{ c: { x0: number; y0: number; s: number }; muted?: boolean; startFrom?: number }> = ({ c, muted, startFrom }) => (
  <div style={{ position: "absolute", left: -c.x0 * c.s, top: -c.y0 * c.s, width: 2560 * c.s, height: 1440 * c.s }}>
    <OffthreadVideo src={staticFile(SRC)} muted={muted} startFrom={startFrom} style={{ width: "100%", height: "100%" }} volume={muted ? 0 : (fr) => interpolate(fr + (startFrom ?? 0), [f(AUDIO_OUT) - 24, f(AUDIO_OUT)], [1, 0], clamp)} />
  </div>
);

const Shot: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = [...SHOTS].reverse().find((s) => frame >= f(s.from)) ?? SHOTS[0];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Plate c={CROP[shot.k]} />
    </AbsoluteFill>
  );
};

// ---------- Editorial captions.
// Sentence case from the ALL CAPS caption file: capital at the start of a sentence or a quote,
// "I" words, and her proper nouns.
type EWord = { w: string; t: number; e: number };
const PROPER = new Set(["asheville", "brenda"]);
const SHOWN = new Map<EWord, string>();
{
  let start = true;
  for (const c of CAPTIONS) {
    for (const l of c.lines) {
      for (const wd of l.words as EWord[]) {
        let low = wd.w.toLowerCase();
        const bare = low.replace(/[^a-z\u00e9']/g, "");
        if (start || low.startsWith('"') || /^i('|$)/.test(bare) || PROPER.has(bare)) {
          low = low.replace(/[a-z\u00e9]/, (ch) => ch.toUpperCase());
        }
        SHOWN.set(wd, low);
        start = /[.?!]"?$/.test(wd.w);
      }
    }
  }
}

// A word rises up out of a mask when it is said (the serif ones tilt up from a slight lean).
const Rise: React.FC<{ wd: EWord; serif: boolean; color: string }> = ({ wd, serif, color }) => {
  const frame = useCurrentFrame();
  const at = f(wd.t);
  const k = interpolate(frame, [at - 1, at + 5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const pop = serif ? spring({ frame: frame - at, fps: FPS, config: { damping: 10, stiffness: 240 } }) : 1;
  return (
    <span style={{ display: "inline-block", overflow: "hidden", padding: "0.08em 0.06em 0.16em", margin: "-0.08em 0.1em -0.16em" }}>
      <span style={{ display: "inline-block", color, transform: `translateY(${(1 - k) * 110}%) rotate(${serif ? (1 - k) * -8 : 0}deg) scale(${serif ? 0.85 + 0.15 * pop : 1})`, transformOrigin: "0% 100%" }}>{SHOWN.get(wd) ?? wd.w}</span>
    </span>
  );
};

const ELine: React.FC<{ line: Cap["lines"][number] }> = ({ line }) => {
  const n = line.text.length;
  const serif = line.kind === "lime" || line.kind === "punch";
  const size = line.kind === "small" ? Math.min(66, Math.floor(980 / (0.56 * n))) : line.kind === "big" ? Math.min(104, Math.floor(980 / (0.6 * n))) : line.kind === "lime" ? Math.min(132, Math.floor(980 / (0.4 * n))) : Math.min(176, Math.floor(980 / (0.42 * n)));
  return (
    <div style={{ fontFamily: serif ? SERIF : GROTESK, fontWeight: serif ? 400 : 800, fontStyle: serif ? "italic" : "normal", fontSize: size, lineHeight: serif ? 1.0 : 1.12, letterSpacing: serif ? 0 : -1.5, whiteSpace: "nowrap", textShadow: "0 2px 4px rgba(0,0,0,0.5), 0 8px 26px rgba(0,0,0,0.55)", marginTop: serif ? -4 : 0 }}>
      {(line.words as EWord[]).map((wd, i) => <Rise key={i} wd={wd} serif={serif} color={serif ? LIME : OFF} />)}
    </div>
  );
};

const ECaption: React.FC<{ cap: Cap }> = ({ cap }) => {
  const frame = useCurrentFrame();
  const from = f(cap.t0) - 1;
  const to = f(cap.t1);
  if (frame < from || frame >= to) return null;
  // On the way out the block lifts and fades (4 frames).
  const out = interpolate(frame, [to - 4, to], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <div style={{ position: "absolute", top: 640, height: 420, width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", opacity: 1 - out, transform: `translateY(${-out * 26}px)` }}>
      {cap.lines.map((l, i) => <ELine key={i} line={l} />)}
    </div>
  );
};

// Typed kicker + slammed title, left of the logo (same as the paid clip's hook).
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= f(HOOK_END)) return null;
  const k1 = "BRENDA PONTIFF";
  const k2 = "ASHEVILLE COMEDY FESTIVAL";
  const typed = Math.floor(interpolate(frame, [2, 26], [0, k1.length + k2.length], clamp));
  const a = spring({ frame: frame - 8, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const b = spring({ frame: frame - 13, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const draw = interpolate(frame, [20, 32], [1, 0], clamp);
  const out = interpolate(frame, [f(HOOK_END) - 5, f(HOOK_END)], [1, 0], clamp);
  const cursor = typed < k1.length + k2.length || Math.floor(frame / 6) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: 40, top: 150, opacity: out }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 27, letterSpacing: 7, color: LIME, textShadow: SHADOW, height: 36 }}>{k1.slice(0, typed)}</div>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 17, letterSpacing: 4.5, color: OFF, textShadow: SHADOW, height: 30 }}>
        {k2.slice(0, Math.max(0, typed - k1.length))}
        {cursor ? <span style={{ display: "inline-block", width: 10, height: 18, background: LIME, marginLeft: 5 }} /> : null}
      </div>
      <div style={{ fontFamily: ANTON, fontSize: 112, lineHeight: "120px", color: OFF, letterSpacing: 1, textShadow: SHADOW, opacity: a, transform: `scale(${1.18 - 0.18 * a})`, transformOrigin: "left center", marginTop: 14 }}>HOW I MET</div>
      <div style={{ position: "relative", fontFamily: ANTON, fontSize: 112, lineHeight: "120px", color: LIME, letterSpacing: 1, textShadow: SHADOW, opacity: b, transform: `scale(${1.18 - 0.18 * b})`, transformOrigin: "left center" }}>
        MY FIANCÉ
        <svg viewBox="0 0 400 30" style={{ position: "absolute", left: 0, width: 380, top: 120, height: 34, overflow: "visible" }}>
          <path d="M 6 20 C 100 6 230 4 394 14" pathLength={1} fill="none" stroke={LIME} strokeWidth={8} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} />
          <path d="M 40 27 C 140 18 260 17 350 23" pathLength={1} fill="none" stroke={LIME} strokeWidth={4} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} opacity={0.6} />
        </svg>
      </div>
    </div>
  );
};

// End card on the blurred freeze (same design as the paid clip), with a callback tagline.
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const s0 = f(END);
  if (frame < s0) return null;
  const t = frame - s0;
  const o = interpolate(t, [0, 6], [0, 1], clamp);
  const tag = spring({ frame: t - 2, fps: FPS, config: { damping: 12, stiffness: 200 } });
  const draw = interpolate(t, [14, 24], [1, 0], { ...clamp, easing: ease });
  const sub = interpolate(t, [18, 26], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 45% at 50% 50%, rgba(0,0,0,0.55), rgba(0,0,0,0.15))" }} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={{ fontFamily: MARKER, fontSize: 58, lineHeight: "70px", color: LIME, textShadow: SHADOW, opacity: tag, transform: `rotate(-3deg) scale(${0.7 + 0.3 * tag})`, marginBottom: 10 }}>He likes mine.</div>
        <div style={{ fontFamily: ANTON, fontSize: 158, lineHeight: "166px", letterSpacing: 2, textShadow: SHADOW, whiteSpace: "nowrap" }}>
          <Slam text="BRENDA PONTIFF" at={s0 + 5} color={OFF} />
        </div>
        <svg viewBox="0 0 400 30" style={{ width: 880, height: 40, overflow: "visible", marginTop: 4 }}>
          <path d={wave(396, 14, 6, 18)} pathLength={1} fill="none" stroke={LIME} strokeWidth={7} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} />
        </svg>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 30, letterSpacing: 7, color: OFF, marginTop: 24, textShadow: SHADOW, opacity: sub, transform: `translateY(${(1 - sub) * 16}px)` }}>
          LIVE AT THE <span style={{ color: LIME }}>ASHEVILLE COMEDY FESTIVAL</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(3)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

export const BrendaBonus: React.FC<{ captions: "editorial" | "stack" }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const endBlur = interpolate(frame, [f(END), f(END) + 6], [0, 22], clamp);
  const endDim = interpolate(frame, [f(END), f(END) + 6], [1, 0.45], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0c0c0c" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} />
            <feDisplacementMap in="SourceGraphic" scale={5} />
          </filter>
        </defs>
      </svg>
      <Sequence durationInFrames={f(END)} layout="none">
        <Shot />
      </Sequence>
      {/* After END: the applause keeps playing under a frozen, blurred frame with her centred. */}
      <Sequence from={f(END)} layout="none">
        <AbsoluteFill style={{ opacity: 0 }}>
          <Plate c={CROP.W} startFrom={f(END)} />
        </AbsoluteFill>
        <AbsoluteFill style={{ overflow: "hidden", filter: `blur(${endBlur}px) brightness(${endDim})`, transform: "scale(1.04)" }}>
          <Freeze frame={f(END) - 1}>
            <Plate c={END_CROP} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      <div style={{ position: "absolute", top: 560, width: "100%", height: 560, background: "radial-gradient(ellipse 70% 50% at 50% 50%, rgba(0,0,0,0.42), rgba(0,0,0,0))", opacity: interpolate(frame, [f(END), f(END) + 6], [1, 0], clamp) }} />
      <Hook />
      {CAPTIONS.map((c, i) => (captions === "stack" ? <Caption key={i} cap={c} /> : <ECaption key={i} cap={c} />))}
      <EndCard />
      <Sfx at={0.27} file="premium-sfx/06-bass-hit.wav" volume={0.12} />
      <Sfx at={END} file="trending-sfx/06-deep-whoosh.wav" volume={0.14} />
    </AbsoluteFill>
  );
};

export const BrendaBonusComposition: React.FC = () => (
  <Composition id="BrendaBonus" component={BrendaBonus} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ captions: "stack" as const }} />
);
