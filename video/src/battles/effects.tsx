// Effects from the reel-effects library (.claude/skills/reel-effects) used in the Battles reel:
// 01 headline wall (torn newspaper clippings + highlighter), 06 digital zoom overlay (REC, timecode,
// corner brackets; the zoom itself is in BattlesReel's Head) and 16 comment bubble.
import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadDMSerif } from "@remotion/google-fonts/DMSerifDisplay";
import { loadFont as loadMono } from "@remotion/google-fonts/DMMono";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

const { fontFamily: NEWS } = loadDMSerif();
const { fontFamily: MONO } = loadMono("normal", { weights: ["400", "500"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "700", "800"], subsets: ["latin"] });

const FPS = 30;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
const ease = (frame: number, from: number, len: number) =>
  interpolate(frame, [from, from + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

// Deterministic torn edge: a jagged polygon around a w x h card.
const torn = (seed: number, teeth = 26) => {
  const r = (i: number) => {
    const x = Math.sin(seed * 999 + i * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const pts: string[] = [];
  for (let i = 0; i <= teeth; i++) pts.push(`${(i / teeth) * 100}% ${r(i) * 3.2}%`);
  for (let i = 0; i <= teeth; i++) pts.push(`${100 - (i / teeth) * 100}% ${100 - r(i + 50) * 3.2}%`);
  return `polygon(${pts.join(",")})`;
};

type Clip = { at: number; x: number; y: number; w: number; rot: number; from: number; kicker: string; title: string; hl?: string; size: number; seed: number };
const CLIPS: Clip[] = [
  { at: 0.0, x: 24, y: 330, w: 340, rot: -7, from: -1, kicker: "YEAR 1", title: "A bold new brand", size: 40, seed: 1 },
  { at: 0.9, x: 716, y: 360, w: 330, rot: 6, from: 1, kicker: "YEAR 4", title: "Rebranded. Again.", size: 40, seed: 2 },
  { at: 2.0, x: 20, y: 640, w: 380, rot: -3, from: -1, kicker: "EVERY 3–5 YEARS", title: "New logo.", hl: "Same leaders.", size: 62, seed: 3 },
];

export const HeadlineWall: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const out = ease(frame, Math.round(dur * FPS) - 10, 10);
  return (
    <>
      {CLIPS.map((c) => {
        const st = Math.round(c.at * FPS);
        const p = ease(frame, st, 14);
        const hl = ease(frame, st + 12, 14);
        const motionBlur = (1 - p) * 14;
        return (
          <div
            key={c.seed}
            style={{
              position: "absolute", left: c.x, top: c.y, width: c.w,
              opacity: Math.min(1, p * 3) * (1 - out),
              transform: `translateX(${(1 - p) * c.from * 900}px) rotate(${c.rot + (1 - p) * c.from * 14}deg) scale(${1 - out * 0.06})`,
              filter: `blur(${motionBlur + out * 8}px) drop-shadow(0 14px 22px rgba(0,0,0,.35))`,
            }}
          >
            <div style={{ background: "#F2EDE1", clipPath: torn(c.seed), padding: c.size > 60 ? "34px 40px 30px" : "26px 28px 24px", backgroundImage: "radial-gradient(rgba(0,0,0,.035) 1px, transparent 1px)", backgroundSize: "6px 6px" }}>
              <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: ".18em", color: "#6B6457", borderBottom: "2px solid #1A1A1A", paddingBottom: 8, marginBottom: 12 }}>{c.kicker}</div>
              <div style={{ fontFamily: NEWS, fontSize: c.size, lineHeight: 1.02, color: "#151515" }}>
                {c.title}
                {c.hl && (
                  <>
                    {" "}
                    <span style={{ position: "relative", display: "inline-block" }}>
                      <span style={{ position: "absolute", left: -8, right: -8, top: "18%", bottom: "6%", background: "#F2D58C", transform: `scaleX(${hl}) skewX(-6deg)`, transformOrigin: "left center", zIndex: 0 }} />
                      <span style={{ position: "relative", zIndex: 1 }}>{c.hl}</span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

// Viewfinder overlay for the digital zoom: corner brackets around the face, REC dot, timecode.
export const ViewfinderOverlay: React.FC<{ dur: number; tcStart: number }> = ({ dur, tcStart }) => {
  const frame = useCurrentFrame();
  const p = ease(frame, 0, 8) * (1 - ease(frame, Math.round(dur * FPS) - 8, 8));
  const t = tcStart + frame / FPS;
  const tc = `00:${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}:${String(Math.floor((t % 1) * 30)).padStart(2, "0")}`;
  const box = { l: 250, t: 300, r: 830, b: 900 };
  const L = 70;
  const corner = (x: number, y: number, sx: number, sy: number) => (
    <div style={{ position: "absolute", left: x - (sx < 0 ? L : 0), top: y - (sy < 0 ? L : 0), width: L, height: L, borderLeft: sx > 0 ? "6px solid #fff" : undefined, borderRight: sx < 0 ? "6px solid #fff" : undefined, borderTop: sy > 0 ? "6px solid #fff" : undefined, borderBottom: sy < 0 ? "6px solid #fff" : undefined }} />
  );
  const inset = (1 - p) * 40;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: p }}>
      {corner(box.l - inset, box.t - inset, 1, 1)}
      {corner(box.r + inset, box.t - inset, -1, 1)}
      {corner(box.l - inset, box.b + inset, 1, -1)}
      {corner(box.r + inset, box.b + inset, -1, -1)}
      <div style={{ position: "absolute", left: box.l, top: box.t - 64, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 500, fontSize: 30, color: "#fff", letterSpacing: ".1em", textShadow: "0 2px 8px rgba(0,0,0,.6)" }}>
        <span style={{ width: 20, height: 20, borderRadius: "50%", background: "#E5484D", opacity: Math.floor(frame / 12) % 2 ? 0.25 : 1 }} />
        REC
      </div>
      <div style={{ position: "absolute", left: box.r - 260, top: box.b + 22, width: 260, textAlign: "right", fontFamily: MONO, fontSize: 28, color: "#fff", letterSpacing: ".06em", textShadow: "0 2px 8px rgba(0,0,0,.6)" }}>{tc}</div>
    </div>
  );
};

// Comment bubble: a viewer comment springs in, a heart pops on it, then the brand's reply.
export const CommentBubble: React.FC<{ dur: number }> = ({ dur }) => {
  const frame = useCurrentFrame();
  const a = spring({ frame, fps: FPS, config: { damping: 15 } });
  const b = spring({ frame: frame - 26, fps: FPS, config: { damping: 15 } });
  const heart = spring({ frame: frame - 14, fps: FPS, config: { damping: 8, stiffness: 180 } });
  const out = ease(frame, Math.round(dur * FPS) - 10, 10);
  const card: React.CSSProperties = { display: "flex", gap: 16, alignItems: "flex-start", background: "rgba(255,255,255,.97)", borderRadius: 26, padding: "18px 24px 18px 18px", boxShadow: "0 14px 34px rgba(0,0,0,.3)" };
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 980, opacity: 1 - out, filter: `blur(${out * 8}px)`, transform: `translateY(${out * -20}px)` }}>
      <div style={{ ...card, width: 720, opacity: a, transform: `translateY(${(1 - a) * 40}px) scale(${0.92 + 0.08 * a})`, transformOrigin: "left bottom", position: "relative" }}>
        <div style={{ width: 62, height: 62, borderRadius: "50%", background: "linear-gradient(135deg,#BE7B8E,#4C5D81)", color: "#fff", fontFamily: INTER, fontWeight: 800, fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>JR</div>
        <div>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 24, color: "#14171F" }}>jordan.ops <span style={{ color: "#8A8F99", fontWeight: 600 }}>· 2m</span></div>
          <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 30, color: "#14171F", marginTop: 4 }}>How do you get a CEO to go first?</div>
        </div>
        <div style={{ position: "absolute", right: -14, bottom: -14, width: 54, height: 54, borderRadius: "50%", background: "#E5484D", color: "#fff", fontSize: 28, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${Math.max(0, heart)})`, boxShadow: "0 6px 14px rgba(0,0,0,.25)" }}>♥</div>
      </div>
      <div style={{ marginLeft: 48, width: 4, height: 26, background: "rgba(255,255,255,.8)", opacity: b }} />
      <div style={{ ...card, width: 680, marginLeft: 60, opacity: b, transform: `translateY(${(1 - b) * 40}px) scale(${0.92 + 0.08 * b})`, transformOrigin: "left top" }}>
        <div style={{ width: 62, height: 62, borderRadius: "50%", background: "#F7F3EA", border: "2px solid #4C5D81", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center" }}>
          <Img src={staticFile("battles/logo-battles-bug-bp-x.png")} style={{ height: 40, marginLeft: 6, objectFit: "cover", objectPosition: "left", width: 44 }} />
        </div>
        <div>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 24, color: "#14171F" }}>Battles Insights <span style={{ color: "#4C5D81" }}>· Author</span></div>
          <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 30, color: "#14171F", marginTop: 4 }}>Great question. Check your inbox ✉</div>
        </div>
      </div>
    </div>
  );
};
