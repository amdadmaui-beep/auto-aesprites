// Text + effect style copied frame by frame (15 fps study) from the reference reel, in its colours.
// Motion vocabulary from the reference:
//  - entrances: "punch" (starts 1.35x + blur, settles in ~0.3 s), "whip" (slides in sideways with horizontal motion
//    blur), "outline" (hollow stroke first, then the fill pours in; used for numbers)
//  - while held: slow upward drift + slow grow (never static), brown tone fill travelling across the word + glint
//  - exit: sideways motion-blur smear
//  - medium word + small words swapping in time with speech; one bold word at a time; basic one-word captions
//  - glowing striped icons that scan in; number count-ups; focus brackets; light-leak flash
import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";

export const { fontFamily: POP } = loadFont("normal", { weights: ["300", "400", "600", "700", "800"], subsets: ["latin"] });
loadFont("italic", { weights: ["300", "700", "800"], subsets: ["latin"] });

export const BUTTER = "#E9E199";
export const BROWN = "#A07A3A"; // bronze: reads on the dark shirt and the light wall
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const out3 = Easing.out(Easing.cubic);
export const SHADOW = "0 2px 5px rgba(0,0,0,0.6), 0 3px 24px rgba(0,0,0,0.55)";
export type Entry = "punch" | "whip" | "outline";

export const useT = () => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { fr, fps, f: (s: number) => Math.round(s * fps), t: fr / fps };
};
const appear = (fr: number, start: number, d: number) => interpolate(fr, [start, start + d], [0, 1], { ...clamp, easing: out3 });

