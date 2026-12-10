// "Googly" style (new, for the Debi Bradshaw sample): her googly-eyes closer from Flappers, 9:16.
// Mixes the Tyrrell caption stack (EvanFightDad: small Montserrat setup lines, big Anton key lines,
// lime underline, punch words in a lime box) with Jackie's thin lime story graphics, typed kicker,
// counter tag and blurred-freeze end card. New here: words land one at a time as they are said,
// every "O" in GOOGLY / COCOS / ROAD / WONDERFUL WORLD is a googly eye that wobbles on each cut,
// and the story graphics (delivery robot, Calvin, Rich, the world) all wear googly eyes too.
// Brand: black, off-white and lime. Steady locked crops per shot, hard cuts only.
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
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import data from "./debi/googly.json";

const { fontFamily: ANTON } = loadAnton();
const { fontFamily: MONT } = loadMont("normal", { weights: ["800", "900"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["800"], subsets: ["latin"] });

// Built from src/debi/googly_blocks.txt with Whisper word timings (clip timeline).
type Word = { w: string; t: number; e: number };
type Line = { kind: "small" | "big" | "lime" | "punch"; text: string; t: number; words: Word[] };
type Cap = { t0: number; t1: number; lines: Line[]; text: string };
const CAPTIONS = data.captions as Cap[];

const FPS = 30000 / 1001;
const f = (s: number) => Math.round(s * FPS);
const LIME = "#C8FF2E";
const OFF = "#F4F1EA";
const INK = "#0c0c0c";
const SHADOW = "0 3px 6px rgba(0,0,0,0.45), 0 6px 22px rgba(0,0,0,0.55)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.out(Easing.cubic);

// public/debi/googly_src.mov = source 7:13.9-7:65.4. She starts to walk off at ~45.3 s.
const SRC = "debi/googly_src.mov";
const HOOK_END = 3.0;
const END = 45.35; // end card on a blurred freeze, after "I'll leave you with that."
const AUDIO_OUT = 48.0; // the applause plays on under the end card, fading out
const DURATION = f(AUDIO_OUT + 0.25);

// Locked crops (no face-chasing): scale around a fixed origin; her face sits ~55 % across.
// Wide for the setup and the act-outs, punch-ins for the story; cuts sit in pauses or laughs.
const SHOTS: { from: number; scale: number; ox: number; oy: number }[] = [
  { from: 0, scale: 1, ox: 540, oy: 960 },
  { from: 13.1, scale: 1.3, ox: 605, oy: 1250 }, // after the "googly eyes" laugh
  { from: 25.85, scale: 1, ox: 540, oy: 960 }, // wide for "Calvin!" and his act-out
  { from: 30.6, scale: 1.4, ox: 560, oy: 1225 }, // close for "It's so cute!"
  { from: 36.35, scale: 1.3, ox: 594, oy: 1250 }, // Rich's face
  { from: 40.1, scale: 1, ox: 540, oy: 960 }, // wide for the closer
];
const CUTS = SHOTS.slice(1).map((s) => s.from);

// ---------- Googly eye: sclera + a pupil that falls to the bottom and wobbles after each kick.
const Eye: React.FC<{ d: number; at: number; seed: number; stroke?: string; grumpy?: number; kicks?: number[] }> = ({ d, at, seed, stroke = INK, grumpy = 0, kicks = [] }) => {
  const frame = useCurrentFrame();
  const r = d / 2;
  const pr = r * 0.52;
  let dx = 0;
  let dy = r * 0.3; // gravity
  for (const k of [at, ...kicks, ...CUTS]) {
    const t = (frame - f(k)) / FPS;
    if (t < 0) continue;
    const amp = (r - pr) * 1.6 * Math.exp(-t / 0.35);
    dx += amp * Math.sin(t * 19 + seed * 2.1);
    dy += amp * Math.cos(t * 23 + seed * 1.3) * 0.8;
  }
  const len = Math.hypot(dx, dy);
  const max = r - pr - d * 0.04;
  if (len > max) {
    dx = (dx / len) * max;
    dy = (dy / len) * max;
  }
  const pop = interpolate(frame, [f(at), f(at) + 4], [0.3, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
  return (
    <svg width={d} height={d} viewBox={`${-r} ${-r} ${d} ${d}`} style={{ overflow: "visible", transform: `scale(${pop})` }}>
      <circle r={r * 0.96} fill={OFF} stroke={stroke} strokeWidth={Math.max(2, d * 0.06)} />
      <circle cx={dx} cy={dy} r={pr} fill={INK} />
      <circle cx={dx - pr * 0.35} cy={dy - pr * 0.35} r={pr * 0.22} fill="#fff" opacity={0.9} />
      {grumpy > 0 && (
        <path d={`M ${-r * 1.05} ${-r * (0.55 + 0.5 * grumpy)} L ${r * 1.05} ${-r * (0.95 - 0.5 * grumpy)}`} stroke={stroke} strokeWidth={d * 0.12} strokeLinecap="round" opacity={grumpy} />
      )}
    </svg>
  );
};

// Words whose O's turn into googly eyes.
const GOOGLY_WORDS = /^(GOOGLY|COCOS|ROAD|WONDERFUL|WORLD)/;

// One word, revealed when it is said. O's in GOOGLY_WORDS become eyes sized to the cap height.
const WordSpan: React.FC<{ word: Word; size: number; color: string; lineAt: number; slam: boolean; idx: number }> = ({ word, size, color, lineAt, slam, idx }) => {
  const frame = useCurrentFrame();
  const at = f(word.t);
  const o = interpolate(frame, [at - 1, at + 1], [0, 1], clamp);
  const blur = interpolate(frame, [at - 1, at + 3], [8, 0], clamp);
  const y = slam ? 0 : interpolate(frame, [at - 1, at + 4], [14, 0], { ...clamp, easing: ease });
  const s = slam ? interpolate(frame, [at - 1, at + 4], [1.25, 1], { ...clamp, easing: ease }) : 1;
  const googly = GOOGLY_WORDS.test(word.w);
  const parts = googly ? word.w.split(/(O)/) : [word.w];
  return (
    <span style={{ display: "inline-block", opacity: o, filter: `blur(${blur}px)`, transform: `translateY(${y}px) scale(${s})`, marginRight: "0.24em" }}>
      {parts.map((p, i) =>
        p === "O" ? (
          <span key={i} style={{ display: "inline-block", width: size * 0.62, height: size * 0.62, margin: "0 0.02em", verticalAlign: "-0.04em" }}>
            <Eye d={size * 0.62} at={Math.max(lineAt, word.t)} seed={idx * 3 + i} stroke={color === LIME ? LIME : INK} />
          </span>
        ) : (
          <span key={i} style={{ color }}>
            {p}
          </span>
        ),
      )}
    </span>
  );
};

// ---------- Caption stack (Tyrrell), words landing as they are said.
const BLOCK_TOP = 1180;
const TEXT_W = 960;

const CapLine: React.FC<{ line: Line; li: number }> = ({ line, li }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = f(line.t);
  const n = line.text.length;
  if (line.kind === "small") {
    // Montserrat ExtraBold caps run about 0.7 em per character.
    const size = Math.min(56, Math.floor(TEXT_W / (0.7 * n)));
    return (
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: size, lineHeight: `${Math.round(size * 1.3)}px`, letterSpacing: 0.5, textShadow: SHADOW, whiteSpace: "nowrap", marginRight: "-0.24em" }}>
        {line.words.map((w, i) => (
          <WordSpan key={i} word={w} size={size} color={OFF} lineAt={line.t} slam={false} idx={li * 10 + i} />
        ))}
      </div>
    );
  }
  if (line.kind === "punch") {
    const pop = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 220 } });
    const size = Math.min(160, Math.floor((TEXT_W - 40) / (0.5 * n)));
    const tilt = interpolate(pop, [0, 1], [-6, -2]);
    return (
      <div style={{ display: "inline-block", background: LIME, color: INK, fontFamily: ANTON, fontSize: size, lineHeight: `${Math.round(size * 1.08)}px`, padding: "4px 24px 0", margin: "8px 0", opacity: interpolate(frame, [at - 1, at + 1], [0, 1], clamp), transform: `scale(${1.35 - 0.35 * pop}) rotate(${tilt}deg)`, boxShadow: "0 8px 26px rgba(0,0,0,0.4)" }}>
        {line.text}
      </div>
    );
  }
  // Anton caps run about 0.48 em per character.
  const size = Math.min(132, Math.floor(TEXT_W / (0.48 * n)));
  const lime = line.kind === "lime";
  const last = f(line.words[line.words.length - 1].t);
  const under = interpolate(frame, [last + 2, last + 10], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: "relative", fontFamily: ANTON, fontSize: size, lineHeight: `${Math.round(size * 1.04)}px`, letterSpacing: 1, textShadow: SHADOW, whiteSpace: "nowrap", paddingBottom: lime ? 12 : 2, marginRight: "-0.24em" }}>
      {line.words.map((w, i) => (
        <WordSpan key={i} word={w} size={size} color={lime ? LIME : OFF} lineAt={line.t} slam idx={li * 10 + i} />
      ))}
      {lime && <div style={{ position: "absolute", left: 2, right: "0.3em", bottom: 2, height: 7, background: LIME, transform: `scaleX(${under})`, transformOrigin: "left" }} />}
    </div>
  );
};

