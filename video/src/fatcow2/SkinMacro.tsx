// Macro "inside the skin" scene: stratum corneum as glossy cells held together by a liquid-gold lipid matrix.
// mode "story": lipids flow in, moisture held in, outside particles bounce off, then the barrier cracks.
// mode "balm":  intact barrier, a tallow layer pours over the top and moisture stays in.
// Pure function of frame. All randomness is seeded.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { BUTTER, CREAM, rand, sans, serif } from "./theme";

const W = 1080, H = 1920;
const CW = 196, CH = 86, GX = 20, GY = 20, ROWS = 4, COLS = 7;
const WALL_TOP = 700;
const WALL_H = ROWS * CH + (ROWS - 1) * GY;
const WALL_BOT = WALL_TOP + WALL_H;
const X0 = -150;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const eio = Easing.bezier(0.65, 0, 0.35, 1);

type Props = { mode: "story" | "balm"; t0: number; dur: number; bigText?: boolean; v4?: boolean };

// v4 camera: five setups through the story (wide -> into the lipids -> back out for the barrier ->
// low angle on the moisture -> high angle on the outside world -> wide for the crack). Eased moves between them.
//            t     scale  cx   cy   rotateX
const CAM: [number, number, number, number, number][] = [
  [6.6, 1.0, 540, 900, 14], [8.72, 1.08, 540, 900, 12],
  [9.12, 2.35, 560, 796, 4], [10.25, 2.55, 610, 796, 4],
  [10.7, 1.04, 540, 880, 12], [11.26, 1.07, 540, 880, 12],
  [11.66, 1.45, 540, 1240, -10], [13.05, 1.52, 560, 1225, -10],
  [13.45, 1.4, 540, 600, 24], [15.05, 1.46, 520, 610, 24],
  [15.38, 1.08, 540, 900, 14], [17.1, 1.2, 540, 900, 14],
];
const camAt = (t: number) => {
  let i = 0;
  while (i < CAM.length - 1 && CAM[i + 1][0] <= t) i++;
  if (i >= CAM.length - 1) return CAM[CAM.length - 1];
  const a = CAM[i], b = CAM[i + 1];
  const p = eio(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
  return a.map((v, k) => (k === 0 ? t : v + (b[k] - v) * p)) as [number, number, number, number, number];
};

const Callout: React.FC<{ t: number; at: number; until?: number; x: number; y: number; tx: number; ty: number; text: string; align?: "left" | "right" }> = ({ t, at, until = 99, x, y, tx, ty, text, align = "left" }) => {
  const p = interpolate(t, [at, at + 0.55], [0, 1], { ...clamp, easing: eo });
  const out = interpolate(t, [until - 0.25, until], [1, 0], clamp);
  if (p <= 0 || out <= 0) return null;
  // dot on the cell -> diagonal -> short level elbow -> label centred on the elbow
  const dir = align === "left" ? 1 : -1;
  const ex = tx + dir * 44;
  const len = Math.hypot(tx - x, ty - y) + 44;
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", opacity: out }}>
        <circle cx={x} cy={y} r={10 * p} fill={CREAM} />
        <circle cx={x} cy={y} r={10 + 22 * p} fill="none" stroke={CREAM} strokeOpacity={0.45 * (1 - p) + 0.25} strokeWidth={2.5} />
        <polyline points={`${x},${y} ${tx},${ty} ${ex},${ty}`} fill="none" stroke={CREAM} strokeWidth={3} strokeLinejoin="round"
          strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      </svg>
      <div style={{
        position: "absolute", top: ty, left: align === "left" ? ex + 16 : undefined, right: align === "right" ? W - ex + 16 : undefined,
        fontFamily: sans, fontWeight: 800, fontSize: 40, letterSpacing: 6, lineHeight: 1, color: CREAM, whiteSpace: "nowrap",
        opacity: interpolate(t, [at + 0.25, at + 0.6], [0, 1], clamp) * out,
        transform: `translate(${(1 - p) * dir * -16}px, -50%)`,
        textShadow: "0 2px 0 rgba(0,0,0,.3), 0 3px 14px rgba(0,0,0,.55)",
      }}>{text}</div>
    </>
  );
};

