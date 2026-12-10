// Durag and the Deertag - Ep 334 (Skankfest 2026) - "I do faucets". Free sample clip, v2 design (Nov 26).
// Look follows the show's own thumbnails: orange #FF9041 + royal blue, Rubik Black with a thick blue outline,
// distressed "DURAG" rows (Rubik Dirt) on the end card. Kinetic hero words above the heads (Braiden "money" /
// Fat Cow style), word-pop captions under the faces. Uncut audio: source 15.28 s -> 58.75 s of faucets_src.mp4.
// Music: "Never Going Broke" by Arulo (Mixkit Stock Music Free License), from 8.0 s, ducked under talk,
// stopped dead before "I do faucets" and before "open the vault". SFX: Mixkit money bag drop (1989),
// clinking coins (1993), house packs (no typography-sfx: that is Dork Forest's own sound).
import React from "react";
import { AbsoluteFill, Audio, Composition, Img, Still, Easing, OffthreadVideo, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Rubik";
import { loadFont as loadDirt } from "@remotion/google-fonts/RubikDirt";
import { loadFont as loadOps } from "@remotion/google-fonts/BlackOpsOne";
import capsData from "./durag/faucets_caps.json";

const { fontFamily: RUBIK } = loadFont("normal", { weights: ["700", "800", "900"], subsets: ["latin"] });
const { fontFamily: DIRT } = loadDirt("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: OPS } = loadOps("normal", { weights: ["400"], subsets: ["latin"] });

const FPS = 60;
const SRC_IN = 15.28;
const TALK_END = 43.47; // last laugh fades out by here (next word in the source is at 43.92)
const END = TALK_END + 3.0;
export const DURAG_FAUCETS_FRAMES = Math.round(END * FPS);

const ORANGE = "#FF9041";
const BLUE = "#1F4FA8";
const NAVY = "#0F2A5C";
const CREAM = "#FFF6EC";
const SRC = staticFile("durag/faucets_src.mp4");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const f = (s: number) => Math.round(s * FPS);

// ---------- footage ----------
// Source is 1920x1080 with letterbox bars: picture rows 34..1046 (1012 tall). A 9:16 window is 569 px wide.
const S = 1920 / 1012;
type Shot = { from: number; to: number; kind: "v" | "w"; cx?: number; push?: number };
const SHOTS: Shot[] = [
  { from: 0, to: 2.62, kind: "v", cx: 1000 }, // green cap asks (cam A)
  { from: 2.62, to: 12.9, kind: "v", cx: 1585 }, // colour-block jacket answers
  { from: 12.9, to: 15.72, kind: "w" }, // laugh, group (cam A)
  { from: 15.72, to: 18.24, kind: "v", cx: 1585 }, // "a little bit more than that"
  { from: 18.24, to: 19.25, kind: "v", cx: 680 }, // Sam: "he was in the IDF" (cam A)
  { from: 19.25, to: 20.5, kind: "v", cx: 1165 }, // show's own cut to cam B: "I do faucets"
  { from: 20.5, to: 24.2, kind: "w" }, // the big laugh, all five
  { from: 24.2, to: 32.95, kind: "v", cx: 1165 }, // Sam laughing -> "wouldn't take any of this money"
  { from: 32.95, to: 36.72, kind: "v", cx: 1290 }, // green cap + Sam two-shot: "$1,300 tax-free?"
  { from: 36.72, to: 41.5, kind: "v", cx: 1165 }, // Sam: "open the vault"
  { from: 41.5, to: END, kind: "w" }, // final laugh, then under the end card
];

const Window: React.FC<{ cx: number; startFrame: number; push: number; blur?: number }> = ({ cx, startFrame, push, blur }) => {
  const x0 = Math.min(Math.max(cx - 569 / 2, 0), 1920 - 569);
  return (
    <AbsoluteFill style={{ overflow: "hidden", transform: `scale(${push})`, filter: blur ? `blur(${blur}px) brightness(0.45)` : undefined }}>
      <OffthreadVideo src={SRC} startFrom={startFrame} muted style={{ position: "absolute", width: 1920 * S, height: 1080 * S, left: -x0 * S, top: -34 * S, maxWidth: "none" }} />
    </AbsoluteFill>
  );
};

const ShotView: React.FC<{ shot: Shot }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const len = (shot.to - shot.from) * FPS;
  const startFrame = f(SRC_IN + shot.from);
  const push = interpolate(frame, [0, len], [1.0, 1.035], clamp); // slow, calm push-in
  if (shot.kind === "v") return <Window cx={shot.cx!} startFrame={startFrame} push={push} />;
  const fw = 1080, fh = 1012 * (1080 / 1920);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Window cx={960} startFrame={startFrame} push={1.15} blur={26} />
      <div style={{ position: "absolute", left: 0, top: 560, width: fw, height: fh, overflow: "hidden", transform: `scale(${push})`, boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
        <OffthreadVideo src={SRC} startFrom={startFrame} muted style={{ position: "absolute", width: 1080, height: 607.5, top: -34 * (1080 / 1920), left: 0 }} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- type helpers ----------
const outline = (w: number, c = NAVY): React.CSSProperties => ({ WebkitTextStroke: `${w}px ${c}`, paintOrder: "stroke fill" });
const pop = (frame: number, at: number, fps: number, damping = 11) => spring({ frame: frame - f(at), fps, config: { damping, stiffness: 190, mass: 0.7 } });

// A giant word that slams in (scale + blur + small tilt) and leaves with a quick shrink.
const Slam: React.FC<{ at: number; out: number; size: number; color?: string; stroke?: string; children: React.ReactNode; tilt?: number; style?: React.CSSProperties }> = ({ at, out, size, color = ORANGE, stroke = NAVY, children, tilt = -3, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = pop(frame, at, fps, 10);
  const o = interpolate(frame, [f(out) - 8, f(out)], [1, 0], clamp);
  const sc = interpolate(p, [0, 1], [1.35, 1]) * interpolate(frame, [f(out) - 8, f(out)], [1, 0.7], clamp);
  const blur = interpolate(frame, [f(at), f(at) + 5], [6, 0], clamp);
  if (frame < f(at) || frame > f(out)) return null;
  return (
    <div style={{ fontFamily: RUBIK, fontWeight: 900, fontSize: size, lineHeight: 0.92, color, letterSpacing: -2, textAlign: "center", ...outline(size * 0.075, stroke),
      textShadow: `0 ${size * 0.06}px 0 ${stroke}`, transform: `scale(${sc}) rotate(${tilt * (1 - p) + tilt * 0.4}deg)`, opacity: Math.min(p * 3, 1) * o, filter: `blur(${blur}px)`, ...style }}>
      {children}
    </div>
  );
};
// Small white lead-in line (Braiden "worst at" / Fat Cow "the skin")
const Lead: React.FC<{ at: number; out: number; children: React.ReactNode; size?: number }> = ({ at, out, children, size = 60 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [f(at), f(at) + 14], [0, 1], { ...clamp, easing: eo });
  const o = interpolate(frame, [f(out) - 8, f(out)], [1, 0], clamp);
  const on = frame >= f(at) && frame <= f(out); // stays in the layout when hidden, so the big word under it never jumps
  return <div style={{ visibility: on ? "visible" : "hidden", fontFamily: RUBIK, fontWeight: 800, fontSize: size, color: CREAM, textAlign: "center", ...outline(10), transform: `translateY(${(1 - p) * 30}px)`, opacity: p * o }}>{children}</div>;
};
const Stack: React.FC<{ top: number; children: React.ReactNode }> = ({ top, children }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>{children}</div>
);
// Marker strike drawn across a word
const Strike: React.FC<{ at: number; out: number; top: number; width: number; color?: string }> = ({ at, out, top, width, color = "#E8322B" }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [f(at), f(at) + 9], [0, 1], { ...clamp, easing: eo });
  if (frame < f(at) || frame > f(out)) return null;
  const o = interpolate(frame, [f(out) - 8, f(out)], [1, 0], clamp);
  return (
    <svg style={{ position: "absolute", left: (1080 - width) / 2, top, opacity: o }} width={width} height={80} viewBox={`0 0 ${width} 80`}>
      <path d={`M 10 52 C ${width * 0.3} 30, ${width * 0.6} 44, ${width - 10} 24`} stroke={color} strokeWidth={22} strokeLinecap="round" fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </svg>
  );
};

// ---------- props (small designed cards) ----------
const PriceTag: React.FC<{ at: number; out: number; x: number; y: number; label: string }> = ({ at, out, x, y, label }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(at) || frame > f(out)) return null;
  const p = pop(frame, at, fps, 8);
  const swing = Math.sin((frame - f(at)) / 9) * 9 * Math.exp(-(frame - f(at)) / 70);
  const o = interpolate(frame, [f(out) - 8, f(out)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, transformOrigin: "50% 0%", transform: `scale(${p}) rotate(${12 + swing}deg)`, opacity: o }}>
      <svg width={190} height={250} viewBox="0 0 190 250">
        <path d="M95 0 C 80 10, 70 25, 95 40" stroke={CREAM} strokeWidth={5} fill="none" />
        <path d="M35 60 L95 35 L155 60 L155 235 Q155 245 145 245 L45 245 Q35 245 35 235 Z" fill={CREAM} stroke={NAVY} strokeWidth={8} />
        <circle cx={95} cy={62} r={11} fill={NAVY} />
        <text x={95} y={165} textAnchor="middle" fontFamily={RUBIK} fontWeight={900} fontSize={label.length > 2 ? 44 : 64} fill={BLUE}>{label}</text>
      </svg>
    </div>
  );
};
const Card: React.FC<{ at: number; out: number; top: number; rot?: number; children: React.ReactNode }> = ({ at, out, top, rot = -4, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(at) || frame > f(out)) return null;
  const p = pop(frame, at, fps, 12);
  const o = interpolate(frame, [f(out) - 8, f(out)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ transform: `translateY(${(1 - p) * 140}px) rotate(${rot * p}deg) scale(${0.6 + 0.4 * p})` }}>{children}</div>
    </div>
  );
};
// "Israeli army": a waving flag with a military stencil plate (Jeff's note, Nov 26)
const FLAG_W = 600, FLAG_H = 436; // 11:8
const flagSvg = (() => {
  const w = 220, h = 160, cx = 110, cy = 80, r = 30, sw = 5.5;
  const tri = (up: boolean) => [0, 1, 2].map((i) => { const a = (up ? -90 : 90) + i * 120; return `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(2)},${(cy + r * Math.sin((a * Math.PI) / 180)).toFixed(2)}`; }).join(" ");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'><rect width='${w}' height='${h}' fill='#F4F1E6'/><rect y='15' width='${w}' height='25' fill='#0038B8'/><rect y='120' width='${w}' height='25' fill='#0038B8'/><polygon points='${tri(true)}' fill='none' stroke='#0038B8' stroke-width='${sw}'/><polygon points='${tri(false)}' fill='none' stroke='#0038B8' stroke-width='${sw}'/></svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
})();
const NOISE = `url("data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' seed='7'/><feColorMatrix values='0 0 0 0 0.55  0 0 0 0 0.5  0 0 0 0 0.38  0 0 0 0.55 0'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>")}")`;
const WavingFlag: React.FC<{ k: number }> = ({ k }) => {
  const N = 48, sw = FLAG_W / N;
  return (
    <div style={{ position: "relative", width: FLAG_W, height: FLAG_H + 40 }}>
      {Array.from({ length: N }).map((_, i) => {
        const x = i / N;
        const ph = k * 0.16 - x * 7;
        const y = Math.sin(ph) * 16 * (0.25 + x); // the pole side moves least
        const shade = 1 + Math.cos(ph) * 0.13;
        return <div key={i} style={{ position: "absolute", left: i * sw, top: 20 + y, width: sw + 1, height: FLAG_H, backgroundImage: `${NOISE}, ${flagSvg}`, backgroundBlendMode: "multiply", backgroundSize: `300px 300px, ${FLAG_W}px ${FLAG_H}px`, backgroundPosition: `${-i * sw}px 0px, ${-i * sw}px 0px`, filter: `brightness(${shade})` }} />;
      })}
    </div>
  );
};
const IsraeliArmy: React.FC<{ at: number; out: number }> = ({ at, out }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < f(at) || frame > f(out)) return null;
  const k = frame - f(at);
  const unfurl = interpolate(k, [0, 16], [100, 0], { ...clamp, easing: eo });
  const plate = spring({ frame: k - 6, fps, config: { damping: 13, stiffness: 220, mass: 0.8 } });
  const o = interpolate(frame, [f(out) - 8, f(out)], [1, 0], clamp);
  const sc = interpolate(frame, [f(out) - 8, f(out)], [1, 0.9], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", flexDirection: "column", alignItems: "center", opacity: o, transform: `scale(${sc})` }}>
      <AbsoluteFill style={{ position: "fixed", top: -250, height: 1920, background: "linear-gradient(180deg, rgba(30,36,16,.78) 0%, rgba(30,36,16,.5) 26%, rgba(30,36,16,0) 40%)", opacity: interpolate(k, [0, 10], [0, 1], clamp) }} />
      <div style={{ position: "relative", transform: "rotate(-3deg)" }}>
        <div style={{ position: "absolute", left: -24, top: -4, width: 20, height: FLAG_H + 150, borderRadius: 10, background: "linear-gradient(90deg, #2E2E27, #9A9682 45%, #2A2A23)", boxShadow: "0 10px 20px rgba(0,0,0,.5)" }} />
        <div style={{ position: "absolute", left: -36, top: -34, width: 44, height: 44, borderRadius: 99, background: "radial-gradient(circle at 35% 30%, #F3DE8A, #9C7A22 70%)", border: "3px solid #4A3A10" }} />
      <div style={{ clipPath: `inset(0 ${unfurl}% 0 0)`, filter: "saturate(0.75) sepia(0.18) contrast(1.05) drop-shadow(0 18px 24px rgba(0,0,0,.55))" }}>
        <WavingFlag k={k} />
      </div>
      </div>
      <div style={{ marginTop: -78, transform: `translateY(${(1 - plate) * 90}px) rotate(${2 - plate * 4}deg) scale(${0.8 + 0.2 * plate})`, opacity: Math.min(1, plate * 2) }}>
        <div style={{ position: "relative", background: "linear-gradient(180deg, #59623A 0%, #454D2B 100%)", border: "6px solid #23280F", borderRadius: 10, padding: "14px 34px 10px", boxShadow: "0 12px 0 #23280F, 0 20px 30px rgba(0,0,0,.5)" }}>
          <div style={{ position: "absolute", inset: 8, border: "3px dashed rgba(227,216,168,.55)", borderRadius: 4 }} />
          {[[14, 14], [14, -1], [-1, 14], [-1, -1]].map(([l, t], i) => (
            <div key={i} style={{ position: "absolute", width: 14, height: 14, borderRadius: 99, background: "radial-gradient(circle at 35% 35%, #C9C2A0, #5E5A40)", left: l >= 0 ? l : undefined, right: l < 0 ? 14 : undefined, top: t >= 0 ? t : undefined, bottom: t < 0 ? 14 : undefined }} />
          ))}
          <div style={{ position: "absolute", left: 24, bottom: -128, transformOrigin: "50% 0%", transform: `rotate(${Math.sin(k / 8) * 10 * Math.exp(-k / 60) + 4}deg)` }}>
            <svg width={120} height={146} viewBox="0 0 90 110">
              <path d="M30 0 Q 34 30 26 42 M48 0 Q 50 26 58 40" stroke="#B9B6A8" strokeWidth={3} strokeDasharray="4 3" fill="none" />
              <rect x={6} y={40} width={40} height={60} rx={12} fill="#C9C6B8" stroke="#55534A" strokeWidth={3} transform="rotate(-10 26 70)" />
              <rect x={40} y={38} width={40} height={60} rx={12} fill="#DAD7CA" stroke="#55534A" strokeWidth={3} transform="rotate(8 60 68)" />
              {[50, 58, 66, 74].map((y) => <line key={y} x1={48} y1={y + 6} x2={72} y2={y + 8} stroke="#6E6B60" strokeWidth={2.5} />)}
            </svg>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 22, fontFamily: OPS, fontSize: 94, lineHeight: 1, color: "#E3D8A8", letterSpacing: 4, textShadow: "0 3px 0 #23280F" }}><span style={{ fontSize: 50 }}>★</span>ISRAELI ARMY<span style={{ fontSize: 50 }}>★</span></div>
        </div>
      </div>
    </div>
  );
};

