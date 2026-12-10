// AVE Studio style test, 9:16, ~31.6 s: a real-estate talking-head clip cut in the style of the reference reel
// (big heavy words BEHIND the speaker with a small thin word stacked on them and a dark shimmer wipe, medium + small
// swapping words at chest height, thin italic words with glowing striped icons, a focus pull with brackets, single
// bold-italic words at the top, zoom-blur cuts, small profile end card).
// Footage + ORIGINAL AUDIO: YouTube mXNcm4cyiaY (Angie Benavente, "What to Expect When Working With Me"), parts
// 0-18.53 s and 77.0-85.6 s -> public/ave/reel/realtor_cut.mp4. Speaker matte: realtor_matte.webm (MediaPipe).
// Room plates: clean left/right thirds of the same shot. Her burned-in contact banner (first 12 s) is framed out.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Html5Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";

const { fontFamily: POP } = loadFont("normal", { weights: ["300", "600", "700", "800"], subsets: ["latin"] });
loadFont("italic", { weights: ["300", "800"], subsets: ["latin"] });

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const CUT = 27.13; // end of the talking part
const ACC = "#DDFB6A"; // AVE lime, softened like the reference's pale accent
const DARK = "#5E6B14";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out3 = Easing.out(Easing.cubic);
const B = (t: number) => t - 77 + 18.5333; // source time of part B -> film time

// ---- framing --------------------------------------------------------------------------------------------------
// Source cutout is 1500x2160; hair top at y=118, head centre x=712. s = scale, top = y of the cutout's top edge.
type K = "cl" | "xcl" | "med";
const FRM: Record<K, { s: number; top: number }> = {
  cl: { s: 0.84, top: 505 },
  xcl: { s: 0.93, top: 353 },
  med: { s: 0.62, top: 581 },
};
const headTop = (k: K) => FRM[k].top + 118 * FRM[k].s;
const headMid = (k: K) => FRM[k].top + 440 * FRM[k].s;
const chestY = (k: K) => FRM[k].top + 1010 * FRM[k].s;

const SHOTS: { from: number; to: number; k: K; bg: "L" | "R"; zoom?: boolean; focus?: boolean }[] = [
  { from: 0, to: 3.96, k: "xcl", bg: "R" },
  { from: 3.96, to: 6.3, k: "cl", bg: "L", zoom: true },
  { from: 6.3, to: 8.76, k: "xcl", bg: "R" },
  { from: 8.76, to: 11.3, k: "cl", bg: "L" },
  { from: 11.3, to: 13.92, k: "xcl", bg: "R", focus: true, zoom: true },
  { from: 13.92, to: 15.5, k: "med", bg: "L" },
  { from: 15.5, to: 18.5333, k: "cl", bg: "R" },
  { from: 18.5333, to: 20.8, k: "med", bg: "L", zoom: true },
  { from: 20.8, to: 23.3, k: "cl", bg: "R" },
  { from: 23.3, to: CUT, k: "med", bg: "L", zoom: true },
];

// Key words: the camera bumps in and shakes a little when these land.
const HITS = [1.86, 2.32, 7.56, 8.76, 9.02, 17.4, B(84.48)];

const useShot = () => {
  const fr = useCurrentFrame();
  const s = SHOTS.find((x) => fr >= f(x.from) && fr < f(x.to)) ?? SHOTS[SHOTS.length - 1];
  const local = fr - f(s.from);
  const len = f(s.to) - f(s.from);
  const punch = interpolate(local, [0, 7], [s.zoom ? 0.18 : 0.06, 0], { ...clamp, easing: out3 });
  let hit = 0;
  for (const h of HITS) hit += interpolate(fr - f(h), [-1, 1, 14], [0, 1, 0], clamp);
  const push = interpolate(local, [0, len], [1, 1.05]) + punch + 0.055 * hit;
  const shx = Math.sin(fr * 2.3) * 7 * hit;
  const shy = Math.cos(fr * 3.1) * 5 * hit;
  const blur = s.zoom ? interpolate(local, [0, 6], [14, 0], clamp) : 0;
  return { s, local, push, blur, shx, shy, hit };
};