const Caption: React.FC<{ cap: Cap; ci: number }> = ({ cap, ci }) => {
  const frame = useCurrentFrame();
  const from = f(cap.t0) - 1;
  const to = f(cap.t1);
  if (frame < from || frame >= to) return null;
  const out = interpolate(frame, [to - 3, to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: BLOCK_TOP, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", opacity: out }}>
      {cap.lines.map((l, i) => (
        <CapLine key={i} line={l} li={ci * 5 + i} />
      ))}
    </div>
  );
};

// ---------- Hook: typed kicker (Jackie) + slammed title (Evan) with a googly O in ROAD.
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame >= f(HOOK_END)) return null;
  const kicker = "DEBI BRADSHAW · LIVE AT FLAPPERS";
  const typed = Math.floor(interpolate(frame, [2, 20], [0, kicker.length], clamp));
  const a = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 220 } });
  const b = spring({ frame: frame - 13, fps, config: { damping: 14, stiffness: 220 } });
  const draw = interpolate(frame, [20, 32], [1, 0], clamp);
  const out = interpolate(frame, [f(HOOK_END) - 5, f(HOOK_END)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 96, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: out }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 25, letterSpacing: 8, color: OFF, textShadow: SHADOW, height: 34 }}>
        {kicker.slice(0, typed)}
        {typed < kicker.length || Math.floor(frame / 6) % 2 === 0 ? <span style={{ display: "inline-block", width: 10, height: 22, background: LIME, marginLeft: 6 }} /> : null}
      </div>
      <div style={{ fontFamily: ANTON, fontSize: 96, lineHeight: "104px", color: OFF, letterSpacing: 1, textShadow: SHADOW, opacity: a, transform: `scale(${1.18 - 0.18 * a})`, marginTop: 10 }}>HOW TO END</div>
      <div style={{ position: "relative", fontFamily: ANTON, fontSize: 150, lineHeight: "150px", color: LIME, letterSpacing: 1, textShadow: SHADOW, opacity: b, transform: `scale(${1.18 - 0.18 * b})`, display: "flex", alignItems: "center" }}>
        R
        <span style={{ display: "inline-block", width: 96, height: 96, margin: "0 4px" }}>
          <Eye d={96} at={13 / FPS} seed={1} stroke={LIME} />
        </span>
        AD RAGE
        <svg viewBox="0 0 600 30" style={{ position: "absolute", left: "2%", width: "96%", top: 146, height: 30, overflow: "visible" }}>
          <path d="M 6 20 C 140 6 330 4 594 14" pathLength={1} fill="none" stroke={LIME} strokeWidth={7} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} />
          <path d="M 60 27 C 200 18 380 17 520 23" pathLength={1} fill="none" stroke={LIME} strokeWidth={3} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} opacity={0.6} />
        </svg>
      </div>
    </div>
  );
};

