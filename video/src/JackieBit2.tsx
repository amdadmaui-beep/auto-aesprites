// Jackie style, v2 (first used for the Just For Laughs 2003 clips): the same look as JackieBit.tsx
// (Bebas caps, white with lime accents, kicker + hook, counter tag, end card) rebuilt for smooth
// motion and to keep text off her face:
//   - 60 fps; every move is eased (no linear 3-frame pops)
//   - captions show whole lines (as before), each line only once its first word is said (cap.ls)
//   - punchlines (cap.box words, and big lines with cap.ring) get a dashed lime box that springs
//     in when the word is said (the user's "THERE'S NO [DIGNITY]" reference)
//   - hook slides in line by line, low in the frame (below the face); captions sit at 64 %,
//     under the face and above Instagram's bottom overlay
// Video, captions and covers come from the bit (src/jackie/*.ts), like JackieBit.
import React from "react";
import { AbsoluteFill, Composition, Easing, Freeze, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { LIME as BRAND_LIME, SHADOW, censor } from "./JackieDad";
import type { Bit } from "./jackie/alter";
import type { Cap } from "./jackie/captions";
import { JFL_BITS } from "./jackie/jfl2003";
import { HX_BITS } from "./jackie/hx2014";
import { J13_BITS } from "./jackie/jfl2013";
import { textWidth } from "./jackie/bebasWidths";

const { fontFamily: BEBAS } = loadBebas();
const { fontFamily: SERIF } = loadPlayfair("italic", { weights: ["700", "800"] });
const { fontFamily: ANTON } = loadAnton();
const { fontFamily: MONT } = loadMontserrat("normal", { weights: ["800"] });
// Each clip has its own caption look on the Jackie base (caps, white + accent, stamps, whole lines):
//   classic: the original; bar: lines on a dark lower-third bar with an accent edge, wiping in;
//   serif: key words in gold serif italic with a rule above (vintage editorial);
//   sticker: each line pops in on a tilted white sticker, key words on accent blocks;
//   stack: lead-in words small, the key word huge (size contrast).
type CapStyle = "classic" | "bar" | "serif" | "sticker" | "stack";
const Style = React.createContext<CapStyle>("classic");
// Accent colour (default Jackie lime). A clip can pick its own (Bit.accent, or the `accent` prop)
// so her feed isn't one colour; every lime element below reads it from here.
const Accent = React.createContext(BRAND_LIME);
const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "800"], subsets: ["latin"] });

const FPS = 60;
const f = (s: number) => Math.round(s * FPS);
const END_CARD = 1.8;
const COVER_FRAMES = f(0.17);
const CAP_TOP = 1230;
const HOOK_TOP = 850;
const ACCENT_SCALE = 1.3; // the coloured key word is bigger than its line (size contrast) // the hook (about 350 px) ends just above the captions
const INK = "#0d0f08";
const OUT = { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INOUT = { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// ls: when each "/" line starts; fx: context effect for the punchline (on fxWord, if given)
type CapV2 = Cap & { ws?: number[]; ls?: number[]; fx?: FxKind; fxWord?: string; who?: string };
const ALL: Record<string, Bit> = Object.fromEntries([
  ...Object.entries(JFL_BITS).map(([k, b]) => [`JFL-${k}`, b] as const),
  ...Object.entries(HX_BITS).map(([k, b]) => [`HX-${k}`, b] as const),
  ...Object.entries(J13_BITS).map(([k, b]) => [`J13-${k}`, b] as const),
]);

// Hook: kicker, then each line slides up out of a mask with a small blur, 0.12 s apart.
const Hook: React.FC<{ bit: Bit }> = ({ bit }) => {
  const LIME = React.useContext(Accent);
  const frame = useCurrentFrame();
  const end = f(bit.hookEnd);
  if (frame >= end) return null;
  const out = interpolate(frame, [end - f(0.3), end], [0, 1], INOUT);
  const lines = [{ text: bit.kicker, kind: "kicker" as const }, ...bit.hook];
  return (
    <div style={{ position: "absolute", left: 64, top: HOOK_TOP, opacity: 1 - out, transform: `translateY(${out * 24}px)` }}>
      {lines.map((h, i) => {
        const at = f(0.08 + i * 0.12);
        const p = interpolate(frame, [at, at + f(0.45)], [0, 1], OUT);
        const kicker = h.kind === "kicker";
        const lime = h.kind === "lime";
        const height = kicker ? 34 : lime ? 118 : 84;
        return (
          <div key={i} style={{ height, overflow: "hidden", marginBottom: kicker ? 8 : 0 }}>
            <div
              style={{
                transform: `translateY(${(1 - p) * height}px)`,
                opacity: p,
                filter: `blur(${(1 - p) * 6}px)`,
                ...(kicker
                  ? { fontFamily: INTER, fontWeight: 800, fontSize: 26, letterSpacing: 9 + (1 - p) * 8, color: "#fff", textShadow: SHADOW }
                  : { fontFamily: BEBAS, fontSize: lime ? 128 : 88, lineHeight: `${height}px`, color: lime ? LIME : "#fff", textShadow: SHADOW }),
              }}
            >
              {h.text}
            </div>
          </div>
        );
      })}
      {/* lime bar under the hook draws across after the last line lands */}
      <div style={{ height: 8, marginTop: 14, width: 420 * interpolate(frame, [f(0.55), f(1.0)], [0, 1], OUT), background: LIME, borderRadius: 4 }} />
    </div>
  );
};

// Counter tag: a filled lime pill that springs in from the left; a new label cross-fades in.
const Tag: React.FC<{ bit: Bit }> = ({ bit }) => {
  const LIME = React.useContext(Accent);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // waits for the hook to leave (they share the space above the captions)
  const i = frame < f(bit.hookEnd) ? -1 : bit.tags.findIndex((a) => frame >= f(a.t0) && frame < f(a.t1));
  if (i < 0) return null;
  const cur = bit.tags[i];
  const s = spring({ frame: frame - Math.max(f(cur.t0), f(bit.hookEnd)), fps, config: { damping: 18, stiffness: 140 } });
  const o = Math.min(s, interpolate(frame, [f(cur.t1) - f(0.25), f(cur.t1)], [1, 0], CLAMP));
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 110, width: "100%", display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ fontFamily: BEBAS, fontSize: 44, lineHeight: "50px", letterSpacing: 4, color: INK, background: LIME, borderRadius: 30, padding: "4px 24px 0", transform: `translateX(${(1 - s) * -60}px)`, boxShadow: "0 6px 18px rgba(0,0,0,0.35)" }}>
        {cur.label}
      </div>
    </div>
  );
};