// shared motion for a held element: entrance + drift + smear exit
const useMotion = (at: number, out: number, entry: Entry, dir = 1) => {
  const { fr, fps, f } = useT();
  const k = fps / 30;
  const local = fr - f(at);
  const p = spring({ frame: local, fps, config: { damping: 14, stiffness: 170, mass: 0.7 } });
  const hold = interpolate(fr, [f(at), f(out)], [0, 1], clamp);
  const ex = interpolate(fr, [f(out) - 5 * k, f(out)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  let tx = 0, sc = 1, blur = 0, sx = 1;
  if (entry === "punch") { sc = interpolate(local, [0, 6 * k], [1.08, 1], { ...clamp, easing: out3 }); blur = interpolate(local, [0, 3 * k], [10, 0], clamp); }
  if (entry === "whip") { tx = interpolate(p, [0, 1], [-520 * dir, 0]); sx = interpolate(p, [0, 1], [1.5, 1]); blur = interpolate(local, [0, 6 * k], [18, 0], clamp); }
  if (entry === "outline") { sc = interpolate(p, [0, 1], [1.12, 1]); blur = interpolate(local, [0, 4 * k], [8, 0], clamp); }
  // drift while held: rise ~26 px and grow 4 %
  const ty = -26 * hold; sc *= 1 + 0.04 * hold;
  // exit smear
  tx += 380 * dir * ex; sx *= 1 + 0.6 * ex; blur += 16 * ex;
  return {
    style: { transform: `translateX(${tx}px) translateY(${ty}px) scale(${sc}) scaleX(${sx})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, opacity: (local < 0 ? 0 : entry === "whip" ? Math.min(1, 0.15 + p) : interpolate(local, [0, 1, 4 * k], [0.35, 0.5, 1], clamp)) * (1 - ex) } as React.CSSProperties,
    local, k, p,
  };
};

// Big heavy word with thin lead word(s) on its top-left; brown tone fill travels across it + glint.
// count: animate a number inside text ("$39m": count 0->39 in the digits). Outline entry = hollow first, then fill.
export const Big: React.FC<{
  text: string; at: number; out: number; y: number; x?: number; width?: number; size?: number; wipe?: "l" | "r";
  entry?: Entry; dir?: number; lead?: { t: number; text: string }[]; count?: { to: number; dur?: number }; centerLead?: boolean;
}> = ({ text, at, out, y, x = 0, width = 1080, size, wipe = "r", entry = "punch", dir = 1, lead, count, centerLead }) => {
  const { fr, f } = useT();
  const first = Math.min(at, ...(lead ?? []).map((w) => w.t));
  const m = useMotion(at, out, entry, dir);
  if (fr < f(first) || fr >= f(out)) return null;
  const k = m.k;
  let shown = text;
  if (count) {
    const c = interpolate(fr, [f(at), f(at + (count.dur ?? 0.55))], [0, count.to], { ...clamp, easing: Easing.out(Easing.quad) });
    shown = text.replace(/\d+/, String(Math.round(c)));
  }
  const sz = size ?? Math.min(250, Math.floor((width * 0.78) / (0.6 * text.length)));
  const w = interpolate(fr, [f(at) + 3 * k, f(out)], [0, 1], clamp); // slow creep for the whole time the word is up
  const edge = wipe === "r" ? 72 - 50 * w : 28 + 50 * w; // brown/yellow boundary (%)
  const mask = wipe === "r" ? `linear-gradient(90deg, #000 ${edge - 4}%, transparent ${edge + 4}%)` : `linear-gradient(90deg, transparent ${edge - 4}%, #000 ${edge + 4}%)`;
  const fill = entry === "outline" ? interpolate(fr, [f(at) + 5 * k, f(at) + 13 * k], [0, 1], clamp) : 1;
  const style: React.CSSProperties = { display: "inline-block", fontSize: sz, fontWeight: 800, letterSpacing: "-0.045em", padding: "0 0.08em", whiteSpace: "nowrap" };
  const letters = (key: string, s: string) =>
    s.split("").map((ch, i) => {
      const q = 1; // reference: the word arrives whole, never letter by letter
      return <span key={key + i} style={{ display: "inline-block", opacity: q, filter: q < 1 ? `blur(${(1 - q) * 14}px)` : undefined, transform: `translateY(${(1 - q) * 70}px) rotate(${(1 - q) * 8}deg) scale(${1.25 - 0.25 * q})` }}>{ch === " " ? " " : ch}</span>;
    });
  const g = interpolate(fr, [f(at) + 7 * k, f(at) + 24 * k], [-15, 115], clamp);
  const glint = `linear-gradient(100deg, transparent ${g - 9}%, #000 ${g}%, transparent ${g + 9}%)`;
  const fillMask = `linear-gradient(0deg, #000 ${fill * 100}%, transparent ${fill * 100 + 0.01}%)`;
  return (
    <div style={{ position: "absolute", left: x, width, top: y - sz * 0.62, textAlign: "center", fontFamily: POP, lineHeight: 1.1 }}>
      <span style={{ position: "relative", display: "inline-block", ...m.style }}>
        <span style={{ position: "relative", display: "inline-block", filter: "drop-shadow(0 3px 2px rgba(40,30,10,.55)) drop-shadow(0 8px 26px rgba(0,0,0,.5))" }}>
          {/* hollow outline (always under; the only thing visible at the start of an outline entry) */}
          <span style={{ ...style, position: "absolute", left: 0, top: 0, color: "transparent", WebkitTextStroke: `${Math.max(3, sz * 0.012)}px ${BUTTER}` }}>{shown}</span>
          <span style={{ position: "relative", display: "inline-block", WebkitMaskImage: entry === "outline" ? fillMask : undefined, maskImage: entry === "outline" ? fillMask : undefined }}>
            <span style={{ ...style, color: BUTTER }}>{letters("a", shown)}</span>
            <span style={{ ...style, position: "absolute", left: 0, top: 0, color: BROWN, WebkitMaskImage: mask, maskImage: mask }}>{letters("b", shown)}</span>
            <span style={{ ...style, position: "absolute", left: 0, top: 0, color: "#fff", WebkitMaskImage: glint, maskImage: glint }}>{shown}</span>
          </span>
        </span>
        {lead && (
          <span style={{ position: "absolute", left: centerLead ? "50%" : sz * 0.1, transform: centerLead ? "translateX(-50%)" : undefined, top: centerLead ? -sz * 0.16 : -sz * 0.07, fontSize: Math.min(64, Math.max(44, sz * 0.28)), fontWeight: 400, color: "#fff", whiteSpace: "nowrap", letterSpacing: "-0.02em", textShadow: "0 2px 3px rgba(0,0,0,.75), 0 4px 18px rgba(0,0,0,.6)" }}>
            {lead.map((s) => {
              const q = appear(fr, f(s.t), 6 * k);
              return <span key={s.t} style={{ opacity: q, filter: q < 1 ? `blur(${(1 - q) * 6}px)` : undefined, display: "inline-block", marginRight: "0.22em", transform: `translateY(${(1 - q) * 14}px)`, letterSpacing: `${(1 - q) * 0.15}em` }}>{s.text}</span>;
            })}
          </span>
        )}
      </span>
    </div>
  );
};

// Medium bold word with small bold white words swapping on its lower right, in time with speech.
export const Swap: React.FC<{ head: { t: number; text: string }; subs: { t: number; text: string }[]; out: number; y: number; x?: number; width?: number; size?: number; entry?: Entry; count?: { to: number; dur?: number } }> = ({
  head, subs, out, y, x = 0, width = 1080, size = 130, entry = "punch", count,
}) => {
  const { fr, f } = useT();
  const m = useMotion(head.t, out, entry, 1);
  if (fr < f(head.t) || fr >= f(out)) return null;
  let cur: { t: number; text: string } | null = null;
  for (const s of subs) if (fr >= f(s.t)) cur = s;
  const q = cur ? spring({ frame: fr - f(cur.t), fps: 30, config: { damping: 13, stiffness: 220, mass: 0.5 } }) : 0;
  let txt = head.text;
  if (count) txt = txt.replace(/\d+/, String(Math.round(interpolate(fr, [f(head.t), f(head.t + (count.dur ?? 0.55))], [0, count.to], { ...clamp, easing: Easing.out(Easing.quad) }))));
  return (
    <div style={{ position: "absolute", left: x, width, top: y, textAlign: "center", fontFamily: POP, lineHeight: 1 }}>
      <span style={{ position: "relative", display: "inline-block", ...m.style }}>
        <span style={{ display: "inline-block", fontSize: size, fontWeight: 800, letterSpacing: "-0.04em", color: BUTTER, textShadow: SHADOW }}>{txt}</span>
        {cur && (
          <span key={cur.t} style={{ position: "absolute", left: "50%", top: size * 0.74, fontSize: size * 0.46, fontWeight: 800, fontStyle: "italic", color: "#fff", whiteSpace: "nowrap", letterSpacing: "-0.02em",
            opacity: Math.min(1, q * 1.4), transform: `translateY(${(1 - q) * 26}px) scale(${0.8 + 0.2 * q})`, filter: q < 0.9 ? `blur(${(1 - q) * 8}px)` : undefined, textShadow: SHADOW }}>{cur.text}</span>
        )}
      </span>
    </div>
  );
};

// One bold word at a time, each one pops (scale + tilt) and the block drifts.
export const OneByOne: React.FC<{ words: { t: number; text: string }[]; out: number; y: number; x?: number; width?: number; size?: number }> = ({ words, out, y, x = 0, width = 1080, size = 150 }) => {
  const { fr, fps, f } = useT();
  if (fr < f(words[0].t) || fr >= f(out)) return null;
  let cur = words[0], ci = 0;
  words.forEach((w, i) => { if (fr >= f(w.t)) { cur = w; ci = i; } });
  const p = spring({ frame: fr - f(cur.t), fps, config: { damping: 11, stiffness: 240, mass: 0.5 } });
  const ex = interpolate(fr, [f(out) - 4, f(out)], [0, 1], clamp);
  const hold = interpolate(fr, [f(words[0].t), f(out)], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, width, top: y - size * 0.6, textAlign: "center", fontFamily: POP, fontWeight: 800, fontSize: size, letterSpacing: "-0.04em", color: BUTTER,
      opacity: Math.min(1, p * 1.5) * (1 - ex), filter: p < 0.8 || ex > 0 ? `blur(${(1 - Math.min(1, p)) * 10 + ex * 14}px)` : undefined,
      transform: `translateY(${(1 - p) * 40 - 20 * hold}px) scale(${interpolate(p, [0, 1], [1.4, 1]) * (1 + 0.05 * hold)}) rotate(${(1 - p) * (ci % 2 ? 6 : -6)}deg)`, textShadow: "0 3px 2px rgba(40,30,10,.55), 0 8px 26px rgba(0,0,0,.5)" }}>{cur.text}</div>
  );
};

// Basic caption: one word at a time, bold, centred at chest height; pops in.
export const Basic: React.FC<{ words: { w: string; s: number; e: number }[]; y: number; x?: number; width?: number; size?: number; hidden?: (t: number) => boolean }> = ({ words, y, x = 0, width = 1080, size = 84, hidden }) => {
  const { fr, fps, t } = useT();
  if (hidden && hidden(t)) return null;
  const cur = [...words].reverse().find((w) => t >= w.s && t < Math.max(w.e, w.s + 0.22) + 0.1);
  if (!cur) return null;
  const p = spring({ frame: fr - Math.round(cur.s * fps), fps, config: { damping: 12, stiffness: 260, mass: 0.45 } });
  return (
    <div style={{ position: "absolute", left: x, width, top: y, textAlign: "center", fontFamily: POP, fontWeight: 700, fontSize: size, color: "#fff", letterSpacing: "-0.02em",
      textShadow: "0 3px 6px rgba(0,0,0,.65), 0 6px 28px rgba(0,0,0,.55)", opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * 18}px) scale(${0.82 + 0.18 * p})` }}>
      {cur.w}
    </div>
  );
};

// ---------- glowing striped icons (reference style): scan in top-to-bottom, gentle float + flicker ----------
const ICON_PATHS: Record<string, React.ReactNode> = {
  sneaker: <path d="M6 64 L6 50 Q8 40 18 38 L36 36 Q44 26 52 28 L58 40 Q72 46 88 50 Q96 54 94 64 Z M6 64 L94 64 L94 74 L6 74 Z" />,
  briefcase: <path d="M10 34 H90 V84 H10 Z M36 34 V24 Q36 18 42 18 H58 Q64 18 64 24 V34 H56 V26 H44 V34 Z M10 52 H90 V58 H10 Z" />,
  coins: <><ellipse cx="50" cy="78" rx="34" ry="10" /><rect x="16" y="56" width="68" height="22" /><ellipse cx="50" cy="56" rx="34" ry="10" /><rect x="16" y="34" width="68" height="22" /><ellipse cx="50" cy="34" rx="34" ry="10" /></>,
  chip: <path d="M26 26 H74 V74 H26 Z M18 32 H26 V38 H18 Z M18 46 H26 V54 H18 Z M18 62 H26 V68 H18 Z M74 32 H82 V38 H74 Z M74 46 H82 V54 H74 Z M74 62 H82 V68 H74 Z M32 18 H38 V26 H32 Z M46 18 H54 V26 H46 Z M62 18 H68 V26 H62 Z M32 74 H38 V82 H32 Z M46 74 H54 V82 H46 Z M62 74 H68 V82 H62 Z" />,
};
export const Icon: React.FC<{ name: keyof typeof ICON_PATHS; at: number; out: number; x: number; y: number; size?: number }> = ({ name, at, out, x, y, size = 300 }) => {
  const { fr, f } = useT();
  if (fr < f(at) || fr >= f(out)) return null;
  const scan = interpolate(fr, [f(at), f(at) + 9], [0, 1], { ...clamp, easing: out3 });
  const ex = interpolate(fr, [f(out) - 6, f(out)], [0, 1], clamp);
  const flick = 0.85 + 0.15 * Math.sin(fr * 1.7) * Math.sin(fr * 0.43);
  const float = Math.sin((fr - f(at)) / 14) * 8;
  const id = `st-${name}-${Math.round(at * 100)}`;
  return (
    <div style={{ position: "absolute", left: x, top: y + float, width: size, height: size, opacity: (1 - ex) * flick, filter: `drop-shadow(0 0 10px rgba(240,228,140,1)) drop-shadow(0 0 30px rgba(240,220,120,.75)) drop-shadow(0 0 60px rgba(240,200,90,.45)) blur(${ex * 10}px)`, transform: `scale(${0.92 + 0.08 * scan})` }}>
      <div style={{ width: size, height: size, WebkitMaskImage: `linear-gradient(180deg, #000 ${scan * 100}%, transparent ${scan * 100 + 0.01}%)`, maskImage: `linear-gradient(180deg, #000 ${scan * 100}%, transparent ${scan * 100 + 0.01}%)` }}>
        <svg viewBox="0 0 100 100" width={size} height={size}>
          <defs><pattern id={id} width="100" height="6" patternUnits="userSpaceOnUse"><rect width="100" height="4.4" fill={BUTTER} /></pattern></defs>
          <g fill={`url(#${id})`} stroke={BUTTER} strokeWidth="2.4" strokeLinejoin="round">{ICON_PATHS[name]}</g>
        </svg>
      </div>
    </div>
  );
};

// Stock chart line drawing up steeply, with a glowing arrow head and a "7x" tag.
export const Chart: React.FC<{ at: number; out: number; x: number; y: number; w?: number; h?: number; label?: string }> = ({ at, out, x, y, w = 340, h = 260, label = "7x" }) => {
  const { fr, f } = useT();
  if (fr < f(at) || fr >= f(out)) return null;
  const p = interpolate(fr, [f(at), f(at) + 14], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ex = interpolate(fr, [f(out) - 6, f(out)], [0, 1], clamp);
  const pts = [[0, 0.92], [0.18, 0.86], [0.32, 0.9], [0.46, 0.8], [0.6, 0.84], [0.72, 0.62], [0.84, 0.3], [1, 0.04]];
  const d = pts.map(([a, b], i) => `${i ? "L" : "M"}${a * w} ${b * h}`).join(" ");
  return (
    <svg style={{ position: "absolute", left: x, top: y, overflow: "visible", opacity: 1 - ex, filter: "drop-shadow(0 0 12px rgba(240,228,140,.9)) drop-shadow(0 0 34px rgba(240,220,120,.5))" }} width={w} height={h}>
      <path d={d} fill="none" stroke={BUTTER} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <circle cx={w} cy={0.04 * h} r={16 * p} fill={BUTTER} />
      <text x={w - 10} y={-30} textAnchor="end" fontFamily={POP} fontWeight={800} fontSize={86} fill={BUTTER} opacity={interpolate(p, [0.7, 1], [0, 1], clamp)}>{label}</text>
    </svg>
  );
};

// Small glass ticker card ("$BIRD ▲ 7x").
export const Ticker: React.FC<{ at: number; out: number; x: number; y: number; sym: string; move: string }> = ({ at, out, x, y, sym, move }) => {
  const { fr, fps, f } = useT();
  if (fr < f(at) || fr >= f(out)) return null;
  const p = spring({ frame: fr - f(at), fps, config: { damping: 12, stiffness: 200, mass: 0.6 } });
  const ex = interpolate(fr, [f(out) - 6, f(out)], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, p * 1.5) * (1 - ex), transform: `translateY(${(1 - p) * 40}px) scale(${0.85 + 0.15 * p})`, background: "rgba(20,18,12,.72)", border: `2px solid ${BUTTER}`, borderRadius: 26, padding: "18px 30px", fontFamily: POP, boxShadow: "0 0 30px rgba(240,228,140,.35)" }}>
      <div style={{ fontSize: 30, fontWeight: 600, color: "#cfc9a0", letterSpacing: "0.08em" }}>NASDAQ</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <span style={{ fontSize: 66, fontWeight: 800, color: "#fff" }}>{sym}</span>
        <span style={{ fontSize: 54, fontWeight: 800, color: BUTTER }}>▲ {move}</span>
      </div>
    </div>
  );
};

// Focus brackets that snap in around a region (the reference's "Your agent stops" moment).
export const Brackets: React.FC<{ at: number; out: number; x: number; y: number; w: number; h: number }> = ({ at, out, x, y, w, h }) => {
  const { fr, f } = useT();
  if (fr < f(at) || fr >= f(out)) return null;
  const p = interpolate(fr, [f(at), f(at) + 6], [0, 1], { ...clamp, easing: out3 });
  const ex = interpolate(fr, [f(out) - 4, f(out)], [0, 1], clamp);
  const g = 60 * (1 - p), L = 70, s = "4px solid #fff";
  const c = (st: React.CSSProperties) => <div style={{ position: "absolute", width: L, height: L, ...st }} />;
  return (
    <div style={{ position: "absolute", left: x - g, top: y - g, width: w + 2 * g, height: h + 2 * g, opacity: p * (1 - ex), filter: "drop-shadow(0 0 6px rgba(0,0,0,.6))" }}>
      {c({ left: 0, top: 0, borderLeft: s, borderTop: s })}{c({ right: 0, top: 0, borderRight: s, borderTop: s })}
      {c({ left: 0, bottom: 0, borderLeft: s, borderBottom: s })}{c({ right: 0, bottom: 0, borderRight: s, borderBottom: s })}
    </div>
  );
};

// Warm light-leak flash (the reference's orange flash between scenes).
export const Flash: React.FC<{ at: number; dur?: number }> = ({ at, dur = 0.4 }) => {
  const { fr, f } = useT();
  const a = interpolate(fr, [f(at - dur / 2), f(at), f(at + dur / 2)], [0, 1, 0], clamp);
  if (a <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity: a,
      background: "radial-gradient(ellipse at 30% 40%, rgba(255,240,200,1) 0%, rgba(255,170,70,.95) 30%, rgba(255,110,30,.7) 60%, rgba(120,40,0,.2) 100%)" }} />
  );
};

