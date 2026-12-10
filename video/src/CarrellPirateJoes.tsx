// The Full Story (Drew Carrell) - editor test: "Pirate Joes" raw -> 60-90 s Short. v3, Dec 6 2026.
// Base cut (jump cuts, wide/tight crops, synced mic, cuts snapped to the quiet between words):
//   out/carrell/_work/build_base.py -> pj_base.mov.  Captions + scene/card cues: _work/make_caps.py -> src/carrell/pj_data.json.
// Render from a bundle made with --public-dir=out/carrell/_work/pub (photos, music, SFX, base live there).
// v3 (Jeff): headline hook from frame 1 + wanted poster, full-screen photo B-roll mixed with framed cards,
// blur/zoom-through transitions at 60 fps, premium cards / map / counter, SFX picked with earshot
// (whoosh-impact z+5.0, deep-whoosh z+4.6, basscrack z+2.6 for stamps), hits aligned to each sound's peak.
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadNarrow } from "@remotion/google-fonts/ArchivoNarrow";
import { loadFont as loadBask } from "@remotion/google-fonts/LibreBaskerville";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import data from "./carrell/pj_data.json";

const { fontFamily: NARROW } = loadNarrow("normal", { weights: ["700"], subsets: ["latin"] });
const { fontFamily: BASK } = loadBask("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: INTER } = loadInter("normal", { weights: ["500", "600", "800"], subsets: ["latin"] });
const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });

const FPS = 60;
export const PJ_FRAMES = Math.round(data.dur * FPS);
const YELLOW = "#FFE04A";
const RED = "#E1251B";
const PAPER = "#FAF8F3";
const INK = "#111111";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const ei = Easing.bezier(0.7, 0, 0.84, 0);
const f = (s: number) => Math.round(s * FPS);
const SHADOW = "0 2px 4px rgba(0,0,0,.18), 0 12px 28px rgba(0,0,0,.28), 0 40px 90px rgba(0,0,0,.45)";

type Card = { s: number; e: number; source: string; date: string; before: string; hl: string; after: string };
type Cap = { text: string; s: number; e: number };
type Scene = { kind: string; s: number; e: number; img?: string; pos?: string; pan?: number; stamp?: string; stampAt?: number;
  label?: string; sub?: string; credit?: string; moneyAt?: number; countAt?: number };
const CARDS = data.cards as Card[];
const CAPS = data.caps as Cap[];
const SCENES = data.scenes as Scene[];
const M = data.music as { stop: number; back: number; end: number };
const HOOK_END = SCENES[1].s; // headline holds until the first full-screen photo

// enter / exit progress for an element living from 0..dur (local seconds)
const io = (t: number, dur: number, inD = 0.45, outD = 0.3) => ({
  i: interpolate(t, [0, inD], [0, 1], { ...clamp, easing: eo }),
  o: interpolate(t, [dur - outD, dur], [0, 1], { ...clamp, easing: ei }),
});

// how much the talking-head shot sits behind an overlay (blurred + dimmed)
const BEHIND = [...CARDS, ...SCENES.filter((s) => s.kind !== "full")];
const behind = (t: number) => {
  let a = 0;
  for (const c of BEHIND) a = Math.max(a, Math.min(interpolate(t, [c.s - 0.05, c.s + 0.35], [0, 1], { ...clamp, easing: eo }), interpolate(t, [c.e - 0.3, c.e], [1, 0], { ...clamp, easing: ei })));
  return a;
};
const fullAt = (t: number) => SCENES.find((s) => s.kind === "full" && t >= s.s && t < s.e);