// Punchline stamp, matched frame by frame to the user's reference ("THERE'S NO / [DIGNITY]" in
// Jackie's "Quick Question" reel): the word sits white until the punchline, then a tilted solid
// lime stamp frame (one connected line, slightly rough like ink) SLAMS in (starts ~45 % bigger and blurred, snaps to size in 0.1 s), the word turns lime
// on the impact, and the box gives a small decaying shake.
const Highlight: React.FC<{ at: number; children: React.ReactNode; size: number }> = ({ at, children, size }) => {
  const LIME = React.useContext(Accent);
  const frame = useCurrentFrame();
  const t = frame - at;
  const hit = t >= 0;
  const k = interpolate(t, [0, f(0.1)], [0, 1], OUT);
  const after = Math.max(0, t - f(0.1));
  const decay = Math.max(0, 1 - after / f(0.25));
  const shake = hit ? Math.sin(after * 1.9) * size * 0.03 * decay : 0;
  const pad = size * 0.16;
  const stroke = Math.max(5, size * 0.045);
  return (
    <span style={{ position: "relative", display: "inline-block", padding: `0 ${pad}px`, color: hit ? LIME : "#fff", transform: hit ? `scale(${1 + 0.07 * (1 - k)})` : undefined }}>
      {hit && (
        <svg style={{ position: "absolute", left: 0, top: "-2%", width: "100%", height: "100%", overflow: "visible", opacity: Math.min(1, k * 1.6), filter: `blur(${(1 - k) * 7}px) drop-shadow(0 3px 6px rgba(0,0,0,0.5))`, transform: `translate(${shake}px, ${-shake * 0.4}px) rotate(-2.5deg) scale(${1.45 - 0.45 * k})` }}>
          <defs>
            <filter id={`ink${at}`} x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={at % 97} />
              <feDisplacementMap in="SourceGraphic" scale={size * 0.03} />
            </filter>
          </defs>
          <rect x={stroke / 2} y={stroke / 2} width={`calc(100% - ${stroke}px)`} height={`calc(100% - ${stroke}px)`} fill="none" stroke={LIME} strokeWidth={stroke} strokeLinejoin="miter" filter={`url(#ink${at})`} />
        </svg>
      )}
      <span style={{ position: "relative", textShadow: SHADOW }}>{children}</span>
    </span>
  );
};

// Context effects for punchlines (cap.fx): every punchline gets the stamp above; the effect adds a
// touch that fits the joke (bricks, tally marks, a bee, a crash chart, a stick). Santa is an accent. All drawn in SVG, eased, starting when the word is said (`at`).
type FxKind = "brick" | "santa" | "gandhi" | "tally" | "bee" | "crash" | "stick" | DoodleKind;
const BRICKS = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="60" height="36"><rect width="60" height="36" fill="#f4ead2"/><g fill="#e2673f"><rect x="1" y="1" width="27" height="15" rx="2"/><rect x="31" y="1" width="28" height="15" rx="2"/><rect x="-14" y="19" width="27" height="15" rx="2"/><rect x="16" y="19" width="28" height="15" rx="2"/><rect x="47" y="19" width="27" height="15" rx="2"/></g><g fill="#b9472a"><rect x="1" y="12" width="27" height="4"/><rect x="31" y="12" width="28" height="4"/><rect x="16" y="30" width="28" height="4"/></g></svg>',
)}")`;

