// Shared pieces for Brenda Pontiff's Nov 2026 order (BrendaDuck.tsx, BrendaSanta.tsx), on top of BrendaKit:
// the typed hook, a positionable motion card, SFX, and her NEW end card (asked for 2026-11-17):
// start on the dark end card she loves (blurred freeze, tagline, her name), then a cut-out of her
// swoops in, then a second later the word FOLLOW swooshes in at the bottom. No AVE credit.
import React from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { BrendaKit } from "../../BrendaJoke";

export const { Caption, CapLine, CapTheme, Slam, wave, LIME, OFF, INK, SHADOW, ANTON, MONT, INTER, MARKER, FPS } = BrendaKit;
export type Cap = Parameters<typeof Caption>[0]["cap"];
export const f = (s: number) => Math.round(s * FPS);
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const ease = Easing.out(Easing.cubic);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const PURPLE = "#7B4DFF";
export const PAPER = "#F4EEDF";

// Steady framing that never loses her: the crop holds still, and when she walks off-centre it glides
// (0.6 s ease) to re-centre, then holds again (no face-chasing jitter). keys = [[seconds, crop centre x]].
export const cxAt = (sec: number, keys: [number, number][]) => {
  let c = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [k, v] = keys[i];
    if (sec < k) break;
    const e = Easing.inOut(Easing.cubic)(Math.min(1, (sec - k) / 0.6));
    c = c + (v - c) * e;
  }
  return c;
};

export const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(3)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

export const RoughFilter: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="rough">
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves={2} seed={4} />
        <feDisplacementMap in="SourceGraphic" scale={5} />
      </filter>
    </defs>
  </svg>
);