const Base: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const b = behind(t);
  // punch the shot forward as a full-screen photo arrives (reads as a zoom-through)
  let punch = 1;
  for (const s of SCENES.filter((x) => x.kind === "full")) {
    punch = Math.max(punch, interpolate(t, [s.s - 0.1, s.s + 0.25], [1, 1.25], clamp) * (t < s.s + 0.3 ? 1 : 0) || 1);
    punch = Math.max(punch, interpolate(t, [s.e - 0.3, s.e, s.e + 0.35], [1.18, 1.1, 1], { ...clamp, easing: eo }) * (t >= s.e - 0.3 && t < s.e + 0.35 ? 1 : 0) || 1);
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${punch})`, filter: b > 0.001 ? `blur(${b * 16}px) brightness(${1 - b * 0.5}) saturate(${1 - b * 0.3})` : undefined }}>
        <OffthreadVideo src={staticFile("carrell/pj_base.mov")} startFrom={f(data.head)} style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)", opacity: b }} />
    </AbsoluteFill>
  );
};

// ---------- hook: headline from frame 1
const Headline: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const line1 = ["HE", "SPENT", "$350,000", "AT", "TRADER", "JOE'S"];
  const out = interpolate(t, [HOOK_END - 0.25, HOOK_END], [0, 1], { ...clamp, easing: ei });
  const box = interpolate(t, [0.62, 0.95], [0, 1], { ...clamp, easing: eo });
  const lift = interpolate(t, [SCENES[0].s, SCENES[0].s + 0.45], [0, 1], { ...clamp, easing: eo });
  return (
    <AbsoluteFill style={{ alignItems: "center", top: 1190 - lift * 1070, opacity: 1 - out, filter: out > 0 ? `blur(${out * 14}px)` : undefined, transform: `translateY(${-out * 60}px)` }}>
      <div style={{ width: 960, textAlign: "center", fontFamily: ANTON, fontSize: 92, lineHeight: 1.08, color: "#fff", textShadow: "0 4px 24px rgba(0,0,0,.6)" }}>
        {line1.map((w, i) => {
          const p = interpolate(t, [0.03 + i * 0.07, 0.3 + i * 0.07], [0, 1], { ...clamp, easing: eo });
          return (
            <span key={i} style={{ display: "inline-block", margin: "0 12px", opacity: p, transform: `translateY(${(1 - p) * 50}px) scale(${0.9 + p * 0.1})`,
              filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined, color: w === "$350,000" ? YELLOW : "#fff" }}>{w}</span>
          );
        })}
        <div style={{ marginTop: 14 }}>
          <span style={{ display: "inline-block", background: RED, color: "#fff", padding: "4px 26px", fontSize: 84, textShadow: "none",
            clipPath: `inset(0 ${(1 - box) * 100}% 0 0)`, transform: `rotate(-1.5deg)`, boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}>THEN THEY BANNED HIM</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Poster: React.FC<{ s: Scene }> = ({ s }) => {
  const t = useCurrentFrame() / FPS;
  const dur = s.e - s.s;
  const land = interpolate(t, [0, 0.32], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.3)) });
  const { o } = io(t, dur, 0.3, 0.22);
  const shake = t > 0.3 && t < 0.5 ? Math.sin(t * 90) * (0.5 - t) * 22 : 0;
  const drift = interpolate(t, [0.32, dur], [1, 1.05]);
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - o }}>
      <div style={{ marginTop: 540, width: 670, background: PAPER, padding: "26px 34px 30px", boxShadow: SHADOW, textAlign: "center",
        transform: `translateY(${shake}px) rotate(${-8 + land * 6}deg) scale(${(1.6 - land * 0.6) * drift})`, filter: land < 0.9 ? `blur(${(1 - land) * 18}px)` : undefined,
        opacity: Math.min(1, land * 3) }}>
        <div style={{ fontFamily: ANTON, fontSize: 118, lineHeight: 1, color: INK, letterSpacing: 8 }}>WANTED</div>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 9, color: "#666", margin: "8px 0 18px" }}>BY TRADER JOE'S</div>
        <div style={{ width: "100%", height: 520, overflow: "hidden", border: `5px solid ${INK}` }}>
          <Img src={staticFile("carrell/dailyhive_pirate.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "24% 30%", filter: "grayscale(.4) contrast(1.08)" }} />
        </div>
        <div style={{ fontFamily: ANTON, fontSize: 52, lineHeight: 1.1, color: INK, marginTop: 18 }}>FOR BUYING <span style={{ color: RED }}>TOO MUCH</span></div>
      </div>
      <Credit text="Photo via Daily Hive" />
    </AbsoluteFill>
  );
};

// ---------- shared bits
const Credit: React.FC<{ text?: string }> = ({ text }) =>
  text ? <div style={{ position: "absolute", left: 44, bottom: 110, fontFamily: INTER, fontWeight: 500, fontSize: 20, color: "rgba(255,255,255,.72)", textShadow: "0 1px 4px #000" }}>{text}</div> : null;

const Stamp: React.FC<{ text: string; t: number; top?: number }> = ({ text, t, top = 760 }) => {
  if (t < 0) return null;
  const k = interpolate(t, [0, 0.14], [2.6, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
  const flash = interpolate(t, [0.12, 0.3], [0.5, 0], clamp);
  return (
    <>
      <AbsoluteFill style={{ background: "#fff", opacity: t > 0.12 ? flash : 0 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", opacity: interpolate(t, [0, 0.05], [0, 1], clamp) }}>
        <div style={{ display: "inline-block", transform: `rotate(-10deg) scale(${k})`, border: `12px solid ${RED}`, borderRadius: 22, padding: 8, background: "rgba(255,255,255,.08)",
          filter: "drop-shadow(0 8px 24px rgba(0,0,0,.45))", mixBlendMode: "normal" }}>
          <div style={{ border: `5px solid ${RED}`, borderRadius: 12, padding: "0 46px", fontFamily: ANTON, fontSize: 200, lineHeight: 1.12, color: RED, letterSpacing: 10 }}>{text}</div>
        </div>
      </div>
    </>
  );
};

// ---------- full-screen photo with blur/zoom-through in and out
const Full: React.FC<{ s: Scene }> = ({ s }) => {
  const t = useCurrentFrame() / FPS;
  const dur = s.e - s.s;
  const { i, o } = io(t, dur, 0.4, 0.3);
  const kb = interpolate(t, [0, dur], [1.1, 1.2]);
  const scale = kb + (1 - i) * 0.35 + o * 0.12;
  const blur = (1 - i) * 26 + o * 22;
  const posY = s.pan ? interpolate(t, [0, dur], [20, 55]) : null;
  const st = s.stampAt != null ? t - (s.stampAt - s.s) : -1;
  const shake = st > 0.12 && st < 0.4 ? Math.sin(st * 95) * (0.4 - st) * 40 : 0;
  return (
    <AbsoluteFill style={{ opacity: Math.min(interpolate(t, [0, 0.12], [0, 1], clamp), 1 - interpolate(t, [dur - 0.18, dur], [0, 1], clamp)), overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${shake * 0.6}px, ${shake}px) scale(${scale})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
        <Img src={staticFile(s.img!)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: posY != null ? `50% ${posY}%` : s.pos }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.25) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,.6) 100%)" }} />
      {s.stamp ? <Stamp text={s.stamp} t={st} /> : null}
      <Credit text={s.credit} />
    </AbsoluteFill>
  );
};

// ---------- framed photo card
const Photo: React.FC<{ s: Scene }> = ({ s }) => {
  const t = useCurrentFrame() / FPS;
  const dur = s.e - s.s;
  const { i, o } = io(t, dur);
  const z = interpolate(t, [0, dur], [1.02, 1.12]);
  const lab = interpolate(t, [0.3, 0.7], [0, 1], { ...clamp, easing: eo });
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - o }}>
      <div style={{ marginTop: 140, width: 930, background: "#fff", padding: 16, borderRadius: 14, boxShadow: SHADOW,
        transform: `translateY(${(1 - i) * 140 - o * 50}px) rotate(${(1 - i) * 4 - 1}deg) scale(${0.88 + i * 0.12 - o * 0.04})`,
        filter: i < 0.98 || o > 0 ? `blur(${(1 - i) * 16 + o * 12}px)` : undefined }}>
        <div style={{ position: "relative", width: "100%", height: 1160, overflow: "hidden", borderRadius: 6 }}>
          <Img src={staticFile(s.img!)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: s.pos, transform: `scale(${z})` }} />
          {s.label ? (
            <div style={{ position: "absolute", left: 34, bottom: 38, opacity: lab, transform: `translateX(${(1 - lab) * -50}px)` }}>
              <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 6, color: "#fff", marginBottom: 8, textShadow: "0 2px 8px #000" }}>THE MAN IN THE PHOTO</div>
              <div style={{ fontFamily: ANTON, fontSize: 96, lineHeight: 1.05, color: INK, background: YELLOW, padding: "0 22px", display: "inline-block", clipPath: `inset(0 ${(1 - lab) * 100}% 0 0)` }}>{s.label?.toUpperCase()}</div>
              <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 30, color: "#fff", marginTop: 10, textShadow: "0 2px 8px #000" }}>{s.sub}</div>
            </div>
          ) : null}
        </div>
        {s.credit ? <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 18, color: "#888", marginTop: 10 }}>{s.credit}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

// ---------- paper card shell (source quotes, counter)
const Paper: React.FC<{ t: number; dur: number; children: React.ReactNode; dark?: boolean; top?: number }> = ({ t, dur, children, dark, top = -190 }) => {
  const { i, o } = io(t, dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: 1 - o }}>
      <div style={{ width: 930, background: dark ? "#0E1820" : PAPER, borderRadius: 26, padding: "46px 56px 54px", marginTop: top, boxShadow: SHADOW, overflow: "hidden", position: "relative",
        transform: `translateY(${(1 - i) * 150 - o * 50}px) rotate(${(1 - i) * -3.5}deg) scale(${0.88 + i * 0.12 - o * 0.04})`,
        filter: i < 0.98 || o > 0 ? `blur(${(1 - i) * 16 + o * 12}px)` : undefined }}>
        <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 8, background: YELLOW }} />
        {children}
      </div>
    </AbsoluteFill>
  );
};

const Source: React.FC<{ a: string; b: string; dark?: boolean }> = ({ a, b, dark }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: INTER, marginBottom: 30, paddingBottom: 18, borderBottom: `2px solid ${dark ? "rgba(255,255,255,.18)" : "rgba(0,0,0,.14)"}` }}>
    <span style={{ fontWeight: 800, fontSize: 21, letterSpacing: 4, color: dark ? "#fff" : INK, background: dark ? "rgba(255,255,255,.1)" : "rgba(0,0,0,.06)", padding: "6px 14px", borderRadius: 8 }}>{a.toUpperCase()}</span>
    <span style={{ fontWeight: 500, fontSize: 22, color: dark ? "rgba(255,255,255,.6)" : "#8a8a8a" }}>{b}</span>
  </div>
);

const SourceCard: React.FC<{ c: Card }> = ({ c }) => {
  const t = useCurrentFrame() / FPS;
  const dur = c.e - c.s;
  const hl = c.hl.split(" ");
  const sweep = interpolate(t, [0.45, 0.45 + Math.min(1.0, 0.1 * hl.length + 0.35)], [0, hl.length], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return (
    <Paper t={t} dur={dur}>
      <Source a={c.source} b={c.date} />
      <div style={{ fontFamily: BASK, fontSize: 48, lineHeight: 1.55, color: "#1a1a1a" }}>
        {c.before}{c.before ? " " : ""}
        {hl.map((w, i) => (
          <span key={i} style={{ backgroundImage: `linear-gradient(100deg, ${YELLOW}, #FFD21F)`, backgroundRepeat: "no-repeat", borderRadius: 4,
            backgroundSize: `${Math.max(0, Math.min(1, sweep - i)) * 100}% 78%`, backgroundPosition: "0 65%" }}>{w}{i < hl.length - 1 ? " " : ""}</span>
        ))}
        {c.after ? " " : ""}{c.after}
      </div>
    </Paper>
  );
};

