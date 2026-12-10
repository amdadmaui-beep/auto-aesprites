// Storyboard sheet for the code-drawn Jackie character (still image, no assets needed).
import React from "react";
import { AbsoluteFill, Still } from "remotion";
import { JackieToon, Look, Outfit, Pose, ToonDefs } from "./JackieToon";

const MIC: [number, number] = [13, -166];

const poses: Record<string, Pose> = {
  idle: { lean: 0, tilt: 0, L: [8, 10], R: MIC, mouth: "smile", eyes: "open", brows: "neutral" },
  talk: {
    lean: -3, tilt: -4, L: [28, 62], R: MIC, mouth: "open", eyes: "open", brows: "up",
    ghostsL: [[8, 10], [15, 30], [22, 48]],
  },
  punch: { lean: 3, tilt: 7, L: [30, -52], R: MIC, mouth: "smirk", eyes: "side", brows: "skeptic" },
  shrug: { lean: -2, tilt: -6, L: [42, 82], R: MIC, mouth: "open", eyes: "open", brows: "up" },
};

type Panel = { n: number; title: string; sub: string; look: Look; outfit: Outfit; pose: Pose; cap: [string, string] };

const panels: Panel[] = [
  { n: 1, title: "Denim look · idle", sub: "flat cartoon", look: "flat", outfit: "denim", pose: poses.idle, cap: ["BUT I", "RECOMMEND THIS."] },
  { n: 2, title: "Denim look · talking", sub: "ghost arms = the smooth in-betweens", look: "flat", outfit: "denim", pose: poses.talk, cap: ["A $500", "TRUCK"] },
  { n: 3, title: "Denim look · punchline", sub: "side-eye, hand on hip", look: "flat", outfit: "denim", pose: poses.punch, cap: ["$27,000", "SNOWMOBILE."] },
  { n: 4, title: "Tux look · idle", sub: "black blazer, white top", look: "flat", outfit: "tux", pose: poses.idle, cap: ["GOOD", "MORNING."] },
  { n: 5, title: "Tux look · shrug", sub: "brows up, palm out", look: "flat", outfit: "tux", pose: poses.shrug, cap: ["PRIORITIES", "WERE MADE."] },
  { n: 6, title: "Alt style: rubber hose", sub: "1930s cartoon, noodle arms", look: "rubber", outfit: "denim", pose: poses.talk, cap: ["A $500", "TRUCK"] },
  { n: 7, title: "Alt style: riso print", sub: "two-ink print, halftone", look: "riso", outfit: "tux", pose: poses.punch, cap: ["$27,000", "SNOWMOBILE."] },
  { n: 8, title: "Alt style: soft clay", sub: "3D-ish, drawn in code", look: "clay", outfit: "denim", pose: poses.shrug, cap: ["PRIORITIES", "WERE MADE."] },
];

const accent: Record<Look, string> = { flat: "#ffd23f", rubber: "#f6efe0", riso: "#ffe800", clay: "#ffd23f" };

