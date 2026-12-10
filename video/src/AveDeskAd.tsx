// AVE Studio "desk monitor" reel, 9:16, 12.03 s. A code-built desk scene whose monitor plays an AVE ad.
// Audio is the track lifted from the reference reel (public/ave/desk/audio.wav, about 129 BPM).
// Every cut below sits on a measured onset of that track. Pure function of the frame number.
import React from "react";
import { AbsoluteFill, Composition, Easing, Html5Audio, Img, interpolate, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadEmoji } from "@remotion/google-fonts/NotoColorEmoji";

const { fontFamily: MONT } = loadMont("normal", { weights: ["500", "600", "800"], subsets: ["latin"] });
const { fontFamily: BEBAS } = loadBebas("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: EMOJI } = loadEmoji("normal", { weights: ["400"], subsets: ["emoji"] });

const FPS = 30;
const DURATION = 361;
const SW = 1600; // monitor picture size in its own coordinates
const SH = 900;
const INK = "#080908";
const THEMES = {
  ave: {
    accent: "#C8FF2E", rgb: "200,255,46", g0: "#F7FFD6", g1: "#E2FF6E", g3: "#6FA800", g4: "#1E3200", keyLip: "#7da31a", keyHi: "#E0FF72",
    ball0: "#FBFFE8", ball1: "#E9FF90", ball3: "#7FB000", spill: "120,170,20", desk: "90,130,10", paper: "#EFEDE8",
    hook: ["CLAUDE BUILT OUR AD", "IN NOTHING BUT CODE"], with: "AVE Studio", preview: ["WAIT", "FOR IT"], tools: ["Cut", "Captions", "Motion", "Sound", "QA", "Deliver"],
    a: ["Just", "send", "it"], b: ["Watch", "it", "land"], c: ["Edits", "that", "land."], left: ["Raw footage", "Full set, 42 min", "Pick the moments", "Cut on the laugh", "Check every word"],
    right: ["Your clips", "Clip 01  Ready", "Clip 02  Ready", "Clip 03  Ready", "Clip 04  Next up"], tiles: ["HOOK", "PUNCH", "TAG"], sheet: "Post schedule", pill: "Exporting your clip",
  },
  apple: {
    accent: "#FF6A13", rgb: "255,106,19", g0: "#FFF1D0", g1: "#FFC56A", g3: "#C81E00", g4: "#3A0800", keyLip: "#a33d05", keyHi: "#FF9A55",
    ball0: "#FFE9E4", ball1: "#FF8D80", ball3: "#C8141C", spill: "190,30,20", desk: "150,30,20", paper: "#BFE3EE",
    hook: ["CLAUDE BUILT THIS AD", "IN NOTHING BUT CODE"], with: "Apple Intelligence", preview: ["HI", "THERE"], tools: ["Mail", "Notes", "Photos", "Music", "Maps", "Siri"],
    a: ["Just", "Ask", ""], b: ["See", "The", "Magic"], c: ["Pro", "Workflow", "Unleashed"], left: ["Mail", "Summarize this", "Reply for me", "Find the file", "Plan my week"],
    right: ["Notes", "Draft ready", "Photo cleaned", "Invite sent", "Next up"], tiles: ["WRITE", "ASK", "CREATE"], sheet: "Calendar", pill: "Processing",
  },
};
type Brand = keyof typeof THEMES;
let T = THEMES.ave; // set at the top of each frame from the composition's brand
const APPLE_PATH = "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701";
const PAPER_AT = 11.31;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const outC = Easing.out(Easing.cubic);
const inC = Easing.in(Easing.cubic);
const io = Easing.inOut(Easing.cubic);
const between = (t: number, a: number, b: number) => t >= a && t < b;
const ramp = (t: number, a: number, b: number, e: (x: number) => number = outC) =>
  interpolate(t, [a, b], [0, 1], { ...clamp, easing: e });

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// CSS matrix that maps a w x h box onto four screen points (TL, TR, BR, BL).
type P = [number, number];
function quad(w: number, h: number, [p0, p1, p2, p3]: [P, P, P, P]) {
  const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], sx = p0[0] - p1[0] + p2[0] - p3[0];
  const dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], sy = p0[1] - p1[1] + p2[1] - p3[1];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det, k = (dx1 * sy - sx * dy1) / det;
  const a = p1[0] - p0[0] + g * p1[0], b = p3[0] - p0[0] + k * p3[0];
  const d = p1[1] - p0[1] + g * p1[1], e = p3[1] - p0[1] + k * p3[1];
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${p0[0]},${p0[1]},0,1)`;
}

const WALL_M = quad(SW, SH, [[40, 566], [1044, 628], [1034, 1192], [36, 1236]]);
const KEYS_M = quad(1500, 560, [[196, 1612], [1026, 1520], [1046, 1706], [276, 1868]]);

// ---------- light on the monitor ----------
type Shape = { x: number; y: number; rx: number; ry: number };
const WEDGE: Shape = { x: 50, y: -8, rx: 34, ry: 105 };
const COL: Shape = { x: 50, y: 50, rx: 21, ry: 135 };
const WIDE: Shape = { x: 50, y: 50, rx: 58, ry: 160 };
const FLOOD: Shape = { x: 50, y: 40, rx: 125, ry: 170 };
const BAND: Shape = { x: 50, y: 106, rx: 86, ry: 50 };
const LOW: Shape = { x: 50, y: 108, rx: 62, ry: 26 };
const EMBER: Shape = { x: 50, y: 104, rx: 16, ry: 42 };
const BLOOMS: { a: number; b: number; from: Shape; to: Shape; peak: number }[] = [
  { a: -0.2, b: 0.62, from: WIDE, to: COL, peak: 1 },
  { a: 0.5, b: 1.15, from: BAND, to: LOW, peak: 0.85 },
  { a: 1.05, b: 2.3, from: EMBER, to: LOW, peak: 0.55 },
  { a: 2.3, b: 2.95, from: WEDGE, to: FLOOD, peak: 1 },
  { a: 2.75, b: 4.25, from: BAND, to: LOW, peak: 0.72 },
  { a: 4.3, b: 4.9, from: EMBER, to: BAND, peak: 0.8 },
  { a: 4.82, b: 5.42, from: COL, to: WIDE, peak: 1 },
  { a: 5.3, b: 6.92, from: LOW, to: EMBER, peak: 0.6 },
  { a: 6.86, b: 7.55, from: WEDGE, to: FLOOD, peak: 1 },
  { a: 7.45, b: 8.15, from: FLOOD, to: BAND, peak: 0.7 },
  { a: 8.0, b: 9.2, from: BAND, to: LOW, peak: 0.55 },
  { a: 9.05, b: 9.72, from: COL, to: FLOOD, peak: 1 },
  { a: 9.6, b: 10.9, from: BAND, to: LOW, peak: 0.62 },
  { a: 10.82, b: 11.33, from: EMBER, to: WEDGE, peak: 1 },
];

const bloomState = (t: number) =>
  BLOOMS.filter((b) => between(t, b.a, b.b)).map((b) => {
    const p = (t - b.a) / (b.b - b.a);
    const e = io(p);
    const s: Shape = {
      x: b.from.x + (b.to.x - b.from.x) * e,
      y: b.from.y + (b.to.y - b.from.y) * e,
      rx: b.from.rx + (b.to.rx - b.from.rx) * e,
      ry: b.from.ry + (b.to.ry - b.from.ry) * e,
    };
    const op = b.peak * interpolate(p, [0, 0.14, 0.62, 1], [0, 1, 1, 0], clamp);
    return { ...s, op };
  });

// How much light the monitor throws into the room (0 to 1).
const roomLight = (t: number) => {
  if (t >= PAPER_AT) return 1;
  const v = bloomState(t).reduce((n, b) => n + b.op * Math.min(1, (b.rx * b.ry) / 5500), 0);
  return Math.min(1, 0.12 + v * 0.95);
};

const Blooms: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ mixBlendMode: "screen" }}>
    {bloomState(t).map((b, i) => (
      <AbsoluteFill
        key={i}
        style={{
          opacity: b.op,
          background: `radial-gradient(ellipse ${b.rx}% ${b.ry}% at ${b.x}% ${b.y}%, ${T.g0} 0%, ${T.g1} 22%, ${T.accent} 42%, ${T.g3} 64%, ${T.g4} 84%, rgba(0,0,0,0) 100%)`,
        }}
      />
    ))}
  </AbsoluteFill>
);

// ---------- pieces shown on the monitor ----------
const Word: React.FC<{ t: number; at: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ t, at, style, children }) => {
  const p = ramp(t, at, at + 0.26);
  return (
    <span style={{ display: "inline-block", opacity: p, filter: `blur(${(1 - p) * 11}px)`, transform: `translateY(${(1 - p) * 16}px)`, ...style }}>
      {children}
    </span>
  );
};

const Center: React.FC<{ y?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y = 450, children, style }) => (
  <div
    style={{
      position: "absolute", left: 0, width: SW, top: y, transform: "translateY(-50%)", display: "flex", justifyContent: "center",
      alignItems: "center", gap: 22, fontFamily: MONT, fontWeight: 600, fontSize: 76, color: "#fff", letterSpacing: -1.5, whiteSpace: "nowrap", ...style,
    }}
  >
    {children}
  </div>
);

const AppleGlyph: React.FC<{ size: number; color?: string }> = ({ size, color = "#fff" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d={APPLE_PATH} fill={color} /></svg>
);

const Mark: React.FC<{ size: number; ink?: boolean }> = ({ size, ink }) => T === THEMES.apple ? <AppleGlyph size={size * 0.8} /> : (
  <div style={{ width: size, height: size * 0.56, overflow: "hidden", position: "relative" }}>
    <Img src={staticFile("ave/intro/logo-white-studio.png")} style={{ width: size, position: "absolute", top: 0, left: 0, filter: ink ? "invert(1)" : undefined }} />
  </div>
);

const Tile: React.FC<{ size: number; glow?: number }> = ({ size, glow = 0 }) => (
  <div
    style={{
      width: size, height: size, borderRadius: size * 0.27, display: "flex", alignItems: "center", justifyContent: "center",
      background: `linear-gradient(150deg, rgba(255,255,255,.26), rgba(255,255,255,.05) 55%, rgba(${T.rgb},.16))`,
      border: `${Math.max(2, size * 0.022)}px solid rgba(255,255,255,.82)`,
      boxShadow: `0 0 ${glow * 70}px rgba(${T.rgb},${glow}), inset 0 0 ${size * 0.12}px rgba(255,255,255,.35)`,
    }}
  >
    <Mark size={size * 0.7} />
  </div>
);

const Cursor: React.FC<{ x: number; y: number; press?: number }> = ({ x, y, press = 0 }) => (
  <svg width={64} height={76} viewBox="0 0 32 38" style={{ position: "absolute", left: x, top: y, transform: `scale(${1 - press * 0.22})`, transformOrigin: "0 0" }}>
    <path d="M3 2 L29 19 L17 21 L11 34 Z` fill={`rgba(${T.rgb},.22)`} stroke={T.accent} strokeWidth={2.4} strokeLinejoin=`round" />
  </svg>
);

// 0.05 to 2.4 s: With [mark] AVE Studio
const IntroLine: React.FC<{ t: number }> = ({ t }) => {
  const pop = ramp(t, 1.02, 1.32, Easing.out(Easing.back(1.8)));
  const tint = ramp(t, 1.49, 1.8);
  const cur = ramp(t, 1.5, 2.1, io);
  const press = interpolate(t, [2.1, 2.16, 2.3], [0, 1, 0], clamp);
  const gap = 14 + 164 * ramp(t, 1.02, 1.32);
  return (
    <>
      <Center>
        <Word t={t} at={0.07}>With</Word>
        <div style={{ width: gap, height: 10, position: "relative" }}>
          <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${pop * (1 - press * 0.13)})`, opacity: Math.min(1, pop * 3) }}>
            <Tile size={150} glow={tint * 0.45} />
          </div>
        </div>
        <Word t={t} at={0.56} style={{ color: interpolateColors(tint, [0, 1], ["#ffffff", T.accent]), fontWeight: 800 }}>{T.with}</Word>
      </Center>
      {t > 1.5 && <Cursor x={interpolate(cur, [0, 1], [1190, 662])} y={interpolate(cur, [0, 1], [760, 470])} press={press} />}
    </>
  );
};