const Wrench = () => (
  <svg width={96} height={96} viewBox="0 0 24 24"><path fill={BLUE} d="M22.7 19.3l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6.3 6.3 9 2.1 4.8C.9 7.2 1.4 10.2 3.4 12.2c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l1.9-1.9c.4-.4.4-1 0-1.6z" /></svg>
);
const Vault: React.FC<{ frame: number; at: number }> = ({ frame, at }) => {
  const r = interpolate(frame, [f(at), f(at) + 40], [0, 300], { ...clamp, easing: eo });
  const open = interpolate(frame, [f(at) + 30, f(at) + 60], [0, 1], { ...clamp, easing: eo });
  return (
    <div style={{ width: 260, height: 260, perspective: 800, position: "relative" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "#FFD24A", boxShadow: "inset 0 0 40px #C88A00", border: `8px solid ${NAVY}` }}>
        <div style={{ fontSize: 120, textAlign: "center", lineHeight: "240px", fontFamily: RUBIK, fontWeight: 900, color: "#8A5A00" }}>$</div>
      </div>
      <div style={{ position: "absolute", inset: 0, transformOrigin: "0% 50%", transform: `rotateY(${-open * 75}deg)` }}>
        <svg width={260} height={260} viewBox="0 0 260 260">
          <rect x={4} y={4} width={252} height={252} rx={30} fill="#C9D3E6" stroke={NAVY} strokeWidth={8} />
          <circle cx={130} cy={130} r={86} fill="#E7ECF5" stroke={NAVY} strokeWidth={8} />
          <g transform={`rotate(${r} 130 130)`}>
            {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={130} y1={130} x2={130 + 70 * Math.cos((a * Math.PI) / 180)} y2={130 + 70 * Math.sin((a * Math.PI) / 180)} stroke={NAVY} strokeWidth={12} strokeLinecap="round" />)}
            <circle cx={130} cy={130} r={22} fill={ORANGE} stroke={NAVY} strokeWidth={8} />
          </g>
        </svg>
      </div>
    </div>
  );
};

