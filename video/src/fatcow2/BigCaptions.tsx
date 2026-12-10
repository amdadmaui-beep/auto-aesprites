// Caption style v3.2 (from AVE's realtor / before-after edits, in Fat Cow's colours):
//  - Sentence case: each caption starts with a capital, the rest lowercase; emphasised words in FULL CAPS.
//  - Plain captions: heavy, clean, centred; each word rises in as spoken and the word being said is lit in
//    balm yellow (karaoke), so the line reads with the voice.
//  - Emphasis captions: lead-in line on top + a HUGE condensed key word (white -> balm-yellow) that wipes in
//    letter by letter; trailing words stack under it. It leaves at the next cut, when the next big word comes,
//    or ~2.4 s after it is said, whichever is first. Render <BigWord> inside a shot to sit behind the subject.
//  - "dry / tight / rough" is a numbered list (<SymptomList>), not three replacing words.
import React from "react";
import { AbsoluteFill, Easing, interpolate } from "remotion";
import { loadFont } from "@remotion/google-fonts/Anton";
import caps from "../fatcow3_caps.json";
import { BUTTER, CREAM, sans } from "./theme";

export const anton = loadFont("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);

type Word = { w: string; t: number; e: number; key: boolean };
export type Group = { t0: number; t1: number; words: Word[] };
export const GROUPS = caps as Group[];
export const groupAt = (t: number) => GROUPS.find((g) => t >= g.t0 - 0.02 && t < g.t1);

// shot cuts in FatCow3 (a big word never rides across a cut)
export const CUTS = [0.8, 1.56, 3.5, 4.6, 6.6, 19.51, 20.3, 22.2, 23.7, 25.68, 27.0, 28.2, 30.93, 32.2, 33.3, 34.13, 35.3, 36.48, 39.0];
export const LIST = { from: 16.95, to: 19.51 }; // "skin can feel dry, tight or rough"
const inList = (g: Group) => g.t0 >= LIST.from && g.t0 < LIST.to;
const KEYS = GROUPS.filter((g) => g.words.some((w) => w.key) && !inList(g));
const HOLD = 2.4;

export const heldAt = (t: number) => {
  let k = -1;
  for (let i = 0; i < KEYS.length; i++) if (KEYS[i].t0 - 0.02 <= t) k = i;
  if (k < 0) return null;
  const g = KEYS[k];
  const next = k + 1 < KEYS.length ? KEYS[k + 1].t0 - 0.02 : 99;
  const lastKey = Math.max(...g.words.filter((w) => w.key).map((w) => w.t));
  const cut = CUTS.find((c) => c > lastKey + 0.3) ?? 99;
  const end = Math.min(next, cut, g.words[g.words.length - 1].e + HOLD);
  return t < end ? { g, end } : null;
};

// ALL CAPS throughout (key words are set apart by size and face, not case)
const shown = (g: Group) => g.words.map((w) => w.w.toUpperCase());

// crisp, not glowy: a tight contact shadow plus a soft lift
const SHADOW = "0 2px 0 rgba(0,0,0,.35), 0 4px 18px rgba(0,0,0,.5)";

const SmallWord: React.FC<{ text: string; t: number; at: number; until?: number; size: number; weight?: number; live?: boolean; ink?: boolean; strike?: number; gap?: number }> =
  ({ text, t, at, size, weight = 900, ink = false, strike = 0, gap = 0 }) => {
    const p = interpolate(t, [at - 0.04, at + 0.28], [0, 1], { ...clamp, easing: eo });
    return (
      <span style={{
        position: "relative",
        display: "inline-block", fontFamily: sans, fontWeight: weight, fontSize: size, letterSpacing: 0, lineHeight: 1.08,
        color: ink ? "#1B1A17" : "white", opacity: p,
        transform: `translateY(${(1 - p) * 22}px)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined,
        textShadow: ink ? undefined : SHADOW,
      }}>{text}
        {strike > 0 && (
          // marker stroke through the word (runs on into the gap so consecutive words read as one stroke)
          <span style={{ position: "absolute", left: -6, top: "50%", height: size * 0.16, width: `calc(${strike} * (100% + ${gap + 6}px))`, background: BUTTER, borderRadius: 8, transform: "translateY(-30%) rotate(-2deg)", transformOrigin: "0 50%", boxShadow: "0 2px 0 rgba(0,0,0,.25)" }} />
        )}
      </span>
    );
  };

// ---------- the giant key word(s) ----------
export const BigWord: React.FC<{ t: number; top?: number; plain?: boolean; fx?: boolean }> = ({ t, top = 300, plain = false, fx = false }) => {
  const held = heldAt(t);
  if (!held) return null;
  const g = held.g;
  const txt = shown(g);
  const ex = interpolate(t, [held.end - 0.14, held.end], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const keys = g.words.map((w, i) => ({ w, s: txt[i] })).filter((x) => x.w.key);
  const firstKey = g.words.findIndex((w) => w.key);
  const lead = g.words.slice(0, firstKey).map((w, i) => ({ w, s: txt[i] }));
  const tail = g.words.slice(g.words.length - [...g.words].reverse().findIndex((w) => w.key)).map((w) => ({ w, s: w.w.toUpperCase() }));
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - ex, filter: ex > 0 ? `blur(${ex * 10}px)` : undefined, transform: `translateY(${-ex * 16}px)` }}>
      <div style={{ position: "absolute", top, width: 1080, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {lead.length > 0 && (
          <div style={{ display: "flex", gap: 14, marginBottom: 4 }}>
            {lead.map(({ w, s }, i) => <SmallWord key={i} text={s} t={t} at={w.t} size={60} />)}
          </div>
        )}
        {keys.map(({ w, s }, k) => {
          const size = Math.min(380, 1000 / (0.47 * s.length));
          const word = w.w.toLowerCase();
          // v4 accents: FAT lands like it was pressed (a short squash); STRANGE lands crooked and straightens
          const hit = fx && word === "fat" && w.t < 2 ? interpolate(t, [w.t + 0.1, w.t + 0.17, w.t + 0.45], [0, 1, 0], { ...clamp, easing: eo }) : 0;
          const odd = fx && word === "strange" ? interpolate(t, [w.t + 0.15, w.t + 0.75], [1, 0], { ...clamp, easing: eo }) : 0;
          return (
            <div key={k} style={{ display: "flex", lineHeight: 0.92, marginTop: k ? -size * 0.06 : 0, transform: hit ? `scale(${1 + 0.05 * hit}, ${1 - 0.08 * hit})` : undefined, transformOrigin: "50% 85%" }}>
              {s.split("").map((ch, i) => {
                const p = interpolate(t, [w.t - 0.03 + i * 0.03, w.t + 0.4 + i * 0.03], [0, 1], { ...clamp, easing: eo });
                const tilt = odd * (i % 2 ? 7 : -6) * (1 + (i % 3) * 0.3);
                return (
                  <span key={i} style={{
                    display: "inline-block", fontFamily: anton, fontSize: size, letterSpacing: size * 0.01,
                    ...(plain ? { color: "#FFFFFF" } : {
                      backgroundImage: `linear-gradient(180deg, #FFFFFF 0%, #FFF4D2 38%, ${BUTTER} 100%)`,
                      WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
                    }),
                    opacity: p, transform: `translateY(${(1 - p) * 46 + odd * (i % 2 ? 10 : -8)}px) rotate(${tilt}deg) scaleY(${0.86 + 0.14 * p})`,
                    filter: `blur(${(1 - p) * 14}px) drop-shadow(0 8px 22px rgba(0,0,0,.5)) drop-shadow(0 2px 4px rgba(40,20,5,.45))`,
                  }}>{ch}</span>
                );
              })}
            </div>
          );
        })}
        {tail.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
            {tail.map(({ w, s }, i) => <SmallWord key={i} text={s} t={t} at={w.t} size={52} />)}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- plain captions (no key word) ----------
// strike: words crossed out by a marker, drawn left to right from `at` (seconds) over `dur`
export const SmallCaptions: React.FC<{ t: number; y: number; ink?: boolean; strike?: { words: string[]; at: number; dur: number } }> = ({ t, y, ink = false, strike }) => {
  const g = groupAt(t);
  if (!g || g.words.some((w) => w.key) || inList(g)) return null;
  const txt = shown(g);
  const ex = interpolate(t, [g.t1 - 0.1, g.t1], [0, 1], clamp);
  const hits = strike ? g.words.map((w, i) => (strike.words.includes(w.w.toLowerCase()) ? i : -1)).filter((i) => i >= 0) : [];
  const sp = strike && hits.length ? interpolate(t, [strike.at, strike.at + strike.dur], [0, hits.length], { ...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1) }) : 0;
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{
        position: "absolute", top: y, width: 940, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 18, rowGap: 2,
        opacity: 1 - ex, transform: `translateY(${-ex * 14}px)`, filter: ex > 0 ? `blur(${ex * 6}px)` : undefined,
      }}>
        {g.words.map((w, i) => {
          const h = hits.indexOf(i);
          const s = h < 0 ? 0 : Math.min(1, Math.max(0, sp - h));
          return <SmallWord key={i} text={txt[i]} t={t} at={w.t} size={64} ink={ink} strike={s} gap={h >= 0 && h < hits.length - 1 ? 18 : 0} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- "Skin can feel: 01 DRY / 02 TIGHT / 03 ROUGH" ----------
export const SymptomList: React.FC<{ t: number }> = ({ t }) => {
  if (t < LIST.from || t >= LIST.to) return null;
  const ex = interpolate(t, [LIST.to - 0.14, LIST.to], [0, 1], clamp);
  const head = GROUPS.find((g) => g.t0 >= LIST.from && !g.words.some((w) => w.key));
  const items = GROUPS.filter((g) => inList(g) && g.words.some((w) => w.key)).map((g) => {
    const k = g.words.find((w) => w.key)!;
    return { s: k.w.toUpperCase(), at: k.t };
  });
  const X = 110;
  return (
    <AbsoluteFill style={{ opacity: 1 - ex }}>
      {head && (
        <div style={{ position: "absolute", left: X, top: 1150, display: "flex", gap: 16 }}>
          {head.words.map((w, i) => (
            <SmallWord key={i} text={w.w.toUpperCase()} t={t} at={w.t} size={56} />
          ))}
        </div>
      )}
      {items.map((it, i) => {
        const p = interpolate(t, [it.at - 0.04, it.at + 0.4], [0, 1], { ...clamp, easing: eo });
        const rule = interpolate(t, [it.at, it.at + 0.5], [0, 1], { ...clamp, easing: eo });
        const top = 1240 + i * 170;
        return (
          <div key={it.s} style={{ position: "absolute", left: X, top, width: 1080 - 2 * X, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 30 }}>
              <span style={{ fontFamily: sans, fontWeight: 800, fontSize: 34, color: BUTTER, letterSpacing: 1, width: 56 }}>{String(i + 1).padStart(2, "0")}</span>
              <span style={{ fontFamily: anton, fontSize: 150, lineHeight: 1, color: CREAM, letterSpacing: 1, textShadow: "0 6px 24px rgba(0,0,0,.45)" }}>{it.s}</span>
            </div>
            <div style={{ height: 2, marginTop: 6, width: `${rule * 100}%`, background: "rgba(245,239,227,.22)" }} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