// ---------- route map, full screen (dark, glowing), zooms through like the full-screen photos
const Route: React.FC<{ s: Scene }> = ({ s }) => {
  const t = useCurrentFrame() / FPS;
  const dur = s.e - s.s;
  const { i, o } = io(t, dur, 0.4, 0.3);
  const draw = interpolate(t, [0.5, 2.2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const money = interpolate(t, [s.moneyAt! - s.s, s.moneyAt! - s.s + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.7)) });
  const pulse = (t * 1.4) % 1;
  const A = { x: 330, y: 505 }, C = { x: 620, y: 800 }, B = { x: 690, y: 1225 };
  const q = (u: number) => ({ x: (1 - u) ** 2 * A.x + 2 * (1 - u) * u * C.x + u * u * B.x, y: (1 - u) ** 2 * A.y + 2 * (1 - u) * u * C.y + u * u * B.y });
  const P = q(draw);
  const LEN = 900;
  const cam = interpolate(t, [0, dur], [1.0, 1.06]);
  const scale = cam + (1 - i) * 0.3 + o * 0.1;
  const blur = (1 - i) * 24 + o * 20;
  return (
    <AbsoluteFill style={{ opacity: Math.min(interpolate(t, [0, 0.12], [0, 1], clamp), 1 - interpolate(t, [dur - 0.18, dur], [0, 1], clamp)), overflow: "hidden", backgroundColor: "#0A131A" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined }}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <defs>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <pattern id="grid" width="54" height="54" patternUnits="userSpaceOnUse"><path d="M54 0H0V54" fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="1.2" /></pattern>
            <radialGradient id="vig" cx="50%" cy="45%" r="70%"><stop offset="60%" stopColor="#000" stopOpacity="0" /><stop offset="100%" stopColor="#000" stopOpacity=".6" /></radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="#0A131A" />
          <g transform="translate(0,260) scale(1.32,1.63)">
            <path d="M150 -200 L818 -200 L818 1100 L470 1100 L470 900 L430 640 L455 560 L400 500 L420 430 L370 380 L330 300 L250 250 L170 200 L130 120 Z" fill="#16242E" />
          </g>
          <rect width={1080} height={1920} fill="url(#grid)" />
          <line x1={0} y1={847} x2={1080} y2={847} stroke="rgba(255,255,255,.35)" strokeWidth={3} strokeDasharray="16 12" />
          <text x={1040} y={822} textAnchor="end" fontFamily={INTER} fontWeight={800} fontSize={26} letterSpacing={6} fill="rgba(255,255,255,.5)">CANADA</text>
          <text x={1040} y={886} textAnchor="end" fontFamily={INTER} fontWeight={800} fontSize={26} letterSpacing={6} fill="rgba(255,255,255,.5)">USA</text>
          <path d={`M${A.x} ${A.y} Q${C.x} ${C.y} ${B.x} ${B.y}`} fill="none" stroke={YELLOW} strokeWidth={12} strokeLinecap="round" filter="url(#glow)"
            strokeDasharray={LEN} strokeDashoffset={LEN * (1 - draw)} />
          {[A, B].map((p, k) => (
            <g key={k} opacity={k === 1 ? interpolate(draw, [0.9, 1], [0.35, 1], clamp) : 1}>
              <circle cx={p.x} cy={p.y} r={18 + pulse * 40} fill="none" stroke={YELLOW} strokeWidth={4} opacity={1 - pulse} />
              <circle cx={p.x} cy={p.y} r={17} fill="#fff" />
            </g>
          ))}
          <text x={A.x - 40} y={A.y - 44} fontFamily={ANTON} fontSize={78} fill="#fff" letterSpacing={3}>VANCOUVER</text>
          <text x={B.x - 520} y={B.y + 100} fontFamily={ANTON} fontSize={78} fill="#fff" letterSpacing={3}>BELLINGHAM, WA</text>
          <g transform={`translate(${P.x - 46},${P.y - 34})`} opacity={draw > 0.02 ? 1 : 0}>
            <rect width={92} height={54} rx={11} fill="#fff" /><rect x={60} y={9} width={24} height={19} rx={4} fill="#0A131A" />
            <circle cx={22} cy={56} r={10} fill="#fff" stroke="#0A131A" strokeWidth={4} /><circle cx={70} cy={56} r={10} fill="#fff" stroke="#0A131A" strokeWidth={4} />
          </g>
          <rect width={1080} height={1920} fill="url(#vig)" />
        </svg>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 170, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, fontFamily: INTER,
        opacity: i, transform: `translateY(${(1 - i) * -30}px)` }}>
        <span style={{ fontWeight: 800, fontSize: 26, letterSpacing: 6, color: INK, background: YELLOW, padding: "8px 18px", borderRadius: 8 }}>EVERY WEEK</span>
        <span style={{ fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,.75)" }}>one round trip across the border</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1420, display: "flex", alignItems: "baseline", justifyContent: "center", gap: 18,
        transform: `scale(${0.6 + money * 0.4})`, opacity: money }}>
        <span style={{ fontFamily: ANTON, fontSize: 110, background: YELLOW, color: INK, padding: "0 26px", borderRadius: 10, boxShadow: "0 12px 40px rgba(0,0,0,.5)" }}>$4,000–$5,000</span>
        <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 34, color: "rgba(255,255,255,.85)" }}>every trip</span>
      </div>
    </AbsoluteFill>
  );
};