const TOOL_AT = [2.74, 2.86, 3.04, 3.32, 3.78, 3.92];

const ToolIcon: React.FC<{ i: number }> = ({ i }) => {
  const c = { stroke: i % 2 ? T.accent : "#fff", strokeWidth: 3.4, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const p = [
    <path key="a" d="M14 12 L32 36 M34 12 L16 36 M12 36a5 5 0 1 0 .1 0 M36 36a5 5 0 1 0 .1 0" {...c} />,
    <path key="b" d="M9 16h30v18H9z M15 25h10 M29 25h4" {...c} />,
    <path key="c" d="M8 34c8-22 14-22 18-8s10 8 14-14" {...c} />,
    <path key="d" d="M9 24v0 M16 16v16 M24 10v28 M32 17v14 M39 23v2" {...c} />,
    <path key="e" d="M10 25l9 9 19-20" {...c} />,
    <path key="f" d="M24 9v22 M14 22l10 10 10-10 M10 39h28" {...c} />,
  ];
  return <svg width={48} height={48} viewBox="0 0 48 48">{p[i]}</svg>;
};

// 2.5 to 4.25 s: the glass edit suite.
const GlassSuite: React.FC<{ t: number }> = ({ t }) => {
  const rise = ramp(t, 2.42, 2.95, Easing.out(Easing.exp));
  const out = ramp(t, 4.05, 4.25, inC);
  const play = ramp(t, 2.86, 4.25, Easing.linear);
  const bars = React.useMemo(() => {
    const r = rng(77);
    return new Array(72).fill(0).map(() => 10 + r() * r() * 62);
  }, []);
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1300, opacity: 1 - out }}>
      <div
        style={{
          position: "absolute", left: 200, top: 120 + (1 - rise) * 560 + out * 40, width: 1200, height: 640, borderRadius: 54,
          transform: `rotateX(${17 + (1 - rise) * 28}deg) scale(${0.82 + rise * 0.18})`, transformOrigin: "50% 100%",
          background: `linear-gradient(170deg, rgba(255,255,255,.2), rgba(255,255,255,.04) 42%, rgba(${T.rgb},.08))`,
          border: "3px solid rgba(255,255,255,.72)", boxShadow: "inset 0 0 44px rgba(255,255,255,.2)", fontFamily: MONT, color: "#fff",
        }}
      >
        <div style={{ position: "absolute", left: 440, top: 40, width: 320, height: 200, borderRadius: 26, background: "#101210`, border: `4px solid ${T.accent}`, boxShadow: `0 0 54px rgba(${T.rgb},.6)`, overflow: `hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 74, letterSpacing: 1, color: "#fff" }}>
            {T.preview[0]} <span style={{ background: T.accent, color: INK, padding: "0 12px", borderRadius: 8 }}>{T.preview[1]}</span>
          </span>
        </div>
        <div style={{ position: "absolute", left: 66, right: 66, top: 266, height: 94, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {bars.map((b, i) => {
            const passed = i / bars.length < play;
            return <div key={i} style={{ width: 8, height: b, borderRadius: 4, background: passed ? T.accent : "rgba(255,255,255,.5)" }} />;
          })}
        </div>
        <div style={{ position: "absolute", top: 256, height: 114, width: 4, background: "#fff", left: 66 + 1068 * play }} />
        <div style={{ position: "absolute", left: 40, right: 40, top: 394, display: "flex", justifyContent: "space-between" }}>
          {T.tools.map((n, i) => {
            const p = ramp(t, TOOL_AT[i], TOOL_AT[i] + 0.2, Easing.out(Easing.back(2.4)));
            const big = i === 2 || i === 3;
            return (
              <div key={n} style={{ width: 176, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: Math.min(1, p * 2), transform: `translateY(${(big ? 0 : -14) + (1 - p) * 34}px) scale(${p})` }}>
                <div style={{ width: 92, height: 92, borderRadius: 30, background: "rgba(0,0,0,.5)", border: "2px solid rgba(255,255,255,.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ToolIcon i={i} />
                </div>
                <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: 0 }}>{n}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 710, top: 700 + (1 - rise) * 260, opacity: rise * (1 - out) }}>
        <Tile size={180} glow={0.55} />
      </div>
      <Cursor x={860} y={790 + (1 - rise) * 200} />
    </div>
  );
};

// White app screens that form the tunnel.
const appFont: React.CSSProperties = { fontFamily: MONT, color: "#171717", fontWeight: 600 };
const Phone: React.FC<{ w: number; h: number; children: React.ReactNode }> = ({ w, h, children }) => (
  <div style={{ width: w, height: h, borderRadius: 54, background: "#111", padding: 13, boxSizing: "border-box", boxShadow: "0 0 0 2px #3a3a3a" }}>
    <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 44, background: "#F7F6F2", overflow: "hidden", ...appFont }}>{children}</div>
  </div>
);

const ListScreen: React.FC<{ title: string; rows: string[]; pad?: number }> = ({ title, rows, pad = 40 }) => (
  <div style={{ padding: `34px 40px 34px ${pad}px` }}>
    <div style={{ fontSize: 44, fontWeight: 800, marginBottom: 16 }}>{title}</div>
    {rows.map((r, i) => (
      <div key={r} style={{ display: "flex", alignItems: "center", gap: 18, padding: "13px 0", borderBottom: "2px solid #dfddd6", fontSize: 30 }}>
        <div style={{ width: 22, height: 22, borderRadius: 11, background: i < 3 ? T.accent : "#c6c4bc", border: "2px solid #171717" }} />
        {r}
      </div>
    ))}
  </div>
);

const TileRow: React.FC = () => (
  <div style={{ display: "flex", justifyContent: "center", gap: 26, paddingTop: 58 }}>
    {[[T.tiles[0], T.accent], [T.tiles[1], "#171717"], [T.tiles[2], "#8d8c87"]].map(([s, c]) => (
      <div key={s} style={{ width: 196, height: 128, borderRadius: 22, background: c, display: "flex", alignItems: "center", justifyContent: "center", color: c === T.accent ? INK : "#fff", fontFamily: BEBAS, fontSize: 62 }}>{s}</div>
    ))}
  </div>
);

const Calendar: React.FC<{ scale?: number }> = ({ scale = 1 }) => (
  <div style={{ padding: 34 * scale }}>
    <div style={{ fontSize: 42 * scale, fontWeight: 800, marginBottom: 18 * scale }}>{T.sheet}</div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 10 * scale }}>
      {"MON TUE WED THU FRI SAT SUN".split(" ").map((d) => (
        <div key={d} style={{ fontSize: 22 * scale, textAlign: "center", color: "#55544f" }}>{d}</div>
      ))}
      {new Array(28).fill(0).map((_, i) => {
        const on = [1, 3, 5, 8, 10, 12, 15, 17, 19, 22, 24, 26].includes(i);
        return (
          <div key={i} style={{ height: 66 * scale, borderRadius: 12 * scale, background: on ? T.accent : "#e8e6df", fontSize: 26 * scale, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: on ? 800 : 500 }}>
            {i + 1}
          </div>
        );
      })}
    </div>
  </div>
);