// Story-graphic doodles (Jackie style: thin line art in the clip's accent that draws itself on,
// illustrating the exact thing being said). Each is a list of SVG paths in a 100x100 box drawn one
// after another above the word; "stamp" kinds also get the punchline stamp on the word.
type DoodleKind = "dinner" | "heart" | "score" | "bill" | "turban" | "shorts" | "photo" | "cat" | "cats" | "dog";
const CAT_FACE = ["M 22 40 L 26 12 L 42 30", "M 78 40 L 74 12 L 58 30", "M 22 40 C 18 74, 82 74, 78 40 C 74 26, 26 26, 22 40 Z", "M 38 46 L 38 50", "M 62 46 L 62 50", "M 46 58 L 50 61 L 54 58", "M 30 58 L 10 55 M 30 62 L 12 66 M 70 58 L 90 55 M 70 62 L 88 66"];
const DOODLES: Record<DoodleKind, { paths: string[]; stamp: boolean; w: number; text?: string[] }> = {
  dinner: { stamp: false, w: 2.0, paths: ["M 6 30 L 94 30 L 88 78 L 12 78 Z", "M 50 30 L 50 78", "M 50 54 L 91 54", "M 20 18 C 24 10, 16 6, 20 0", "M 34 18 C 38 10, 30 6, 34 0"] },
  heart: { stamp: true, w: 0.9, paths: ["M 50 86 C 10 58, 6 30, 26 20 C 40 13, 50 26, 50 34 C 50 26, 60 13, 74 20 C 94 30, 90 58, 50 86 Z"] },
  score: { stamp: true, w: 3.4, paths: ["M 4 8 L 96 8 L 96 92 L 4 92 Z", "M 50 8 L 50 92"], text: ["JACKIE 1", "DAD 0"] },
  bill: { stamp: false, w: 2.6, paths: ["M 4 18 L 96 18 L 96 82 L 4 82 Z", "M 12 26 L 88 26 L 88 74 L 12 74 Z", "M 50 64 C 34 64, 36 44, 50 44 C 64 44, 66 64, 50 64 Z", "M 38 46 C 40 30, 60 30, 62 46 C 56 40, 44 40, 38 46 Z", "M 20 40 L 20 60 M 80 40 L 80 60"] },
  turban: { stamp: true, w: 1.3, paths: ["M 8 70 C 0 40, 28 18, 50 20 C 72 18, 100 40, 92 70 C 70 80, 30 80, 8 70 Z", "M 12 60 C 32 40, 62 32, 90 46", "M 10 48 C 34 30, 64 26, 84 32", "M 50 36 L 57 44 L 50 52 L 43 44 Z", "M 50 36 C 44 24, 56 14, 48 2"] },
  shorts: { stamp: true, w: 1.8, paths: ["M 10 10 L 90 10 L 97 78 L 58 84 L 50 44 L 42 84 L 3 78 Z", "M 10 22 L 90 22", "M 50 22 L 50 42", "M 14 26 C 20 40, 32 40, 36 24", "M 86 26 C 80 40, 68 40, 64 24", "M 6 70 L 10 80 M 16 72 L 18 82 M 26 74 L 28 83 M 94 70 L 90 80 M 84 72 L 82 82 M 74 74 L 72 83"] },
  photo: { stamp: true, w: 1.6, paths: ["M 10 6 L 90 6 L 90 94 L 10 94 Z", "M 18 14 L 82 14 L 82 72 L 18 72 Z", "M 40 34 C 40 24, 60 24, 60 34 C 60 42, 50 42, 50 50", "M 50 58 L 50 60"] },
  cat: { stamp: true, w: 1.5, paths: CAT_FACE, text: ["+1"] },
  cats: { stamp: false, w: 3.6, paths: CAT_FACE },
  dog: { stamp: true, w: 1.5, paths: ["M 26 30 C 6 20, 4 54, 18 62", "M 74 30 C 94 20, 96 54, 82 62", "M 26 30 C 30 14, 70 14, 74 30 C 82 56, 72 84, 50 84 C 28 84, 18 56, 26 30 Z", "M 38 44 L 38 48", "M 62 44 L 62 48", "M 44 60 C 44 54, 56 54, 56 60 C 56 64, 44 64, 44 60 Z", "M 50 64 L 50 70 C 46 76, 40 74, 40 70 M 50 70 C 54 76, 60 74, 60 70"] },
};
const isDoodle = (k: string): k is DoodleKind => k in DOODLES;
// The doodle layer: each caption with a doodle fx gets its line art drawn large and centred above
// the tag (y 780-1100, over her chest, clear of the face), starting when the word is said and
// staying until half a second after the caption leaves. The stamp (if any) stays on the word.
const DOODLE_BOTTOM = CAP_TOP - 130;
const doodleAt = (cap: CapV2) => {
  if (cap.fxWord) {
    const toks = cap.text.replace(/\//g, " ").replace(/\*/g, "").split(" ").filter(Boolean).map((w) => w.replace(/^!/, "").replace(/[.,?!"']/g, ""));
    const i = toks.indexOf(cap.fxWord);
    return f(cap.ws?.[i] ?? cap.t0);
  }
  return Math.max(f(cap.t0) + f(0.15), f(cap.boxAt ?? 0));
};
const DoodleArt: React.FC<{ cap: CapV2 }> = ({ cap }) => {
  const LIME = React.useContext(Accent);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const kind = cap.fx as DoodleKind;
  const d = DOODLES[kind];
  const at = doodleAt(cap);
  const end = f(cap.t1) + f(0.5);
  const t = frame - at;
  if (t < 0 || frame > end) return null;
  const pop = spring({ frame: t, fps, config: { damping: 11, stiffness: 160 } });
  const out = interpolate(frame, [end - f(0.25), end], [1, 0], CLAMP);
  const per = 0.2;
  const draw = (i: number, delay = 0) => interpolate(t - f(delay), [f(i * per * 0.7), f(i * per * 0.7 + per)], [1, 0], OUT);
  const art = (w: number, h: number, delay = 0, key: React.Key = 0) => (
    <svg key={key} viewBox="-6 -6 112 112" width={w} height={h} preserveAspectRatio="none" style={{ overflow: "visible", filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))" }}>
      {(kind === "cats" ? CAT_FACE : d.paths).map((p, i) => (
        <path key={i} d={p} pathLength={1} fill="none" stroke={LIME} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" strokeDashoffset={draw(i, delay)} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
  const label = (txt: string, size: number) => (
    <span style={{ fontFamily: BEBAS, color: LIME, fontSize: size, lineHeight: 1, letterSpacing: 2, textShadow: SHADOW, opacity: interpolate(t, [f(0.3), f(0.5)], [0, 1], CLAMP) }}>{txt}</span>
  );
  let body: React.ReactNode;
  if (kind === "cats") {
    body = <div style={{ display: "flex", gap: 14 }}>{[0, 1, 2, 3, 4].map((i) => {
      const p = spring({ frame: t - f(i * 0.12), fps, config: { damping: 10, stiffness: 200 } });
      return <div key={i} style={{ transform: `scale(${p})`, transformOrigin: "50% 100%" }}>{art(150, 150, i * 0.12, i)}</div>;
    })}</div>;
  } else if (kind === "score") {
    body = (
      <div style={{ position: "relative", width: 560, height: 210 }}>
        {art(560, 210)}
        <div style={{ position: "absolute", inset: 0, display: "flex" }}>
          {d.text!.map((x, i) => <div key={i} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>{label(x, 86)}</div>)}
        </div>
      </div>
    );
  } else if (kind === "bill") {
    body = art(470, 260);
  } else {
    body = <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>{art(380, kind === "dinner" || kind === "shorts" ? 320 : 380)}{(d.text ?? []).map((x) => <div key={x}>{label(x, 110)}</div>)}</div>;
  }
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: DOODLE_BOTTOM - 420, height: 420, display: "flex", justifyContent: "center", alignItems: "flex-end", opacity: out, pointerEvents: "none" }}>
      <div style={{ transform: `scale(${0.55 + 0.45 * pop}) rotate(${(1 - pop) * -8}deg)`, transformOrigin: "50% 100%" }}>{body}</div>
    </div>
  );
};
const DoodleLayer: React.FC<{ bit: Bit }> = ({ bit }) => (
  <>
    {(bit.captions as CapV2[]).filter((c) => c.fx && isDoodle(c.fx)).map((c, i) => <DoodleArt key={i} cap={c} />)}
  </>
);
const Fx: React.FC<{ kind: FxKind; at: number; size: number; children: React.ReactNode }> = ({ kind, at, size, children }) => {
  if (isDoodle(kind)) return DOODLES[kind].stamp ? <Highlight at={at} size={size}>{children}</Highlight> : <>{children}</>;
  const LIME = React.useContext(Accent);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - at;
  const s = spring({ frame: t, fps, config: { damping: 12, stiffness: 150 } });
  const draw = (d: number, dur: number) => interpolate(t, [f(d), f(d + dur)], [1, 0], OUT);
  const wrap: React.CSSProperties = { position: "relative", display: "inline-block" };
  if (kind === "brick") {
    // the stamp, and on the hit the word turns to bricks with a dust puff
    const puff = interpolate(t, [0, f(0.55)], [0, 1], OUT);
    const brick: React.CSSProperties = t >= 0
      ? { backgroundImage: BRICKS, backgroundSize: `${size * 0.42}px ${size * 0.25}px`, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextStroke: `1.5px #fff4dc` }
      : {};
    return (
      <span style={wrap}>
        <Highlight at={at} size={size}><span style={{ display: "inline-block", ...brick }}>{children}</span></Highlight>
        {t >= 0 && [-1, -0.6, -0.2, 0.2, 0.6, 1].map((k, i) => (
          <span key={i} style={{ position: "absolute", bottom: size * 0.02, left: `${50 + k * 46 * (0.6 + puff * 0.6)}%`, width: size * 0.16, height: size * 0.16, borderRadius: "50%", background: "rgba(230,220,200,0.75)", transform: `translate(-50%, ${-puff * size * 0.18}px) scale(${0.4 + puff})`, opacity: 1 - puff, filter: "blur(2px)" }} />
        ))}
      </span>
    );
  }
  if (kind === "santa") {
    return (
      <span style={wrap}>
        {children}
        <svg viewBox="0 0 100 80" width={size * 1.7} style={{ position: "absolute", left: -size * 0.5, top: -size * 1.08, transform: `translateY(${(1 - s) * -size * 0.5}px) rotate(${-18 + 6 * s}deg)`, opacity: Math.min(1, s * 2), overflow: "visible" }}>
          <path d="M 8 62 C 22 20, 62 4, 90 30 L 74 34 C 60 22, 40 30, 30 60 Z" fill="#d7262b" />
          <circle cx="90" cy="32" r="9" fill="#fff" />
          <rect x="2" y="56" width="40" height="16" rx="8" fill="#fff" />
        </svg>
      </span>
    );
  }
  if (kind === "gandhi") {
    return (
      <span style={wrap}>
        {children}
        <svg viewBox="0 0 120 40" width={size * 1.7} style={{ position: "absolute", left: "50%", top: -size * 0.62, transform: `translateX(-50%) scale(${0.5 + 0.5 * s})`, opacity: Math.min(1, s * 2), overflow: "visible" }}>
          <g style={{ filter: "drop-shadow(0 0 2px #fff) drop-shadow(0 3px 5px rgba(0,0,0,0.6))" }}>
            <circle cx="34" cy="20" r="16" fill="rgba(255,255,255,0.12)" stroke="#1a1a1a" strokeWidth="5" />
            <circle cx="86" cy="20" r="16" fill="rgba(255,255,255,0.12)" stroke="#1a1a1a" strokeWidth="5" />
            <path d="M 50 18 Q 60 11 70 18" fill="none" stroke="#1a1a1a" strokeWidth="5" />
            <path d="M 18 18 L 4 12 M 102 18 L 116 12" stroke="#1a1a1a" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      </span>
    );
  }
  if (kind === "tally") {
    // nine tally marks with uneven gaps: "not nine years IN A ROW"
    const gaps = [0, 1, 2.6, 3.6, 6, 7, 8.8, 10.8, 11.8];
    return (
      <span style={wrap}>
        <Highlight at={at} size={size}>{children}</Highlight>
        <svg viewBox="0 0 130 30" width={size * 1.6} style={{ position: "absolute", left: "50%", bottom: -size * 0.36, transform: "translateX(-50%)", overflow: "visible" }}>
          {gaps.map((g, i) => (
            <path key={i} d={`M ${6 + g * 10} 4 L ${4 + g * 10} 26`} pathLength={1} stroke={LIME} strokeWidth="4" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw(0.1 + i * 0.07, 0.12)} />
          ))}
        </svg>
      </span>
    );
  }
  if (kind === "bee") {
    // a bee buzzes round the line, leaving a dotted trail
    const turn = Math.max(0, t) / fps * 3.2;
    const bx = Math.cos(turn) * 52, by = Math.sin(turn * 1.3) * 38;
    const trail = Array.from({ length: 8 }, (_, i) => turn - (i + 1) * 0.16).filter((a) => a > 0);
    return (
      <span style={wrap}>
        <Highlight at={at} size={size}>{children}</Highlight>
        <svg viewBox="-60 -50 120 100" style={{ position: "absolute", left: "-12%", top: "-40%", width: "124%", height: "180%", overflow: "visible", opacity: Math.min(1, t / f(0.2)) }}>
          {trail.map((a, i) => <circle key={i} cx={Math.cos(a) * 52} cy={Math.sin(a * 1.3) * 38} r={2.4} fill={LIME} opacity={1 - i / 8} />)}
          <g transform={`translate(${bx} ${by}) rotate(${Math.cos(turn) * 25})`}>
            <g transform="scale(2.4)">
              <ellipse cx="-2" cy="-5" rx="4" ry="5" fill="rgba(255,255,255,0.85)" transform={`rotate(${Math.sin(frame) * 15} -2 -2)`} />
              <ellipse cx="0" cy="0" rx="7" ry="5" fill="#f7c600" stroke="#222" strokeWidth="0.8" />
              <rect x="-2" y="-5" width="2.4" height="10" fill="#222" />
              <rect x="2.6" y="-4.6" width="2" height="9.2" fill="#222" />
              <circle cx="6.5" cy="-1" r="1" fill="#222" />
            </g>
          </g>
        </svg>
      </span>
    );
  }
  if (kind === "crash") {
    // the dashed box, plus a red stock chart crashing to the right of the words
    return (
      <span style={wrap}>
        <Highlight at={at} size={size}>{children}</Highlight>
        <svg viewBox="0 0 80 60" width={size * 0.85} style={{ position: "absolute", left: "100%", marginLeft: size * 0.08, top: -size * 0.12, overflow: "visible" }}>
          <path d="M 2 30 L 18 18 L 30 24 L 42 8 L 52 14 L 74 54" pathLength={1} fill="none" stroke="#ff4d4d" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw(0.05, 0.5)} />
          <path d="M 64 52 L 76 56 L 76 44" fill="none" stroke="#ff4d4d" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity={interpolate(t, [f(0.5), f(0.6)], [0, 1], CLAMP)} />
        </svg>
      </span>
    );
  }
  // stick: a wooden stick (with a twig) draws on under the word
  return (
    <span style={wrap}>
      <Highlight at={at} size={size}>{children}</Highlight>
      <svg viewBox="0 0 200 30" width={size * 3.2} style={{ position: "absolute", left: "50%", bottom: -size * 0.5, transform: "translateX(-50%)", overflow: "visible" }}>
        <path d="M 6 20 C 60 14, 130 22, 194 12" pathLength={1} fill="none" stroke="#b07434" strokeWidth="12" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw(0.05, 0.4)} />
        <path d="M 120 18 L 138 2" pathLength={1} fill="none" stroke="#b07434" strokeWidth="6" strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw(0.35, 0.18)} />
        <ellipse cx="141" cy="2" rx="7" ry="4" fill="#7fb03a" opacity={interpolate(t, [f(0.5), f(0.6)], [0, 1], CLAMP)} />
      </svg>
    </span>
  );
};