// ---------- $350,000 counter
const Counter: React.FC<{ s: Scene }> = ({ s }) => {
  const t = useCurrentFrame() / FPS;
  const dur = s.e - s.s;
  const n = interpolate(t, [s.countAt! - s.s - 0.7, s.countAt! - s.s + 0.6], [0, 350000], { ...clamp, easing: Easing.out(Easing.cubic) });
  const done = interpolate(t, [s.countAt! - s.s + 0.6, s.countAt! - s.s + 0.95], [0, 1], { ...clamp, easing: eo });
  return (
    <Paper t={t} dur={dur}>
      <Source a="Freakonomics" b="Aug. 2013" />
      <div style={{ textAlign: "center", fontFamily: ANTON, fontSize: 190, lineHeight: 1.08, color: INK, fontVariantNumeric: "tabular-nums", position: "relative" }}>
        <span style={{ backgroundImage: `linear-gradient(100deg, ${YELLOW}, #FFD21F)`, backgroundRepeat: "no-repeat", backgroundSize: `${done * 100}% 80%`, backgroundPosition: "0 60%", padding: "0 20px", borderRadius: 8 }}>
          ${Math.round(n / 1000) === 0 ? "0" : (Math.round(n / 1000) * 1000).toLocaleString("en-US")}
        </span>
      </div>
      <div style={{ fontFamily: BASK, fontSize: 44, color: "#1a1a1a", textAlign: "center", marginTop: 14 }}>spent on Trader Joe’s items</div>
    </Paper>
  );
};