// 5.3 to 7.1 s: four app screens fly in and hold around the line.
const Tunnel: React.FC<{ t: number }> = ({ t }) => {
  const inP = ramp(t, 5.3, 5.82, Easing.out(Easing.exp));
  const go = ramp(t, 6.86, 7.12, inC);
  const k = (1 - inP) * 1 + go * 1.15;
  const wall = (x: number, y: number, ry: number, rx: number) =>
    `translate(-50%,-50%) translate3d(${x * (1 + k)}px,${y * (1 + k)}px,${go * 240}px) rotateY(${ry}deg) rotateX(${rx}deg)`;
  const box = (tr: string, child: React.ReactNode) => <div style={{ position: "absolute", left: "50%", top: "50%", transform: tr, backfaceVisibility: "visible" }}>{child}</div>;
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 760, opacity: 1 - ramp(t, 7.06, 7.14) }}>
      {box(wall(-690, 0, 62, 0), <Phone w={900} h={500}><ListScreen title={T.left[0]} rows={T.left.slice(1)} pad={480} /></Phone>)}
      {box(wall(690, 0, -62, 0), <Phone w={900} h={500}><ListScreen title={T.right[0]} rows={T.right.slice(1)} /></Phone>)}
      {box(wall(0, -335, 0, -60), <Phone w={820} h={290}><TileRow /></Phone>)}
      {box(wall(0, 335, 0, 60), <Phone w={820} h={330}><Calendar scale={0.4} /></Phone>)}
    </div>
  );
};