const Room: React.FC = () => {
  const { s, local, push, blur } = useShot();
  const z = s.k === "xcl" ? 1.45 : s.k === "cl" ? 1.22 : 1.05;
  const focus = s.focus ? interpolate(local, [0, 8], [0, 12], clamp) : 0;
  const soft = (s.k === "xcl" ? 13 : s.k === "cl" ? 9 : 6) + focus + blur;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${push * z})`, transformOrigin: "50% 38%", filter: `blur(${soft}px) brightness(0.5) saturate(0.85)` }}>
        <Img src={staticFile(`ave/reel/plate${s.bg}.jpg`)} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.42) 100%)" }} />
    </AbsoluteFill>
  );
};

const Speaker: React.FC = () => {
  const { s, push, blur, shx, shy } = useShot();
  const { s: sc, top } = FRM[s.k];
  return (
    <AbsoluteFill style={{ transform: `translate(${shx}px, ${shy}px) scale(${push})`, transformOrigin: "50% 55%", filter: blur ? `blur(${blur}px)` : undefined }}>
      <OffthreadVideo
        transparent
        muted
        src={staticFile("ave/reel/realtor_matte.webm")}
        style={{ position: "absolute", left: 540 - 712 * sc, top, width: 1500 * sc, height: 2160 * sc }}
      />
    </AbsoluteFill>
  );
};

// ---- caption pieces -------------------------------------------------------------------------------------------
const shadow = "0 2px 5px rgba(0,0,0,0.75), 0 3px 24px rgba(0,0,0,0.7)";
const appear = (fr: number, at: number, d = 6) => interpolate(fr, [f(at), f(at) + d], [0, 1], { ...clamp, easing: out3 });

// Big heavy word behind the speaker. `small` = thin white words stacked on its top-left (each with its own time).
// After it lands, a dark tone wipes in from one side, like the reference's gold shimmer.
const Big: React.FC<{
  text: string; at: number; out: number; y: number; size?: number; italic?: boolean; wipe?: "l" | "r" | "none";
  small?: { t: number; text: string }[];
}> = ({ text, at, out, y, size, italic, wipe = "r", small }) => {
  const fr = useCurrentFrame();
  const first = Math.min(at, ...(small ?? []).map((w) => w.t));
  if (fr < f(first) || fr >= f(out)) return null;
  const sz = size ?? Math.min(236, Math.floor(720 / (0.61 * text.length)));
  const w = interpolate(fr, [f(at) + 9, f(at) + 40], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const edge = wipe === "r" ? 112 - 62 * w : -12 + 62 * w;
  const maskImg =
    wipe === "none"
      ? undefined
      : wipe === "r"
        ? `linear-gradient(100deg, transparent ${edge - 9}%, #000 ${edge + 9}%)`
        : `linear-gradient(100deg, #000 ${edge - 9}%, transparent ${edge + 9}%)`;
  const word: React.CSSProperties = { display: "inline-block", fontSize: sz, fontWeight: 800, fontStyle: italic ? "italic" : "normal", letterSpacing: "-0.045em", padding: "0 0.08em", whiteSpace: "nowrap" };
  // letters rise one after another
  const letters = (key: string) =>
    text.split("").map((ch, i) => {
      const q = appear(fr, at + i * 0.028, 8);
      return (
        <span key={key + i} style={{ display: "inline-block", opacity: q, filter: `blur(${(1 - q) * 14}px)`, transform: `translateY(${(1 - q) * 70}px) rotate(${(1 - q) * 8}deg) scale(${1.25 - 0.25 * q})` }}>
          {ch}
        </span>
      );
    });
  const echo = interpolate(fr, [f(at) + 2, f(at) + 18], [0, 1], { ...clamp, easing: out3 });
  const g = interpolate(fr, [f(at) + 7, f(at) + 24], [-15, 115], clamp);
  const glint = `linear-gradient(100deg, transparent ${g - 9}%, #000 ${g}%, transparent ${g + 9}%)`;
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y - sz * 0.62, textAlign: "center", fontFamily: POP, lineHeight: 1.1 }}>
      <span style={{ position: "relative", display: "inline-block" }}>
        {/* outline echo that grows and fades behind the word */}
        <span style={{ ...word, position: "absolute", left: 0, top: 0, color: "transparent", WebkitTextStroke: `3px ${ACC}`, opacity: 0.55 * (1 - echo) * (fr >= f(at) + 2 ? 1 : 0), transform: `scale(${1 + 0.42 * echo})` }}>{text}</span>
        <span style={{ position: "relative", display: "inline-block", opacity: fr >= f(at) ? 1 : 0, filter: `drop-shadow(0 0 22px rgba(221,251,106,${0.32 * (1 - 0.6 * w)}))` }}>
          <span style={{ ...word, color: ACC }}>{letters("a")}</span>
          {maskImg && (
            <span style={{ ...word, position: "absolute", left: 0, top: 0, color: DARK, WebkitMaskImage: maskImg, maskImage: maskImg }}>{letters("b")}</span>
          )}
          <span style={{ ...word, position: "absolute", left: 0, top: 0, color: "#fff", WebkitMaskImage: glint, maskImage: glint }}>{text}</span>
        </span>
        {small && (
          <span style={{ position: "absolute", left: sz * 0.1, top: -sz * 0.07, fontSize: Math.min(60, Math.max(46, sz * 0.27)), fontWeight: 300, color: "#fff", whiteSpace: "nowrap", letterSpacing: "-0.02em", textShadow: shadow }}>
            {small.map((s) => {
              const q = appear(fr, s.t, 5);
              return <span key={s.t} style={{ opacity: q, filter: `blur(${(1 - q) * 6}px)`, display: "inline-block", marginRight: "0.22em" }}>{s.text}</span>;
            })}
          </span>
        )}
      </span>
    </div>
  );
};

// Medium accent word at chest height with small bold white words swapping on its lower-right ("paying / full price").
const Swap: React.FC<{ head: { t: number; text: string }; subs: { t: number; text: string }[]; out: number; y: number; size?: number; italic?: boolean }> = ({
  head, subs, out, y, size = 96, italic,
}) => {
  const fr = useCurrentFrame();
  if (fr < f(head.t) || fr >= f(out)) return null;
  const p = appear(fr, head.t);
  let cur: { t: number; text: string } | null = null;
  for (const s of subs) if (fr >= f(s.t)) cur = s;
  const q = cur ? appear(fr, cur.t, 4) : 0;
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y, textAlign: "center", fontFamily: POP, lineHeight: 1 }}>
      <span style={{ position: "relative", display: "inline-block" }}>
        <span
          style={{
            display: "inline-block", fontSize: size, fontWeight: 800, fontStyle: italic ? "italic" : "normal", letterSpacing: "-0.04em", color: italic ? "#fff" : ACC,
            opacity: p, filter: `blur(${(1 - p) * 10}px)`, transform: `translateY(${(1 - p) * 18}px)`, textShadow: shadow,
          }}
        >
          {head.text}
        </span>
        <span
          style={{
            position: "absolute", left: "2%", top: size * 1.0, width: "50%", height: Math.max(7, size * 0.085), borderRadius: 99, background: italic ? "#fff" : ACC,
            transformOrigin: "0 50%", transform: `skewX(-18deg) scaleX(${interpolate(fr, [f(head.t) + 4, f(head.t) + 13], [0, 1], { ...clamp, easing: out3 })})`,
            boxShadow: "0 0 18px rgba(221,251,106,0.45)",
          }}
        />
        {cur && (
          <span
            style={{
              position: "absolute", left: "52%", top: size * 0.72, fontSize: size * 0.56, fontWeight: 800, fontStyle: italic ? "italic" : "normal", color: "#fff",
              whiteSpace: "nowrap", letterSpacing: "-0.02em", opacity: q, filter: `blur(${(1 - q) * 6}px)`, transform: `translateY(${(1 - q) * 10}px)`, textShadow: shadow,
            }}
          >
            {cur.text}
          </span>
        )}
      </span>
    </div>
  );
};

