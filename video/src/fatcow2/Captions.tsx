// Fat Cow house caption style (lowercase, 1-3 words, centred), made premium:
// every word eases in as it is spoken (rise + blur-to-sharp), key words switch to a serif italic in balm yellow.
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import caps from "../fatcow2_caps.json";
import { BUTTER, sans, serif } from "./theme";

type Word = { w: string; t: number; e: number; key: boolean };
type Group = { t0: number; t1: number; words: Word[] };
const GROUPS = caps as Group[];

const ease = Easing.bezier(0.16, 1, 0.3, 1); // expo-out: fast start, long buttery settle

export const Captions: React.FC<{ lift?: (t: number) => number; hidden?: (t: number) => boolean }> = ({ lift, hidden }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const g = GROUPS.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (!g || (hidden && hidden(t))) return null;
  const exitP = interpolate(t, [g.t1 - 0.1, g.t1], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = lift ? lift(t) : 0;
  const hook = t < 1.56 ? 1.45 : 1; // the opening line reads big
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", pointerEvents: "none" }}>
      <div style={{
        transform: `translateY(${120 + y - exitP * 18}px) scale(${hook})`, opacity: 1 - exitP, filter: `blur(${exitP * 6}px)`,
        display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline",
        maxWidth: 900, columnGap: 20, rowGap: 0,
      }}>
        {g.words.map((w, i) => {
          const p = interpolate(t, [w.t - 0.04, w.t + 0.32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
          const base: React.CSSProperties = {
            display: "inline-block", opacity: p,
            transform: `translateY(${(1 - p) * 26}px) scale(${0.92 + 0.08 * p})`,
            filter: `blur(${(1 - p) * 10}px)`,
            textShadow: "0 2px 18px rgba(0,0,0,.6), 0 1px 3px rgba(0,0,0,.7), 0 0 2px rgba(0,0,0,.5)",
          };
          return w.key ? (
            <span key={i} style={{
              ...base, fontFamily: serif, fontStyle: "italic", fontSize: 108, lineHeight: 1, color: BUTTER, letterSpacing: -1,
              WebkitTextStroke: "1.5px rgba(70,40,10,.55)",
              textShadow: "0 0 28px rgba(20,10,4,.85), 0 0 10px rgba(20,10,4,.7), 0 3px 6px rgba(0,0,0,.6)",
            }}>
              {w.w}
            </span>
          ) : (
            <span key={i} style={{ ...base, fontFamily: sans, fontWeight: 700, fontSize: 74, lineHeight: 1.1, color: "white", letterSpacing: -1.5 }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
