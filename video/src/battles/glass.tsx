// Dark glass UI cards for the Battles reel, in the style of the user's references (fintech-style
// panels floating around / behind the speaker). Most of these sit BEHIND the speaker cutout.
import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";

const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] });
const { fontFamily: SERIF } = loadSerif("italic");
const { fontFamily: MONO } = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] });

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const ease = (frame: number, from: number, len: number) =>
  interpolate(frame, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

export const NAVY = "#4C5D81";
export const ROSE = "#BE7B8E";
export const MUSTARD = "#A68D52";
export const PINE = "#4B6453";
const UP = "#5BD69A";
const DOWN = "#F07178";
const MUTED = "rgba(235,238,245,.58)";

export const glass: React.CSSProperties = {
  background: "linear-gradient(160deg, rgba(34,38,52,.86) 0%, rgba(14,16,24,.88) 100%)",
  border: "1.5px solid rgba(255,255,255,.13)",
  borderRadius: 30,
  boxShadow: "0 30px 60px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.12)",
  backdropFilter: "blur(18px)",
  color: "#fff",
  fontFamily: INTER,
};

// Logo bug (the "B" mark) cropped from the supplied logo, on a light tile.
export const Bug: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.28, background: "#F7F3EA", overflow: "hidden", display: "flex", alignItems: "center", flexShrink: 0 }}>
    <Img src={staticFile("battles/logo-battles-bug-bp-x.png")} style={{ height: size * 0.66, width: size * 0.62, objectFit: "cover", objectPosition: "left", marginLeft: size * 0.16 }} />
  </div>
);

// In/out envelope: rise + fade + de-blur in, blur + fade out.
const useEnv = (dur: number, delay = 0, len = 16) => {
  const frame = useCurrentFrame();
  const pin = ease(frame, f(delay), len);
  const pout = ease(frame, f(dur) - 12, 12);
  return { frame, pin, pout, style: { opacity: pin * (1 - pout), filter: `blur(${(1 - pin) * 10 + pout * 10}px)` } as React.CSSProperties };
};

// Small float so cards feel alive.
const floatY = (frame: number, seed: number) => Math.sin(frame / 38 + seed) * 6;

// ---------- Intro: two cards flanking the head (behind her) ----------
export const IntroGlass: React.FC<{ dur: number }> = ({ dur }) => {
  const a = useEnv(dur, 0);
  const b = useEnv(dur, 0.35);
  return (
    <>
      <div style={{ position: "absolute", left: 40, top: 380, ...a.style, transform: `translate(${(1 - a.pin) * -60}px, ${floatY(a.frame, 1)}px) rotate(-3deg)` }}>
        <div style={{ ...glass, padding: "22px 26px", width: 380, display: "flex", gap: 18, alignItems: "center" }}>
          <Bug size={68} />
          <div>
            <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-.01em" }}>Battles Insights</div>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 60, top: 560, ...b.style, transform: `translate(${(1 - b.pin) * -60}px, ${floatY(b.frame, 2)}px) rotate(2deg)` }}>
        <div style={{ ...glass, padding: "22px 28px", width: 360 }}>
          <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: ".16em", color: MUTED }}>ROLE</div>
          <div style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: 54, lineHeight: 1.05, marginTop: 6 }}>CEO &amp; Founder</div>
          <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
            {[NAVY, ROSE, MUSTARD, PINE].map((c) => <div key={c} style={{ flex: 1, height: 6, borderRadius: 3, background: c }} />)}
          </div>
        </div>
      </div>
    </>
  );
};