// ---------- cash: bills on "money" ----------
const Bill: React.FC<{ seed: string }> = ({ seed }) => (
  <svg width={150} height={70} viewBox="0 0 150 70">
    <rect x={2} y={2} width={146} height={66} rx={6} fill="#7DB46C" stroke="#2F5B2A" strokeWidth={4} />
    <rect x={12} y={11} width={126} height={48} rx={4} fill="none" stroke="#2F5B2A" strokeWidth={2} strokeDasharray={random(seed) > 0.5 ? "5 3" : "0"} />
    <circle cx={75} cy={35} r={17} fill="#A9D59A" stroke="#2F5B2A" strokeWidth={3} />
    <text x={75} y={46} textAnchor="middle" fontFamily={RUBIK} fontWeight={900} fontSize={30} fill="#2F5B2A">$</text>
    <text x={22} y={29} fontFamily={RUBIK} fontWeight={900} fontSize={16} fill="#2F5B2A">100</text>
    <text x={104} y={58} fontFamily={RUBIK} fontWeight={900} fontSize={16} fill="#2F5B2A">100</text>
  </svg>
);
// mode "rain": bills drift down from above the frame; mode "burst": they pop out of (x, y) and fall
const Cash: React.FC<{ at: number; dur: number; mode: "rain" | "burst"; x?: number; y?: number; n?: number }> = ({ at, dur, mode, x = 540, y = 1400, n = 14 }) => {
  const frame = useCurrentFrame();
  const k = (frame - f(at)) / FPS;
  if (k < 0 || k > dur) return null;
  const fade = interpolate(k, [dur - 0.35, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: fade }}>
      {Array.from({ length: n }).map((_, i) => {
        const r = (s: string) => random(`${mode}${at}${i}${s}`);
        let px: number, py: number;
        if (mode === "rain") {
          const d = r("d") * 0.5;
          const kk = Math.max(0, k - d);
          px = r("x") * 1080 - 75 + Math.sin(kk * 4 + r("p") * 6) * 40;
          py = -120 + kk * (300 + r("v") * 120);
        } else {
          const ang = -Math.PI / 2 + (r("a") - 0.5) * 2.4;
          const v = 900 + r("v") * 700;
          px = x - 75 + Math.cos(ang) * v * k * 0.9;
          py = y + Math.sin(ang) * v * k + 1300 * k * k;
        }
        const spin = (r("s") - 0.5) * 540 * k + (r("r") - 0.5) * 60;
        const flip = Math.cos(k * (6 + r("f") * 5) + r("g") * 6);
        return (
          <div key={i} style={{ position: "absolute", left: px, top: py, transform: `rotate(${spin}deg) scaleY(${0.35 + 0.65 * Math.abs(flip)}) scale(${0.75 + r("z") * 0.45})`, filter: "drop-shadow(0 8px 10px rgba(0,0,0,.35))" }}>
            <Bill seed={`${at}${i}`} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- hook (0 - 2.6 s) ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const OUT = 2.55;
  if (frame > f(OUT)) return null;
  const word = (w: string, i: number, size: number, color = ORANGE) => {
    const p = pop(frame, 0.05 + i * 0.12, fps, 9);
    const leave = interpolate(frame, [f(OUT) - 10, f(OUT)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
    return (
      <span key={w} style={{ display: "inline-block", margin: "0 12px", color, transform: `translateY(${(1 - p) * 120 - leave * 60}px) scale(${interpolate(p, [0, 1], [1.8, 1]) * (1 - leave * 0.4)}) rotate(${(1 - p) * (i % 2 ? 8 : -8)}deg)`,
        opacity: Math.min(1, p * 3) * (1 - leave), filter: `blur(${interpolate(p, [0, 0.6], [10, 0], clamp)}px)` }}>{w}</span>
    );
  };
  const pill = pop(frame, 0, fps, 12);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,14,30,.75) 0%, rgba(8,14,30,.35) 30%, rgba(8,14,30,0) 45%)" }} />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ display: "inline-block", transform: `rotate(-4deg) scale(${pill})`, background: BLUE, color: CREAM, fontFamily: RUBIK, fontWeight: 900, fontSize: 46, padding: "10px 30px", borderRadius: 14, border: `5px solid ${NAVY}`, letterSpacing: 1 }}>
          COMEDIANS GET ASKED:
        </div>
        <div style={{ fontFamily: RUBIK, fontWeight: 900, fontSize: 150, lineHeight: 1.0, marginTop: 26, letterSpacing: -3, ...outline(13), textShadow: `0 12px 0 ${NAVY}` }}>
          <div>{word("WHAT'S", 0, 150, CREAM)}{word("YOUR", 1, 150, CREAM)}</div>
          <div style={{ fontSize: 250 }}>{word("PRICE?", 2, 250)}</div>
        </div>
      </div>
      <PriceTag at={0.5} out={OUT} x={850} y={170} label="$?" />
    </AbsoluteFill>
  );
};

// ---------- hero words: the emphasised phrase goes BIG instead of the small caption (Fat Cow style) ----------
// While a hero is up, the small caption for the same words is hidden (HIDE), so nothing is said twice on screen.
const HIDE: [number, number][] = [[3.0, 4.7], [9.6, 10.4], [12.0, 12.8], [18.3, 20.44], [34.74, 36.76], [40.36, 41.4]];
const Heroes: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const idfTop = t < 19.25 ? 250 : 1170; // jumps with the show's own camera cut, so it never sits on Sam's face
  return (
    <AbsoluteFill>
      {/* "Not much, dude. $2,500?" -> struck on "no, a little bit more than that" */}
      <Stack top={280}>
        <Lead at={3.0} out={4.7}>NOT MUCH, DUDE.</Lead>
        <Slam at={3.9} out={5.7} size={215}>$2,500?</Slam>
      </Stack>
      <Strike at={4.75} out={5.7} top={420} width={760} />
      {/* "Israeli army" */}
      <IsraeliArmy at={9.55} out={11.0} />
      {/* "heating and plumbing" as a business card */}
      <Card at={12.0} out={13.4} top={310} rot={-4}>
        <div style={{ width: 760, background: CREAM, border: `8px solid ${NAVY}`, borderRadius: 26, boxShadow: `0 14px 0 ${NAVY}`, overflow: "hidden", fontFamily: RUBIK, textAlign: "center" }}>
          <div style={{ background: BLUE, color: CREAM, fontWeight: 900, fontSize: 34, padding: "8px 0", letterSpacing: 3 }}>FORMER EMPLOYER</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, padding: "20px 20px" }}>
            <Wrench />
            <div style={{ fontWeight: 900, fontSize: 70, lineHeight: 0.95, color: ORANGE, ...outline(8) }}>HEATING AND<br />PLUMBING.</div>
          </div>
        </div>
      </Card>
      {/* "He was in the IDF, I do faucets." */}
      <Stack top={idfTop}>
        <Lead at={18.3} out={20.9}>{t < 19.36 ? "HE WAS IN THE" : "I DO"}</Lead>
        <Slam at={18.76} out={20.9} size={150} color={CREAM} stroke={BLUE} tilt={2}>IDF,</Slam>
        <Slam at={19.6} out={20.9} size={175} tilt={-3}>FAUCETS.</Slam>
      </Stack>
      <Strike at={19.4} out={20.9} top={idfTop + 125} width={380} />
      {/* "what about like $1,300 tax-free?" */}
      <Stack top={1150}>
        <Lead at={34.74} out={36.76}>WHAT ABOUT LIKE</Lead>
        <Slam at={35.18} out={36.76} size={220}>$1,300</Slam>
      </Stack>
      <Card at={35.8} out={36.76} top={1390} rot={-7}>
        <div style={{ border: "9px solid #E8322B", borderRadius: 16, padding: "2px 26px", fontFamily: RUBIK, fontWeight: 900, fontSize: 66, color: "#E8322B", letterSpacing: 3, marginLeft: 360, background: "rgba(255,246,236,.94)" }}>TAX-FREE?</div>
      </Card>
      {/* "open the vault." */}
      <Stack top={1170}>
        <Lead at={40.36} out={42.05}>OPEN THE</Lead>
        <Slam at={40.9} out={42.05} size={220}>VAULT.</Slam>
      </Stack>
      {frame >= f(40.5) && frame <= f(42.05) ? (
        <div style={{ position: "absolute", left: 730, top: 1135, transform: `scale(${spring({ frame: frame - f(40.5), fps: FPS, config: { damping: 12 } }) * 0.42})`, transformOrigin: "0 0", opacity: interpolate(frame, [f(42.05) - 8, f(42.05)], [1, 0], clamp) }}>
          <Vault frame={frame} at={40.5} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------- captions: word pop, active word orange ----------
type Cap = { t0: number; t1: number; text: string; words: { t0: number; t1: number; w: string }[] };
const CAPS = (capsData as { captions: Cap[] }).captions;
const EMPH = new Set(["CRAZY.", "PAID", "ALRIGHT.", "MONEY,", "F*CK", "OKAY."]); // said with weight: a size step up
const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const c = CAPS.find((x) => t >= x.t0 && t < x.t1);
  if (!c || t >= TALK_END || HIDE.some(([a, b]) => t >= a && t < b)) return null;
  const size = c.text.length > 22 ? 70 : 82;
  const e = c.words.findIndex((w) => EMPH.has(w.w.toUpperCase()));
  if (e >= 0) {
    // emphasis, the same way as "I DO / FAUCETS.": small lead line(s) + the stressed word big in orange
    const small = (ws: Cap["words"], key: string) => ws.length ? (
      <div key={key} style={{ display: "flex", justifyContent: "center", fontFamily: RUBIK, fontWeight: 800, fontSize: 62, color: CREAM, ...outline(10) }}>
        {ws.map((w, i) => {
          const p = interpolate(frame, [f(w.t0), f(w.t0) + 7], [0, 1], { ...clamp, easing: eo });
          return <span key={i} style={{ margin: "0 10px", display: "inline-block", opacity: t < w.t0 ? 0 : p, transform: `translateY(${(1 - p) * 20}px)` }}>{w.w.toUpperCase()}</span>;
        })}
      </div>
    ) : null;
    const big = c.words[e];
    const word = big.w.toUpperCase();
    const bs = Math.min(175, 980 / (word.length * 0.7));
    const pb = spring({ frame: frame - f(big.t0), fps: FPS, config: { damping: 10, stiffness: 190, mass: 0.7 } });
    return (
      <div style={{ position: "absolute", left: 0, right: 0, top: 1260, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
        {small(c.words.slice(0, e), "a")}
        <div style={{ visibility: t < big.t0 ? "hidden" : "visible", fontFamily: RUBIK, fontWeight: 900, fontSize: bs, lineHeight: 0.95, color: ORANGE, letterSpacing: -2, ...outline(bs * 0.075), textShadow: `0 ${bs * 0.06}px 0 ${NAVY}`,
          transform: `scale(${interpolate(pb, [0, 1], [1.35, 1])}) rotate(${-3 + (1 - pb) * -3}deg)`, opacity: Math.min(1, pb * 3) }}>{word}</div>
        {small(c.words.slice(e + 1), "b")}
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1330, display: "flex", flexWrap: "wrap", justifyContent: "center", fontFamily: RUBIK, fontWeight: 900, fontSize: size, lineHeight: 1.12 }}>
      {c.words.map((w, i) => {
        if (t < w.t0) return <span key={i} style={{ margin: "0 12px", opacity: 0 }}>{w.w.toUpperCase()}</span>;
        const p = interpolate(frame, [f(w.t0), f(w.t0) + 7], [0, 1], { ...clamp, easing: eo });
        const active = t >= w.t0 && t < Math.max(w.t1, w.t0 + 0.18);
        return (
          <span key={i} style={{ margin: "0 12px", display: "inline-block", color: active ? ORANGE : CREAM, ...outline(12), textShadow: `0 7px 0 ${NAVY}`,
            transform: `translateY(${(1 - p) * 26}px) scale(${active ? 1.08 : 1})`, opacity: p }}>{w.w.toUpperCase()}</span>
        );
      })}
    </div>
  );
};

// ---------- brand bug ----------
const Bug: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [f(2.6), f(3.0), f(TALK_END) - 10, f(TALK_END)], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(15,42,92,.88)", border: `4px solid ${ORANGE}`, borderRadius: 999, padding: "8px 26px", fontFamily: RUBIK, fontWeight: 900, fontSize: 34, color: ORANGE, letterSpacing: 1 }}>
        DURAG AND THE DEERTAG <span style={{ color: CREAM, fontWeight: 700 }}>· EP 334</span>
      </div>
    </div>
  );
};

// ---------- end card ----------
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = frame - f(TALK_END);
  if (k < 0) return null;
  const wipe = interpolate(k, [0, 16], [100, 0], { ...clamp, easing: eo });
  const card = spring({ frame: k - 10, fps, config: { damping: 12, stiffness: 160 } });
  const btn = spring({ frame: k - 34, fps, config: { damping: 10 } });
  const handle = spring({ frame: k - 46, fps, config: { damping: 10 } });
  const press = k > 80 && k < 92 ? 0.94 : 1;
  return (
    <AbsoluteFill style={{ clipPath: `inset(${wipe}% 0 0 0)`, background: ORANGE, overflow: "hidden" }}>
      {Array.from({ length: 9 }).map((_, r) => (
        <div key={r} style={{ position: "absolute", top: r * 230 - 60, left: -600 + ((r % 2 ? -1 : 1) * k * 1.6) - (r % 2) * 300, whiteSpace: "nowrap", fontFamily: DIRT, fontSize: 260, color: BLUE, opacity: 0.9, letterSpacing: 6 }}>
          DURAG DURAG DURAG DURAG
        </div>
      ))}
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 48%, rgba(255,144,65,.0) 0%, rgba(15,42,92,.35) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <div style={{ transform: `scale(${card}) rotate(${-3 * card}deg)`, background: CREAM, border: `10px solid ${NAVY}`, borderRadius: 34, boxShadow: `0 18px 0 ${NAVY}`, padding: "40px 54px", textAlign: "center", fontFamily: RUBIK }}>
          <div style={{ fontWeight: 900, fontSize: 104, lineHeight: 0.95, color: BLUE, letterSpacing: -2 }}>DURAG AND<br />THE DEERTAG</div>
          <div style={{ marginTop: 22, fontWeight: 900, fontSize: 56, color: ORANGE, ...outline(7) }}>EP 334 · SKANKFEST 2026</div>
        </div>
        <div style={{ transform: `scale(${btn * press})`, display: "flex", alignItems: "center", gap: 20, background: "#E8322B", border: `7px solid ${NAVY}`, borderRadius: 999, padding: "18px 44px", boxShadow: `0 10px 0 ${NAVY}`, fontFamily: RUBIK, fontWeight: 900, fontSize: 54, color: CREAM }}>
          <svg width={50} height={50} viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z" fill={CREAM} /></svg>
          FULL EPISODE ON YOUTUBE
        </div>
        <div style={{ transform: `translateY(${(1 - handle) * 60}px)`, opacity: handle, fontFamily: RUBIK, fontWeight: 900, fontSize: 62, color: CREAM, background: NAVY, borderRadius: 999, padding: "12px 40px", border: `5px solid ${CREAM}` }}>@duragandthedeertag</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- sound ----------
// music level: under talk / in laughs / stopped for punchlines / end card
const MUSIC_KEYS: [number, number][] = [
  [0, 0.0], [0.05, 0.16], [2.55, 0.16], [2.75, 0.11], [12.8, 0.11], [13.1, 0.2], [15.6, 0.2], [15.8, 0.11],
  [18.95, 0.11], [19.15, 0], [20.9, 0], [21.4, 0.22], [26.7, 0.22], [27.0, 0.11], [38.3, 0.11], [38.5, 0],
  [41.6, 0], [42.0, 0.2], [TALK_END, 0.45], [END - 0.6, 0.45], [END, 0],
];
const level = (t: number) => {
  for (let i = 1; i < MUSIC_KEYS.length; i++) {
    const [a, va] = MUSIC_KEYS[i - 1], [b, vb] = MUSIC_KEYS[i];
    if (t <= b) return va + (vb - va) * ((t - a) / Math.max(b - a, 1e-6));
  }
  return 0;
};
const SFX: { at: number; src: string; vol: number }[] = [
  { at: 0.0, src: "sfx/trending-sfx/06-deep-whoosh.wav", vol: 0.35 },
  { at: 0.5, src: "sfx/meme-sfx/08-cartoon-pop.wav", vol: 0.25 },
  { at: 3.88, src: "durag/sfx/mk-1989.wav", vol: 0.35 },
  { at: 4.75, src: "sfx/premium-sfx/01-squeezer.wav", vol: 0.2 },
  { at: 9.58, src: "sfx/premium-sfx/03-depth-whoosh-hit.wav", vol: 0.25 },
  { at: 11.98, src: "sfx/meme-sfx/08-cartoon-pop.wav", vol: 0.25 },
  { at: 18.74, src: "sfx/premium-sfx/06-bass-hit.wav", vol: 0.25 },
  { at: 19.58, src: "sfx/cine-sfx/02-cine-strike.wav", vol: 0.3 },
  { at: 35.16, src: "durag/sfx/mk-1993.wav", vol: 0.35 },
  { at: 0.42, src: "durag/sfx/mk-1993.wav", vol: 0.18 },
  { at: 29.2, src: "durag/sfx/mk-1989.wav", vol: 0.3 },
  { at: 35.8, src: "sfx/premium-sfx/06-bass-hit.wav", vol: 0.25 },
  { at: 40.88, src: "sfx/premium-sfx/04-ui-gear.wav", vol: 0.25 },
  { at: TALK_END, src: "sfx/trending-sfx/06-deep-whoosh.wav", vol: 0.3 },
];

export const DuragFaucets: React.FC = () => {
  const dialogue = (fr: number) => {
    const t = fr / FPS;
    return interpolate(t, [0, 0.05, TALK_END - 0.55, TALK_END + 0.1], [0, 1, 1, 0], clamp);
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SHOTS.map((s, i) => (
        <Sequence key={i} from={f(s.from)} durationInFrames={f(s.to) - f(s.from)}>
          <ShotView shot={s} />
        </Sequence>
      ))}
      <Heroes />
      <Cash at={0.42} dur={2.1} mode="rain" n={12} />
      <Cash at={29.2} dur={1.6} mode="burst" x={540} y={1330} n={16} />
      <Captions />
      <Bug />
      <Hook />
      <EndCard />
      <Audio src={SRC} startFrom={f(SRC_IN)} endAt={f(SRC_IN + TALK_END + 0.2)} volume={dialogue} />
      <Audio src={staticFile("durag/music/mk-301.mp3")} startFrom={f(8.0)} volume={(fr) => level(fr / FPS)} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={f(s.at)}><Audio src={staticFile(s.src)} volume={s.vol} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const DuragFaucetsComposition: React.FC = () => (
  <>
    <Composition id="DuragFaucets" component={DuragFaucets} durationInFrames={DURAG_FAUCETS_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="DuragFaucetsCover" component={DuragFaucetsCover} width={1080} height={1920} />
  </>
);

// ---------- YouTube Shorts cover (still) ----------
const outlined = (px: number, c = CREAM) =>
  `drop-shadow(${px}px 0 0 ${c}) drop-shadow(-${px}px 0 0 ${c}) drop-shadow(0 ${px}px 0 ${c}) drop-shadow(0 -${px}px 0 ${c}) drop-shadow(0 18px 30px rgba(15,42,92,.55))`;
const CutOut: React.FC<{ src: string; w: number; h: number; clipH: number; scale: number; left: number; top: number; z?: number; rot?: number }> = ({ src, w, h, clipH, scale, left, top, z = 1, rot = 0 }) => (
  <div style={{ position: "absolute", left, top, zIndex: z, transform: `rotate(${rot}deg)`, filter: outlined(9) }}>
    <div style={{ width: w * scale, height: clipH * scale, overflow: "hidden" }}>
      <Img src={staticFile(src)} style={{ width: w * scale, height: h * scale, display: "block" }} />
    </div>
  </div>
);
export const DuragFaucetsCover: React.FC = () => (
  <AbsoluteFill style={{ background: ORANGE, overflow: "hidden" }}>
    {Array.from({ length: 9 }).map((_, r) => (
      <div key={r} style={{ position: "absolute", top: r * 230 - 60, left: -300 - (r % 2) * 260, whiteSpace: "nowrap", fontFamily: DIRT, fontSize: 260, color: BLUE, opacity: 0.38, letterSpacing: 6 }}>DURAG DURAG DURAG DURAG</div>
    ))}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,144,65,.0) 30%, rgba(15,42,92,.45) 100%)" }} />
    <div style={{ position: "absolute", top: 80, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 5 }}>
      <div style={{ transform: "rotate(-3deg)", background: BLUE, color: CREAM, fontFamily: RUBIK, fontWeight: 900, fontSize: 52, padding: "12px 34px", borderRadius: 16, border: `6px solid ${NAVY}`, boxShadow: `0 10px 0 ${NAVY}` }}>SKANKFEST 2026 · EP 334</div>
    </div>
    <CutOut src="durag/cover/host.png" w={560} h={640} clipH={598} scale={1.72} left={390} top={150} z={3} rot={2} />
    <CutOut src="durag/cover/sam.png" w={400} h={600} clipH={450} scale={2.2} left={-130} top={240} z={2} rot={-2} />
    <div style={{ position: "absolute", left: -60, right: -60, top: 1065, height: 175, background: NAVY, transform: "rotate(-3deg)", zIndex: 4, boxShadow: `0 -8px 0 ${CREAM}, 0 20px 40px rgba(0,0,0,.4)` }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 1095, zIndex: 5, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: RUBIK, fontWeight: 900, textAlign: "center" }}>
      <div style={{ position: "relative", fontSize: 96, color: CREAM, ...outline(12), textShadow: `0 9px 0 ${NAVY}`, transform: "rotate(-2deg)" }}>
        HE WAS IN THE IDF.
      </div>
      <div style={{ fontSize: 230, lineHeight: 0.9, marginTop: 10, color: ORANGE, letterSpacing: -4, ...outline(22), textShadow: `0 16px 0 ${NAVY}`, transform: "rotate(-3deg)" }}>I DO</div>
      <div style={{ fontSize: 196, lineHeight: 0.9, color: ORANGE, letterSpacing: -5, ...outline(22), textShadow: `0 16px 0 ${NAVY}`, transform: "rotate(-3deg)" }}>FAUCETS.</div>
    </div>
    <div style={{ position: "absolute", bottom: 70, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 5 }}>
      <div style={{ background: NAVY, color: ORANGE, fontFamily: RUBIK, fontWeight: 900, fontSize: 48, padding: "12px 36px", borderRadius: 999, border: `5px solid ${CREAM}` }}>DURAG AND THE DEERTAG</div>
    </div>
  </AbsoluteFill>
);