export const SkinMacro: React.FC<Props> = ({ mode, t0, dur, bigText = true, v4 = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lt = frame / fps; // local seconds
  const t = t0 + lt; // timeline seconds (matches the voice)
  const story = mode === "story";

  // ---- state from time ----
  const lipid = story ? interpolate(t, [8.75, 9.6, 15.25, 16.4], [0.12, 1, 1, 0.06], clamp) : 1;
  const crack = story ? interpolate(t, [15.3, 16.9], [0, 1], { ...clamp, easing: eio }) : 0;
  const cool = crack; // colour cools / desaturates as the barrier fails
  const balm = !story ? interpolate(lt, [0.15, 1.1], [0, 1], { ...clamp, easing: eo }) : 0;

  // camera: slow dolly + drift, and a push-in toward the crack
  const dolly = interpolate(lt, [0, dur], [1.0, 1.12]) * (story ? interpolate(t, [15.2, 17.5], [1, 1.08], { ...clamp, easing: eio }) : 1);
  const driftX = Math.sin(lt * 0.5) * 14;
  const driftY = interpolate(lt, [0, dur], [10, -20]);

  // ---- cells ----
  const cells: React.ReactNode[] = [];
  const backCells: React.ReactNode[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const id = r * 31 + c * 7 + 3;
      const off = r % 2 ? (CW + GX) / 2 : 0;
      const x = X0 + c * (CW + GX) + off;
      const y = WALL_TOP + r * (CH + GY);
      const jx = (rand(id) - 0.5) * 54 * crack;
      const jy = (rand(id + 1) - 0.5) * 30 * crack;
      const rot = (rand(id + 2) - 0.5) * 14 * crack;
      const shrink = 1 - 0.1 * crack * rand(id + 3);
      cells.push(
        <g key={id} transform={`translate(${x + CW / 2 + jx} ${y + CH / 2 + jy}) rotate(${rot}) scale(${shrink})`}>
          <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={34} fill="url(#cell)" filter="url(#cellShadow)" />
          <rect x={-CW / 2 + 14} y={-CH / 2 + 8} width={CW - 28} height={CH * 0.36} rx={20} fill="url(#spec)" />
          <rect x={-CW / 2} y={-CH / 2} width={CW} height={CH} rx={34} fill="none" stroke="rgba(255,236,224,.55)" strokeWidth={2} />
          {/* fine skin texture */}
          <circle cx={-CW * 0.22 + rand(id + 5) * 30} cy={4} r={5} fill="rgba(160,90,70,.18)" />
          <circle cx={CW * 0.18 - rand(id + 6) * 30} cy={14} r={3.5} fill="rgba(160,90,70,.15)" />
        </g>,
      );
      backCells.push(
        <rect key={id} x={x + 60} y={y - 150} width={CW} height={CH} rx={34} fill="#B97E68" opacity={0.55} />,
      );
    }
  }

  // ---- lipid beads flowing along the mortar channels ----
  const beads: React.ReactNode[] = [];
  for (let r = 0; r < ROWS - 1; r++) {
    for (let k = 0; k < 9; k++) {
      const id = 900 + r * 17 + k;
      const sp = 40 + rand(id) * 60;
      const x = ((rand(id + 1) * 1400 + lt * sp * (r % 2 ? -1 : 1)) % 1400 + 1400) % 1400 - 160;
      const y = WALL_TOP + (r + 1) * (CH + GY) - GY / 2 + Math.sin(lt * 2 + k) * 2;
      beads.push(<circle key={id} cx={x} cy={y} r={3 + rand(id + 2) * 4} fill="#FFF3C4" opacity={0.85 * lipid} />);
    }
  }

  // ---- moisture droplets (glass) ----
  const showWater = !story || t >= 11.15;
  const waterIn = story ? interpolate(t, [11.15, 11.8], [0, 1], { ...clamp, easing: eo }) : interpolate(lt, [0.6, 1.2], [0, 1], clamp);
  const drops: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const id = 400 + i * 13;
    const r0 = 18 + rand(id) * 18;
    const x = 90 + i * 112 + (rand(id + 1) - 0.5) * 40;
    const per = 1.3 + rand(id + 2) * 0.7;
    const ph = ((lt + rand(id + 3) * per) % per) / per; // 0..1 bounce cycle
    const hop = Math.sin(ph * Math.PI); // 0 at floor, 1 at the barrier
    const floorY = 1430 + rand(id + 4) * 90;
    let y = floorY - hop * (floorY - (WALL_BOT + r0 + 26));
    let o = waterIn, s = 1;
    // squash at the moment it touches the barrier
    const squash = hop > 0.97 ? 1 - (hop - 0.97) * 4 : 1;
    if (story && t > 15.9) {
      const k = Math.max(0, t - 15.9 - rand(id + 5) * 0.8);
      y = WALL_BOT + 40 - k * 900 * (0.6 + rand(id + 6) * 0.6);
      o = interpolate(y, [WALL_TOP - 200, WALL_TOP + 100], [0, 1], clamp);
      s = interpolate(y, [WALL_TOP - 200, WALL_BOT], [0.4, 1], clamp);
    }
    if (o <= 0.01) continue;
    drops.push(
      <g key={id} transform={`translate(${x} ${y}) scale(${s * (2 - squash)} ${s * squash})`} opacity={o}>
        <circle r={r0 + 10} fill="url(#dropGlow)" />
        <circle r={r0} fill="url(#drop)" stroke="rgba(235,248,255,.75)" strokeWidth={1.6} />
        <ellipse cx={-r0 * 0.32} cy={-r0 * 0.38} rx={r0 * 0.32} ry={r0 * 0.2} fill="white" opacity={0.85} transform="rotate(-30)" />
        <circle cx={r0 * 0.35} cy={r0 * 0.4} r={r0 * 0.12} fill="white" opacity={0.35} />
      </g>,
    );
  }

  // ---- outside world: particles that bounce off the top of the barrier ----
  const outside: React.ReactNode[] = [];
  if (story && t >= 13.75 && t < 15.6) {
    for (let i = 0; i < 7; i++) {
      const id = 700 + i * 11;
      const k = t - 13.75 - i * 0.12;
      if (k < 0) continue;
      const x = 120 + i * 140 + (rand(id) - 0.5) * 60;
      const hit = 0.42;
      const y = k < hit ? interpolate(k, [0, hit], [260, WALL_TOP - 24], { easing: Easing.in(Easing.quad) })
        : WALL_TOP - 24 - (k - hit) * 700 + (k - hit) ** 2 * 900;
      const xo = k < hit ? 0 : (k - hit) * (rand(id + 1) - 0.5) * 500;
      const op = interpolate(k, [0, 0.1, 1.0, 1.3], [0, 1, 1, 0], clamp);
      outside.push(
        <g key={id} opacity={op}>
          <path transform={`translate(${x + xo} ${y}) rotate(${k * 200})`} d="M-16 -6 L-4 -18 L14 -10 L16 8 L2 16 L-14 10 Z" fill="#5A524C" stroke="#8D847C" strokeWidth={2} />
          {k > hit && k < hit + 0.45 && (
            <ellipse cx={x} cy={WALL_TOP - 6} rx={20 + (k - hit) * 260} ry={6 + (k - hit) * 40} fill="none"
              stroke={BUTTER} strokeWidth={4} opacity={1 - (k - hit) / 0.45} />
          )}
        </g>,
      );
    }
  }

  // ---- balm layer pouring over the top ----
  const wave = (x: number) => Math.sin(x / 120 + lt * 2.2) * 10 * (1 - balm * 0.6);
  let balmPath = "";
  if (!story) {
    const top = WALL_TOP - 30 - 90 * balm;
    const reach = -200 + balm * 1500;
    const pts: string[] = [];
    for (let x = -200; x <= reach; x += 40) pts.push(`${x} ${top + wave(x)}`);
    balmPath = `M -200 ${WALL_TOP - 10} L ${pts.join(" L ")} L ${reach} ${WALL_TOP - 10} Z`;
  }

  const filt = `saturate(${1 - (v4 ? 0.7 : 0.45) * cool}) hue-rotate(${-12 * cool}deg) brightness(${1 - 0.12 * cool})`;

  // v4: camera setups + a short jolt when the barrier cracks
  const cam = v4 && story ? camAt(t) : null;
  const amp = v4 && story ? interpolate(t, [15.3, 15.34, 15.8], [0, 16, 0], clamp) : 0;
  const sx = Math.sin(t * 95) * amp, sy = Math.cos(t * 80) * amp * 0.6;
  const camStyle: React.CSSProperties = cam
    ? { transform: `perspective(1800px) translate(${540 - cam[2] + sx + Math.sin(lt * 0.5) * 8}px, ${960 - cam[3] + sy}px) rotateX(${cam[4]}deg) scale(${cam[1]})`, transformOrigin: `${cam[2]}px ${cam[3]}px` }
    : { transform: `perspective(1800px) translate(${driftX}px, ${driftY}px) rotateX(${14 - lt * 0.6}deg) scale(${dolly})`, transformOrigin: "50% 48%" };
  // v4: a bright seal runs along the top of the wall on "barrier"
  const seal = v4 && story ? interpolate(t, [10.62, 11.1], [0, 1], { ...clamp, easing: eo }) * interpolate(t, [12.9, 13.3], [1, 0], clamp) : 0;

  return (
    <AbsoluteFill style={{ background: "radial-gradient(120% 80% at 50% 45%, #4A2C1F 0%, #24150F 55%, #0E0806 100%)", overflow: "hidden" }}>
      {/* bokeh */}
      <svg width={W} height={H} style={{ position: "absolute", filter: "blur(10px)" }}>
        {Array.from({ length: 16 }).map((_, i) => {
          const id = 50 + i * 9;
          const x = (rand(id) * W + lt * (10 + rand(id + 1) * 20)) % (W + 200) - 100;
          const y = rand(id + 2) * H;
          return <circle key={i} cx={x} cy={y} r={20 + rand(id + 3) * 60} fill={i % 3 ? "#E9B98F" : BUTTER} opacity={0.05 + rand(id + 4) * 0.08} />;
        })}
      </svg>

      <AbsoluteFill style={{ ...camStyle, filter: filt }}>
        {/* far layer: depth of field */}
        <svg width={W} height={H} style={{ position: "absolute", filter: "blur(9px)", opacity: 0.7 }}>
          <rect x={-200} y={WALL_TOP - 160} width={1500} height={WALL_H} rx={40} fill="#8E5B3C" opacity={0.35 * lipid} />
          {backCells}
        </svg>

        <svg width={W} height={H} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="cell" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F9DCCB" />
              <stop offset="0.55" stopColor="#EDB79F" />
              <stop offset="1" stopColor="#D2927A" />
            </linearGradient>
            <linearGradient id="spec" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="white" stopOpacity="0.55" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <filter id="cellShadow" x="-20%" y="-30%" width="140%" height="170%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#2A130A" floodOpacity="0.55" />
            </filter>
            <linearGradient id="lipid" x1="0" y1="0" x2="1" y2="0" gradientTransform={`translate(${((lt * 0.35) % 1) * 2 - 1} 0)`}>
              <stop offset="0" stopColor="#D9A23A" />
              <stop offset="0.42" stopColor="#F4CF6B" />
              <stop offset="0.5" stopColor="#FFF0B8" />
              <stop offset="0.58" stopColor="#F4CF6B" />
              <stop offset="1" stopColor="#D9A23A" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="22" />
            </filter>
            <radialGradient id="drop" cx="0.38" cy="0.35" r="0.75">
              <stop offset="0" stopColor="#E9F7FF" stopOpacity="0.95" />
              <stop offset="0.55" stopColor="#7CC3F0" stopOpacity="0.75" />
              <stop offset="1" stopColor="#2E7DB8" stopOpacity="0.85" />
            </radialGradient>
            <radialGradient id="dropGlow">
              <stop offset="0.6" stopColor="#7CC3F0" stopOpacity="0.35" />
              <stop offset="1" stopColor="#7CC3F0" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="balm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFF4C9" />
              <stop offset="0.3" stopColor="#F6D77E" />
              <stop offset="1" stopColor="#D9A23A" />
            </linearGradient>
          </defs>

          {/* lipid matrix + glow */}
          <rect x={-200} y={WALL_TOP - 14} width={1500} height={WALL_H + 28} rx={30} fill={BUTTER} opacity={0.55 * lipid} filter="url(#glow)" />
          <rect x={-200} y={WALL_TOP - 14} width={1500} height={WALL_H + 28} rx={30} fill="url(#lipid)" opacity={lipid} />
          {beads}
          {cells}

          {/* balm layer */}
          {!story && <>
            <path d={balmPath} fill={BUTTER} opacity={0.5} filter="url(#glow)" />
            <path d={balmPath} fill="url(#balm)" stroke="rgba(255,248,220,.9)" strokeWidth={3} />
          </>}

          {seal > 0 && (() => {
            const x1 = -200 + seal * 1500;
            return <>
              <line x1={-200} y1={WALL_TOP - 16} x2={x1} y2={WALL_TOP - 16} stroke="#FFF6D8" strokeWidth={22} strokeLinecap="round" opacity={0.5 * seal} filter="url(#glow)" />
              <line x1={-200} y1={WALL_TOP - 16} x2={x1} y2={WALL_TOP - 16} stroke="#FFF6D8" strokeWidth={6} strokeLinecap="round" opacity={0.95} />
              {seal < 1 && <circle cx={x1} cy={WALL_TOP - 16} r={11} fill="white" />}
            </>;
          })()}
          {showWater && drops}
          {outside}
        </svg>
        {/* v3 callouts live inside the camera move so each dot stays pinned to its cell */}
        {story && !bigText && v4 && <Callout t={t} at={7.0} until={8.78} x={200} y={WALL_BOT - 30} tx={250} ty={1270} text="OUTER LAYER" />}
        {story && !bigText && !v4 && <>
          <Callout t={t} at={7.0} until={11.0} x={200} y={WALL_BOT - 30} tx={250} ty={1270} text="OUTER LAYER" />
          <Callout t={t} at={8.9} until={11.0} x={760} y={WALL_BOT - CH - GY / 2} tx={700} ty={1390} text="LIPIDS" align="right" />
        </>}
        {!story && !bigText && <Callout t={t} at={t0 + 0.7} until={29.75} x={760} y={WALL_TOP - 90} tx={640} ty={470} text="TALLOW LAYER" align="left" />}
      </AbsoluteFill>

      {/* labels sit outside the camera move so they stay crisp */}
      {story && bigText && <>
        <Callout t={t} at={7.0} until={10.5} x={300} y={WALL_TOP + 40} tx={90} ty={450} text="OUTER LAYER" />
        <Callout t={t} at={8.9} until={10.5} x={640} y={WALL_TOP + CH + GY / 2} tx={700} ty={540} text="LIPIDS" />
        <Callout t={t} at={14.38} until={15.3} x={420} y={WALL_TOP - 30} tx={130} ty={430} text="OUTSIDE WORLD" />
      </>}
      {!story && bigText && <Callout t={t} at={t0 + 0.7} x={760} y={WALL_TOP - 90} tx={640} ty={470} text="TALLOW LAYER" align="left" />}

      {/* SKIN BARRIER title on "barrier" */}
      {story && bigText && (() => {
        const p = interpolate(t, [10.6, 11.15], [0, 1], { ...clamp, easing: eo });
        const o = interpolate(t, [13.6, 13.9], [1, 0], clamp);
        if (p <= 0 || o <= 0) return null;
        return (
          <div style={{ position: "absolute", top: 330, width: W, textAlign: "center", fontFamily: serif, fontStyle: "italic", fontSize: 150, color: CREAM, opacity: p * o, filter: `blur(${(1 - p) * 12}px)`, transform: `translateY(${(1 - p) * 30}px)`, letterSpacing: -2, textShadow: "0 6px 40px rgba(0,0,0,.5)" }}>
            skin <span style={{ color: BUTTER }}>barrier</span>
          </div>
        );
      })()}

      {/* DRY / TIGHT / ROUGH */}
      {story && bigText && ([["dry", 17.72, 290, -60], ["tight", 18.38, 520, 50], ["rough", 18.94, 750, -30]] as [string, number, number, number][]).map(([w, at, y, x]) => {
        const p = interpolate(t, [at - 0.03, at + 0.4], [0, 1], { ...clamp, easing: eo });
        if (p <= 0) return null;
        return (
          <div key={w} style={{ position: "absolute", top: y - 110, width: W, textAlign: "center", fontFamily: serif, fontStyle: "italic", fontSize: 230, lineHeight: 1, color: CREAM, opacity: p, transform: `translate(${x}px, ${(1 - p) * 50}px) scale(${1.15 - 0.15 * p})`, filter: `blur(${(1 - p) * 16}px)`, textShadow: "0 10px 50px rgba(0,0,0,.55)" }}>{w}</div>
        );
      })}

      {/* film grain + vignette */}
      <svg width={W} height={H} style={{ position: "absolute", mixBlendMode: "overlay", opacity: 0.35 }}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={frame % 30} /></filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(110% 75% at 50% 48%, transparent 55%, rgba(0,0,0,.55) 100%)" }} />
    </AbsoluteFill>
  );
};