// 7.05 to 8.1 s: a schedule sheet swings past the lens.
const SwingSheet: React.FC<{ t: number }> = ({ t }) => {
  const p = ramp(t, 7.0, 7.82, Easing.out(Easing.cubic));
  const out = ramp(t, 7.78, 8.08, inC);
  const blur = interpolate(t, [7.0, 7.32, 7.78, 8.06], [9, 2.5, 1.5, 12], clamp);
  return (
    <div style={{ position: "absolute", inset: 0, perspective: 1000, opacity: 1 - ramp(t, 8.02, 8.1) }}>
      <div style={{ position: "absolute", left: interpolate(p, [0, 1], [640, 120]) - out * 1150, top: interpolate(p, [0, 1], [1040, 250]) + out * 220, transform: `rotateX(${interpolate(p, [0, 1], [52, 24])}deg) rotateZ(${interpolate(p, [0, 1], [-34, 12]) + out * 26}deg) scale(1.08)`, filter: `blur(${blur}px)` }}>
        <Phone w={980} h={760}><Calendar scale={0.98} /></Phone>
      </div>
    </div>
  );
};

const PCT: [number, number][] = [[8.0, 7], [8.24, 43], [8.57, 76], [8.85, 88], [9.15, 95], [9.31, 98], [9.5, 100]];

