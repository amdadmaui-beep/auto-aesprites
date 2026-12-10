// v4 cards: Fat Cow's packaging language (greige, black type, soft blobs) built as a lit paper studio:
// layered paper cut-outs with real cast shadows, a warm key light, grain, glossy balm-gold accents.
// Pure functions of time; randomness is seeded.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Poppins";
import { anton } from "../fatcow2/BigCaptions";
import { rand } from "../fatcow2/theme";

export const pop = loadFont("normal", { weights: ["600", "800"], subsets: ["latin"] }).fontFamily;
export const INK = "#1B1A17";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const eio = Easing.bezier(0.65, 0, 0.35, 1);

// ink type pressed into paper: dark gradient face, a light lip below, a soft lift
const INK_FACE: React.CSSProperties = {
  backgroundImage: "linear-gradient(180deg, #34302A 0%, #1B1A17 55%, #0C0B09 100%)",
  WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
  filter: "drop-shadow(0 2px 0 rgba(255,255,255,.65)) drop-shadow(0 14px 22px rgba(80,55,25,.22))",
};
const GOLD = "linear-gradient(180deg, #FFF3C9 0%, #F6D77E 38%, #E3B347 70%, #B98425 100%)";

const useT = (t0: number) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return t0 + frame / fps;
};

const BLOBS = [
  "M120 60 C300 -40 620 20 700 170 C780 330 640 470 430 470 C230 470 40 420 10 280 C-15 170 30 100 120 60 Z",
  "M140 40 C320 -30 600 30 640 190 C680 360 520 520 300 500 C110 480 -20 380 10 240 C30 140 70 70 140 40 Z",
  "M90 30 C220 -20 420 10 470 120 C520 240 400 330 250 320 C110 310 0 250 6 150 C10 90 40 50 90 30 Z",
];

// the studio: warm key light top-left, three paper cut-outs at different depths (parallax + cast shadows),
// a one-time light sweep as the card arrives, grain and a soft vignette
export const Board: React.FC<{ t: number; t0: number; seed?: number; children?: React.ReactNode }> = ({ t, t0, seed = 0, children }) => {
  const k = t - t0;
  const sweep = interpolate(k, [0.15, 1.25], [-40, 140], clamp);
  const par = (d: number) => ({ x: Math.sin(t * 0.7 + seed + d) * 10 * d, y: -k * 14 * d });
  const layers: [number, number, number, string, number, number][] = [
    // blob, x, y, fill, scale, depth
    [0, -150, 120, "#DCD2C2", 1.25, 0.6],
    [1, 560, 1380, "#D8CDBB", 1.15, 0.9],
    [2, 690, 260, "#EFD9A1", 0.55, 1.4],
  ];
  return (
    <AbsoluteFill style={{ background: "radial-gradient(130% 90% at 22% 12%, #F8F4ED 0%, #ECE5D9 48%, #D3C8B7 100%)", overflow: "hidden" }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <filter id={`cast${seed}`} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="22" stdDeviation="22" floodColor="#5A3D1E" floodOpacity="0.22" />
          </filter>
          <linearGradient id={`lip${seed}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="white" stopOpacity="0.7" />
            <stop offset="0.25" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>
        {layers.map(([b, x, y, fill, s, d], i) => {
          const p = par(d);
          return (
            <g key={i} transform={`translate(${x + p.x} ${y + p.y}) scale(${s})`}>
              <path d={BLOBS[b]} fill={fill} filter={`url(#cast${seed})`} />
              <path d={BLOBS[b]} fill={`url(#lip${seed})`} />
              <path d={BLOBS[b]} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth={2} />
            </g>
          );
        })}
      </svg>
      {/* key light + warm bounce */}
      <AbsoluteFill style={{ background: "radial-gradient(60% 40% at 18% 10%, rgba(255,255,255,.55), transparent 70%), radial-gradient(50% 35% at 90% 95%, rgba(240,200,120,.18), transparent 70%)" }} />
      {children}
      {/* one sweep of light as the card lands */}
      <AbsoluteFill style={{ background: `linear-gradient(115deg, transparent ${sweep - 18}%, rgba(255,255,255,.28) ${sweep}%, transparent ${sweep + 18}%)`, mixBlendMode: "soft-light" }} />
      <svg width={1080} height={1920} style={{ position: "absolute", mixBlendMode: "multiply", opacity: 0.14 }}>
        <filter id={`paper${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed={7 + seed} /></filter>
        <rect width={1080} height={1920} filter={`url(#paper${seed})`} />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(120% 85% at 50% 45%, transparent 60%, rgba(70,45,20,.22) 100%)" }} />
    </AbsoluteFill>
  );
};

// a hand-drawn marker stroke: slightly wavy path, drawn left to right by p (0..1)
export const MarkerStroke: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; color: string; width: number; seed?: number }> = ({ x1, y1, x2, y2, p, color, width, seed = 1 }) => {
  if (p <= 0) return null;
  const n = 8, pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const wob = Math.sin(k * Math.PI * 2 + seed) * width * 0.16;
    pts.push(`${x1 + (x2 - x1) * k} ${y1 + (y2 - y1) * k + wob}`);
  }
  const len = Math.hypot(x2 - x1, y2 - y1) * 1.05;
  return <path d={`M ${pts.join(" L ")}`} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
    strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
};