// ---------- Story graphics: thin lime line art in the upper-left, clear of her face.
const G = { left: 50, top: 300 };
// Each graphic sits on a small black card so the line art reads over the busy club sign.
const CARD: React.CSSProperties = { background: "rgba(12,12,12,0.8)", border: "2px solid rgba(200,255,46,0.35)", borderRadius: 28, padding: "20px 24px", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" };
const show = (frame: number, a: number, b: number) => Math.min(interpolate(frame, [f(a), f(a) + 4], [0, 1], clamp), interpolate(frame, [f(b) - 4, f(b)], [1, 0], clamp));

// Coco delivery robot: rolls in on "deliveries", screen eyes until "googly eyes", then real ones.
const ROBOT = { in: 2.6, eyes: 11.55, out: 16.0 };
const Robot: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(ROBOT.in) || frame >= f(ROBOT.out)) return null;
  const x = interpolate(frame, [f(ROBOT.in), f(ROBOT.in) + 18], [-380, 0], { ...clamp, easing: ease }) + interpolate(frame, [f(ROBOT.out) - 14, f(ROBOT.out)], [0, -420], { ...clamp, easing: Easing.in(Easing.cubic) });
  const moving = frame < f(ROBOT.in) + 18 || frame > f(ROBOT.out) - 14;
  const bob = Math.sin(frame / 4) * (moving ? 4 : 1.2);
  const spin = frame * (moving ? 24 : 2);
  const eyes = frame >= f(ROBOT.eyes);
  return (
    <div style={{ position: "absolute", left: G.left + x, top: G.top + bob, ...CARD }}>
     <div style={{ position: "relative", width: 300, height: 300 }}>
      <svg width={300} height={260} viewBox="0 0 300 260" style={{ overflow: "visible" }}>
        <g fill="none" stroke={LIME} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
          <path d="M 222 70 L 222 6" />
          <path d="M 222 8 L 262 18 L 222 30" fill={LIME} fillOpacity={0.25} />
          <rect x={30} y={70} width={240} height={130} rx={26} />
          <path d="M 30 112 L 270 112" />
          <rect x={60} y={124} width={180} height={62} rx={14} />
          {[70, 150, 230].map((cx) => (
            <g key={cx} transform={`translate(${cx} 214) rotate(${spin})`}>
              <circle r={22} />
              <path d="M -14 0 L 14 0 M 0 -14 L 0 14" strokeWidth={3} />
            </g>
          ))}
          {!eyes && (
            <>
              <path d="M 108 146 L 108 166" strokeWidth={8} />
              <path d="M 192 146 L 192 166" strokeWidth={8} />
            </>
          )}
        </g>
      </svg>
      {eyes && (
        <>
          <div style={{ position: "absolute", left: 76, top: 120 }}>
            <Eye d={66} at={ROBOT.eyes} seed={4} stroke={LIME} />
          </div>
          <div style={{ position: "absolute", left: 158, top: 120 }}>
            <Eye d={66} at={ROBOT.eyes + 0.03} seed={7} stroke={LIME} />
          </div>
        </>
      )}
      <div style={{ position: "absolute", left: 30, top: 268, fontFamily: INTER, fontWeight: 800, fontSize: 19, letterSpacing: 5, color: LIME, textShadow: SHADOW }}>
        {eyes ? "UPGRADED." : "COCO · DELIVERY ROBOT"}
      </div>
     </div>
    </div>
  );
};