// 8.0 to 9.65 s: export bar.
const Pill: React.FC<{ t: number }> = ({ t }) => {
  const idx = PCT.findIndex(([at]) => at > t);
  const a = idx <= 0 ? PCT[idx === 0 ? 0 : PCT.length - 1] : PCT[idx - 1];
  const b = idx <= 0 ? a : PCT[idx];
  const pct = idx === 0 ? 7 : b === a ? 100 : a[1] + (b[1] - a[1]) * outC(Math.min(1, (t - a[0]) / Math.min(0.2, b[0] - a[0])));
  const lead = ramp(t, 7.96, 8.3, Easing.out(Easing.exp));
  const w = interpolate(pct, [0, 100], [260, 1440]);
  const x = -300 + lead * 380;
  const out = ramp(t, 9.5, 9.68);
  const lines = ramp(t, 8.85, 9.45, io);
  return (
    <>
      <svg width={SW} height={SH} style={{ position: "absolute", opacity: lines * (1 - out * 0.8) }}>
        {new Array(7).fill(0).map((_, i) => (
          <path key={i} d={`M ${620 + i * 34} 900 C ${880 + i * 28} ${690 + i * 18}, ${1210 + i * 12} ${720 + i * 14}, 1600 ${500 + i * 44}`} stroke={i % 3 ? T.accent : T.g0} strokeWidth={5} fill="none" strokeDasharray="1500" strokeDashoffset={1500 - 1500 * lines} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: x, top: 340, width: w, height: 220, borderRadius: 110, background: `linear-gradient(90deg, rgba(${T.rgb},0), rgba(${T.rgb},.14) 40%, rgba(255,255,255,.2))`, border: "3px solid rgba(255,255,255,.76)", boxShadow: "inset 0 0 40px rgba(255,255,255,.18)", opacity: 1 - out }}>
        <div style={{ position: "absolute", right: 60, top: "50%", transform: "translateY(-50%)", fontFamily: MONT, fontWeight: 600, color: "#fff", fontSize: 108, letterSpacing: -3, fontVariantNumeric: "tabular-nums" }}>
          {Math.round(pct)}%
        </div>
        {w > 900 && <div style={{ position: "absolute", left: 70, top: "50%", transform: "translateY(-50%)", fontFamily: MONT, fontWeight: 600, color: "rgba(255,255,255,.82)", fontSize: 40 }}>{T.pill}</div>}
      </div>
    </>
  );
};

const LogoEnd: React.FC<{ t: number }> = ({ t }) => {
  const paper = t >= PAPER_AT;
  const p = ramp(t, 10.87, 11.12, Easing.out(Easing.back(1.5)));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: paper ? T.paper : undefined }}>
      <div style={{ transform: `scale(${(0.72 + p * 0.28) * (1 + (t - 10.87) * 0.018)})`, opacity: Math.min(1, p * 2) }}>
        {T === THEMES.apple ? <AppleGlyph size={250} color={paper ? "#000" : "#fff"} /> : <Img src={staticFile("ave/intro/logo-white-studio.png")} style={{ width: 560, display: "block", filter: paper ? "invert(1)" : undefined }} />}
      </div>
    </AbsoluteFill>
  );
};