// a glossy bead of balm-gold oil sitting on the paper
const Bead: React.FC<{ x: number; y: number; r: number; o: number; sx?: number }> = ({ x, y, r, o, sx = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${sx} ${1 / Math.sqrt(sx)})`} opacity={o}>
    <ellipse cx={r * 0.18} cy={r * 0.62} rx={r * 0.95} ry={r * 0.32} fill="#6B4A1A" opacity={0.22} />
    <circle r={r} fill="url(#beadFill)" />
    <circle r={r} fill="none" stroke="rgba(255,248,220,.8)" strokeWidth={1.5} />
    <ellipse cx={-r * 0.35} cy={-r * 0.42} rx={r * 0.34} ry={r * 0.2} fill="white" opacity={0.9} transform="rotate(-28)" />
    <circle cx={r * 0.38} cy={r * 0.36} r={r * 0.12} fill="white" opacity={0.45} />
  </g>
);

// ---------- 4.60-6.60  "that oil is something we should strip away" ----------
export const OilPack: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useT(t0);
  const inP = interpolate(t, [4.66, 5.15], [0, 1], { ...clamp, easing: eo });
  const sub = interpolate(t, [5.05, 5.45], [0, 1], { ...clamp, easing: eo });
  const strike = interpolate(t, [5.74, 6.08], [0, 1], { ...clamp, easing: Easing.bezier(0.45, 0, 0.25, 1) }); // "strip away"
  const hl = interpolate(t, [5.8, 6.15], [0, 1], { ...clamp, easing: eo });
  const sheen = interpolate(t, [4.8, 6.0], [-30, 130], clamp);
  const settle = interpolate(t, [4.66, 5.4], [1, 0], { ...clamp, easing: eo });
  // beads: rest on the paper, then get pushed off along the stroke
  // hand-placed around the word, clear of the type and the subtitle line
  const SPOTS: [number, number, number][] = [[200, 690, 26], [150, 820, 14], [235, 975, 36], [890, 640, 20], [935, 790, 40], [870, 990, 16], [430, 505, 16], [700, 495, 24], [600, 1290, 22], [350, 1275, 13]];
  const beads = SPOTS.map(([bx, by, r], i) => {
    const id = 300 + i * 17;
    const appear = interpolate(t, [4.8 + i * 0.05, 5.15 + i * 0.05], [0, 1], { ...clamp, easing: eo });
    const push = interpolate(t, [5.8 + rand(id + 3) * 0.15, 6.3], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
    return { x: bx + push * 900, y: by - push * 120, r: r * (0.6 + 0.4 * appear), o: appear * (1 - push * 0.9), sx: 1 + push * 1.6 };
  });
  return (
    <Board t={t} t0={t0} seed={1}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="beadFill" cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#FFF6D6" />
            <stop offset="0.45" stopColor="#F2C960" />
            <stop offset="1" stopColor="#A9741C" />
          </radialGradient>
        </defs>
        {beads.map((b, i) => <Bead key={i} {...b} />)}
      </svg>
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ position: "absolute", top: 560, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ position: "relative", opacity: inP, transform: `translateY(${(1 - inP) * 80}px) scale(${1 + settle * 0.06})` }}>
            {/* soft cast shadow of the letters on the paper */}
            <div style={{ position: "absolute", inset: 0, fontFamily: anton, fontSize: 520, lineHeight: 0.95, letterSpacing: 6, color: "#5A3D1E", opacity: 0.25, filter: "blur(18px)", transform: "translate(14px, 30px)" }}>OIL</div>
            <div style={{
              fontFamily: anton, fontSize: 520, lineHeight: 0.95, letterSpacing: 6, position: "relative",
              backgroundImage: `linear-gradient(105deg, #B98425 0%, #E9BE4A ${sheen - 20}%, #FFF6D2 ${sheen}%, #E9BE4A ${sheen + 20}%, #B98425 100%)`,
              WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent",
              filter: "drop-shadow(0 2px 0 rgba(255,250,230,.8)) drop-shadow(0 -2px 0 rgba(120,80,20,.35))",
            }}>OIL</div>
            <svg width={820} height={560} style={{ position: "absolute", left: -130, top: 0, overflow: "visible" }}>
              <g style={{ filter: "drop-shadow(0 8px 10px rgba(40,25,10,.35))" }}>
                <MarkerStroke x1={40} y1={330} x2={780} y2={232} p={strike} color={INK} width={40} seed={2} />
              </g>
            </svg>
          </div>
          <div style={{ marginTop: 34, position: "relative", fontFamily: pop, fontWeight: 800, fontSize: 54, color: INK, letterSpacing: -0.5, opacity: sub, transform: `translateY(${(1 - sub) * 26}px)` }}>
            Something to{" "}
            <span style={{ position: "relative", display: "inline-block" }}>
              <span style={{ position: "absolute", left: -10, right: -10, top: "52%", height: "46%", background: GOLD, borderRadius: 10, transform: `scaleX(${hl}) rotate(-1.5deg)`, transformOrigin: "0 50%", opacity: 0.85 }} />
              <span style={{ position: "relative" }}>strip away?</span>
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </Board>
  );
};