// Road-rage counter tag (Jackie's counter): rolls down to 0 on "no more road rage".
const RAGE = { in: 18.96, roll: [19.84, 21.0], out: 21.82 };
const RageTag: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(RAGE.in) || frame >= f(RAGE.out)) return null;
  const v = Math.round(interpolate(frame, [f(RAGE.roll[0]), f(RAGE.roll[1])], [2817, 0], { ...clamp, easing: Easing.in(Easing.quad) }));
  const zero = v === 0;
  const pop = zero ? interpolate(frame - f(RAGE.roll[1]), [0, 2, 6], [1.18, 1.18, 1], clamp) : 1;
  return (
    <div style={{ position: "absolute", left: G.left, top: G.top + 60, opacity: show(frame, RAGE.in, RAGE.out), transform: `scale(${pop})`, transformOrigin: "left center", ...CARD }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 20, letterSpacing: 6, color: OFF, textShadow: SHADOW, marginBottom: 8 }}>ROAD RAGE INCIDENTS</div>
      <div style={{ display: "inline-block", fontFamily: ANTON, fontSize: 110, lineHeight: "116px", color: zero ? INK : LIME, background: zero ? LIME : "rgba(0,0,0,0.25)", border: `4px solid ${LIME}`, padding: "2px 22px 0", fontVariantNumeric: "tabular-nums" }}>
        {v.toLocaleString("en-US")}
      </div>
    </div>
  );
};