const Screen: React.FC<{ t: number; flat?: boolean }> = ({ t, flat }) => (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <Blooms t={t} />
    {t < 2.46 && <AbsoluteFill style={{ opacity: 1 - ramp(t, 2.34, 2.46) }}><IntroLine t={t} /></AbsoluteFill>}
    {between(t, 2.42, 4.26) && <GlassSuite t={t} />}
    {between(t, 4.36, 6.13) && (
      <div style={{ opacity: 1 - ramp(t, 6.0, 6.12) }}>
        <Center y={470}>
          <Word t={t} at={4.39}>{T.a[0]}</Word>
          <Word t={t} at={4.71} style={T.a[2] ? undefined : { color: T.accent }}>{T.a[1]}</Word>
          {T.a[2] && <Word t={t} at={4.85} style={{ color: T.accent }}>{T.a[2]}</Word>}
        </Center>
      </div>
    )}
    {between(t, 5.3, 7.15) && <Tunnel t={t} />}
    {between(t, 6.12, 7.0) && (
      <div style={{ opacity: 1 - ramp(t, 6.86, 6.98) }}>
        <Center y={470}>
          <Word t={t} at={6.14}>{T.b[0]}</Word>
          <Word t={t} at={6.26}>{T.b[1]}</Word>
          <Word t={t} at={6.39} style={{ color: T.accent }}>{T.b[2]}</Word>
        </Center>
      </div>
    )}
    {between(t, 7.0, 8.1) && <SwingSheet t={t} />}
    {between(t, 7.96, 9.7) && <Pill t={t} />}
    {between(t, 9.61, 10.87) && (
      <div style={{ opacity: 1 - ramp(t, 10.76, 10.87) }}>
        <Center y={450} style={{ fontSize: 96 }}>
          <Word t={t} at={9.61}>{T.c[0]}</Word>
          <Word t={t} at={9.78}>{T.c[1]}</Word>
          <Word t={t} at={10.24} style={{ color: T.accent, fontWeight: 800 }}>{T.c[2]}</Word>
        </Center>
      </div>
    )}
    {t >= 10.87 && <LogoEnd t={t} />}
    {!flat && <AbsoluteFill style={{ background: "linear-gradient(112deg, rgba(255,255,255,.07) 0%, rgba(255,255,255,0) 26%, rgba(255,255,255,0) 72%, rgba(255,255,255,.035) 100%)", pointerEvents: "none" }} />}
  </AbsoluteFill>
);

// ---------- the room (never changes, so it is built once) ----------
const SLAT = 86;
const GAP = 36;
const WALL_X = -760;
const WALL_Y = -1150;
const Wall: React.FC = React.memo(() => {
  const slats: React.ReactNode[] = [];
  const r = rng(4242);
  for (let i = 0; i < 26; i++) {
    const x = i * (SLAT + GAP);
    const tone = 0.82 + r() * 0.26;
    const c = (n: number) => Math.round(n * tone);
    slats.push(<rect key={`s${i}`} x={x} y={0} width={SLAT} height={2950} fill={`rgb(${c(116)},${c(83)},${c(56)})`} />);
    slats.push(<rect key={`h${i}`} x={x} y={0} width={7} height={2950} fill="rgba(255,226,190,.22)" />);
    slats.push(<rect key={`d${i}`} x={x + SLAT - 12} y={0} width={12} height={2950} fill="rgba(0,0,0,.34)" />);
    for (let g = 0; g < 15; g++) {
      const gx = x + 7 + r() * (SLAT - 16);
      const w = r() * 12 - 6;
      slats.push(
        <path key={`g${i}-${g}`} d={`M${gx} 0 C${gx + w} 760,${gx - w} 1800,${gx + w * 0.4} 2950`} stroke={r() > 0.35 ? "rgba(46,27,13,.34)" : "rgba(226,184,132,.15)"} strokeWidth={0.8 + r() * 2.4} fill="none" />,
      );
    }
  }
  return (
    <svg width={3200} height={2950} style={{ position: "absolute", left: WALL_X, top: WALL_Y }}>
      <rect width={3200} height={2950} fill="#080706" />
      {slats}
    </svg>
  );
});