// ---------- Method: three phase cards around her ----------
const PHASES = [
  { t: 47.1, n: "01", name: "The C-suite", sub: "Start at the top", color: NAVY, x: 34, y: 330, rot: -3, side: -1 },
  { t: 48.6, n: "02", name: "The middle", sub: "Of the organisation", color: ROSE, x: 58, y: 560, rot: 2, side: -1 },
  { t: 50.5, n: "03", name: "The rebrand", sub: "Only at the end", color: PINE, x: 34, y: 790, rot: -2, side: -1 },
];
export const MethodGlass: React.FC<{ at: number; dur: number }> = ({ at, dur }) => {
  const frame = useCurrentFrame();
  const pout = ease(frame, f(dur) - 12, 12);
  return (
    <>
      {PHASES.map((p, i) => {
        const pin = ease(frame, f(p.t - at), 16);
        const fill = ease(frame, f(p.t - at) + 8, 24);
        return (
          <div key={p.n} style={{ position: "absolute", left: p.x, top: p.y, opacity: pin * (1 - pout), filter: `blur(${(1 - pin) * 10 + pout * 10}px)`, transform: `translate(${(1 - pin) * p.side * 70}px, ${floatY(frame, i * 2)}px) rotate(${p.rot}deg)` }}>
            <div style={{ ...glass, width: 390, padding: "20px 24px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ width: 52, height: 52, borderRadius: 15, background: `linear-gradient(140deg, ${p.color}, rgba(255,255,255,.18))`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 500, fontSize: 22 }}>{p.n}</div>
                  <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: ".16em", color: MUTED }}>PHASE {p.n}</div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: UP, background: "rgba(91,214,154,.12)", border: "1px solid rgba(91,214,154,.35)", borderRadius: 999, padding: "4px 12px" }}>{i + 1} of 3</div>
              </div>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: "-.02em", marginTop: 12 }}>{p.name}</div>
              <div style={{ fontSize: 22, color: MUTED, fontWeight: 600, marginTop: 2 }}>{p.sub}</div>
              <div style={{ display: "flex", gap: 6, marginTop: 16 }}>
                {[0, 1, 2].map((k) => (
                  <div key={k} style={{ flex: 1, height: 7, borderRadius: 4, background: "rgba(255,255,255,.12)", overflow: "hidden" }}>
                    <div style={{ width: `${k < i ? 100 : k === i ? fill * 100 : 0}%`, height: "100%", background: p.color }} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------- 100% satisfaction: a big dashboard card behind her, chart drawing on ----------
export const StatGlass: React.FC<{ dur: number }> = ({ dur }) => {
  const { frame, pin, style } = useEnv(dur, 0, 18);
  const n = Math.round(interpolate(frame, [4, f(1.3)], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE }));
  return (
    <div style={{ position: "absolute", left: 60, top: 330, ...style, transform: `translateY(${(1 - pin) * 40 + floatY(frame, 3)}px) scale(${0.96 + 0.04 * pin})` }}>
      <div style={{ ...glass, width: 960, height: 560, padding: "34px 40px", position: "relative", overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Bug size={60} />
            <div>
              <div style={{ fontSize: 28, fontWeight: 800 }}>Battles Insights</div>
              <div style={{ fontSize: 19, color: MUTED, fontWeight: 600 }}>Client satisfaction rate</div>
            </div>
          </div>
          <div style={{ fontSize: 20, fontWeight: 700, color: UP, background: "rgba(91,214,154,.12)", border: "1px solid rgba(91,214,154,.35)", borderRadius: 999, padding: "6px 14px" }}>● all of our clients</div>
        </div>
        <div style={{ fontSize: 128, fontWeight: 800, letterSpacing: "-.04em", marginTop: 14, lineHeight: 1 }}>{n}%</div>
        <div style={{ position: "absolute", left: 40, right: 40, bottom: 70 }}>
          <div style={{ height: 26, borderRadius: 13, background: "rgba(255,255,255,.1)", overflow: "hidden" }}>
            <div style={{ width: `${n}%`, height: "100%", borderRadius: 13, background: `linear-gradient(90deg, ${UP}, #9BEFC4)` }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 20, color: MUTED, marginTop: 12 }}>
            <span>0%</span><span>50%</span><span>100%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ---------- "We need to change the culture" vs "I need to change" ----------
export const CultureGlass: React.FC<{ at: number; dur: number }> = ({ at, dur }) => {
  const frame = useCurrentFrame();
  const pout = ease(frame, f(dur) - 12, 12);
  const a = ease(frame, f(111.5 - at), 16);
  const strike = ease(frame, f(113.2 - at), 12);
  const b = ease(frame, f(113.95 - at), 16);
  const row = (pin: number, side: number, y: number, x: number, rot: number, quote: string, tag: string, good: boolean) => (
    <div style={{ position: "absolute", left: x, top: y, opacity: pin * (1 - pout), filter: `blur(${(1 - pin) * 10 + pout * 10}px)`, transform: `translate(${(1 - pin) * side * 70}px, ${floatY(frame, x)}px) rotate(${rot}deg)` }}>
      <div style={{ ...glass, width: 390, padding: "20px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: ".16em", color: MUTED }}>{tag}</div>
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: good ? "rgba(91,214,154,.16)" : "rgba(240,113,120,.16)", color: good ? UP : DOWN, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 22 }}>{good ? "✓" : "✕"}</div>
        </div>
        <div style={{ position: "relative", fontFamily: SERIF, fontStyle: "italic", fontSize: 44, lineHeight: 1.05, marginTop: 10, color: good ? "#fff" : "rgba(255,255,255,.8)" }}>
          “{quote}”
          {!good && <div style={{ position: "absolute", left: 0, top: "52%", height: 4, width: `${strike * 100}%`, background: DOWN, borderRadius: 2 }} />}
        </div>
      </div>
    </div>
  );
  return (
    <>
      {row(a, -1, 400, 34, -3, "We need to change the culture.", "WHAT CEOs SAY", false)}
      {row(b, -1, 660, 58, 2, "I need to change, with you.", "WHAT WORKS", true)}
    </>
  );
};