// ---------- Braiden-style 3D cards: fly in from above with motion blur, settle tilted, float, fly out ----------
const INK = "#1d1b16";
const SOLID: Record<string, React.ReactNode> = {
  sneaker: <path d="M8 66 V54 Q10 44 20 42 L38 40 Q46 30 54 32 L60 44 Q74 50 88 54 Q96 58 94 66 Z M8 66 H94 V76 Q94 80 90 80 H12 Q8 80 8 76 Z" />,
  briefcase: <path d="M12 36 H88 Q92 36 92 40 V82 Q92 86 88 86 H12 Q8 86 8 82 V40 Q8 36 12 36 Z M36 36 V26 Q36 20 42 20 H58 Q64 20 64 26 V36 H57 V27 H43 V36 Z" />,
  chip: <path d="M28 28 H72 V72 H28 Z M18 34 H28 V40 H18 Z M18 47 H28 V53 H18 Z M18 60 H28 V66 H18 Z M72 34 H82 V40 H72 Z M72 47 H82 V53 H72 Z M72 60 H82 V66 H72 Z M34 18 H40 V28 H34 Z M47 18 H53 V28 H47 Z M60 18 H66 V28 H60 Z M34 72 H40 V82 H34 Z M47 72 H53 V82 H47 Z M60 72 H66 V82 H60 Z" />,
};
type CardKind = { kind: "tile"; glyph: string } | { kind: "info"; icon: keyof typeof SOLID; label: string; title: string; sub?: string } | { kind: "chart"; title: string; sub: string } | { kind: "ticker"; sym: string; move: string };
export const Card: React.FC<{ c: CardKind; at: number; out: number; x: number; y: number; tilt?: number; delay?: number; scale?: number }> = ({ c, at, out, x, y, tilt = -6, delay = 0, scale = 1 }) => {
  const { fr, fps, f } = useT();
  const a = at + delay;
  if (fr < f(a) || fr >= f(out)) return null;
  const p = spring({ frame: fr - f(a), fps, config: { damping: 15, stiffness: 140, mass: 0.8 } });
  const ex = interpolate(fr, [f(out) - 6, f(out)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const vy = (1 - p) * -520 - ex * 420;
  const blur = Math.max(0, (1 - p) * 22, ex * 18);
  const float = Math.sin((fr - f(a)) / 16) * 6;
  const rot = tilt + (1 - p) * -24 + ex * 10;
  const base: React.CSSProperties = { position: "absolute", left: x, top: y + vy + float, transform: `rotate(${rot}deg) scale(${(0.9 + 0.1 * p) * scale})`, transformOrigin: "0 0", opacity: Math.min(1, p * 2) * (1 - ex), filter: blur > 0.3 ? `blur(${blur}px)` : undefined, fontFamily: POP };
  if (c.kind === "tile")
    return (
      <div style={{ ...base, width: 230, height: 230, borderRadius: 52, background: "linear-gradient(160deg,#FFF0A8 0%,#F2C94C 45%,#C9931A 100%)",
        boxShadow: "inset 0 6px 12px rgba(255,255,255,.65), inset 0 -10px 18px rgba(120,70,0,.45), 0 24px 50px rgba(0,0,0,.45), 0 0 50px rgba(242,201,76,.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 170, fontWeight: 800, color: "#fff", textShadow: "0 6px 0 rgba(140,90,0,.55), 0 10px 24px rgba(90,50,0,.45)", lineHeight: 1 }}>{c.glyph}</span>
      </div>
    );
  const card: React.CSSProperties = { ...base, width: 340, borderRadius: 34, padding: "22px 26px 24px",
    background: "linear-gradient(160deg, rgba(48,40,24,.94) 0%, rgba(22,18,12,.94) 100%)",
    border: "2px solid rgba(233,225,153,.6)", boxShadow: "0 26px 60px rgba(0,0,0,.5), 0 0 34px rgba(233,215,120,.35), inset 0 1px 0 rgba(255,255,255,.18)" };
  const gid = `g${Math.round(at * 100)}${c.kind}`;
  const label = (t: string) => <div style={{ fontSize: 21, fontWeight: 700, color: "#d9cf8c", letterSpacing: "0.16em" }}>{t}</div>;
  if (c.kind === "info")
    return (
      <div style={card}>
        {label(c.label)}
        <svg viewBox="0 0 100 100" width={150} height={128} style={{ display: "block", margin: "8px auto 4px", filter: "drop-shadow(0 0 12px rgba(242,201,76,.6))" }}>
          <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF0A8" /><stop offset=".55" stopColor="#F2C94C" /><stop offset="1" stopColor="#C9931A" /></linearGradient></defs>
          <g fill={`url(#${gid})`}>{SOLID[c.icon]}</g>
        </svg>
        <div style={{ fontSize: 46, fontWeight: 800, color: "#fff", letterSpacing: "-0.03em", lineHeight: 1.05 }}>{c.title}</div>
        {c.sub && <div style={{ fontSize: 30, fontWeight: 700, color: BUTTER, marginTop: 4 }}>{c.sub}</div>}
      </div>
    );
  const pill = (t: string) => <span style={{ fontSize: 34, fontWeight: 800, color: "#062b14", background: "linear-gradient(180deg,#6CF59A,#22C55E)", borderRadius: 999, padding: "4px 16px", boxShadow: "0 0 18px rgba(34,197,94,.6)" }}>▲ {t}</span>;
  if (c.kind === "chart") {
    const dp = interpolate(fr, [f(a) + 4, f(a) + 18], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    const pts = [[0, 0.9], [0.14, 0.84], [0.28, 0.88], [0.42, 0.8], [0.56, 0.83], [0.7, 0.62], [0.84, 0.3], [1, 0.06]];
    const W = 288, H = 160; const d = pts.map(([u, v], i) => `${i ? "L" : "M"}${u * W} ${v * H}`).join(" ");
    const pulse = 10 + 4 * Math.sin((fr - f(a)) / 3);
    return (
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 38, fontWeight: 800, color: "#fff" }}>{c.title}</span>{pill(c.sub)}
        </div>
        <svg width={W} height={H + 12} style={{ display: "block", marginTop: 12, overflow: "visible" }}>
          <defs><linearGradient id={gid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(34,197,94,.45)" /><stop offset="1" stopColor="rgba(34,197,94,0)" /></linearGradient></defs>
          {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={W} y1={g * H} y2={g * H} stroke="rgba(255,255,255,.08)" strokeWidth={2} />)}
          <path d={`${d} L${W} ${H} L0 ${H} Z`} fill={`url(#${gid})`} opacity={dp} />
          <path d={d} fill="none" stroke="#4ADE80" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dp} style={{ filter: "drop-shadow(0 0 8px rgba(74,222,128,.9))" }} />
          {dp > 0.98 && <circle cx={W} cy={0.06 * H} r={pulse} fill="rgba(74,222,128,.35)" />}
          {dp > 0.98 && <circle cx={W} cy={0.06 * H} r={8} fill="#4ADE80" />}
        </svg>
      </div>
    );
  }
  return (
    <div style={{ ...card, width: 380 }}>
      {label("NASDAQ")}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 8 }}>
        <span style={{ fontSize: 62, fontWeight: 800, color: "#fff" }}>{c.sym}</span>{pill(c.move)}
      </div>
    </div>
  );
};