// ---------- captions (their style), dropped below overlays, heavier shadow on photos
const Captions: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cap = CAPS.find((c) => t >= c.s && t < c.e);
  if (!cap) return null;
  const y = t < HOOK_END ? 1660 : interpolate(behind(t), [0, 1], [1130, 1660]);
  const pop = interpolate(t, [cap.s, cap.s + 0.1], [0.9, 1], { ...clamp, easing: eo });
  const heavy = !!fullAt(t);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center" }}>
      <span style={{ display: "inline-block", transform: `scale(${pop})`, fontFamily: NARROW, fontWeight: 700, fontSize: 64, color: "#fff",
        textShadow: heavy ? "0 3px 14px rgba(0,0,0,.95), 0 0 4px #000" : "0 3px 10px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.9)" }}>{cap.text}</span>
    </div>
  );
};

// ---------- sound: music bed that stops dead on the punchline; every SFX placed so its peak lands on the visual hit
const Sound: React.FC = () => {
  const BED = 0.08;
  const vol = (fr: number) => {
    const t = fr / FPS;
    if (t >= M.stop && t < M.back) return 0;
    const back = t >= M.back ? interpolate(t, [M.back, M.back + 0.35], [0, 1], clamp) : 1;
    return BED * back * interpolate(t, [0, 0.4], [0.4, 1], clamp) * interpolate(t, [M.end - 0.2, M.end + 2], [1, 0], clamp);
  };
  const S = { whooshHit: { src: "sfx/mixkit-ave/whoosh-impact.wav", pk: 0.94 }, whoosh: { src: "sfx/trending-sfx/06-deep-whoosh.wav", pk: 0.16 },
    stamp: { src: "sfx/cine-sfx/04-basscrack.wav", pk: 0.12 }, counter: { src: "sfx/premium-sfx/02-game-counter.wav", pk: 0.86 },
    pop: { src: "sfx/mixkit-ave/soft-pop.wav", pk: 0.02 }, draw: { src: "sfx/saas-ui-sfx/10-zoom-3.wav", pk: 0.3 } };
  const fx: { at: number; s: { src: string; pk: number }; v: number }[] = [];
  fx.push({ at: 0.75, s: S.pop, v: 0.22 }); // THEN THEY BANNED HIM box (soft)
  for (const s of SCENES) {
    if (s.kind === "poster") { /* no whoosh on the hook (Jeff: too loud) */ }
    else if (s.kind === "full" || s.kind === "route") fx.push({ at: s.s + 0.12, s: S.whoosh, v: 0.45 });
    else fx.push({ at: s.s + 0.12, s: S.whoosh, v: 0.3 });
    if (s.stampAt != null) fx.push({ at: s.stampAt + 0.14, s: S.stamp, v: 0.55 });
    if (s.kind === "route") fx.push({ at: s.s + 0.8, s: S.draw, v: 0.2 }, { at: s.moneyAt! + 0.05, s: S.pop, v: 0.35 });
    if (s.kind === "counter") fx.push({ at: s.countAt! + 0.6, s: S.counter, v: 0.3 });
  }
  for (const c of CARDS) fx.push({ at: c.s + 0.12, s: S.whoosh, v: 0.28 });
  return (
    <>
      <Audio src={staticFile("carrell/music/mk-1039.mp3")} volume={vol} />
      {fx.map((x, i) => {
        const start = x.at - x.s.pk;
        return (
          <Sequence key={i} from={Math.max(0, f(start))} durationInFrames={f(3.6)}>
            <Audio src={staticFile(x.s.src)} volume={x.v} startFrom={start < 0 ? f(-start) : 0} />
          </Sequence>
        );
      })}
    </>
  );
};

export const CarrellPirateJoes: React.FC = () => (
  <AbsoluteFill>
    <Base />
    {SCENES.map((s, i) => (
      <Sequence key={"s" + i} from={f(s.s)} durationInFrames={Math.max(1, f(s.e - s.s))}>
        {s.kind === "poster" ? <Poster s={s} /> : s.kind === "full" ? <Full s={s} /> : s.kind === "photo" ? <Photo s={s} /> : s.kind === "route" ? <Route s={s} /> : <Counter s={s} />}
      </Sequence>
    ))}
    {CARDS.map((c, i) => (
      <Sequence key={"c" + i} from={f(c.s)} durationInFrames={f(c.e - c.s)}><SourceCard c={c} /></Sequence>
    ))}
    <Sequence from={0} durationInFrames={f(HOOK_END)}><Headline /></Sequence>
    <Captions />
    <Sound />
  </AbsoluteFill>
);

export const CarrellPirateJoesComposition: React.FC = () => (
  <Composition id="CarrellPirateJoes" component={CarrellPirateJoes} durationInFrames={PJ_FRAMES} fps={FPS} width={1080} height={1920} />
);