// One thin italic word at a time.
const Thin: React.FC<{ words: { t: number; text: string }[]; out: number; y: number; size?: number }> = ({ words, out, y, size = 72 }) => {
  const fr = useCurrentFrame();
  if (fr < f(words[0].t) || fr >= f(out)) return null;
  let cur = words[0];
  for (const w of words) if (fr >= f(w.t)) cur = w;
  const p = appear(fr, cur.t, 4);
  return (
    <div
      style={{
        position: "absolute", left: 0, width: 1080, top: y, textAlign: "center", fontFamily: POP, fontStyle: "italic", fontWeight: 300, fontSize: size,
        letterSpacing: `${0.22 * (1 - p) - 0.01}em`, color: "#fff", opacity: p, filter: `blur(${(1 - p) * 7}px)`, transform: `translateY(${(1 - p) * 10}px)`, textShadow: shadow,
      }}
    >
      {cur.text}
    </div>
  );
};

// Bold italic words at the top, one at a time ("I treat / every / like / it's my own").
const TopWords: React.FC<{ words: { t: number; text: string }[]; out: number; y: number; size?: number }> = ({ words, out, y, size = 120 }) => {
  const fr = useCurrentFrame();
  if (fr < f(words[0].t) || fr >= f(out)) return null;
  let cur = words[0];
  for (const w of words) if (fr >= f(w.t)) cur = w;
  const p = appear(fr, cur.t, 5);
  return (
    <div
      style={{
        position: "absolute", left: 0, width: 1080, top: y - size * 0.6, textAlign: "center", fontFamily: POP, fontStyle: "italic", fontWeight: 800, fontSize: size,
        letterSpacing: "-0.04em", color: ACC, opacity: p, filter: `blur(${(1 - p) * 10}px) drop-shadow(0 0 18px rgba(221,251,106,0.25))`,
        transform: `translateX(${(1 - p) * -90}px) skewX(${(1 - p) * -14}deg) scale(${1.06 - 0.06 * p})`,
      }}
    >
      {cur.text}
    </div>
  );
};

// Glowing striped icons, 100x100 box. They wipe in top-to-bottom like a scan.
const ICONS: Record<string, React.ReactNode> = {
  door: (
    <>
      <path d="M22 94V8h44v86" fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
      <path d="M66 14l-26 10v64l26 6z" fill="currentColor" />
      <circle cx="47" cy="56" r="3.5" fill="#111" />
      <path d="M8 94h84" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  sign: (
    <>
      <path d="M26 96V10M22 22h60" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <rect x="36" y="30" width="46" height="34" rx="4" fill="currentColor" />
      <path d="M44 30v-8M74 30v-8" stroke="currentColor" strokeWidth="5" />
      <path d="M45 42h28M45 52h18" stroke="#111" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  chat: (
    <>
      <path d="M8 12h62a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H36L18 74V58H8z" fill="currentColor" />
      <path d="M22 28h40M22 42h26" stroke="#111" strokeWidth="6" strokeLinecap="round" />
      <path d="M84 40h2a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8h-4v12L68 80H46" fill="none" stroke="currentColor" strokeWidth="6" strokeLinejoin="round" />
    </>
  ),
  shield: (
    <>
      <path d="M50 6l36 12v26c0 24-16 40-36 50C30 84 14 68 14 44V18z" fill="none" stroke="currentColor" strokeWidth="7" strokeLinejoin="round" />
      <path d="M32 48l13 13 24-26" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  compass: (
    <>
      <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeWidth="7" />
      <path d="M68 32L58 58 32 68l10-26z" fill="currentColor" />
      <circle cx="50" cy="50" r="5" fill="#111" />
    </>
  ),
};
const Icon: React.FC<{ kind: keyof typeof ICONS; at: number; out: number; x: number; y: number; size?: number }> = ({ kind, at, out, x, y, size = 330 }) => {
  const fr = useCurrentFrame();
  if (fr < f(at) || fr >= f(out)) return null;
  const p = interpolate(fr, [f(at), f(at) + 9], [0, 1], { ...clamp, easing: out3 });
  const gone = interpolate(fr, [f(out) - 4, f(out)], [1, 0], clamp);
  const id = `st-${kind}-${f(at)}`;
  const ring = interpolate(fr, [f(at), f(at) + 16], [0, 1], { ...clamp, easing: out3 });
  return (
    <svg
      viewBox="0 0 100 100"
      style={{
        position: "absolute", left: x - size / 2, top: y - size / 2, width: size, height: size, color: ACC, opacity: gone,
        filter: "drop-shadow(0 0 12px rgba(221,251,106,0.8)) drop-shadow(0 0 44px rgba(221,251,106,0.4))", overflow: "visible",
      }}
    >
      <defs>
        <pattern id={`${id}-p`} width="100" height="5.2" patternUnits="userSpaceOnUse">
          <rect width="100" height="3.6" fill="#fff" />
        </pattern>
        <mask id={id}>
          <rect width="100" height={100 * p} fill={`url(#${id}-p)`} />
        </mask>
      </defs>
      <g mask={`url(#${id})`} opacity={fr - f(at) < 7 && (fr - f(at)) % 2 === 1 ? 0.45 : 1}>{ICONS[kind]}</g>
      <circle cx="50" cy="50" r={30 + 46 * ring} fill="none" stroke="currentColor" strokeWidth={2.2 * (1 - ring)} opacity={0.8 * (1 - ring)} />
      <circle cx="50" cy="50" r={20 + 38 * ring} fill="none" stroke="currentColor" strokeWidth={1.4 * (1 - ring)} opacity={0.5 * (1 - ring)} />
    </svg>
  );
};

const Brackets: React.FC<{ at: number; out: number; cx: number; cy: number; w: number; h: number }> = ({ at, out, cx, cy, w, h }) => {
  const fr = useCurrentFrame();
  if (fr < f(at) || fr >= f(out)) return null;
  const p = interpolate(fr, [f(at), f(at) + 7], [0, 1], { ...clamp, easing: out3 });
  const L = 58;
  const corner = (sx: number, sy: number) => (
    <path d={`M${cx + (sx * w) / 2 - sx * L} ${cy + (sy * h) / 2}H${cx + (sx * w) / 2}V${cy + (sy * h) / 2 - sy * L}`} fill="none" stroke="#fff" strokeWidth={5} />
  );
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, opacity: p, transform: `scale(${1.25 - 0.25 * p})`, transformOrigin: `${cx}px ${cy}px` }}>
      {corner(-1, -1)}{corner(1, -1)}{corner(-1, 1)}{corner(1, 1)}
      <rect x={cx - w / 2 + 14} y={cy + Math.sin((fr - f(at)) / 9) * h * 0.43 - 2} width={w - 28} height={4} fill={ACC} opacity={0.75} style={{ filter: "drop-shadow(0 0 10px rgba(221,251,106,0.9))" }} />
      <circle cx={cx - w / 2 + 30} cy={cy - h / 2 + 30} r={7} fill="#ff4d4d" opacity={Math.floor((fr - f(at)) / 8) % 2 ? 0.25 : 1} />
    </svg>
  );
};