// line icons, drawn by p, inside a gold badge
const Icon: React.FC<{ kind: "dry" | "tight" | "rough"; p: number }> = ({ kind, p }) => {
  const s = { fill: "none", stroke: INK, strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const L = 240;
  const dash = { strokeDasharray: L, strokeDashoffset: L * (1 - p) };
  return (
    <svg width={74} height={74} viewBox="0 0 130 130">
      {kind === "dry" && <path {...s} strokeWidth={10} {...dash} d="M20 28 L54 60 L40 84 L72 106 M54 60 L92 46 L112 64" />}
      {kind === "tight" && <>
        <path {...s} strokeWidth={10} {...dash} d="M10 65 L50 65 M34 47 L52 65 L34 83" />
        <path {...s} strokeWidth={10} {...dash} d="M120 65 L80 65 M96 47 L78 65 L96 83" />
      </>}
      {kind === "rough" && <path {...s} strokeWidth={10} {...dash} d="M8 78 L24 50 L38 84 L54 42 L70 86 L86 48 L102 82 L122 54" />}
    </svg>
  );
};

const diagClip = (p: number) => {
  const k = p * 280;
  return p >= 1 ? undefined : `polygon(100% 100%, 100% ${100 - k}%, ${100 - k * 0.6}% 100%)`;
};

// ---------- 17.02-19.51  "skin can feel dry, tight or rough": three raised paper tiles ----------
export const SymptomPack: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useT(t0);
  if (t < 16.9) return null;
  const wipe = interpolate(t, [16.92, 17.4], [0, 1], { ...clamp, easing: eio });
  const head = interpolate(t, [17.1, 17.5], [0, 1], { ...clamp, easing: eo });
  const items: [string, "dry" | "tight" | "rough", number, number][] = [["DRY", "dry", 17.72, -1.6], ["TIGHT", "tight", 18.38, 1.2], ["ROUGH", "rough", 18.94, -0.9]];
  return (
    <AbsoluteFill style={{ clipPath: diagClip(wipe) }}>
      <Board t={t} t0={16.92} seed={2}>
        <div style={{ position: "absolute", left: 120, top: 560, display: "flex", alignItems: "center", gap: 18, opacity: head, transform: `translateY(${(1 - head) * 24}px)` }}>
          <div style={{ width: 54, height: 4, borderRadius: 2, background: INK, transform: `scaleX(${head})`, transformOrigin: "0 50%" }} />
          <div style={{ fontFamily: pop, fontWeight: 800, fontSize: 40, letterSpacing: 7, color: INK }}>SKIN CAN FEEL</div>
        </div>
        {items.map(([w, kind, at, rot], i) => {
          const p = interpolate(t, [at - 0.06, at + 0.42], [0, 1], { ...clamp, easing: eo });
          const ic = interpolate(t, [at + 0.08, at + 0.5], [0, 1], { ...clamp, easing: eo });
          const lift = 1 - p;
          return (
            <div key={w} style={{
              position: "absolute", left: 110, top: 660 + i * 250, width: 860, height: 212, borderRadius: 30,
              background: "linear-gradient(180deg, #FFFDF8 0%, #F6F1E8 100%)",
              boxShadow: `0 ${26 + lift * 40}px ${50 + lift * 30}px rgba(80,55,25,${0.2 - lift * 0.08}), 0 4px 10px rgba(80,55,25,.12), inset 0 2px 0 rgba(255,255,255,.9)`,
              opacity: p, transform: `translateY(${lift * 140}px) rotate(${rot * (1 + lift * 2)}deg) scale(${0.95 + 0.05 * p})`,
              display: "flex", alignItems: "center", padding: "0 44px", gap: 36,
            }}>
              <div style={{
                width: 124, height: 124, borderRadius: "50%", flex: "none", background: GOLD, display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "inset 0 3px 0 rgba(255,250,225,.9), inset 0 -6px 12px rgba(150,95,20,.35), 0 8px 18px rgba(150,95,20,.28)",
              }}><Icon kind={kind} p={ic} /></div>
              <span style={{ fontFamily: anton, fontSize: 168, lineHeight: 1, letterSpacing: 2, ...INK_FACE }}>{w}</span>
              <span style={{ marginLeft: "auto", fontFamily: pop, fontWeight: 600, fontSize: 30, color: "rgba(27,26,23,.4)", fontVariantNumeric: "tabular-nums" }}>{String(i + 1).padStart(2, "0")}</span>
            </div>
          );
        })}
      </Board>
    </AbsoluteFill>
  );
};