// A car seen from the front: the headlights are googly eyes. Name sticker underneath.
const Car: React.FC<{ at: number; name: string; seed: number; grumpyAt?: number; kicks?: number[] }> = ({ at, name, seed, grumpyAt, kicks }) => {
  const frame = useCurrentFrame();
  const grumpy = grumpyAt === undefined ? 0 : interpolate(frame, [f(grumpyAt), f(grumpyAt) + 5], [0, 1], clamp);
  return (
    <div style={{ ...CARD, padding: "18px 14px 10px" }}>
    <div style={{ position: "relative", width: 330, height: 330 }}>
      <svg width={330} height={230} viewBox="0 0 330 230" style={{ overflow: "visible" }}>
        <g fill="none" stroke={LIME} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
          <path d="M 70 92 L 98 30 Q 104 18 118 18 L 212 18 Q 226 18 232 30 L 260 92" />
          <path d="M 104 86 L 122 40 L 208 40 L 226 86" strokeWidth={3} opacity={0.7} />
          <rect x={22} y={90} width={286} height={92} rx={30} />
          <path d={grumpy > 0.5 ? "M 132 158 Q 165 146 198 158" : "M 132 150 Q 165 170 198 150"} />
          <rect x={40} y={182} width={46} height={34} rx={8} />
          <rect x={244} y={182} width={46} height={34} rx={8} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 40, top: 98 }}>
        <Eye d={78} at={at} seed={seed} stroke={LIME} grumpy={grumpy} kicks={kicks} />
      </div>
      <div style={{ position: "absolute", left: 212, top: 98 }}>
        <Eye d={78} at={at + 0.04} seed={seed + 5} stroke={LIME} grumpy={grumpy} kicks={kicks} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 240, display: "flex", justifyContent: "center" }}>
        <div style={{ border: `3px solid ${LIME}`, borderRadius: 10, overflow: "hidden", textAlign: "center", background: "rgba(0,0,0,0.3)" }}>
          <div style={{ background: LIME, color: INK, fontFamily: INTER, fontWeight: 800, fontSize: 15, letterSpacing: 4, padding: "4px 14px" }}>HELLO, MY NAME IS</div>
          <div style={{ fontFamily: ANTON, fontSize: 46, lineHeight: "54px", color: OFF, padding: "0 18px" }}>{name}</div>
        </div>
      </div>
    </div>
    </div>
  );
};

// Calvin: arrives on "a car", bounces through "and he'd go...", drives off on "Calvin's on the road!".
const CALVIN = { in: 23.0, act: [27.7, 30.6], drive: 33.58, out: 34.6 };
// Rich: rolls in on "there's Rich!", goes grumpy on "and Rich is like".
const RICH = { in: 35.9, grumpy: 36.62, out: 40.1 };
const Cars: React.FC = () => {
  const frame = useCurrentFrame();
  let calvin = null;
  if (frame >= f(CALVIN.in) && frame < f(CALVIN.out)) {
    const enter = interpolate(frame, [f(CALVIN.in), f(CALVIN.in) + 14], [-420, 0], { ...clamp, easing: ease });
    const drive = interpolate(frame, [f(CALVIN.drive), f(CALVIN.out)], [0, 1200], { ...clamp, easing: Easing.in(Easing.quad) });
    const acting = frame >= f(CALVIN.act[0]) && frame < f(CALVIN.act[1]);
    const bounce = acting ? -Math.abs(Math.sin((frame - f(CALVIN.act[0])) / 3.2)) * 26 : 0;
    const lines = interpolate(frame, [f(CALVIN.drive), f(CALVIN.drive) + 4], [0, 1], clamp);
    calvin = (
      <div style={{ position: "absolute", left: G.left + enter + drive, top: G.top + bounce }}>
        {lines > 0 && (
          <svg width={200} height={200} style={{ position: "absolute", left: -190, top: 60, opacity: lines }}>
            {[30, 80, 130].map((y) => (
              <path key={y} d={`M 180 ${y} L ${40 + (y % 3) * 20} ${y}`} stroke={LIME} strokeWidth={4} strokeLinecap="round" />
            ))}
          </svg>
        )}
        <Car at={CALVIN.in} name="CALVIN" seed={11} kicks={[26.68, 27.7, 28.4, 29.1, 29.8, 33.58]} />
      </div>
    );
  }
  let rich = null;
  if (frame >= f(RICH.in) && frame < f(RICH.out)) {
    const enter = interpolate(frame, [f(RICH.in), f(RICH.in) + 14], [-420, 0], { ...clamp, easing: ease });
    const q = spring({ frame: frame - f(38.56), fps: FPS, config: { damping: 12, stiffness: 200 } });
    rich = (
      <div style={{ position: "absolute", left: G.left + enter, top: G.top, opacity: show(frame, RICH.in, RICH.out) }}>
        <Car at={RICH.in} name="RICH" seed={21} grumpyAt={RICH.grumpy} />
        <div style={{ position: "absolute", left: 330, top: -40, fontFamily: ANTON, fontSize: 120, color: LIME, textShadow: SHADOW, opacity: q, transform: `scale(${0.5 + 0.5 * q}) rotate(12deg)` }}>?</div>
      </div>
    );
  }
  return (
    <>
      {calvin}
      {rich}
    </>
  );
};