// ---- motion design pop-ups: small designed cards that illustrate the line being spoken ---------------------------
const glass: React.CSSProperties = {
  background: "rgba(14,16,12,0.82)", border: "2px solid rgba(255,255,255,0.14)", borderRadius: 34, boxShadow: "0 26px 70px rgba(0,0,0,0.55), 0 0 0 1px rgba(221,251,106,0.06)",
  color: "#fff", fontFamily: POP,
};
// Springy pop in, gentle float, quick shrink out.
const Pop: React.FC<{ at: number; out: number; x: number; y: number; w: number; rot?: number; from?: "b" | "l" | "r"; children: React.ReactNode }> = ({ at, out, x, y, w, rot = 0, from = "b", children }) => {
  const fr = useCurrentFrame();
  if (fr < f(at) || fr >= f(out)) return null;
  const p = interpolate(fr, [f(at), f(at) + 11], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.2)) });
  const o = interpolate(fr, [f(at), f(at) + 4], [0, 1], clamp);
  const g = interpolate(fr, [f(out) - 5, f(out)], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const bob = Math.sin((fr - f(at)) / 13) * 6;
  const dx = from === "l" ? (1 - p) * -160 : from === "r" ? (1 - p) * 160 : 0;
  const dy = from === "b" ? (1 - p) * 130 : 0;
  return (
    <div
      style={{
        position: "absolute", left: x - w / 2, top: y, width: w, opacity: o * g, transformOrigin: "50% 60%",
        transform: `translate(${dx}px, ${dy + bob}px) rotate(${rot + (1 - p) * (from === "l" ? -10 : 10)}deg) scale(${(0.55 + 0.45 * p) * (0.8 + 0.2 * g)})`,
      }}
    >
      {children}
    </div>
  );
};
const local = (fr: number, at: number) => (fr - f(at)) / FPS;

// "when you choose a realtor": a search bar typing the query.
const SearchCard: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const q = "best realtor near me";
  const n = Math.floor(interpolate(local(fr, at), [0.25, 1.45], [0, q.length], clamp));
  return (
    <div style={{ ...glass, borderRadius: 99, padding: "26px 34px", display: "flex", alignItems: "center", gap: 22, fontSize: 44, fontWeight: 600 }}>
      <svg width="50" height="50" viewBox="0 0 50 50"><circle cx="21" cy="21" r="14" fill="none" stroke={ACC} strokeWidth="6" /><path d="M32 32l13 13" stroke={ACC} strokeWidth="6" strokeLinecap="round" /></svg>
      <span>{q.slice(0, n)}<span style={{ color: ACC, opacity: Math.floor(fr / 7) % 2 ? 1 : 0.15 }}>|</span></span>
    </div>
  );
};

const Tag: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ ...glass, borderRadius: 99, padding: "20px 34px", fontSize: 40, fontWeight: 800, letterSpacing: "0.06em", textAlign: "center", color: "#0a0a0a", background: ACC, border: "none" }}>{text}</div>
);