const Desk: React.FC<{ light: number }> = ({ light }) => (
  <>
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="deskG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2b1e16" />
          <stop offset="1" stopColor="#120c08" />
        </linearGradient>
      </defs>
      <polygon points="0,1508 1080,1466 1080,1920 0,1920" fill="url(#deskG)" />
      <polygon points="0,1508 1080,1466 1080,1474 0,1516" fill="#0a0706" />
      <DeskGrain />
    </svg>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1466, bottom: 0, opacity: 0.16 + light * 0.38, mixBlendMode: "screen", background: `radial-gradient(ellipse 72% 34% at 45% 2%, ${T.accent}, rgba(${T.desk},.45) 54%, rgba(0,0,0,0) 100%)` }} />
  </>
);

const DeskGrain: React.FC = React.memo(() => {
  const r = rng(9);
  return (
    <>
      {new Array(70).fill(0).map((_, i) => {
        const y = 1500 + r() * 420;
        const b = r() * 16;
        return <path key={i} d={`M0 ${y + 26} C320 ${y + 18 + b},720 ${y - b},1080 ${y - 24}`} stroke={r() > 0.5 ? "rgba(92,62,39,.22)" : "rgba(0,0,0,.26)"} strokeWidth={1 + r() * 3} fill="none" />;
      })}
    </>
  );
});

const ROWS: [string, number][][] = [
  [["esc", 1], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1], ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["-", 1], ["=", 1], ["back", 2], ["del", 1]],
  [["tab", 1.5], ["Q", 1], ["W", 1], ["E", 1], ["R", 1], ["T", 1], ["Y", 1], ["U", 1], ["I", 1], ["O", 1], ["P", 1], ["[", 1], ["]", 1], ["\\", 1.5], ["pgup", 1]],
  [["caps", 1.75], ["A", 1], ["S", 1], ["D", 1], ["F", 1], ["G", 1], ["H", 1], ["J", 1], ["K", 1], ["L", 1], [";", 1], ["'", 1], ["return", 2.25], ["pgdn", 1]],
  [["shift", 2.25], ["Z", 1], ["X", 1], ["C", 1], ["V", 1], ["B", 1], ["N", 1], ["M", 1], [",", 1], [".", 1], ["/", 1], ["shift", 1.75], ["up", 1], ["end", 1]],
  [["ctrl", 1.25], ["opt", 1.25], ["cmd", 1.25], ["", 6.25], ["cmd", 1], ["fn", 1], ["ctl", 1], ["left", 1], ["down", 1], ["right", 1]],
];

const Keyboard: React.FC = React.memo(() => {
  const U = 88;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1500, height: 560, transformOrigin: "0 0", transform: KEYS_M }}>
      <div style={{ position: "absolute", left: -4, top: 30, width: 1508, height: 570, borderRadius: 34, background: "#050505" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "linear-gradient(165deg,#34302b,#191816 55%,#0f0e0d)", border: "2px solid #4a443c" }} />
      <div style={{ position: "absolute", left: 44, top: 44 }}>
        {ROWS.map((row, y) => {
          let x = 0;
          return row.map(([l, w], i) => {
            const left = x;
            x += w;
            const lime = l === "esc" || l === "return";
            return (
              <div key={`${y}-${i}`} style={{ position: "absolute", left: left * U, top: y * 94, width: w * U - 7, height: 86, borderRadius: 15, background: lime ? T.keyLip : "#050505" }}>
                <div style={{ position: "absolute", left: 5, right: 5, top: 3, height: 66, borderRadius: 12, background: lime ? `linear-gradient(170deg,${T.keyHi},${T.accent})` : "linear-gradient(170deg,#3c3c40,#222226 60%,#19191c)", color: lime ? INK : "#b9b9bd", fontFamily: MONT, fontWeight: 600, fontSize: l.length > 1 ? 16 : 26, padding: "7px 10px", boxSizing: "border-box" }}>{l}</div>
              </div>
            );
          });
        })}
      </div>
    </div>
  );
});