const Background: React.FC<{ look: Look; id: string }> = ({ look, id }) => {
  if (look === "rubber") {
    return (
      <g>
        <rect width={1080} height={1920} fill="#e9dcc0" />
        {Array.from({ length: 9 }).map((_, i) => (
          <path key={i} d={`M ${i * 120} 0 Q ${i * 120 + 60} 700 ${i * 120} 1350 L ${i * 120 + 120} 1350 Q ${i * 120 + 60} 700 ${i * 120 + 120} 0 Z`} fill={i % 2 ? "#cfc2a6" : "#c2b497"} />
        ))}
        <rect y={1350} width={1080} height={570} fill="#a69878" />
        {[1420, 1520, 1640, 1780].map((y) => <line key={y} x1={0} x2={1080} y1={y} y2={y} stroke="#8d8063" strokeWidth={4} />)}
        <ellipse cx={540} cy={1660} rx={300} ry={40} fill="#000" opacity={0.18} />
        <radialGradient id={`${id}-vig`} cx="50%" cy="45%" r="70%">
          <stop offset="55%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#000" stopOpacity={0.65} />
        </radialGradient>
      </g>
    );
  }
  if (look === "riso") {
    return (
      <g>
        <rect width={1080} height={1920} fill="#f5efe0" />
        <circle cx={760} cy={520} r={300} fill={`url(#${id}-dotPink)`} />
        <rect y={1470} width={1080} height={450} fill={`url(#${id}-dotBlue)`} />
        <path d="M 120 300 q 40 -30 80 0 q 40 -30 80 0 M 220 400 q 30 -22 60 0 q 30 -22 60 0" stroke="#0078bf" strokeWidth={8} fill="none" />
      </g>
    );
  }
  if (look === "clay") {
    return (
      <g>
        <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6dcc9" />
          <stop offset="1" stopColor="#e9b9a6" />
        </linearGradient>
        <rect width={1080} height={1920} fill={`url(#${id}-wall)`} />
        <ellipse cx={540} cy={1700} rx={720} ry={300} fill="#d99f8c" />
        <ellipse cx={540} cy={1660} rx={290} ry={40} fill="#9c6656" opacity={0.35} />
        <circle cx={170} cy={1480} r={70} fill="#9cc79a" filter={`url(#${id}-clay)`} />
        <circle cx={930} cy={1500} r={55} fill="#9cc79a" filter={`url(#${id}-clay)`} />
      </g>
    );
  }
  // flat: comedy-club brick wall + spotlight
  return (
    <g>
      <pattern id={`${id}-brick`} width="120" height="60" patternUnits="userSpaceOnUse">
        <rect width="120" height="60" fill="#7a3029" />
        <path d="M 0 30 L 120 30 M 60 0 L 60 30 M 0 30 L 0 60 M 120 30 L 120 60" stroke="#5c211c" strokeWidth="5" />
      </pattern>
      <rect width={1080} height={1920} fill={`url(#${id}-brick)`} />
      <radialGradient id={`${id}-spot`} cx="50%" cy="42%" r="55%">
        <stop offset="0" stopColor="#ffe6b0" stopOpacity={0.55} />
        <stop offset="1" stopColor="#000" stopOpacity={0.55} />
      </radialGradient>
      <rect width={1080} height={1920} fill={`url(#${id}-spot)`} />
      <rect y={1560} width={1080} height={360} fill="#2a1b18" />
      <ellipse cx={540} cy={1660} rx={300} ry={40} fill="#000" opacity={0.45} />
    </g>
  );
};

const PanelSvg: React.FC<{ p: Panel }> = ({ p }) => {
  const id = `p${p.n}`;
  const s = 1.85;
  return (
    <svg viewBox="0 0 1080 1920" width={540} height={960} style={{ display: "block", borderRadius: 18 }}>
      <ToonDefs id={id} />
      <Background look={p.look} id={id} />
      <g transform={`translate(${540 - 200 * s} ${1665 - 840 * s}) scale(${s})`}>
        <JackieToon look={p.look} outfit={p.outfit} pose={p.pose} id={id} />
      </g>
      {p.look === "rubber" ? <rect width={1080} height={1920} fill={`url(#${id}-vig)`} /> : null}
      <g fontFamily="Arial Black, Arial, sans-serif" fontWeight={900} textAnchor="middle" style={{ paintOrder: "stroke" }}>
        <text x={540} y={1760} fontSize={70} fill="#ffffff" stroke="#111" strokeWidth={16}>{p.cap[0]}</text>
        <text x={540} y={1845} fontSize={70} fill={accent[p.look]} stroke="#111" strokeWidth={16}>{p.cap[1]}</text>
      </g>
    </svg>
  );
};

const W = 2400, H = 2330;

const Board: React.FC = () => (
  <AbsoluteFill style={{ background: "#0b0b0a", color: "#f2f0ec", fontFamily: "Arial, sans-serif" }}>
    <div style={{ position: "absolute", left: 60, top: 50 }}>
      <div style={{ fontSize: 64, fontWeight: 900, letterSpacing: -1 }}>Jackie, animated · storyboard v1</div>
      <div style={{ fontSize: 30, opacity: 0.7, marginTop: 10 }}>
        Drawn in code: every part sits on its own joint, so the motion is smooth at 60 fps (no picture swaps). Captions are placeholders.
      </div>
    </div>
    {panels.map((p, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      return (
        <div key={p.n} style={{ position: "absolute", left: 60 + col * 570, top: 210 + row * 1060 }}>
          <PanelSvg p={p} />
          <div style={{ marginTop: 14, fontSize: 30, fontWeight: 700 }}>{p.n}. {p.title}</div>
          <div style={{ fontSize: 24, opacity: 0.6 }}>{p.sub}</div>
        </div>
      );
    })}
  </AbsoluteFill>
);

export const JackieToonStills: React.FC = () => (
  <Still id="JackieToonBoard" component={Board} width={W} height={H} />
);