// "Wonderful world": a line-art globe with googly eyes and a smile.
const WORLD = { in: 42.0, out: 45.0 };
const World: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(WORLD.in) || frame >= f(WORLD.out)) return null;
  const s = spring({ frame: frame - f(WORLD.in), fps, config: { damping: 12, stiffness: 160 } });
  const turn = (frame - f(WORLD.in)) * 1.6;
  return (
    <div style={{ position: "absolute", left: G.left, top: G.top, opacity: show(frame, WORLD.in, WORLD.out), transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: "left top", ...CARD, padding: 34 }}>
     <div style={{ position: "relative" }}>
      <svg width={280} height={280} viewBox="-140 -140 280 280" style={{ overflow: "visible" }}>
        <g fill="none" stroke={LIME} strokeWidth={4}>
          <circle r={120} />
          {[0, 60, 120].map((k) => (
            <ellipse key={k} rx={Math.abs(Math.cos(((turn + k) * Math.PI) / 180)) * 120} ry={120} strokeWidth={2.5} opacity={0.55} />
          ))}
          <path d="M -116 -32 L 116 -32 M -116 32 L 116 32" strokeWidth={2.5} opacity={0.55} />
          <path d="M -46 54 Q 0 92 46 54" strokeWidth={6} strokeLinecap="round" />
        </g>
        {[-150, 140, -120, 130].map((x, i) => (
          <path key={i} d="M 0 -12 L 3 -3 L 12 0 L 3 3 L 0 12 L -3 3 L -12 0 L -3 -3 Z" fill={LIME} transform={`translate(${x} ${[-90, -110, 110, 90][i]}) scale(${0.6 + 0.4 * Math.abs(Math.sin(frame / 7 + i))})`} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 68, top: 70 }}>
        <Eye d={68} at={WORLD.in} seed={31} stroke={LIME} />
      </div>
      <div style={{ position: "absolute", left: 144, top: 70 }}>
        <Eye d={68} at={WORLD.in + 0.04} seed={37} stroke={LIME} />
      </div>
     </div>
    </div>
  );
};