const Ball: React.FC<{ light: number }> = ({ light }) => (
  <>
    <div style={{ position: "absolute", left: 650, top: 1040, width: 760, height: 760, borderRadius: 380, mixBlendMode: "screen", opacity: 0.5, background: `radial-gradient(circle, ${T.accent} 0%, rgba(${T.spill},.42) 26%, rgba(0,0,0,0) 68%)` }} />
    <div style={{ position: "absolute", left: 876, top: 1272, width: 232, height: 232, borderRadius: 116, background: `radial-gradient(circle at 40% 36%, ${T.ball0} 0%, ${T.ball1} 24%, ${T.accent} 56%, ${T.ball3} 100%)`, boxShadow: `0 0 ${70 + light * 40}px rgba(${T.rgb},.62)` }} />
    <div style={{ position: "absolute", left: 872, top: 1486, width: 260, height: 36, borderRadius: 130, background: `rgba(${T.rgb},.5)`, filter: "blur(14px)" }} />
  </>
);

const Hook: React.FC = () => (
  <div style={{ position: "absolute", left: 136, top: 1262, width: 660, padding: "16px 0 12px", borderRadius: 18, background: "#000", textAlign: "center", fontFamily: BEBAS, fontSize: 78, lineHeight: 1.03, letterSpacing: 1, color: "#fff" }}>
    <div>{T.hook[0]}</div>
    <div>{T.hook[1]} <span style={{ fontFamily: EMOJI, fontSize: 58 }}>🤯</span></div>
  </div>
);

export const AveDeskAd: React.FC<{ brand: Brand }> = ({ brand }) => {
  T = THEMES[brand];
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const light = roomLight(t);
  const paper = t >= PAPER_AT;
  return (
    <AbsoluteFill style={{ background: "#050403", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transformOrigin: "0 0", transform: WALL_M }}>
        <Wall />
        <div style={{ position: "absolute", left: -640, top: -620, width: SW + 1280, height: SH + 1240, mixBlendMode: "screen", opacity: 0.12 + light * 0.5, background: `radial-gradient(ellipse 50% 50% at 50% 50%, rgba(${paper ? "255,255,244" : T.rgb},.8), rgba(0,0,0,0) 100%)` }} />
        <div style={{ position: "absolute", left: 140, top: -86, width: 1320, height: 30, borderRadius: 15, background: "linear-gradient(180deg,#242424,#0c0c0c)" }} />
        <div style={{ position: "absolute", left: 160, top: -58, width: 1280, height: 5, background: "#EFFFF0", boxShadow: "0 0 34px 8px rgba(226,255,232,.5)" }} />
        <div style={{ position: "absolute", left: 742, top: -62, width: 120, height: 56, borderRadius: 8, background: "#0d0d0d" }} />
        <div style={{ position: "absolute", left: -18, top: -16, width: SW + 36, height: SH + 58, borderRadius: 12, background: "linear-gradient(180deg,#171717,#0a0a0a)", boxShadow: "0 0 0 2px #2c2c2c, 34px 44px 80px rgba(0,0,0,.72)" }} />
        <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, overflow: "hidden" }}>
          <Screen t={t} />
        </div>
      </div>

      {/* the top of the wall falls into shadow */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(3,3,3,.82) 0%, rgba(3,3,3,.42) 17%, rgba(3,3,3,.06) 29%, rgba(3,3,3,0) 100%)" }} />

      <Desk light={light} />
      <Ball light={light} />
      <Keyboard />
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.06 + light * 0.2, background: paper ? "radial-gradient(ellipse 80% 22% at 56% 86%, #fffff4, rgba(0,0,0,0) 100%)" : `radial-gradient(ellipse 80% 22% at 56% 86%, ${T.accent}, rgba(0,0,0,0) 100%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 96% 72% at 50% 52%, rgba(0,0,0,0) 62%, rgba(0,0,0,.48) 100%)" }} />
      <Hook />
      <Html5Audio src={staticFile("ave/desk/audio.wav")} />
    </AbsoluteFill>
  );
};

// The ad on its own: full frame, no room and no hook caption.
export const ScreenAd: React.FC<{ brand: Brand }> = ({ brand }) => {
  T = THEMES[brand];
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: SW, height: SH, transformOrigin: "0 0", transform: "scale(1.2)" }}>
        <Screen t={t} flat />
      </div>
      <Html5Audio src={staticFile("ave/desk/audio.wav")} />
    </AbsoluteFill>
  );
};

export const AveDeskAdComposition: React.FC = () => (
  <>
    <Composition id="AveDeskAd" component={AveDeskAd} defaultProps={{ brand: "ave" as Brand }} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="AveDeskApple" component={AveDeskAd} defaultProps={{ brand: "apple" as Brand }} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="AveScreenAd" component={ScreenAd} defaultProps={{ brand: "ave" as Brand }} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
    <Composition id="AppleScreenAd" component={ScreenAd} defaultProps={{ brand: "apple" as Brand }} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
  </>
);