// Their house title box (from their own Group Chat clips): black box, white bold caps, stays on screen.
export const TitleBox: React.FC<{ text: string; y: number; from?: number }> = ({ text, y, from = 0 }) => {
  const { fr, fps, f } = useT();
  const p = spring({ frame: fr - f(from), fps, config: { damping: 16, stiffness: 180, mass: 0.6 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * -20}px) scale(${1.15 - 0.15 * Math.min(1, p)})` }}>
      <div style={{ background: "rgba(0,0,0,.86)", borderRadius: 12, padding: "12px 24px", fontFamily: "Inter, Arial, sans-serif", fontWeight: 800, fontSize: 44, lineHeight: 1.15, color: "#fff", textAlign: "center", letterSpacing: "-0.01em", textTransform: "uppercase" }}>{text}</div>
    </div>
  );
};

// Hook card (first ~3.5 s): big two-line headline in the clip's look, drops in, holds, lifts away.
export const HookCard: React.FC<{ line1: string; line2: string; pill: string; y: number; out: number }> = ({ line1, line2, pill, y, out }) => {
  const { fr, fps, f } = useT();
  if (fr >= f(out)) return null;
  const p = spring({ frame: fr, fps, config: { damping: 13, stiffness: 170, mass: 0.7 } });
  const ex = interpolate(fr, [f(out) - 8, f(out)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const pp = spring({ frame: fr - 6, fps, config: { damping: 10, stiffness: 220, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center",
      opacity: Math.min(1, p * 1.6) * (1 - ex), transform: `translateY(${(1 - p) * -70 - ex * 60}px) scale(${(0.88 + 0.12 * p) * (1 - 0.06 * ex)})`, filter: ex > 0 || p < 0.7 ? `blur(${(1 - Math.min(1, p)) * 10 + ex * 12}px)` : undefined }}>
      <div style={{ background: "linear-gradient(160deg, rgba(48,40,24,.94) 0%, rgba(16,13,9,.94) 100%)", border: "2.5px solid rgba(233,225,153,.65)", borderRadius: 34,
        padding: "20px 40px 24px", textAlign: "center", fontFamily: POP, boxShadow: "0 24px 60px rgba(0,0,0,.5), 0 0 40px rgba(233,215,120,.35), inset 0 1px 0 rgba(255,255,255,.18)" }}>
        <div style={{ fontSize: 74, fontWeight: 800, color: "#fff", letterSpacing: "-0.02em", lineHeight: 1.05 }}>{line1}</div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginTop: 6 }}>
          <span style={{ fontSize: 74, fontWeight: 800, color: BUTTER, letterSpacing: "-0.02em" }}>{line2}</span>
          <span style={{ fontSize: 88, fontWeight: 800, color: "#062b14", background: "linear-gradient(180deg,#6CF59A,#22C55E)", borderRadius: 22, padding: "0 22px",
            boxShadow: "0 0 26px rgba(34,197,94,.7)", transform: `scale(${0.4 + 0.6 * Math.min(1.15, pp)}) rotate(${(1 - Math.min(1, pp)) * -10}deg)`, display: "inline-block" }}>{pill}</span>
        </div>
      </div>
    </div>
  );
};

// small bold-italic white tail under the hook word ("in one day")
export const HookTail: React.FC<{ text: string; at: number; out: number; y: number }> = ({ text, at, out, y }) => {
  const { fr, fps, f } = useT();
  if (fr < f(at) || fr >= f(out)) return null;
  const p = spring({ frame: fr - f(at), fps, config: { damping: 14, stiffness: 220, mass: 0.5 } });
  const ex = interpolate(fr, [f(out) - 5, f(out)], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", fontFamily: POP, fontWeight: 800, fontStyle: "italic", fontSize: 92, color: "#fff", letterSpacing: "-0.02em",
      textShadow: "0 3px 3px rgba(0,0,0,.6), 0 8px 26px rgba(0,0,0,.55)", opacity: Math.min(1, p * 1.5) * (1 - ex), transform: `translateY(${(1 - p) * 24}px) translateX(${ex * 300}px)`, filter: p < 0.8 || ex > 0 ? `blur(${(1 - Math.min(1, p)) * 8 + ex * 14}px)` : undefined }}>{text}</div>
  );
};

// Top hook title (Brenda layout, our text design), ALL CAPS on a soft dark band so it reads on the light wall.
export const TopHook: React.FC<{ label: string; line1: string; line2: string; y: number; out: number }> = ({ label, line1, line2, y, out }) => {
  const { fr, fps, f } = useT();
  if (fr >= f(out)) return null;
  const k = fps / 30;
  const ent = (d: number) => {
    const l = fr - f(d);
    return { op: interpolate(l, [0, 1, 4 * k], [0, 0.5, 1], clamp), sc: interpolate(l, [0, 6 * k], [1.08, 1], { ...clamp, easing: out3 }), bl: interpolate(l, [0, 3 * k], [10, 0], clamp) };
  };
  const ex = interpolate(fr, [f(out) - 5 * k, f(out)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const band = interpolate(fr, [0, 6 * k, f(out) - 5 * k, f(out)], [0, 1, 1, 0], clamp);
  const e0 = ent(0), e1 = ent(0.08), e2 = ent(0.3);
  const w = interpolate(fr, [f(0.3) + 3 * k, f(out)], [0, 1], clamp);
  const edge = 70 - 45 * w;
  const mask = `linear-gradient(90deg, #000 ${edge - 4}%, transparent ${edge + 4}%)`;
  const ul = interpolate(fr, [f(0.45), f(0.45) + 10 * k], [0, 1], { ...clamp, easing: out3 });
  const big: React.CSSProperties = { fontFamily: POP, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.0, whiteSpace: "nowrap", textTransform: "uppercase" };
  const shadow = "drop-shadow(0 3px 3px rgba(0,0,0,.55)) drop-shadow(0 8px 24px rgba(0,0,0,.45))";
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: y + 420, opacity: band,
        background: "linear-gradient(180deg, rgba(10,8,5,.82) 0%, rgba(10,8,5,.7) 55%, rgba(10,8,5,0) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", flexDirection: "column", alignItems: "center",
        transform: `translateX(${380 * ex}px) scaleX(${1 + 0.5 * ex})`, opacity: 1 - ex, filter: ex > 0 ? `blur(${14 * ex}px)` : undefined }}>
        <div style={{ fontFamily: POP, fontWeight: 700, fontSize: 30, letterSpacing: "0.24em", color: BUTTER, opacity: e0.op, marginBottom: 10 }}>{label}</div>
        <div style={{ ...big, fontSize: 92, color: "#fff", opacity: e1.op, transform: `scale(${e1.sc})`, filter: `${shadow}${e1.bl > 0.2 ? ` blur(${e1.bl}px)` : ""}` }}>{line1}</div>
        <div style={{ position: "relative", marginTop: 4, opacity: e2.op, transform: `scale(${e2.sc})`, filter: `${shadow}${e2.bl > 0.2 ? ` blur(${e2.bl}px)` : ""}` }}>
          <span style={{ ...big, fontSize: 112, color: "#F4EC9A" }}>{line2}</span>
          <span style={{ ...big, fontSize: 112, color: "#D9A548", position: "absolute", left: 0, top: 0, WebkitMaskImage: mask, maskImage: mask }}>{line2}</span>
          <div style={{ position: "absolute", left: "3%", bottom: -10, height: 12, width: `${94 * ul}%`, borderRadius: 99, background: BUTTER, transform: "skewX(-14deg)", boxShadow: "0 0 18px rgba(233,225,153,.7)" }} />
        </div>
      </div>
    </>
  );
};