// ---------- 29.30-30.93  "slow moisture loss": an illustrative chart on a raised panel (no numbers) ----------
export const ChartPack: React.FC<{ t0: number }> = ({ t0 }) => {
  const t = useT(t0);
  if (t < 29.3) return null;
  const wipe = interpolate(t, [29.32, 29.75], [0, 1], { ...clamp, easing: eio });
  const head = interpolate(t, [29.45, 29.9], [0, 1], { ...clamp, easing: eo });
  const panel = interpolate(t, [29.5, 29.95], [0, 1], { ...clamp, easing: eo });
  const bare = interpolate(t, [29.75, 30.25], [0, 1], { ...clamp, easing: eio });
  const balm = interpolate(t, [29.95, 30.6], [0, 1], { ...clamp, easing: eio });
  const ring = interpolate(t, [30.6, 31.0], [0, 1], clamp);
  // panel-local chart box
  const PW = 900, PH = 700, X0 = 90, X1 = 820, Y0 = 120, Y1 = 600;
  const bareY = (u: number) => Y0 + 30 + (Y1 - Y0 - 50) * (1 - Math.pow(1 - u, 2.3));
  const balmY = (u: number) => Y0 + 30 + (Y1 - Y0 - 50) * 0.36 * u;
  const pts = (fy: (u: number) => number, p: number) => {
    const out: [number, number][] = [];
    for (let i = 0; i <= Math.floor(48 * p); i++) { const u = i / 48; out.push([X0 + (X1 - X0) * u, fy(u)]); }
    return out;
  };
  const bp = pts(balmY, balm), sp = pts(bareY, bare);
  const line = (a: [number, number][]) => (a.length > 1 ? `M ${a.map(([x, y]) => `${x} ${y}`).join(" L ")}` : "");
  const area = bp.length > 1 ? `${line(bp)} L ${bp[bp.length - 1][0]} ${Y1} L ${X0} ${Y1} Z` : "";
  const end = bp[bp.length - 1] ?? [X0, balmY(0)];
  const lab = (p: number) => ({ opacity: p, transform: `translateY(${(1 - p) * 14}px)` });
  return (
    <AbsoluteFill style={{ clipPath: diagClip(wipe) }}>
      <Board t={t} t0={29.32} seed={3}>
        <div style={{ position: "absolute", left: 100, top: 300, ...lab(head) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 54, height: 4, borderRadius: 2, background: INK }} />
            <div style={{ fontFamily: pop, fontWeight: 800, fontSize: 40, letterSpacing: 7, color: INK }}>HELPS SLOW</div>
          </div>
          <div style={{ fontFamily: anton, fontSize: 150, lineHeight: 1, letterSpacing: 2, marginTop: 10, whiteSpace: "nowrap", ...INK_FACE }}>MOISTURE LOSS</div>
        </div>
        <div style={{
          position: "absolute", left: 90, top: 640, width: PW, height: PH, borderRadius: 36,
          background: "linear-gradient(180deg, #FFFDF8 0%, #F5EFE5 100%)",
          boxShadow: "0 40px 70px rgba(80,55,25,.22), 0 6px 14px rgba(80,55,25,.12), inset 0 2px 0 rgba(255,255,255,.95)",
          opacity: panel, transform: `translateY(${(1 - panel) * 90}px) scale(${0.96 + 0.04 * panel})`,
        }}>
          <svg width={PW} height={PH} style={{ position: "absolute" }}>
            <defs>
              <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#F2C960" stopOpacity="0.55" />
                <stop offset="1" stopColor="#F2C960" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="dotFill" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#FFF6D6" />
                <stop offset="0.5" stopColor="#F2C960" />
                <stop offset="1" stopColor="#B98425" />
              </radialGradient>
            </defs>
            {[0, 1, 2, 3].map((i) => <line key={i} x1={X0} x2={X1} y1={Y0 + (i * (Y1 - Y0)) / 4} y2={Y0 + (i * (Y1 - Y0)) / 4} stroke="rgba(27,26,23,.07)" strokeWidth={2} />)}
            <line x1={X0} y1={Y1} x2={X1} y2={Y1} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <line x1={X0} y1={Y1} x2={X0} y2={Y0 - 20} stroke={INK} strokeWidth={4} strokeLinecap="round" />
            {area && <path d={area} fill="url(#areaFill)" />}
            <path d={line(sp)} fill="none" stroke="#9B9284" strokeWidth={8} strokeDasharray="20 16" strokeLinecap="round" />
            <path d={line(bp)} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
            {balm > 0 && <>
              {ring > 0 && ring < 1 && <circle cx={end[0]} cy={end[1]} r={26 + ring * 40} fill="none" stroke="#E3B347" strokeWidth={5} opacity={1 - ring} />}
              <circle cx={end[0]} cy={end[1]} r={26} fill="url(#dotFill)" stroke={INK} strokeWidth={5} />
            </>}
          </svg>
          <div style={{ position: "absolute", left: X0 + 18, top: Y0 - 40, fontFamily: pop, fontWeight: 600, fontSize: 28, color: INK }}>Moisture</div>
          <div style={{ position: "absolute", right: PW - X1, top: Y1 + 16, fontFamily: pop, fontWeight: 600, fontSize: 28, color: INK }}>Time</div>
          <div style={{ position: "absolute", left: X0 + 360, top: bareY(0.7) - 66, fontFamily: pop, fontWeight: 600, fontSize: 28, color: "#6E675C", padding: "6px 16px", borderRadius: 999, background: "rgba(27,26,23,.06)", ...lab(interpolate(bare, [0.6, 1], [0, 1], clamp)) }}>Bare skin</div>
          <div style={{ position: "absolute", left: X0 + 250, top: balmY(0.6) - 92, fontFamily: pop, fontWeight: 800, fontSize: 30, color: INK, padding: "8px 18px", borderRadius: 999, background: GOLD, boxShadow: "0 6px 14px rgba(150,95,20,.25)", ...lab(interpolate(balm, [0.5, 1], [0, 1], clamp)) }}>With a moisturising layer</div>
          <div style={{ position: "absolute", left: X0, top: PH - 50, fontFamily: pop, fontWeight: 600, fontSize: 22, letterSpacing: 4, color: "rgba(27,26,23,.45)" }}>ILLUSTRATION</div>
        </div>
      </Board>
    </AbsoluteFill>
  );
};