type Tok = { w: string; at: number; accent: boolean; boxed: boolean };

// Splits caption text into lines of words with their spoken time. Word timing follows
// build_caps.py: "/" joins two lines inside one space-separated token, so the first word of a
// later line shares the time of the last word of the line before.
const tokenize = (cap: CapV2, rev: boolean) => {
  const lines = cap.text.split("/");
  let idx = -1;
  let accent = false;
  const boxWords = (cap.box ?? "").split(" ").filter(Boolean);
  return lines.map((raw, li) => {
    const big = raw.startsWith("!");
    const words = (big ? raw.slice(1) : raw).split(" ").filter(Boolean);
    const toks: Tok[] = words.map((w, wi) => {
      if (!(li > 0 && wi === 0)) idx += 1;
      const starts = w.startsWith("*");
      if (starts) accent = true;
      const clean = w.replace(/\*/g, "");
      const tok: Tok = { w: rev ? censor(clean) : clean, at: cap.ws?.[idx] ?? cap.t0, accent: accent || starts, boxed: boxWords.includes(clean.replace(/[.,?!"']/g, "")) };
      if (w.endsWith("*") || w.replace(/[.,?!"']+$/, "").endsWith("*")) accent = false;
      return tok;
    });
    return { big, toks };
  });
};

const Caption: React.FC<{ cap: CapV2; rev: boolean }> = ({ cap, rev }) => {
  const LIME = React.useContext(Accent);
  const STY = React.useContext(Style);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const from = f(cap.t0);
  const to = f(cap.t1);
  if (frame < from || frame >= to) return null;
  const leave = interpolate(frame, [to - f(0.14), to], [0, 1], INOUT);
  const lines = tokenize(cap, rev);
  const linePop = (li: number) => spring({ frame: frame - f(cap.ls?.[li] ?? cap.t0), fps, config: { damping: 11, stiffness: 190 } });
  const lineStyle = (li: number, big: boolean, p: number, bigPop: number, size: number): React.CSSProperties => {
    if (STY === "bar") return { background: "rgba(255,255,255,0.17)", backdropFilter: "blur(14px)", borderLeft: `${Math.round(size * 0.12)}px solid ${LIME}`, borderRadius: 6, padding: `${size * 0.08}px ${size * 0.24}px ${size * 0.02}px`, margin: "3px 0", boxShadow: "0 10px 30px rgba(0,0,0,0.5)", clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, transform: `translateX(${(1 - p) * -30}px)` };
    if (STY === "sticker") {
      const pop = linePop(li);
      return { background: big ? "#121212" : "#fff", borderRadius: 14, padding: `${size * 0.06}px ${size * 0.22}px 0`, margin: "6px 0", boxShadow: "0 8px 22px rgba(0,0,0,0.45)", transform: `rotate(${li % 2 ? 1.6 : -2}deg) scale(${0.6 + 0.4 * pop})` };
    }
    if (STY === "stack") return { flexWrap: "wrap", justifyContent: "center", maxWidth: 1000, whiteSpace: "normal", rowGap: 0 };
    if (STY === "serif") return { maxWidth: 1000 };
    return {};
  };
  // serif: a thin accent rule draws in above the caption block (vintage editorial)
  const rule = STY === "serif" ? interpolate(frame, [from, from + f(0.35)], [0, 1], OUT) : 0;
  return (
    <div style={{ position: "absolute", top: CAP_TOP, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - leave, transform: `translateY(${-leave * 14}px)` }}>
      {STY === "serif" ? <div style={{ position: "absolute", top: -22, height: 3, width: 220 * rule, background: LIME, borderRadius: 2, boxShadow: SHADOW }} /> : null}
      {lines.map(({ big, toks }, li) => {
        // Fit the line inside the frame (960 px = 60 px margins), measured with the real Bebas widths;
        // a stamped word adds its box padding. A long line shrinks instead of running off screen.
        const text = toks.map((t) => t.w).join(" ");
        const base = big ? 188 : 88;
        const boxPad = toks.some((t) => t.boxed) || (big && cap.ring) ? 0.32 : 0;
        const accentText = big ? "" : toks.filter((t) => t.accent && !t.boxed).map((t) => t.w).join(" ");
        const w = textWidth(text, base, big ? 2 : 1, 0.24 * base) + (accentText ? textWidth(accentText, base, 1) * (ACCENT_SCALE - 1) : 0) + boxPad * base + (li === 0 && cap.who ? textWidth(cap.who, 54, 3) + 50 : 0);
        const size = Math.min(base, Math.floor((base * 960) / w));
        // The whole line shows at once (as in the original Jackie style), but only when its first
        // word is said (cap.ls), so a two-line caption never gives away the punchline early.
        const lineAt = f(cap.ls?.[li] ?? cap.t0);
        const p = interpolate(frame, [lineAt, lineAt + f(0.16)], [0, 1], OUT);
        const bigPop = spring({ frame: frame - lineAt, fps, config: { damping: 14, stiffness: 160 } });
        return (
          <div key={li} style={{ position: "relative", display: "flex", gap: size * 0.24, fontFamily: BEBAS, fontSize: size, lineHeight: `${Math.round(size * (big ? 0.94 : 1.02))}px`, letterSpacing: big ? 2 : 1, whiteSpace: "nowrap", margin: big ? "6px 0 2px" : 0, opacity: p, filter: p < 1 && STY !== "bar" ? `blur(${(1 - p) * (big ? 14 : 8)}px)` : undefined, alignItems: "baseline", transform: `translateY(${(1 - p) * 12}px)${big ? ` scale(${0.86 + 0.14 * bigPop})` : ""}`, ...lineStyle(li, big, p, bigPop, size) }}>
            {(() => {
              // Punchlines get the dashed box: a ring line is boxed whole, boxed words are boxed
              // together (MARKET BASE is one box), never before the line itself appears.
              const word = (t: Tok, i: number) => {
                const at = Math.max(lineAt, f(t.at));
                // numbers that matter ($3,000, 21 YEARS OLD) count up as she says them
                const m = (big || t.accent) ? t.w.match(/^(\$?)(\d[\d,]*)(.*)$/) : null;
                let shown = t.w;
                if (m) {
                  const n = parseInt(m[2]!.replace(/,/g, ""), 10);
                  if (n >= 10 && n < 1900) {
                    const v = Math.round(n * interpolate(frame, [at, at + f(0.5)], [0, 1], OUT));
                    shown = m[1] + (m[2]!.includes(",") ? v.toLocaleString("en-US") : String(v)) + m[3];
                  }
                }
                // the coloured key word gives a small bounce when it is said
                const bump = t.accent && !big ? interpolate(frame, [at, at + f(0.1), at + f(0.32)], [1, 1.13, 1], CLAMP) : 1;
                if (STY === "serif" && t.accent && !big) {
                  const tc = shown.toLowerCase().replace(/(^|[\s-])([a-z])/g, (m) => m.toUpperCase());
                  return <span key={i} style={{ display: "inline-block", fontFamily: SERIF, fontStyle: "italic", fontWeight: 800, color: LIME, textShadow: SHADOW, transform: `scale(${bump})`, fontSize: size * 1.12, letterSpacing: 0 }}>{tc}</span>;
                }
                if (STY === "sticker" && t.accent && !big) {
                  return <span key={i} style={{ display: "inline-block", color: "#fff", background: LIME, padding: `0 ${size * 0.13}px`, margin: `0 ${-size * 0.12}px`, transform: `scale(${bump})`, textShadow: "none" }}>{shown}</span>;
                }
                if (STY === "sticker") return <span key={i} style={{ display: "inline-block", color: big ? LIME : INK, textShadow: "none", transform: `scale(${bump})` }}>{shown}</span>;
                if (STY === "stack" && !big) {
                  return t.accent
                    ? <span key={i} style={{ display: "inline-block", fontFamily: ANTON, color: LIME, textShadow: SHADOW, transform: `scale(${bump})`, fontSize: size * 1.55, letterSpacing: 1 }}>{shown}</span>
                    : <span key={i} style={{ display: "inline-block", fontFamily: MONT, fontWeight: 800, color: "#fff", textShadow: SHADOW, fontSize: size * 0.56, letterSpacing: 0 }}>{shown}</span>;
                }
                return <span key={i} style={{ display: "inline-block", color: big || t.accent ? LIME : "#fff", textShadow: SHADOW, transform: `scale(${bump})`, fontSize: t.accent && !big ? ACCENT_SCALE * size : undefined }}>{shown}</span>;
              };
              // the word shows white first, then the stamp hits (as in the reference)
              const at = Math.max(lineAt + f(0.15), f(cap.boxAt ?? 0));
              // a context effect where the joke has one, the dashed box otherwise
              const punch = (key: string, start: number, node: React.ReactNode) =>
                cap.fx ? <Fx key={key} kind={cap.fx} at={start} size={size}>{node}</Fx> : <Highlight key={key} at={start} size={size}>{node}</Highlight>;
              // words inside the stamp take its colour (white, then lime on the hit); brick needs plain text
              const plain = cap.fx !== "santa";
              const row = (ts: Tok[]) => plain
                ? <span style={{ display: "inline-flex", gap: size * 0.24 }}>{ts.map((t, k) => <span key={k}>{t.w}</span>)}</span>
                : <span style={{ display: "inline-flex", gap: size * 0.24 }}>{ts.map(word)}</span>;
              if (big && cap.ring) return punch("ring", lineAt + f(0.15), row(toks));
              const out: React.ReactNode[] = [];
              for (let i = 0; i < toks.length; i++) {
                const tk = toks[i]!;
                // an effect on an accent word (SANTA, GANDHI) without a box
                if (cap.fx && cap.fxWord && isDoodle(cap.fx) && tk.w.replace(/[.,?!"']/g, "") === cap.fxWord) { out.push(word(tk, i)); continue; }
                if (cap.fx && cap.fxWord && tk.w.replace(/[.,?!"']/g, "") === cap.fxWord) { out.push(<Fx key={i} kind={cap.fx} at={Math.max(lineAt, f(tk.at))} size={size}>{word(tk, i)}</Fx>); continue; }
                if (!tk.boxed) { out.push(word(tk, i)); continue; }
                const run: Tok[] = [];
                while (i < toks.length && toks[i]!.boxed) run.push(toks[i++]!);
                i--;
                out.push(punch(`b${i}`, at, row(run)));
              }
              if (li === 0 && cap.who) {
                out.unshift(
                  <span key="who" style={{ alignSelf: "center", fontFamily: BEBAS, fontSize: 54, lineHeight: "58px", letterSpacing: 3, color: INK, background: LIME, borderRadius: 10, padding: "4px 14px 0", marginRight: size * 0.04, transform: `translateY(${-size * 0.04}px)` }}>{cap.who}</span>,
                );
              }
              return out;
            })()}
          </div>
        );
      })}
    </div>
  );
};

// Hero punchline (from the caption references, made Jackie): once per clip a giant word in the
// accent sits BEHIND her: it blurs in on the word, drifts slowly through the laugh, then fades.
// Her cutout (person_matte.py) is laid back on top so she stands in front of the word.
const HERO_HOLD = 2.2;
const HeroWord: React.FC<{ bit: Bit }> = ({ bit }) => {
  const LIME = React.useContext(Accent);
  const frame = useCurrentFrame();
  const h = bit.hero!;
  const a = f(h.t0), z = Math.min(f(h.t0 + HERO_HOLD), f(bit.length));
  if (frame < a || frame > z) return null;
  const inn = interpolate(frame, [a, a + f(0.3)], [0, 1], OUT);
  const out = interpolate(frame, [z - f(0.35), z], [1, 0], CLAMP);
  const drift = interpolate(frame, [a, z], [0, 1], CLAMP);
  const size = Math.min(560, Math.floor(560 * 1020 / textWidth(h.word, 560, 4)));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 620, pointerEvents: "none" }}>
      <div style={{ fontFamily: BEBAS, fontSize: size, lineHeight: `${Math.round(size * 0.86)}px`, letterSpacing: 4, color: LIME, opacity: inn * out,
        filter: `blur(${(1 - inn) * 24}px)`, transform: `scale(${1.14 - 0.14 * inn + 0.05 * drift})`, textShadow: "0 10px 40px rgba(0,0,0,0.35)", whiteSpace: "nowrap" }}>{h.word}</div>
    </AbsoluteFill>
  );
};
const HeroMatte: React.FC<{ bit: Bit }> = ({ bit }) => {
  const h = bit.hero!;
  return (
    <Sequence from={f(h.t0 - 0.3)} durationInFrames={f(0.3 + HERO_HOLD)} layout="none">
      <AbsoluteFill><OffthreadVideo src={staticFile(h.matte)} transparent muted /></AbsoluteFill>
    </Sequence>
  );
};

// Photo moment: the client's real photo drops in as a tilted print when she mentions it, the camera
// pushes onto each detail as she names it (eased between keys) with an accent ring, then it leaves.
const PhotoMoment: React.FC<{ bit: Bit }> = ({ bit }) => {
  const LIME = React.useContext(Accent);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ph = bit.photo!;
  const a = f(ph.t0), z = f(ph.t1);
  if (frame < a || frame > z) return null;
  const inn = spring({ frame: frame - a, fps, config: { damping: 14, stiffness: 120 } });
  const out = interpolate(frame, [z - f(0.35), z], [1, 0], CLAMP);
  const ks = ph.keys;
  const ts = ks.map((k) => f(k.t));
  const ease = (prop: "x" | "y" | "z") => ks.length < 2 ? ks[0]![prop] : interpolate(frame, ts, ks.map((k) => k[prop]), { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const zm = ease("z");
  // the camera stays inside the photo (no black edges); the ring sits on the true detail point
  const clampC = (v: number) => Math.min(Math.max(v, 0.5 / zm), 1 - 0.5 / zm);
  const x = clampC(ease("x")), y = clampC(ease("y"));
  const W = 560, H = Math.round(W / ph.aspect);
  // the active key's ring: shows from its time until the next key
  const ki = ts.reduce((acc, t, i) => (frame >= t ? i : acc), 0);
  const kk = ks[ki]!;
  const ringIn = interpolate(frame, [ts[ki]! + f(0.35), ts[ki]! + f(0.6)], [0, 1], CLAMP) * (ki + 1 < ts.length ? interpolate(frame, [ts[ki + 1]! - f(0.15), ts[ki + 1]!], [1, 0], CLAMP) : 1);
  // big reveal, then the print glides to its corner (below her face, above the captions)
  const CARD_CX = 540, CARD_CY = 110 + (H + 88) / 2;
  const sk = ph.shrink;
  const sh = sk ? interpolate(frame, [f(sk.t), f(sk.t + 0.55)], [0, 1], INOUT) : 0;
  const dx = sk ? sh * (sk.x - CARD_CX) : 0, dy = sk ? sh * (sk.y - CARD_CY) : 0, sc = sk ? 1 + sh * (sk.scale - 1) : 1;
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 110, pointerEvents: "none", opacity: out }}>
      <AbsoluteFill style={{ background: `rgba(0,0,0,${0.45 * inn * (1 - sh)})` }} />
      <div style={{ position: "relative", background: "#f4efe4", padding: "18px 18px 70px", borderRadius: 6, boxShadow: "0 30px 70px rgba(0,0,0,0.65)",
        transform: `translate(${dx}px, ${dy + (1 - inn) * -260}px) rotate(${-3 + (1 - inn) * -10 + sh * 7}deg) scale(${(0.85 + 0.15 * inn) * sc})` }}>
        <div style={{ position: "relative", width: W, height: H, overflow: "hidden", borderRadius: 2 }}>
          <Img src={staticFile(ph.src)} style={{ position: "absolute", width: W, height: H, objectFit: "cover",
            transformOrigin: "0 0", transform: `translate(${W / 2 - x * W * zm}px, ${H / 2 - y * H * zm}px) scale(${zm})` }} />
          {kk.ring ? (
            <div style={{ position: "absolute", left: W / 2 + (kk.x - x) * W * zm - kk.ring * W * zm / 2, top: H / 2 + (kk.y - y) * H * zm - kk.ring * W * zm / 2, width: kk.ring * W * zm, height: kk.ring * W * zm,
              borderRadius: "50%", border: `9px solid ${LIME}`, boxShadow: "0 0 18px rgba(0,0,0,0.6)", opacity: ringIn, transform: `scale(${0.8 + 0.2 * ringIn})` }} />
          ) : null}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, textAlign: "center", fontFamily: BEBAS, fontSize: 48, letterSpacing: 4, color: "#2a2620" }}>{ph.label}</div>
      </div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ at: number; line: string }> = ({ at, line: text }) => {
  const LIME = React.useContext(Accent);
  const frame = useCurrentFrame();
  const s = f(at);
  if (frame < s) return null;
  const p = interpolate(frame, [s, s + f(0.4)], [0, 1], OUT);
  const bar = interpolate(frame, [s + f(0.2), s + f(0.7)], [0, 1], OUT);
  const sub = interpolate(frame, [s + f(0.35), s + f(0.75)], [0, 1], OUT);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: p }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - p) * 24}px)` }}>
        <div style={{ fontFamily: BEBAS, fontSize: 112, lineHeight: "110px", color: "#fff", letterSpacing: 2, textShadow: SHADOW }}>@JACKIEKASHIAN</div>
        <div style={{ height: 6, width: 560 * bar, background: LIME, marginTop: 6, borderRadius: 3 }} />
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 7, color: LIME, marginTop: 22, textShadow: SHADOW, opacity: sub, transform: `translateY(${(1 - sub) * 10}px)` }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};


export const JackieBit2: React.FC<{ id: string; accent?: string }> = ({ id, accent }) => {
  const bit = ALL[id]!;
  const frame = useCurrentFrame();
  const end = f(bit.length);
  const endBlur = interpolate(frame, [end, end + f(0.35)], [0, 22], INOUT);
  const endDim = interpolate(frame, [end, end + f(0.35)], [1, 0.6], INOUT);
  const src = staticFile(bit.video!);
  return (
    <Accent.Provider value={accent ?? bit.accent ?? BRAND_LIME}>
    <Style.Provider value={bit.capStyle ?? "classic"}>
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence durationInFrames={end} layout="none">
        <OffthreadVideo src={src} volume={(fr) => (bit.fadeOut ? Math.min(1, (end - fr) / f(bit.fadeOut)) : 1)} />
      </Sequence>
      <Sequence from={end} layout="none">
        <AbsoluteFill style={{ filter: `blur(${endBlur}px) brightness(${endDim})`, transform: "scale(1.04)" }}>
          <Freeze frame={end - 1}>
            <OffthreadVideo src={src} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      {bit.hero ? <><HeroWord bit={bit} /><HeroMatte bit={bit} /></> : null}
      <Hook bit={bit} />
      <DoodleLayer bit={bit} />
      {bit.photo ? <PhotoMoment bit={bit} /> : null}
      <Tag bit={bit} />
      {bit.captions.map((c, i) => (
        <Caption key={i} cap={c as CapV2} rev={bit.censor} />
      ))}
      <EndCard at={bit.length} line={bit.endLine ?? ""} />
      {bit.cover ? (
        <Sequence durationInFrames={COVER_FRAMES} layout="none">
          <AbsoluteFill>
            <Img src={staticFile(bit.cover)} />
          </AbsoluteFill>
        </Sequence>
      ) : null}
    </AbsoluteFill>
    </Style.Provider>
    </Accent.Provider>
  );
};

export const JackieBit2Compositions: React.FC = () => (
  <>
    {Object.keys(ALL).map((id) => (
      <Composition key={id} id={`${id}-v2`} component={JackieBit2} durationInFrames={f(ALL[id]!.length + END_CARD)} fps={FPS} width={1080} height={1920} defaultProps={{ id }} />
    ))}
  </>
);