// "put a sign on your yard": a For Sale sign swinging on its post.
const SignCard: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const t = local(fr, at);
  const swing = Math.sin(t * 9) * 16 * Math.exp(-t * 1.6);
  return (
    <div style={{ position: "relative", height: 330 }}>
      <div style={{ position: "absolute", left: 30, top: 0, width: 14, height: 330, borderRadius: 7, background: "#fff" }} />
      <div style={{ position: "absolute", left: 20, top: 26, width: 300, height: 14, borderRadius: 7, background: "#fff" }} />
      <div style={{ position: "absolute", left: 76, top: 40, width: 230, transformOrigin: "50% 0", transform: `rotate(${swing}deg)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "0 34px" }}>
          <div style={{ width: 5, height: 26, background: "#fff" }} /><div style={{ width: 5, height: 26, background: "#fff" }} />
        </div>
        <div style={{ background: ACC, borderRadius: 16, padding: "20px 0 16px", textAlign: "center", fontFamily: POP, color: "#0a0a0a", boxShadow: "0 18px 40px rgba(0,0,0,0.5)" }}>
          <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: "0.2em", lineHeight: 1 }}>FOR</div>
          <div style={{ fontSize: 68, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.05 }}>SALE</div>
        </div>
      </div>
    </div>
  );
};

// "biggest financial decisions": a listing card whose price counts up, with a rising line.
const PriceCard: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const t = local(fr, at);
  const v = Math.round(interpolate(t, [0.15, 1.3], [0, 1250000], { ...clamp, easing: out3 }) / 1000) * 1000;
  const draw = interpolate(t, [0.2, 1.4], [0, 1], { ...clamp, easing: out3 });
  return (
    <div style={{ ...glass, padding: "30px 36px 26px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <svg width="96" height="96" viewBox="0 0 100 100"><path d="M10 52L50 16l40 36" fill="none" stroke={ACC} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><path d="M22 48v38h56V48" fill="none" stroke={ACC} strokeWidth="8" strokeLinejoin="round" /><rect x="42" y="60" width="16" height="26" fill={ACC} /></svg>
        <div>
          <div style={{ fontSize: 28, fontWeight: 600, opacity: 0.65, letterSpacing: "0.08em" }}>YOUR NEXT HOME</div>
          <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05, fontVariantNumeric: "tabular-nums" }}>${v.toLocaleString("en-US")}</div>
        </div>
      </div>
      <svg width="100%" height="92" viewBox="0 0 560 92" style={{ marginTop: 12 }}>
        <path d="M4 80 C 80 78, 120 60, 180 62 S 290 34, 350 38 S 470 10, 556 6" fill="none" stroke={ACC} strokeWidth="7" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
        <circle cx={4 + 552 * draw} cy={80 - 74 * draw} r="10" fill="#fff" opacity={draw > 0.02 ? 1 : 0} />
      </svg>
    </div>
  );
};

// "Hi, I'm Angie B, your Bay Area realtor": a name card.
const IdCard: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const t = local(fr, at);
  const tick = interpolate(t, [0.35, 0.6], [0, 1], { ...clamp, easing: Easing.out(Easing.back(3)) });
  return (
    <div style={{ ...glass, padding: "26px 34px", display: "flex", alignItems: "center", gap: 28 }}>
      <div style={{ width: 118, height: 118, borderRadius: "50%", background: ACC, color: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, fontWeight: 800, flexShrink: 0 }}>AB</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 58, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05, display: "flex", alignItems: "center", gap: 16 }}>
          Angie B
          <svg width="48" height="48" viewBox="0 0 48 48" style={{ transform: `scale(${tick})` }}><circle cx="24" cy="24" r="22" fill={ACC} /><path d="M14 25l7 7 14-15" fill="none" stroke="#0a0a0a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <div style={{ fontSize: 34, fontWeight: 600, opacity: 0.75, display: "flex", alignItems: "center", gap: 12, marginTop: 4 }}>
          <svg width="30" height="36" viewBox="0 0 30 36"><path d="M15 2C8 2 3 7 3 14c0 9 12 20 12 20s12-11 12-20C27 7 22 2 15 2z" fill="none" stroke={ACC} strokeWidth="4" /><circle cx="15" cy="14" r="4" fill={ACC} /></svg>
          Bay Area Realtor
        </div>
      </div>
    </div>
  );
};

// "work together": two chips joining.
const TeamCard: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const j = interpolate(local(fr, at), [0.1, 0.5], [70, 0], { ...clamp, easing: Easing.out(Easing.back(2)) });
  const chip = (txt: string, lime: boolean, dx: number) => (
    <div style={{ transform: `translateX(${dx}px)`, padding: "18px 38px", borderRadius: 99, fontFamily: POP, fontSize: 42, fontWeight: 800, background: lime ? ACC : "rgba(14,16,12,0.85)", color: lime ? "#0a0a0a" : "#fff", border: lime ? "none" : "2px solid rgba(255,255,255,0.3)" }}>{txt}</div>
  );
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18 }}>
      {chip("YOU", false, -j)}
      <div style={{ fontFamily: POP, fontSize: 60, fontWeight: 800, color: ACC, opacity: j < 20 ? 1 : 0 }}>+</div>
      {chip("ANGIE", true, j)}
    </div>
  );
};

// "a few things you can always expect": a checklist whose rows tick off.
const CheckCard: React.FC<{ at: number; items: { t: number; text: string }[]; title: string }> = ({ at, items, title }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ ...glass, padding: "26px 34px 30px" }}>
      <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "0.1em", opacity: 0.6, marginBottom: 14 }}>{title}</div>
      {items.map((it, i) => {
        const row = interpolate(local(fr, at), [0.12 + i * 0.12, 0.4 + i * 0.12], [0, 1], { ...clamp, easing: out3 });
        const k = interpolate(fr, [f(it.t), f(it.t) + 8], [0, 1], { ...clamp, easing: Easing.out(Easing.back(3)) });
        return (
          <div key={it.text} style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 14, opacity: row, transform: `translateX(${(1 - row) * 40}px)` }}>
            <div style={{ width: 54, height: 54, borderRadius: 16, border: `4px solid ${k > 0 ? ACC : "rgba(255,255,255,0.4)"}`, background: k > 0 ? ACC : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg width="34" height="34" viewBox="0 0 34 34" style={{ transform: `scale(${k})` }}><path d="M6 18l7 7 15-16" fill="none" stroke="#0a0a0a" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: "-0.02em", opacity: 0.55 + 0.45 * Math.min(1, k) }}>{it.text}</div>
          </div>
        );
      })}
    </div>
  );
};

// "communication": a message notification, typing dots then the text.
const ChatCard: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const t = local(fr, at);
  const typed = t > 0.55;
  return (
    <div style={{ ...glass, padding: "24px 30px", display: "flex", gap: 24, alignItems: "center" }}>
      <div style={{ width: 92, height: 92, borderRadius: "50%", background: ACC, color: "#0a0a0a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 38, fontWeight: 800, flexShrink: 0 }}>AB</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 28, fontWeight: 600, opacity: 0.6 }}>Angie · now</div>
        {typed ? (
          <div style={{ fontSize: 42, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.15 }}>Here's what happens next</div>
        ) : (
          <div style={{ display: "flex", gap: 12, height: 48, alignItems: "center" }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: 20, height: 20, borderRadius: "50%", background: "#fff", opacity: 0.35 + 0.65 * Math.max(0, Math.sin(fr / 2.2 - i * 1.1)), transform: `translateY(${-8 * Math.max(0, Math.sin(fr / 2.2 - i * 1.1))}px)` }} />
            ))}
          </div>
        )}
      </div>
      <div style={{ width: 22, height: 22, borderRadius: "50%", background: "#ff4d4d", alignSelf: "flex-start" }} />
    </div>
  );
};

// "honesty": a meter that fills to 100%.
const HonestCard: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const v = interpolate(local(fr, at), [0.08, 0.5], [0, 100], { ...clamp, easing: out3 });
  return (
    <div style={{ ...glass, padding: "26px 34px 30px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontSize: 42, fontWeight: 800, letterSpacing: "-0.02em" }}>Honest opinion</div>
        <div style={{ fontSize: 56, fontWeight: 800, color: ACC, fontVariantNumeric: "tabular-nums" }}>{Math.round(v)}%</div>
      </div>
      <div style={{ height: 22, borderRadius: 99, background: "rgba(255,255,255,0.16)", marginTop: 14, overflow: "hidden" }}>
        <div style={{ width: `${v}%`, height: "100%", borderRadius: 99, background: ACC, boxShadow: "0 0 18px rgba(221,251,106,0.7)" }} />
      </div>
    </div>
  );
};

// "guidance": a route drawn from a start dot to a home pin.
const RouteCard: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const d = interpolate(local(fr, at), [0.1, 1.1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pin = interpolate(local(fr, at), [0.95, 1.25], [0, 1], { ...clamp, easing: Easing.out(Easing.back(3)) });
  return (
    <div style={{ ...glass, padding: "22px 30px 18px" }}>
      <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "0.1em", opacity: 0.6 }}>YOUR ROUTE HOME</div>
      <svg width="100%" height="150" viewBox="0 0 560 150">
        {[30, 75, 120].map((y) => <path key={y} d={`M0 ${y}H560`} stroke="rgba(255,255,255,0.08)" strokeWidth="2" />)}
        {[110, 250, 390].map((x) => <path key={x} d={`M${x} 0V150`} stroke="rgba(255,255,255,0.08)" strokeWidth="2" />)}
        <path d="M30 118 C 120 118, 110 40, 200 44 S 300 120, 380 96 S 450 30, 510 40" fill="none" stroke={ACC} strokeWidth="8" strokeLinecap="round" strokeDasharray="2 18" opacity="0.35" />
        <path d="M30 118 C 120 118, 110 40, 200 44 S 300 120, 380 96 S 450 30, 510 40" fill="none" stroke={ACC} strokeWidth="8" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d} />
        <circle cx="30" cy="118" r="13" fill="#fff" />
        <g transform={`translate(510 40) scale(${pin})`}>
          <path d="M0 6C-16 -14 -22 -24 -22 -36a22 22 0 0 1 44 0C22 -24 16 -14 0 6z" fill={ACC} />
          <path d="M-10 -34L0 -44l10 10v10h-20z" fill="#0a0a0a" />
        </g>
      </svg>
    </div>
  );
};

// "the best outcome": a SOLD stamp slams in, five stars pop, confetti flies.
const SoldStamp: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const t = local(fr, at);
  const slam = interpolate(t, [0, 0.16], [2.6, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "relative" }}>
      <div style={{ transform: `scale(${slam}) rotate(-12deg)`, opacity: interpolate(t, [0, 0.08], [0, 1], clamp), border: `9px solid ${ACC}`, borderRadius: 22, padding: "4px 26px", color: ACC, fontFamily: POP, fontSize: 104, fontWeight: 800, letterSpacing: "0.04em", textAlign: "center", lineHeight: 1.1, background: "rgba(10,12,8,0.72)", boxShadow: "0 0 34px rgba(221,251,106,0.45)" }}>SOLD</div>
      {Array.from({ length: 22 }).map((_, i) => {
        const a2 = rnd(i + 900) * Math.PI * 2;
        const sp = 230 + rnd(i + 950) * 330;
        const tt = Math.max(0, t - 0.16);
        const x = Math.cos(a2) * sp * (1 - Math.exp(-tt * 3.2));
        const y = Math.sin(a2) * sp * (1 - Math.exp(-tt * 3.2)) + 420 * tt * tt;
        return <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 16, height: 26, borderRadius: 4, background: i % 3 ? ACC : "#fff", opacity: t > 0.16 ? interpolate(tt, [0.5, 1.0], [1, 0], clamp) : 0, transform: `translate(${x}px, ${y}px) rotate(${tt * 600 * (rnd(i) - 0.5) + i * 40}deg)` }} />;
      })}
    </div>
  );
};
const Stars: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ ...glass, borderRadius: 99, padding: "16px 34px", display: "flex", justifyContent: "center", gap: 14 }}>
      {[0, 1, 2, 3, 4].map((i) => {
        const k = interpolate(local(fr, at), [0.1 + i * 0.07, 0.28 + i * 0.07], [0, 1], { ...clamp, easing: Easing.out(Easing.back(3.5)) });
        return <svg key={i} width="66" height="66" viewBox="0 0 50 50" style={{ transform: `scale(${k}) rotate(${(1 - k) * -60}deg)` }}><path d="M25 3l6.6 14 15.4 2-11.3 10.6 3 15.2L25 37.3 11.3 44.8l3-15.2L3 19l15.4-2z" fill={ACC} /></svg>;
      })}
    </div>
  );
};

const Cards: React.FC = () => (
  <>
    <Pop at={0.15} out={2.28} x={540} y={1585} w={700}><SearchCard at={0.15} /></Pop>
    <Pop at={3.98} out={4.82} x={770} y={1560} w={420} rot={5} from="r"><Tag text="OPEN HOUSE" /></Pop>
    <Pop at={4.84} out={6.3} x={270} y={1440} w={340} from="l"><SignCard at={4.84} /></Pop>
    <Pop at={9.02} out={11.3} x={540} y={1480} w={660}><PriceCard at={9.02} /></Pop>
    <Pop at={12.28} out={13.92} x={540} y={1500} w={680}><IdCard at={12.28} /></Pop>
    <Pop at={14.46} out={15.5} x={540} y={1770} w={700}><TeamCard at={14.46} /></Pop>
    <Pop at={15.96} out={18.5333} x={540} y={1450} w={640} rot={-2}>
      <CheckCard at={15.96} title="WHAT TO EXPECT" items={[{ t: 16.5, text: "Communication" }, { t: 17.1, text: "Honesty" }, { t: 17.7, text: "Guidance" }]} />
    </Pop>
    <Pop at={B(79.32)} out={B(80.74)} x={540} y={1500} w={720} rot={-2}><ChatCard at={B(79.32)} /></Pop>
    <Pop at={B(80.78)} out={B(81.5)} x={540} y={1500} w={640} rot={2} from="l"><HonestCard at={B(80.78)} /></Pop>
    <Pop at={B(81.54)} out={23.3} x={540} y={1480} w={640} from="r"><RouteCard at={B(81.54)} /></Pop>
    <Pop at={B(84.48)} out={CUT + 1} x={840} y={1330} w={360} from="r"><SoldStamp at={B(84.48)} /></Pop>
    <Pop at={B(84.9)} out={CUT + 1} x={540} y={1790} w={480}><Stars at={B(84.9)} /></Pop>
  </>
);

// Floating dust / bokeh between the room and the speaker (seeded, so every frame is repeatable).
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const Dust: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 34 }).map((_, i) => {
        const size = 5 + rnd(i) * 22;
        const speed = 0.5 + rnd(i + 50) * 1.6;
        const x = ((rnd(i + 100) * 1180 + Math.sin(fr / 40 + i) * 34 + 1180) % 1180) - 50;
        const y = 1960 - ((rnd(i + 200) * 2000 + fr * speed) % 2000);
        const tw = 0.5 + 0.5 * Math.sin(fr / (9 + rnd(i + 300) * 14) + i * 3);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", background: i % 3 ? "#fff" : ACC, opacity: (0.1 + 0.3 * rnd(i + 400)) * tw, filter: `blur(${1 + size * 0.22}px)` }} />
        );
      })}
    </AbsoluteFill>
  );
};

// Soft lime back-light that blooms behind the speaker when a key word lands.
const Bloom: React.FC = () => {
  const { hit, s } = useShot();
  if (hit <= 0.01) return null;
  return <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${((headMid(s.k) - 120) / 1920) * 100}%, rgba(221,251,106,${0.34 * hit}) 0%, rgba(221,251,106,0) 46%)`, mixBlendMode: "screen" }} />;
};