// ---------- End card on the blurred freeze: her name, the club, and a small AVE credit.
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const s = f(END);
  if (frame < s) return null;
  const t = frame - s;
  const o = interpolate(t, [0, 6], [0, 1], clamp);
  const line = interpolate(t, [5, 14], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${interpolate(t, [0, 7], [14, 0], clamp)}px)` }}>
        <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
          <Eye d={58} at={END + 0.1} seed={41} stroke={LIME} />
          <Eye d={58} at={END + 0.14} seed={43} stroke={LIME} />
        </div>
        <div style={{ fontFamily: ANTON, fontSize: 124, lineHeight: "128px", color: OFF, letterSpacing: 1, textShadow: SHADOW }}>DEBI BRADSHAW</div>
        <div style={{ height: 6, width: 700 * line, background: LIME, marginTop: 8 }} />
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 24, letterSpacing: 6, color: LIME, marginTop: 24, textShadow: SHADOW }}>LIVE AT FLAPPERS COMEDY CLUB</div>
      </div>
      <div style={{ position: "absolute", bottom: 150, display: "flex", flexDirection: "column", alignItems: "center", opacity: interpolate(t, [10, 18], [0, 0.85], clamp) }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 16, letterSpacing: 6, color: OFF, marginBottom: 10 }}>EDITED BY</div>
        <Img src={staticFile("ave/intro/logo-white-studio.png")} style={{ width: 220 }} />
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(2)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

const Shot: React.FC = () => {
  const frame = useCurrentFrame();
  const shot = [...SHOTS].reverse().find((s) => frame >= f(s.from)) ?? SHOTS[0];
  return (
    <AbsoluteFill style={{ transform: `scale(${shot.scale})`, transformOrigin: `${shot.ox}px ${shot.oy}px`, filter: "contrast(1.05) saturate(0.92)" }}>
      <OffthreadVideo src={staticFile(SRC)} style={{ width: "100%", height: "100%", objectFit: "cover" }} volume={(fr) => interpolate(fr, [f(AUDIO_OUT) - 15, f(AUDIO_OUT)], [1, 0], clamp)} />
    </AbsoluteFill>
  );
};

// `graphics: false` is the clean version: captions, hook and end card only, no story graphics.
export const DebiGoogly: React.FC<{ graphics: boolean }> = ({ graphics }) => {
  const frame = useCurrentFrame();
  const endBlur = interpolate(frame, [f(END), f(END) + 6], [0, 22], clamp);
  const endDim = interpolate(frame, [f(END), f(END) + 6], [1, 0.5], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <Sequence durationInFrames={f(END)} layout="none">
        <Shot />
      </Sequence>
      {/* After END: the audio keeps playing (applause) under a frozen, blurred wide frame. */}
      <Sequence from={f(END)} layout="none">
        <AbsoluteFill style={{ opacity: 0 }}>
          <OffthreadVideo src={staticFile(SRC)} startFrom={f(END)} volume={(fr) => interpolate(fr + f(END), [f(AUDIO_OUT) - 15, f(AUDIO_OUT)], [1, 0], clamp)} />
        </AbsoluteFill>
        <AbsoluteFill style={{ filter: `blur(${endBlur}px) brightness(${endDim})`, transform: "scale(1.04)" }}>
          <Freeze frame={f(END) - 1}>
            <OffthreadVideo src={staticFile(SRC)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      {/* Shade the top for the hook, and the bottom for the captions. */}
      <div style={{ position: "absolute", top: 0, width: "100%", height: 620, background: "linear-gradient(rgba(0,0,0,0.72), rgba(0,0,0,0))", opacity: interpolate(frame, [f(HOOK_END) - 5, f(HOOK_END)], [1, 0], clamp) }} />
      <div style={{ position: "absolute", bottom: 0, width: "100%", height: 900, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.5))", opacity: interpolate(frame, [f(END), f(END) + 6], [1, 0], clamp) }} />
      <Hook />
      {graphics && (
        <>
          <Robot />
          <RageTag />
          <Cars />
          <World />
        </>
      )}
      {CAPTIONS.map((c, i) => (
        <Caption key={i} cap={c} ci={i} />
      ))}
      <EndCard />
      {/* Light SFX on graphics only, quiet and under the voice, none on a laugh. */}
      <Sfx at={0.27} file="premium-sfx/06-bass-hit.wav" volume={0.12} />
      {graphics && (
        <>
          <Sfx at={ROBOT.in} file="typography-sfx/01-slide-up.wav" volume={0.08} />
          <Sfx at={ROBOT.eyes} file="typography-sfx/02-pop.wav" volume={0.14} />
          <Sfx at={RAGE.roll[1]} file="saas-ui-sfx/03-click-07.wav" volume={0.16} />
          <Sfx at={CALVIN.in} file="typography-sfx/02-pop.wav" volume={0.12} />
          <Sfx at={RICH.in} file="typography-sfx/02-pop.wav" volume={0.12} />
        </>
      )}
      <Sfx at={END} file="trending-sfx/06-deep-whoosh.wav" volume={0.16} />
    </AbsoluteFill>
  );
};

export const DebiGooglyComposition: React.FC = () => (
  <>
    <Composition id="DebiGoogly" component={DebiGoogly} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ graphics: true }} />
    <Composition id="DebiGooglyClean" component={DebiGoogly} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ graphics: false }} />
  </>
);