// ---------- Holiday bits (Santa clips only): drawn on the text and graphics, never on the video.
export const SantaHat: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.87} viewBox="0 0 150 130" style={{ overflow: "visible", display: "block" }}>
    <path d="M 14 104 C 30 40 70 6 118 22 C 104 40 96 70 100 104 Z" fill="#D7262E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 60 40 C 74 30 90 24 104 26" stroke="#ff7a7a" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
    <circle cx={122} cy={22} r={16} fill={OFF} stroke={INK} strokeWidth={4} />
    <rect x={4} y={94} width={110} height={30} rx={15} fill={OFF} stroke={INK} strokeWidth={4} />
  </svg>
);
export const Holly: React.FC<{ w: number }> = ({ w }) => (
  <svg width={w} height={w * 0.75} viewBox="-60 -45 120 90" style={{ overflow: "visible", display: "block" }}>
    {[-1, 1].map((s) => <path key={s} transform={`scale(${s} 1)`} d="M 0 0 C 10 -12 22 -6 30 -18 C 34 -6 42 -2 52 -6 C 46 4 50 12 44 20 C 34 14 26 18 20 26 C 16 14 8 12 0 0 Z" fill="#2E9E4F" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />)}
    {[[-8, -4], [8, -4], [0, 8]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#E8322E" stroke={INK} strokeWidth={3} />)}
  </svg>
);
const Flake: React.FC<{ r: number; color: string }> = ({ r, color }) => (
  <svg width={r * 2} height={r * 2} viewBox="-12 -12 24 24" style={{ overflow: "visible", display: "block" }}>
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`} stroke={color} strokeWidth={2.2} strokeLinecap="round" fill="none">
        <path d="M 0 -11 L 0 11" /><path d="M -3 -8 L 0 -5 L 3 -8 M -3 8 L 0 5 L 3 8" />
      </g>
    ))}
  </svg>
);

// Captions (BrendaKit lines), block moved to `top`. When she speaks AS someone (her nephew, Grammy, Mom...),
// a lime speaker badge sits on top of the block for those captions: `voices` = [[from, to, "NEPHEW"], ...].
export type Holiday = "candy" | "star";
const PCaption: React.FC<{ cap: Cap; top: number; who?: string; holiday?: Holiday }> = ({ cap, top, who, holiday }) => {
  const frame = useCurrentFrame();
  const from = f(cap.t0) - 1;
  const to = f(cap.t1);
  if (frame < from || frame >= to) return null;
  const out = interpolate(frame, [to - 3, to], [1, 0], clamp);
  const b = spring({ frame: frame - from, fps: FPS, config: { damping: 12, stiffness: 240 } });
  // Holiday: snowflakes spin in beside a key or punch line when it lands, then twinkle out.
  const key = cap.lines.find((l) => l.kind === "lime" || l.kind === "punch");
  const kAt = key ? f(key.t) : 0;
  const fl = key ? spring({ frame: frame - kAt, fps: FPS, config: { damping: 11, stiffness: 200 } }) : 0;
  const flOut = key ? interpolate(frame, [kAt + 30, kAt + 42], [1, 0], clamp) : 0;
  const halfW = key ? Math.min(470, Math.min(960, 0.48 * key.text.length * 124) / 2 + 30) : 0;
  return (
    <div style={{ position: "absolute", top, height: 420, width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", opacity: out }}>
      {who && (
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, background: holiday === "candy" ? "#E8322E" : holiday === "star" ? "#FFD24A" : LIME, color: holiday === "candy" ? OFF : INK, fontFamily: INTER, fontWeight: 800, fontSize: 34, letterSpacing: 5, padding: "10px 24px 10px 18px", borderRadius: 999, boxShadow: `0 0 0 4px ${INK}, 0 8px 18px rgba(0,0,0,0.45)`, marginBottom: 14, transform: `scale(${0.7 + 0.3 * b}) rotate(-2deg)` }}>
          <svg width={34} height={32} viewBox="0 0 28 26"><path d="M 3 3 H 25 V 17 H 12 L 6 23 V 17 H 3 Z" fill={holiday === "candy" ? OFF : INK} /></svg>
          {who}
          {holiday === "candy" && <div style={{ position: "absolute", left: -30, top: -40, transform: "rotate(-24deg)" }}><SantaHat w={58} /></div>}
          {holiday === "star" && (
            <svg width={46} height={46} viewBox="-12 -12 24 24" style={{ position: "absolute", left: -22, top: -24, overflow: "visible", transform: `rotate(${frame * 2}deg)` }}>
              <path d="M 0 -11 Q 2 -2 11 0 Q 2 2 0 11 Q -2 2 -11 0 Q -2 -2 0 -11 Z" fill="#FFF6C8" stroke={INK} strokeWidth={1.5} />
            </svg>
          )}
        </div>
      )}
      {cap.lines.map((l, i) => <CapLine key={i} line={l} />)}
      {holiday && key && frame >= kAt && (
        <>
          {[[-1, -70, 30, 0], [1, -96, 22, 1], [1, 40, 16, 2]].map(([s, dy, r, i]) => (
            <div key={i} style={{ position: "absolute", left: 540 + s * halfW - r, top: 210 + dy - r, opacity: Math.min(1, fl * 1.5) * flOut, transform: `scale(${fl}) rotate(${(1 - fl) * 180 + (frame - kAt) * 2}deg)` }}>
              {holiday === "star" ? (
                <svg width={r * 2.4} height={r * 2.4} viewBox="-12 -12 24 24" style={{ overflow: "visible", display: "block" }}>
                  <path d="M 0 -11 Q 2 -2 11 0 Q 2 2 0 11 Q -2 2 -11 0 Q -2 -2 0 -11 Z" fill={i === 1 ? "#FFF6C8" : "#FFD24A"} stroke={INK} strokeWidth={1.2} />
                </svg>
              ) : (
                <Flake r={r} color={i === 1 ? "#FF5A5A" : OFF} />
              )}
            </div>
          ))}
        </>
      )}
    </div>
  );
};
export const Captions: React.FC<{ caps: Cap[]; top: number; until: number; voices?: [number, number, string][]; holiday?: Holiday }> = ({ caps, top, until, voices = [], holiday }) => {
  const frame = useCurrentFrame();
  if (frame >= f(until)) return null;
  return (
    <CapTheme.Provider value={holiday === "candy" ? { accent: "#FF3B3B", underline: "candy" } : holiday === "star" ? { accent: "#FFD24A", underline: "gold" } : { accent: LIME, underline: "squiggle" }}>
    <AbsoluteFill>
      {caps.map((c, i) => <PCaption key={i} cap={c} top={top} holiday={holiday} who={voices.find(([a, b]) => c.t0 >= a - 0.05 && c.t0 < b)?.[2]} />)}
    </AbsoluteFill>
    </CapTheme.Provider>
  );
};

// Typed kicker + slammed two-line title (the Brenda hook), placed by the caller.
export const Hook: React.FC<{ k1: string; k2: string; a: string; b: string; size?: number; until?: number; left?: number; top?: number; align?: "left" | "center"; color?: string }> = ({ k1, k2, a: l1, b: l2, size = 128, until = 3.0, left = 40, top = 150, align = "left", color = LIME }) => {
  const frame = useCurrentFrame();
  if (frame >= f(until)) return null;
  const typed = Math.floor(interpolate(frame, [2, 26], [0, k1.length + k2.length], clamp));
  const a = spring({ frame: frame - 8, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const b = spring({ frame: frame - 13, fps: FPS, config: { damping: 14, stiffness: 220 } });
  const draw = interpolate(frame, [20, 32], [1, 0], clamp);
  const out = interpolate(frame, [f(until) - 5, f(until)], [1, 0], clamp);
  const cursor = typed < k1.length + k2.length || Math.floor(frame / 6) % 2 === 0;
  const origin = align === "left" ? "left center" : "center center";
  const lh = Math.round(size * 1.05);
  return (
    <div style={{ position: "absolute", left: align === "left" ? left : 0, right: align === "left" ? undefined : 0, top, opacity: out, textAlign: align, display: "flex", flexDirection: "column", alignItems: align === "left" ? "flex-start" : "center" }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 27, letterSpacing: 7, color: LIME, textShadow: SHADOW, height: 36 }}>{k1.slice(0, typed)}</div>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 17, letterSpacing: 4.5, color: OFF, textShadow: SHADOW, height: 30 }}>
        {k2.slice(0, Math.max(0, typed - k1.length))}
        {cursor ? <span style={{ display: "inline-block", width: 10, height: 18, background: LIME, marginLeft: 5 }} /> : null}
      </div>
      <div style={{ fontFamily: ANTON, fontSize: size, lineHeight: `${lh}px`, color: OFF, letterSpacing: 1, textShadow: SHADOW, opacity: a, transform: `scale(${1.18 - 0.18 * a})`, transformOrigin: origin, marginTop: 10, whiteSpace: "nowrap" }}>{l1}</div>
      <div style={{ position: "relative", fontFamily: ANTON, fontSize: size, lineHeight: `${lh}px`, color, letterSpacing: 1, textShadow: SHADOW, opacity: b, transform: `scale(${1.18 - 0.18 * b})`, transformOrigin: origin, whiteSpace: "nowrap" }}>
        {l2}
        <svg viewBox="0 0 400 30" style={{ position: "absolute", left: align === "left" ? 0 : "50%", marginLeft: align === "left" ? 0 : -200, width: 400, top: lh, height: 34, overflow: "visible" }}>
          <path d="M 6 20 C 100 6 230 4 394 14" pathLength={1} fill="none" stroke={LIME} strokeWidth={8} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} />
          <path d="M 40 27 C 140 18 260 17 350 23" pathLength={1} fill="none" stroke={LIME} strokeWidth={4} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} opacity={0.6} />
        </svg>
      </div>
    </div>
  );
};

// The shared motion card shell (dark purple, lime pill tag, tape strip, spring in, float, tuck out).
export const Card: React.FC<{ a: number; b: number; tag: React.ReactNode; left: number; top: number; width?: number; tilt?: number; holiday?: boolean; children: React.ReactNode }> = ({ a, b, tag, left, top, width = 404, tilt = -2, holiday, children }) => {
  const frame = useCurrentFrame();
  if (frame < f(a) || frame >= f(b)) return null;
  const s = spring({ frame: frame - f(a), fps: FPS, config: { damping: 13, stiffness: 170 } });
  const out = interpolate(frame, [f(b) - 7, f(b)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const t = frame / FPS;
  const float = Math.sin(t * 2.2) * 4;
  const rot = tilt - 9 * (1 - s) + 7 * out + Math.sin(t * 1.7) * 0.5;
  return (
    <div style={{ position: "absolute", left, top: top + float + (1 - s) * 50, width, opacity: Math.min(1, s * 1.5) * (1 - out), transform: `rotate(${rot}deg) scale(${(0.72 + 0.28 * s) * (1 - 0.15 * out)})`, transformOrigin: "30% 0%" }}>
      <div style={{ position: "relative", borderRadius: 26, background: "linear-gradient(160deg, #221737 0%, #120d1d 70%)", border: "2px solid rgba(255,255,255,0.10)", boxShadow: `0 0 0 3px ${INK}, 0 18px 40px rgba(0,0,0,0.55)`, padding: "40px 24px 22px", overflow: "visible" }}>
        <div style={{ position: "absolute", left: 22, top: -18, background: LIME, color: INK, fontFamily: INTER, fontWeight: 800, fontSize: 18, letterSpacing: 4, padding: "8px 16px", borderRadius: 999, boxShadow: `0 0 0 3px ${INK}`, whiteSpace: "nowrap" }}>{tag}</div>
        {holiday ? (
          <>
            {/* wrapped like a present: a red ribbon down the right side and a bow on the corner */}
            <div style={{ position: "absolute", right: 46, top: 0, bottom: 0, width: 16, background: "#D7262E", opacity: 0.9 }} />
            <svg width={110} height={80} viewBox="-55 -40 110 80" style={{ position: "absolute", right: 0, top: -40, overflow: "visible" }}>
              <path d="M 0 0 C -30 -34 -54 -14 -40 2 C -30 12 -12 6 0 0 Z M 0 0 C 30 -34 54 -14 40 2 C 30 12 12 6 0 0 Z" fill="#E8322E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M 0 0 L -18 34 L -8 32 M 0 0 L 16 36 L 6 32" stroke="#E8322E" strokeWidth={8} fill="none" strokeLinecap="round" />
              <circle r={9} fill="#B71C1C" stroke={INK} strokeWidth={3} />
            </svg>
          </>
        ) : (
          <div style={{ position: "absolute", right: 26, top: -14, width: 92, height: 30, background: "rgba(244,238,223,0.6)", transform: "rotate(9deg)", boxShadow: "0 2px 4px rgba(0,0,0,0.3)" }} />
        )}
        {children}
      </div>
    </div>
  );
};

export const Star4: React.FC<{ x: number; y: number; r: number; fill: string; rot?: number; opacity?: number }> = ({ x, y, r, fill, rot = 0, opacity = 1 }) => (
  <path d={`M 0 ${-r} Q ${r * 0.18} ${-r * 0.18} ${r} 0 Q ${r * 0.18} ${r * 0.18} 0 ${r} Q ${-r * 0.18} ${r * 0.18} ${-r} 0 Q ${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`} fill={fill} opacity={opacity} transform={`translate(${x} ${y}) rotate(${rot})`} />
);

export const Heart: React.FC<{ x: number; y: number; s: number; fill?: string }> = ({ x, y, s, fill = "#FF5A7A" }) => (
  <path d="M 0 8 C -14 -2 -14 -14 -6 -16 C -2 -17 0 -14 0 -11 C 0 -14 2 -17 6 -16 C 14 -14 14 -2 0 8 Z" fill={fill} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" transform={`translate(${x} ${y}) scale(${s})`} />
);

// ---------- The new end card. `at` = start (clip seconds). The background (her blurred freeze)
// is drawn by the clip; this draws the dark wash and everything on top. `cutout` = a square photo of her
// (shown in a circle like a profile picture; the free cut-out bled past the circle, user 2026-11-17).
export const END_TIMES = { visual: 0.8, follow: 1.8 }; // seconds after the end card starts
export const EndCardFollow: React.FC<{ at: number; tagline: string; live: React.ReactNode; cutout: string; cutoutW: number; holiday?: Holiday }> = ({ at, tagline, live, cutout, cutoutW, holiday }) => {
  const frame = useCurrentFrame();
  const s0 = f(at);
  if (frame < s0) return null;
  const t = frame - s0;
  const o = interpolate(t, [0, 6], [0, 1], clamp);
  const tag = spring({ frame: t - 2, fps: FPS, config: { damping: 12, stiffness: 200 } });
  const draw = interpolate(t, [14, 24], [1, 0], { ...clamp, easing: ease });
  const sub = interpolate(t, [18, 26], [0, 1], { ...clamp, easing: ease });
  // Her round photo (like a profile picture) swoops in from the lower right on an arc, overshoots, settles.
  const v0 = f(END_TIMES.visual);
  const sw = spring({ frame: t - v0, fps: FPS, config: { damping: 12, stiffness: 120 } });
  const vx = lerp(720, 0, sw);
  const vy = lerp(560, 0, sw) - Math.sin(Math.min(1, sw) * Math.PI) * 160;
  const vr = lerp(35, 0, sw) + Math.sin((t - v0) / 16) * 1.2;
  const ring = interpolate(t, [v0 + 6, v0 + 20], [1, 0], { ...clamp, easing: ease });
  const zoom = 1.04 + 0.04 * interpolate(t, [v0, v0 + 120], [0, 1], clamp);
  // FOLLOW: a lime brush stroke wipes in, the letters ride in on it one by one, a "+" pops on her photo,
  // then a lime wave runs through the letters and the word breathes.
  const hat = spring({ frame: t - v0 - 14, fps: FPS, config: { damping: 11, stiffness: 170 } });
  const f0 = f(END_TIMES.follow);
  const stroke = interpolate(t, [f0, f0 + 7], [1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const plus = spring({ frame: t - f0 - 12, fps: FPS, config: { damping: 9, stiffness: 220 } });
  const wv = interpolate(t, [f0 + 20, f0 + 38], [-1, 7], clamp);
  const breathe = t > f0 + 38 ? 1 + 0.03 * Math.sin((t - f0 - 38) / 6) : 1;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 60% at 50% 48%, rgba(0,0,0,0.62), rgba(0,0,0,0.42))" }} />
      {/* tagline, name, venue (the end card she loves), now in the top third */}
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
        <div style={{ fontFamily: MARKER, fontSize: 58, lineHeight: "70px", color: LIME, textShadow: SHADOW, opacity: tag, transform: `rotate(-3deg) scale(${0.7 + 0.3 * tag})`, marginBottom: 6 }}>{tagline}</div>
        <div style={{ fontFamily: ANTON, fontSize: 150, lineHeight: "158px", letterSpacing: 2, textShadow: SHADOW, whiteSpace: "nowrap" }}>
          <Slam text="BRENDA PONTIFF" at={s0 + 5} color={OFF} />
        </div>
        <svg viewBox="0 0 400 30" style={{ width: 840, height: 40, overflow: "visible", marginTop: 2 }}>
          <path d={wave(396, 14, 6, 18)} pathLength={1} fill="none" stroke={LIME} strokeWidth={7} strokeLinecap="round" strokeDasharray="1" strokeDashoffset={draw} />
        </svg>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 28, letterSpacing: 7, color: OFF, marginTop: 18, textShadow: SHADOW, opacity: sub, transform: `translateY(${(1 - sub) * 16}px)` }}>{live}</div>
      </div>
      {/* her round photo */}
      {t >= v0 && (
        <div style={{ position: "absolute", left: 540 - 270, top: 750, width: 540, height: 540, transform: `translate(${vx}px, ${vy}px) rotate(${vr}deg) scale(${0.55 + 0.45 * Math.min(1.08, sw)})`, transformOrigin: "50% 50%" }}>
          <svg width={540} height={540} viewBox="-270 -270 540 540" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
            <circle r={300} fill="none" stroke={LIME} strokeOpacity={0.55} strokeWidth={4} strokeDasharray="10 16" transform={`rotate(${t * 0.6})`} />
            <circle r={282} fill="none" stroke={LIME} strokeWidth={8} pathLength={1} strokeDasharray="1" strokeDashoffset={ring} transform="rotate(-90)" />
          </svg>
          <div style={{ position: "absolute", inset: 0, borderRadius: "50%", overflow: "hidden", boxShadow: `0 0 0 10px ${LIME}, 0 0 0 16px ${INK}, 0 24px 50px rgba(0,0,0,0.6)` }}>
            <Img src={staticFile(cutout)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
          </div>
          {holiday && t >= v0 + 14 && (
            <>
              {/* she "wears" a Santa hat on her photo; it drops on just after the photo lands */}
              <div style={{ position: "absolute", left: 300, top: -150 - 160 * (1 - hat), transform: `rotate(${30 + 3 * Math.sin((t - v0) / 12)}deg)`, opacity: Math.min(1, hat * 2), transformOrigin: "30% 100%" }}><SantaHat w={200} /></div>
              <div style={{ position: "absolute", left: 6, bottom: 34, transform: `scale(${hat}) rotate(-28deg)` }}><Holly w={130} /></div>
            </>
          )}
          {/* the "+" follow badge, like on a profile picture */}
          {t >= f0 + 12 && (
            <div style={{ position: "absolute", right: 22, bottom: 22, width: 104, height: 104, borderRadius: "50%", background: LIME, boxShadow: `0 0 0 8px ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${plus}) rotate(${(1 - plus) * -90}deg)` }}>
              <svg width={56} height={56} viewBox="-28 -28 56 56"><path d="M 0 -22 L 0 22 M -22 0 L 22 0" stroke={INK} strokeWidth={10} strokeLinecap="round" /></svg>
            </div>
          )}
        </div>
      )}
      {/* FOLLOW */}
      {t >= f0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1380, display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", transform: `scale(${breathe})` }}>
            {/* the lime follow-button pill wipes open from the left */}
            {holiday && t >= f0 + 8 && (
              <svg viewBox="40 4 680 50" preserveAspectRatio="none" style={{ position: "absolute", left: -30, width: "calc(100% + 60px)", top: -14, height: 58, zIndex: 2, overflow: "visible", clipPath: `inset(-40px ${stroke * 100}% -40px -40px)` }}>
                {/* a cap of snow that fits the top of the button */}
                <path d="M 40 30 C 40 14 70 10 90 20 C 110 6 150 8 170 18 C 200 4 250 8 270 20 C 300 6 340 8 360 20 C 390 6 440 10 460 20 C 490 6 530 10 550 20 C 580 8 630 10 650 22 C 680 12 720 16 720 30 C 716 38 700 40 690 34 C 684 44 668 46 660 36 C 600 40 540 34 480 38 C 476 50 456 52 452 38 C 380 40 300 34 230 38 C 226 48 208 50 204 38 C 150 40 100 36 76 38 C 70 46 52 44 50 36 C 44 36 40 34 40 30 Z" fill={OFF} stroke={INK} strokeWidth={4} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
            <div style={{ position: "absolute", left: -56, right: -56, top: 6, bottom: 0, borderRadius: 999, background: LIME, boxShadow: `0 0 0 8px ${INK}, 0 18px 40px rgba(0,0,0,0.55)`, clipPath: `inset(-20px ${stroke * 100}% -20px -20px round 999px)` }} />
            <div style={{ position: "relative", display: "flex", fontFamily: ANTON, fontSize: 150, lineHeight: "176px", letterSpacing: 8, paddingTop: 6 }}>
              {"FOLLOW".split("").map((ch, i) => {
                const k = spring({ frame: t - f0 - 3 - i * 2, fps: FPS, config: { damping: 13, stiffness: 210 } });
                const blur = interpolate(t, [f0 + 3 + i * 2, f0 + 9 + i * 2], [10, 0], clamp);
                const hot = Math.max(0, 1 - Math.abs(wv - i));
                return (
                  <span key={i} style={{ display: "inline-block", color: INK, opacity: Math.min(1, k * 2), filter: `blur(${blur}px)`, transform: `translateX(${(1 - k) * -160}px) translateY(${-hot * 18}px) skewX(${(1 - k) * -24}deg) scale(${1 + hot * 0.12})` }}>{ch}</span>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// SFX for the end card (whoosh in, swoop for her visual, swoosh for FOLLOW).
export const EndCardSfx: React.FC<{ at: number }> = ({ at }) => (
  <>
    <Sfx at={at} file="trending-sfx/06-deep-whoosh.wav" volume={0.14} />
    <Sfx at={at + END_TIMES.visual} file="premium-sfx/03-depth-whoosh-hit.wav" volume={0.1} />
    <Sfx at={at + END_TIMES.follow} file="typography-sfx/01-slide-up.wav" volume={0.12} />
  </>
);