// A quick light flash and a streak across the frame on every cut.
const CutFlash: React.FC = () => {
  const { local, s } = useShot();
  if (s.from === 0 || local > 9) return null;
  const o = interpolate(local, [0, 9], [1, 0], { ...clamp, easing: out3 });
  const x = interpolate(local, [0, 9], [-40, 130], clamp);
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, rgba(240,255,190,${0.42 * o}) 0%, rgba(221,251,106,${0.14 * o}) 45%, rgba(0,0,0,0) 80%)` }} />
      <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${x - 16}%, rgba(255,255,255,${0.5 * o}) ${x}%, transparent ${x + 16}%)` }} />
    </AbsoluteFill>
  );
};

// Film grain and a soft vignette over everything.
const Grain: React.FC = () => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile("ave/desk/grain.png")})`, backgroundPosition: `${Math.floor(rnd(fr) * 300)}px ${Math.floor(rnd(fr + 7) * 300)}px`, opacity: 0.16, mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---- caption script (source seconds; part B through B()) -----------------------------------------------------------
const Behind: React.FC = () => (
  <>
    {/* 1  When you choose a realtor, */}
    <Big text="realtor" at={1.86} out={3.96} y={headTop("xcl") - 16} small={[{ t: 0.0, text: "when" }, { t: 0.92, text: "you" }, { t: 1.22, text: "choose a" }]} />
    {/* 3  open doors / put a sign */}
    <Icon kind="door" at={3.98} out={4.82} x={880} y={headMid("cl") - 150} />
    <Icon kind="sign" at={4.84} out={6.3} x={200} y={headMid("cl") - 150} />
    {/* 4  You're choosing someone to guide you */}
    <Big text="guide" at={7.56} out={8.76} y={headTop("xcl") - 16} small={[{ t: 6.94, text: "someone to" }]} />
    {/* 5  biggest */}
    <Big text="biggest" at={8.76} out={11.3} y={headTop("cl") - 16} italic wipe="l" />
    {/* 7  and if we work together */}
    <TopWords out={15.5} y={headTop("med") - 70} words={[{ t: 13.96, text: "and if we" }, { t: 14.46, text: "work" }, { t: 14.78, text: "together" }]} />
    {/* 8  expect */}
    <Big text="expect" at={17.4} out={18.5333} y={headTop("cl") - 16} small={[{ t: 16.64, text: "you can" }, { t: 17.06, text: "always" }]} />
    {/* 10  communication / honesty / guidance */}
    <Icon kind="chat" at={B(79.32)} out={B(80.74)} x={880} y={headMid("cl") - 150} />
    <Icon kind="shield" at={B(80.78)} out={B(81.5)} x={200} y={headMid("cl") - 150} />
    <Icon kind="compass" at={B(81.54)} out={23.3} x={880} y={headMid("cl") - 150} />
    {/* 11  the best outcome */}
    <Big text="outcome" at={B(84.48)} out={CUT} y={headTop("med") - 14} wipe="l" small={[{ t: B(84.0), text: "the" }, { t: B(84.24), text: "best" }]} />
  </>
);

const Front: React.FC = () => (
  <>
    {/* 2  you're not choosing someone to */}
    <Swap out={3.96} y={chestY("xcl") - 40} head={{ t: 2.32, text: "you're not" }} subs={[{ t: 2.74, text: "choosing" }, { t: 3.28, text: "someone" }, { t: 3.74, text: "to" }]} />
    {/* 3 */}
    <Thin
      out={6.3} y={chestY("cl") - 30}
      words={[{ t: 3.98, text: "open" }, { t: 4.3, text: "doors" }, { t: 4.62, text: "or" }, { t: 4.84, text: "put a" }, { t: 5.22, text: "sign" }, { t: 5.4, text: "on your" }, { t: 5.74, text: "yard." }]}
    />
    {/* 5  through one of the biggest financial decisions of your life */}
    <Thin out={6.94} y={chestY("xcl") - 30} words={[{ t: 6.36, text: "you're" }, { t: 6.62, text: "choosing" }]} />
    <Thin out={8.76} y={chestY("xcl") - 30} words={[{ t: 7.74, text: "you" }, { t: 7.88, text: "through" }, { t: 8.08, text: "one" }, { t: 8.42, text: "of the" }]} />
    <Swap out={11.3} y={chestY("cl") - 60} italic head={{ t: 9.02, text: "financial" }} subs={[{ t: 9.56, text: "decisions" }, { t: 10.1, text: "of your" }, { t: 10.62, text: "life." }]} />
    {/* 6  Hi, I'm Angie B, your Bay Area realtor, */}
    <Brackets at={11.42} out={13.92} cx={540} cy={headMid("xcl") + 30} w={620} h={700} />
    <Thin out={13.92} y={chestY("xcl") - 40} words={[{ t: 11.72, text: "Hi," }, { t: 12.04, text: "I'm" }, { t: 12.28, text: "Angie B," }, { t: 12.88, text: "your" }, { t: 13.06, text: "Bay Area" }, { t: 13.46, text: "realtor" }]} />
    {/* 8  there are a few things / from me */}
    <Thin out={16.64} y={chestY("cl") - 30} words={[{ t: 15.56, text: "there are" }, { t: 15.96, text: "a few" }, { t: 16.24, text: "things" }]} />
    <Thin out={18.5333} y={chestY("cl") - 30} words={[{ t: 17.78, text: "from" }, { t: 18.16, text: "me." }]} />
    {/* 9  So when you work with me, you can expect */}
    <Thin
      out={20.8} y={chestY("med") - 20}
      words={[{ t: B(77.08), text: "so" }, { t: B(77.46), text: "when you" }, { t: B(77.76), text: "work" }, { t: B(77.94), text: "with me," }, { t: B(78.48), text: "you can" }, { t: B(78.84), text: "expect" }]}
    />
    {/* 10 */}
    <Thin out={23.3} y={chestY("cl") - 30} words={[{ t: B(79.32), text: "communication" }, { t: B(80.78), text: "honesty" }, { t: B(81.54), text: "guidance" }]} />
    {/* 11  and someone who genuinely wants / for you. */}
    <Thin
      out={B(84.0)} y={chestY("med") - 20}
      words={[{ t: B(81.82), text: "and" }, { t: B(82.3), text: "someone" }, { t: B(82.68), text: "who" }, { t: B(82.9), text: "genuinely" }, { t: B(83.5), text: "wants" }]}
    />
    <Thin out={CUT} y={chestY("med") - 30} size={84} words={[{ t: B(84.94), text: "for" }, { t: B(85.22), text: "you." }]} />
  </>
);

// ---- sound: her original audio, plus quiet transition/pop effects --------------------------------------------------
const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={Math.max(0, f(at))} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);
const Sound: React.FC = () => (
  <>
    <Html5Audio src={staticFile("ave/reel/realtor_cut.mp4")} />
    {[3.96, 11.3, 18.5333, 23.3].map((t) => (
      <Sfx key={t} at={t - 0.2} file="trending-sfx/06-deep-whoosh.wav" volume={0.09} />
    ))}
    {[1.86, 7.56, 8.78, 17.4, B(84.48)].map((t) => (
      <Sfx key={t} at={t} file="typography-sfx/04-blur-up.wav" volume={0.14} />
    ))}
    {[3.98, 4.84, B(79.32), B(80.78), B(81.54)].map((t) => (
      <Sfx key={t} at={t} file="typography-sfx/02-pop.wav" volume={0.16} />
    ))}
    <Sfx at={11.42} file="saas-ui-sfx/06-click-digital-1.wav" volume={0.22} />
    {[6.3, 8.76, 13.92, 15.5, 20.8].map((t) => (
      <Sfx key={"c" + t} at={t - 0.2} file="trending-sfx/06-deep-whoosh.wav" volume={0.06} />
    ))}
    {[0.15, 4.84, 12.28, 15.96, B(81.54)].map((t) => (
      <Sfx key={"k" + t} at={t} file="typography-sfx/03-bouncy.wav" volume={0.13} />
    ))}
    {[16.5, 17.1, 17.7].map((t) => (
      <Sfx key={"t" + t} at={t} file="saas-ui-sfx/03-click-07.wav" volume={0.16} />
    ))}
    <Sfx at={B(84.48)} file="premium-sfx/06-bass-hit.wav" volume={0.2} />
    <Sfx at={B(84.9)} file="trending-sfx/05-sparkle.wav" volume={0.14} />
    {[2.32, 9.02].map((t) => (
      <Sfx key={"u" + t} at={t} file="typography-sfx/01-slide-up.wav" volume={0.14} />
    ))}
  </>
);

export const AveTalkReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <Sequence durationInFrames={f(CUT)}>
      <Room />
      <Dust />
      <Bloom />
      <Behind />
      <Speaker />
      <Front />
      <Cards />
      <CutFlash />
    </Sequence>
    <Grain />
    <Sound />
  </AbsoluteFill>
);

export const AveTalkReelComposition: React.FC = () => (
  <Composition id="AveTalkReel" component={AveTalkReel} durationInFrames={f(CUT)} fps={FPS} width={1080} height={1920} />
);
