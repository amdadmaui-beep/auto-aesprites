// Brenda Pontiff, Duck Foot (San Diego), two clips from her 10-min set (Nov 2026 order, $30 each), 9:16.
// Brenda style at the $30 level: her stack captions, the typed hook, TWO animated moments per clip,
// and the new FOLLOW end card. The source camera is operated (it pans and zooms), so each clip uses
// locked full-height crops that only change with a hard cut in a pause (from her tracked position).
// No colour grade. Captions: src/brenda/holiday/<clip>_blocks.txt -> build_blocks.py -> <clip>_captions.json.
//   BrendaDivisive: source 2:11.50-3:28.00 ("I don't like the divisiveness" ... "come together").
//     Moments: an "old days" card (donkey + elephant date, marry, baby porcupine libertarian) and the
//     two of them hugging it out at the bottom on the final laugh.
//   BrendaDairy: source 4:58.40-6:52.10 ("I grew up, I'm the product of dairy farmers" ... "technique").
//     Moments: a 3 A.M. farm card (sleepy rooster, swinging lantern) and a flirty cow on "milked?".
import React from "react";
import { AbsoluteFill, Composition, Easing, Freeze, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Captions, Card, EndCardFollow, EndCardSfx, Heart, Hook, INK, INTER, ANTON, LIME, OFF, PAPER, RoughFilter, Sfx, Star4, FPS, clamp, ease, f, lerp, type Cap } from "./brenda/holiday/kit";
import divData from "./brenda/holiday/div_captions.json";
import divTrack from "./brenda/holiday/div_track.json";
import dairyTrack from "./brenda/holiday/dairy_track.json";
import dairyData from "./brenda/holiday/dairy_captions.json";

// Source 1920x1080 with letterbox bars: picture rows 24..1055. Full-height 9:16 crop.
const SRC_W = 1920;
const S = 1920 / 1032;
const CROP_W = 1080 / S; // 580.5 source px
const crop = (cx: number) => Math.min(SRC_W - CROP_W / 2, Math.max(CROP_W / 2, cx));
const Plate: React.FC<{ src: string; cx: number; volume?: (fr: number) => number; muted?: boolean; startFrom?: number }> = ({ src, cx, volume, muted, startFrom }) => (
  <div style={{ position: "absolute", left: -(crop(cx) - CROP_W / 2) * S, top: -24 * S, width: SRC_W * S, height: 1080 * S }}>
    <OffthreadVideo src={staticFile(src)} muted={muted} startFrom={startFrom} volume={muted ? 0 : volume} style={{ width: "100%", height: "100%" }} />
  </div>
);

type ClipCfg = { src: string; track: number[]; end: number; audioOut: number; endCx: number };
// Plays the clip with its locked crops, then the end card on a blurred freeze of her (centred).
const Stage: React.FC<{ cfg: ClipCfg }> = ({ cfg }) => {
  const frame = useCurrentFrame();
  const vol = (fr: number) => interpolate(fr, [f(cfg.audioOut) - 20, f(cfg.audioOut)], [1, 0], clamp);
  const endBlur = interpolate(frame, [f(cfg.end), f(cfg.end) + 6], [0, 22], clamp);
  const endDim = interpolate(frame, [f(cfg.end), f(cfg.end) + 6], [1, 0.4], clamp);
  return (
    <>
      <Sequence durationInFrames={f(cfg.end)} layout="none">
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <Plate src={cfg.src} cx={cfg.track[Math.min(frame, cfg.track.length - 1)]} volume={vol} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={f(cfg.end)} layout="none">
        {/* the laugh keeps playing (fading out) under the end card */}
        <AbsoluteFill style={{ opacity: 0 }}>
          <Plate src={cfg.src} cx={cfg.endCx} startFrom={f(cfg.end)} volume={(fr) => vol(fr + f(cfg.end))} />
        </AbsoluteFill>
        <AbsoluteFill style={{ overflow: "hidden", filter: `blur(${endBlur}px) brightness(${endDim})`, transform: "scale(1.04)" }}>
          <Freeze frame={f(cfg.end) - 1}>
            <Plate src={cfg.src} cx={cfg.endCx} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
    </>
  );
};

// Light shade behind the hook (top) and the caption block (over her chest) so the type reads on the brick.
const Shade: React.FC<{ end: number }> = ({ end }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [f(end), f(end) + 6], [1, 0], clamp);
  return (
    <>
      <div style={{ position: "absolute", top: 1080, width: "100%", height: 600, background: "radial-gradient(ellipse 75% 50% at 50% 50%, rgba(0,0,0,0.45), rgba(0,0,0,0))", opacity: o }} />
      <div style={{ position: "absolute", top: 60, left: 0, width: 900, height: 520, background: "radial-gradient(ellipse 60% 50% at 35% 50%, rgba(0,0,0,0.42), rgba(0,0,0,0))", opacity: interpolate(frame, [f(2.8), f(3.0)], [1, 0], clamp) }} />
    </>
  );
};

const CAP_TOP = 1140; // caption block over her chest (her head sits on the neon sign at ~600-1000)

// ---------- Donkey and elephant (original cartoon heads, the two party mascots).
const Donkey: React.FC<{ s?: number; blink?: boolean; flip?: boolean }> = ({ s = 1, blink, flip }) => (
  <svg width={160 * s} height={170 * s} viewBox="-80 -100 160 170" style={{ overflow: "visible", transform: flip ? "scaleX(-1)" : undefined }}>
    <path d="M -30 -40 L -46 -98 L -12 -50 Z" fill="#3D7BFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 4 -46 L 6 -100 L 26 -44 Z" fill="#3D7BFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -36 -48 L -44 -86 L -22 -52 Z" fill="#ffb3c4" />
    <ellipse cx={-6} cy={-6} rx={44} ry={46} fill="#3D7BFF" stroke={INK} strokeWidth={4} />
    <ellipse cx={-34} cy={22} rx={34} ry={26} fill="#9cc0ff" stroke={INK} strokeWidth={4} />
    <circle cx={-46} cy={18} r={4} fill={INK} />
    <circle cx={-26} cy={22} r={4} fill={INK} />
    <path d="M -10 -50 Q 0 -66 12 -48 Q 4 -58 -10 -50 Z" fill={INK} />
    {blink ? <path d="M -2 -16 Q 6 -10 14 -16" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /> : <><circle cx={6} cy={-16} r={9} fill={OFF} stroke={INK} strokeWidth={3} /><circle cx={3} cy={-15} r={4} fill={INK} /></>}
    <path d="M -50 36 Q -34 46 -18 38" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
  </svg>
);
const Elephant: React.FC<{ s?: number; blink?: boolean }> = ({ s = 1, blink }) => (
  <svg width={170 * s} height={170 * s} viewBox="-85 -90 170 170" style={{ overflow: "visible" }}>
    <ellipse cx={34} cy={-6} rx={40} ry={48} fill="#FF5A4E" stroke={INK} strokeWidth={4} />
    <ellipse cx={30} cy={-4} rx={24} ry={32} fill="#ffb3a8" />
    <circle cx={-4} cy={-8} r={44} fill="#FF5A4E" stroke={INK} strokeWidth={4} />
    <path d="M -36 4 C -60 14 -66 44 -54 62 C -50 68 -42 66 -44 58 C -52 42 -42 26 -22 22" fill="#FF5A4E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -24 30 Q -16 40 -4 32" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    {blink ? <path d="M -26 -18 Q -18 -12 -10 -18" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /> : <><circle cx={-18} cy={-18} r={9} fill={OFF} stroke={INK} strokeWidth={3} /><circle cx={-21} cy={-17} r={4} fill={INK} /></>}
    {[[-10, -40], [6, -46], [20, -38]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill={OFF} opacity={0.7} />)}
  </svg>
);
const Porcupine: React.FC<{ s: number }> = ({ s }) => (
  <svg width={110 * s} height={90 * s} viewBox="-55 -55 110 90" style={{ overflow: "visible" }}>
    {Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI * (1.05 + (i / 10) * 0.9);
      return <path key={i} d={`M ${Math.cos(a) * 22} ${Math.sin(a) * 18 + 6} L ${Math.cos(a) * 50} ${Math.sin(a) * 44 + 6}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
    })}
    {Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI * (1.05 + (i / 10) * 0.9);
      return <path key={i} d={`M ${Math.cos(a) * 22} ${Math.sin(a) * 18 + 6} L ${Math.cos(a) * 48} ${Math.sin(a) * 42 + 6}`} stroke={LIME} strokeWidth={3.5} strokeLinecap="round" />;
    })}
    <ellipse cx={0} cy={10} rx={34} ry={24} fill="#C9A27A" stroke={INK} strokeWidth={4} />
    <circle cx={-12} cy={6} r={4} fill={INK} />
    <circle cx={12} cy={6} r={4} fill={INK} />
    <ellipse cx={0} cy={16} rx={6} ry={4} fill={INK} />
    <circle cx={-20} cy={16} r={4} fill="#ff8fa3" opacity={0.7} />
    <circle cx={20} cy={16} r={4} fill="#ff8fa3" opacity={0.7} />
  </svg>
);

// Moment 1: "BACK IN THE OLD DAYS" card. They meet (heart on the laugh after "date each other"),
// marry (ring after "married!"), and a baby porcupine (the libertarian mascot) pops out on the laugh.
const OLD = { in: 11.4, heart: 16.0, ring: 21.05, baby: 25.75, out: 29.4 };
const OldDays: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const meet = interpolate(frame, [f(OLD.in) + 6, f(OLD.in) + 22], [0, 1], { ...clamp, easing: ease });
  const heart = spring({ frame: frame - f(OLD.heart), fps: FPS, config: { damping: 9, stiffness: 200 } });
  const ring = spring({ frame: frame - f(OLD.ring), fps: FPS, config: { damping: 10, stiffness: 220 } });
  const baby = spring({ frame: frame - f(OLD.baby), fps: FPS, config: { damping: 8, stiffness: 200 } });
  const married = frame >= f(OLD.ring);
  const blink = Math.floor(frame) % 80 < 3;
  return (
    <Card a={OLD.in} b={OLD.out} left={36} top={150} tag={frame >= f(OLD.baby) ? "AND THEN..." : married ? "JUST MARRIED" : "BACK IN THE OLD DAYS"}>
      <div style={{ position: "relative", width: 356, height: 230 }}>
        <div style={{ position: "absolute", left: lerp(-40, 6, meet), top: 40, transform: `rotate(${Math.sin(t * 3) * 3}deg)` }}><Donkey s={0.95} blink={blink} /></div>
        <div style={{ position: "absolute", left: lerp(240, 186, meet), top: 46, transform: `rotate(${-Math.sin(t * 3 + 1) * 3}deg)` }}><Elephant s={0.92} blink={blink} /></div>
        <svg width={356} height={230} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {frame >= f(OLD.heart) && <Heart x={178} y={70 - 10 * Math.sin(t * 4)} s={2.2 * heart} />}
          {married && (
            <g transform={`translate(178 ${150 - 20 * ring}) scale(${ring})`}>
              <circle r={20} fill="none" stroke="#FFD24A" strokeWidth={8} />
              <circle r={20} fill="none" stroke={INK} strokeWidth={2} />
              <path d="M -8 -26 L 0 -38 L 8 -26 Z" fill="#bff" stroke={INK} strokeWidth={2.5} />
            </g>
          )}
          {frame >= f(OLD.baby) && [[120, 30], [240, 26], [178, 0]].map(([x, y], i) => <Star4 key={i} x={x} y={y} r={12 * baby * (0.6 + 0.4 * Math.abs(Math.sin(t * 6 + i)))} fill={i % 2 ? LIME : "#FFE27A"} />)}
        </svg>
        {frame >= f(OLD.baby) && (
          <div style={{ position: "absolute", left: 178 - 55, top: 150, transform: `translateY(${(1 - baby) * 60}px) scale(${baby})`, transformOrigin: "50% 100%" }}>
            <Porcupine s={1} />
            <div style={{ position: "absolute", left: -20, top: 82, width: 150, textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: 14, letterSpacing: 3, color: LIME }}>LIBERTARIAN</div>
          </div>
        )}
      </div>
    </Card>
  );
};

// Moment 2: on the final laugh the donkey and elephant run in from both sides and hug it out.
const HUG = { in: 73.15, meet: 73.85, out: 75.0 };
const HugItOut: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(HUG.in) || frame >= f(HUG.out)) return null;
  const t = frame / FPS;
  const k = interpolate(frame, [f(HUG.in), f(HUG.meet)], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.3)) });
  const hop = frame < f(HUG.meet) ? Math.abs(Math.sin(t * 16)) * 26 : 0;
  const squeeze = frame >= f(HUG.meet) ? 1 + 0.04 * Math.sin((frame - f(HUG.meet)) / 2) : 1;
  const hearts = spring({ frame: frame - f(HUG.meet), fps: FPS, config: { damping: 10, stiffness: 180 } });
  const shade = interpolate(frame, [f(HUG.in), f(HUG.in) + 8], [0, 1], clamp);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 520, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.5))", opacity: shade }} />
      <div style={{ position: "absolute", left: lerp(-420, 250, k), top: 1560 - hop, transform: `rotate(${frame >= f(HUG.meet) ? 8 : 0}deg) scale(${squeeze})` }}><Donkey s={1.9} /></div>
      <div style={{ position: "absolute", left: lerp(1200, 520, k), top: 1580 - hop, transform: `rotate(${frame >= f(HUG.meet) ? -8 : 0}deg) scale(${squeeze})` }}><Elephant s={1.85} /></div>
      {frame >= f(HUG.meet) && (
        <svg width={1080} height={600} style={{ position: "absolute", left: 0, top: 1320, overflow: "visible" }}>
          {[[540, 200, 3.4], [420, 120, 2.0], [670, 100, 2.4], [560, 40, 1.6]].map(([x, y, s], i) => (
            <Heart key={i} x={x + Math.sin(t * 3 + i) * 8} y={y - (t - HUG.meet) * 60 * (1 + i * 0.2)} s={s * hearts} />
          ))}
        </svg>
      )}
    </>
  );
};

// ---------- Dairy moment 1: 3 A.M. on the farm. A sleepy rooster on the fence; the oil lantern
// swings in when she says it; the rooster's eyes pop open after "lazy rooster".
const FARM = { in: 22.4, lantern: 26.45, wake: 29.4, out: 35.9 };
const Rooster: React.FC<{ awake: boolean; t: number }> = ({ awake, t }) => (
  <svg width={150} height={170} viewBox="-75 -95 150 170" style={{ overflow: "visible" }}>
    <path d="M 26 -6 C 60 -40 70 -10 62 10 C 74 -4 80 20 64 30 C 74 34 60 52 44 40 Z" fill="#2a8a5a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={4} cy={18} rx={44} ry={36} fill="#E9E2D0" stroke={INK} strokeWidth={4} />
    <path d="M -10 12 C 4 4 24 10 30 26" stroke={INK} strokeOpacity={0.4} strokeWidth={3} fill="none" />
    <circle cx={-26} cy={-30} r={24} fill="#E9E2D0" stroke={INK} strokeWidth={4} />
    <path d="M -40 -50 Q -38 -70 -28 -58 Q -24 -76 -14 -58 Q -6 -72 -4 -50 Z" fill="#E8432E" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M -48 -28 L -64 -22 L -48 -18 Z" fill="#F5A524" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -46 -14 Q -50 0 -40 -4 Q -38 -10 -42 -14 Z" fill="#E8432E" stroke={INK} strokeWidth={2.5} />
    {awake ? (
      <><circle cx={-30} cy={-34} r={9} fill={OFF} stroke={INK} strokeWidth={3} /><circle cx={-31} cy={-34} r={4} fill={INK} /></>
    ) : (
      <path d="M -38 -34 Q -30 -28 -22 -34" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    )}
    <path d="M -6 52 L -10 72 M 14 52 L 16 72" stroke="#F5A524" strokeWidth={5} strokeLinecap="round" />
    {!awake && [0, 1, 2].map((i) => {
      const k = ((t * 0.7 + i / 3) % 1);
      return <text key={i} x={-4 + k * 40} y={-62 - k * 50} fontFamily={ANTON} fontSize={18 + k * 16} fill={OFF} opacity={1 - k}>Z</text>;
    })}
  </svg>
);
const Farm: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const awake = frame >= f(FARM.wake);
  const jolt = awake && frame - f(FARM.wake) < 8 ? Math.sin((frame - f(FARM.wake)) * 2.6) * 6 : 0;
  const lan = spring({ frame: frame - f(FARM.lantern), fps: FPS, config: { damping: 9, stiffness: 120 } });
  const swing = Math.sin(t * 3.4) * 14;
  const glow = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3);
  return (
    <Card a={FARM.in} b={FARM.out} left={36} top={150} tag="3 A.M. ON THE FARM" tilt={-1.5}>
      <div style={{ position: "relative", width: 356, height: 240 }}>
        <svg width={356} height={240} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          {/* night sky, moon, barn, fence */}
          <circle cx={300} cy={34} r={20} fill="#FFE9A8" />
          <circle cx={290} cy={28} r={18} fill="#1c1430" />
          {[[40, 20], [90, 44], [200, 16], [250, 60]].map(([x, y], i) => <Star4 key={i} x={x} y={y} r={5 + 2 * Math.abs(Math.sin(t * 3 + i))} fill={OFF} opacity={0.8} />)}
          <path d="M 196 200 L 196 110 L 250 70 L 304 110 L 304 200 Z" fill="#B23A2E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M 230 200 L 230 150 L 270 150 L 270 200 M 230 150 L 270 200 M 270 150 L 230 200" stroke={OFF} strokeWidth={4} fill="none" />
          <path d="M 0 176 L 190 176 M 0 196 L 190 196" stroke="#8b5a2b" strokeWidth={8} />
          {[20, 70, 120, 170].map((x) => <rect key={x} x={x - 5} y={160} width={10} height={48} fill="#8b5a2b" stroke={INK} strokeWidth={2} />)}
          {/* clock */}
          <g transform="translate(46 96)">
            <circle r={30} fill={PAPER} stroke={INK} strokeWidth={4} />
            <path d="M 0 0 L 0 -20 M 0 0 L 16 0" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 70, top: 40, transform: `translateX(${jolt}px) scale(0.95)` }}><Rooster awake={awake} t={t} /></div>
        {awake && (
          <div style={{ position: "absolute", left: 92, top: 4, fontFamily: ANTON, fontSize: 42, color: LIME, transform: `scale(${spring({ frame: frame - f(FARM.wake), fps: FPS, config: { damping: 9, stiffness: 240 } })})` }}>!!</div>
        )}
        {frame >= f(FARM.lantern) && (
          <svg width={90} height={140} viewBox="-45 -10 90 140" style={{ position: "absolute", left: 268, top: lerp(-160, 60, lan), overflow: "visible", transform: `rotate(${swing}deg)`, transformOrigin: "50% 0%" }}>
            <circle cx={0} cy={80} r={46} fill="#FFC83D" opacity={0.28 * glow} />
            <path d="M 0 0 L 0 26" stroke={INK} strokeWidth={4} />
            <path d="M -18 28 Q 0 14 18 28" stroke={INK} strokeWidth={5} fill="none" />
            <rect x={-20} y={34} width={40} height={14} rx={4} fill="#3a2a1a" stroke={INK} strokeWidth={3} />
            <path d="M -16 48 L 16 48 L 20 96 L -20 96 Z" fill="#FFE9A8" fillOpacity={0.85} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d={`M 0 88 Q -8 76 0 ${62 - 4 * glow} Q 8 76 0 88 Z`} fill="#FF8A2B" />
            <rect x={-24} y={96} width={48} height={12} rx={4} fill="#3a2a1a" stroke={INK} strokeWidth={3} />
          </svg>
        )}
      </div>
    </Card>
  );
};

// Dairy moment 2: a flirty cow rises at the lower right after "milked?" lands, blushes and swoons
// with each "Moo!", winks after "technique to it", and ducks out before the end card.
const COW = { in: 100.6, moos: [103.36, 106.44], wink: 110.05, out: 111.9 };
const Cow: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(COW.in) || frame >= f(COW.out)) return null;
  const t = frame / FPS;
  const up = spring({ frame: frame - f(COW.in), fps: FPS, config: { damping: 12, stiffness: 140 } });
  const down = interpolate(frame, [f(COW.out) - 8, f(COW.out)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const moo = COW.moos.map((m) => interpolate(frame, [f(m), f(m) + 4, f(m) + 18], [0, 1, 0], clamp)).reduce((a, b) => Math.max(a, b), 0);
  const wink = frame >= f(COW.wink);
  const lash = Math.sin(t * 9) > 0.6;
  const blush = 0.45 + 0.4 * moo;
  const hearts = frame >= f(COW.moos[0]);
  return (
    <div style={{ position: "absolute", left: 650, top: 1500 + (1 - up) * 480 + down * 480, transform: `rotate(${-6 + Math.sin(t * 2) * 2 - moo * 6}deg) scale(${1 + moo * 0.06})`, transformOrigin: "50% 100%" }}>
      <svg width={380} height={440} viewBox="-190 -230 380 440" style={{ overflow: "visible" }}>
        {/* body */}
        <path d="M -170 210 Q -160 60 0 50 Q 160 60 170 210 Z" fill={OFF} stroke={INK} strokeWidth={6} />
        <path d="M -120 120 Q -90 90 -60 120 Q -80 160 -120 140 Z M 60 100 Q 110 86 120 130 Q 90 150 66 130 Z" fill={INK} />
        {/* ears + horns */}
        <ellipse cx={-120} cy={-110} rx={46} ry={22} transform="rotate(-20 -120 -110)" fill={OFF} stroke={INK} strokeWidth={5} />
        <ellipse cx={120} cy={-110} rx={46} ry={22} transform="rotate(20 120 -110)" fill={OFF} stroke={INK} strokeWidth={5} />
        <path d="M -60 -160 Q -76 -200 -52 -212 Q -54 -186 -40 -168 Z M 60 -160 Q 76 -200 52 -212 Q 54 -186 40 -168 Z" fill="#F4E3B0" stroke={INK} strokeWidth={4} />
        {/* head */}
        <ellipse cx={0} cy={-80} rx={100} ry={104} fill={OFF} stroke={INK} strokeWidth={6} />
        <path d="M 30 -170 Q 90 -160 86 -100 Q 50 -110 30 -170 Z" fill={INK} />
        {/* lime flower behind an ear */}
        <g transform="translate(-128 -136)">
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-14} rx={9} ry={15} transform={`rotate(${a})`} fill={LIME} stroke={INK} strokeWidth={2.5} />)}
          <circle r={8} fill="#FFC83D" stroke={INK} strokeWidth={2.5} />
        </g>
        {/* eyes with lashes */}
        {[-40, 40].map((x, i) => (
          <g key={i}>
            {wink && i === 1 ? (
              <path d={`M ${x - 18} -96 Q ${x} -84 ${x + 18} -96`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            ) : (
              <>
                <ellipse cx={x} cy={-96} rx={18} ry={moo > 0.3 ? 8 : 20} fill={INK} />
                <circle cx={x + 6} cy={-104} r={5} fill={OFF} />
              </>
            )}
            {[-1, 0, 1].map((j) => <path key={j} d={`M ${x + j * 12} -116 L ${x + j * 16} ${lash ? -134 : -130}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}
          </g>
        ))}
        {/* blush */}
        <ellipse cx={-64} cy={-56} rx={18} ry={10} fill="#ff8fa3" opacity={blush} />
        <ellipse cx={64} cy={-56} rx={18} ry={10} fill="#ff8fa3" opacity={blush} />
        {/* muzzle */}
        <ellipse cx={0} cy={-14} rx={74} ry={46} fill="#FFB8C6" stroke={INK} strokeWidth={5} />
        <ellipse cx={-26} cy={-18} rx={10} ry={14} fill="#c05a72" />
        <ellipse cx={26} cy={-18} rx={10} ry={14} fill="#c05a72" />
        <path d={moo > 0.2 ? "M -20 10 Q 0 34 20 10 Z" : "M -22 12 Q 0 24 22 12"} fill={moo > 0.2 ? "#7a1f2b" : "none"} stroke={INK} strokeWidth={4} strokeLinecap="round" />
        {/* bell */}
        <path d="M -26 60 L 26 60 L 34 96 L -34 96 Z" fill="#FFD24A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={0} cy={100} r={7} fill={INK} />
        {hearts && [[-150, -200, 1.8], [150, -230, 1.5], [-90, -270, 1.2]].map(([x, y, s], i) => (
          <Heart key={i} x={x + Math.sin(t * 3 + i) * 10} y={y - ((t * 30 + i * 30) % 60)} s={s} />
        ))}
      </svg>
    </div>
  );
};

// Dairy (Brenda's ask, 2026-11-18): when she talks about seeing Grammy change clothes, little Brenda pops up
// in the top-right corner: a blonde girl in pigtails whose eyes start spinning on "it freaked me out".
const GIRL = { in: 53.5, spin: 57.05, out: 63.3 };
// v2 (user, 2026-11-18): bottom-right corner like the Santa clip, and a more polished design: little Brenda rises up,
// curious; on "it freaked me out" her eyes become spinning spirals, hands fly to her cheeks, shock lines pop.
const LittleGirl: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(GIRL.in) || frame >= f(GIRL.out)) return null;
  const t = frame / FPS;
  const k = spring({ frame: frame - f(GIRL.in), fps: FPS, config: { damping: 12, stiffness: 130 } });
  const out = interpolate(frame, [f(GIRL.out) - 9, f(GIRL.out)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const spin = frame >= f(GIRL.spin);
  const sf = frame - f(GIRL.spin);
  const shock = spin ? spring({ frame: sf, fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  const hands = spin ? spring({ frame: sf - 2, fps: FPS, config: { damping: 10, stiffness: 220 } }) : 0;
  const shake = spin && sf < 12 ? Math.sin(sf * 2.6) * 7 * (1 - sf / 12) : 0;
  const bob = Math.sin(t * 2.6) * 6;
  const lean = spin ? 0 : -6 + Math.sin(t * 1.8) * 2; // tilts her head, curious, before the shock
  const SKIN = "#F8D7BF";
  const SKIN_D = "#EBB896";
  const HAIR = "#F6CF55";
  const HAIR_D = "#D9A92E";
  const HAIR_L = "#FFE79A";
  const DRESS = "#8E5CFF";
  const eye = (cx: number) =>
    spin ? (
      <g transform={`translate(${cx} 0)`}>
        <circle r={21} fill={OFF} stroke={INK} strokeWidth={3.5} />
        <g transform={`rotate(${sf * (cx < 0 ? 26 : -26)})`}>
          <path d="M 0 0 C 3 -3 7 0 5 5 C 2 10 -7 9 -9 2 C -11 -7 -2 -14 7 -12 C 16 -9 18 4 12 12 C 6 19 -6 20 -14 14" stroke={INK} strokeWidth={3.4} fill="none" strokeLinecap="round" />
          <path d="M 0 0 C 3 -3 7 0 5 5" stroke={DRESS} strokeWidth={3.4} fill="none" strokeLinecap="round" />
        </g>
      </g>
    ) : (
      <g transform={`translate(${cx} 0)`}>
        <ellipse rx={15} ry={19} fill={OFF} stroke={INK} strokeWidth={3.5} />
        <circle cx={2} cy={3} r={10} fill="#4A7BD0" />
        <circle cx={2} cy={3} r={5.5} fill={INK} />
        <circle cx={6} cy={-2} r={3.2} fill={OFF} />
        <circle cx={-3} cy={8} r={1.6} fill={OFF} />
        {/* lashes */}
        {[-12, -4, 4].map((x, i) => <path key={i} d={`M ${x} -16 L ${x - 3 + i * 2} -24`} stroke={INK} strokeWidth={3} strokeLinecap="round" />)}
      </g>
    );
  return (
    <div style={{ position: "absolute", left: 650, top: 1450 + (1 - k) * 640 + out * 640 + bob, transform: `rotate(${lean + shake}deg)`, transformOrigin: "50% 100%" }}>
      <svg width={380} height={500} viewBox="-190 -190 380 500" style={{ overflow: "visible" }}>
        {/* pigtails: bouncy curls with lime scrunchies, swinging */}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 112} -6) rotate(${s * (22 + 7 * Math.sin(t * 4.2 + s))}) scale(1.25)`}>
            <g transform={s < 0 ? "scale(-1 1)" : undefined}>
              <path d="M 0 0 C 34 6 54 46 40 92 C 34 112 14 122 4 112 C 16 96 22 78 14 58 C 26 50 18 22 -6 12 Z" fill={HAIR} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
              <path d="M 12 22 C 28 34 34 58 26 84" stroke={HAIR_D} strokeWidth={4} fill="none" strokeLinecap="round" />
              <path d="M 22 18 C 36 30 40 48 38 62" stroke={HAIR_L} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
              <ellipse cx={4} cy={6} rx={16} ry={12} transform="rotate(30 4 6)" fill={LIME} stroke={INK} strokeWidth={3.5} />
              <path d="M -6 2 Q 4 -2 14 8" stroke={INK} strokeWidth={2} fill="none" opacity={0.5} />
            </g>
          </g>
        ))}
        {/* dress with a white collar and polka dots */}
        <g transform="translate(0 -30)">
        <path d="M -96 310 C -100 200 -60 140 0 138 C 60 140 100 200 96 310 Z" fill={DRESS} stroke={INK} strokeWidth={5} />
        {[[-50, 220], [40, 200], [-10, 260], [62, 270], [-66, 280], [10, 300]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill={OFF} opacity={0.85} />)}
        <path d="M -40 146 C -36 176 -8 180 0 160 C 8 180 36 176 40 146 C 24 140 -24 140 -40 146 Z" fill={OFF} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
        {/* neck + head */}
        <rect x={-18} y={96} width={36} height={24} rx={10} fill={SKIN_D} />
        <path d="M -98 -18 C -110 -120 -52 -150 0 -150 C 52 -150 110 -120 98 -18 Z" fill={HAIR} stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={6} rx={92} ry={100} fill={SKIN} stroke={INK} strokeWidth={5} />
        {/* ears */}
        <ellipse cx={-92} cy={14} rx={12} ry={18} fill={SKIN} stroke={INK} strokeWidth={4} />
        <ellipse cx={92} cy={14} rx={12} ry={18} fill={SKIN} stroke={INK} strokeWidth={4} />
        {/* bangs with a parting and shine */}
        <path d="M -90 -24 C -84 -96 -30 -122 0 -118 C 30 -122 84 -96 90 -24 C 70 -50 52 -40 40 -62 C 30 -40 8 -46 0 -66 C -8 -46 -30 -40 -40 -62 C -52 -40 -70 -50 -90 -24 Z" fill={HAIR} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M -54 -92 C -30 -110 20 -112 46 -96" stroke={HAIR_L} strokeWidth={7} fill="none" strokeLinecap="round" />
        <path d="M -20 -76 C -14 -90 -4 -100 6 -104" stroke={HAIR_D} strokeWidth={3.5} fill="none" strokeLinecap="round" />
        {/* brows: curious, then shot up in shock */}
        <path d={spin ? "M -52 -44 Q -34 -58 -16 -46" : "M -52 -34 Q -34 -42 -16 -34"} stroke={HAIR_D} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d={spin ? "M 16 -46 Q 34 -58 52 -44" : "M 16 -36 Q 34 -44 52 -38"} stroke={HAIR_D} strokeWidth={6} fill="none" strokeLinecap="round" />
        <g transform="translate(0 2)">{eye(-34)}{eye(34)}</g>
        {/* nose, freckles, cheeks */}
        <path d="M -3 28 Q 0 34 4 28" stroke={SKIN_D} strokeWidth={4} fill="none" strokeLinecap="round" />
        {[[-52, 34], [-44, 42], [-58, 44], [52, 34], [44, 42], [58, 44]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4} fill="#C98B52" />)}
        <ellipse cx={-56} cy={46} rx={15} ry={9} fill="#FF8FA3" opacity={0.6} />
        <ellipse cx={56} cy={46} rx={15} ry={9} fill="#FF8FA3" opacity={0.6} />
        {/* mouth: little smile, then a shocked "O" */}
        {spin ? (
          <g>
            <ellipse cx={0} cy={66} rx={15 * (0.5 + 0.5 * shock)} ry={21 * (0.5 + 0.5 * shock)} fill="#7a1f2b" stroke={INK} strokeWidth={3.5} />
            <ellipse cx={0} cy={76} rx={8 * shock} ry={5 * shock} fill="#FF7A8A" />
          </g>
        ) : (
          <path d="M -16 58 Q 0 72 16 58" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        )}
        {/* arms: sleeves from her shoulders; at rest by her sides, on the shock they swing up so her hands land on her cheeks */}
        {[-1, 1].map((s) => {
          const hx = s * (104 - 18 * hands);
          const hy = 250 - 198 * hands;
          const sx = s * 70, sy = 128;
          const cx = s * (120 - 10 * hands), cy = (sy + hy) / 2 + 24 * (1 - hands) + 30 * hands;
          const arm = `M ${sx} ${sy} Q ${cx} ${cy} ${hx} ${hy + 22}`;
          return (
            <g key={s}>
              <path d={arm} stroke={INK} strokeWidth={36} fill="none" strokeLinecap="round" />
              <path d={arm} stroke={DRESS} strokeWidth={27} fill="none" strokeLinecap="round" />
              <g transform={`translate(${hx} ${hy}) rotate(${s * -20 * hands})`}>
                <path d="M -22 30 C -26 0 -18 -24 0 -26 C 18 -24 26 0 22 30 Z" fill={SKIN} stroke={INK} strokeWidth={4} />
                {[-12, -4, 4, 12].map((x, i) => <path key={i} d={`M ${x} -20 L ${x} -34`} stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
                {[-12, -4, 4, 12].map((x, i) => <path key={i} d={`M ${x} -20 L ${x} -33`} stroke={SKIN} strokeWidth={5} strokeLinecap="round" />)}
                <ellipse cx={0} cy={30} rx={20} ry={9} fill={OFF} stroke={INK} strokeWidth={3.5} />
              </g>
            </g>
          );
        })}
        {/* shock lines + sweat drop */}
        {spin && [[-118, -118, -32], [118, -118, 32], [0, -176, 0], [-150, -40, -70], [150, -40, 70]].map(([x, y, r], i) => (
          <path key={i} d="M 0 -18 L 0 12" transform={`translate(${x} ${y}) rotate(${r}) scale(${shock})`} stroke={LIME} strokeWidth={9} strokeLinecap="round" />
        ))}
        {spin && <path d="M 86 -64 C 96 -50 100 -40 92 -32 C 84 -26 74 -34 78 -46 Z" fill="#9FD3FF" stroke={INK} strokeWidth={3} transform={`translate(0 ${Math.min(14, sf * 0.6)})`} opacity={shock} />}
      </svg>
      <div style={{ position: "absolute", left: 136, top: 420, fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 4, color: INK, background: LIME, padding: "6px 14px", borderRadius: 999, boxShadow: `0 0 0 3px ${INK}`, transform: `rotate(-4deg) scale(${k})` }}>AGE 13</div>
    </div>
  );
};

// ---------- Clip configs. Holds: crop centre (source px) from her tracked position, cuts in pauses.
const DIV: ClipCfg = {
  src: "brenda/duck/div_src.mp4",
  // Jackie-style calm operator crop (src/brenda/holiday/div_track.json): holds, glides only when she drifts.
  track: divTrack,
  end: 75.0, // "come together" ends 73.02; the hug plays on the laugh, then the end card
  audioOut: 76.0, // her next line ("And I'll be running...") starts at 76.4
  endCx: divTrack[Math.round(75.0 * FPS) - 1],
};
const DAIRY: ClipCfg = {
  src: "brenda/duck/dairy_src.mp4",
  track: dairyTrack,
  end: 112.0, // "You know what I'm saying?" ends 110.96
  audioOut: 113.4, // she goes on ("But no, my Grammy...") at 113.78
  endCx: dairyTrack[Math.round(112.0 * FPS) - 1],
};
const DIV_END = 4.2; // end card length
const DAIRY_END = 4.2;

export const BrendaDivisive: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <RoughFilter />
    <Stage cfg={DIV} />
    <Shade end={DIV.end} />
    <Hook k1="BRENDA PONTIFF" k2="DUCK FOOT · SAN DIEGO" a="MY POLITICAL" b="PLATFORM" size={124} />
    <OldDays />
    <HugItOut />
    <Captions caps={divData.captions as Cap[]} top={CAP_TOP} until={DIV.end} />
    <EndCardFollow at={DIV.end} tagline="Reach Across the Aisle" live={<>LIVE AT <span style={{ color: LIME }}>DUCK FOOT</span> · SAN DIEGO</>} cutout="brenda/holiday/brenda_headshot.png" cutoutW={540} />
    {/* SFX: soft, on the animation's own beats, never on a lime or punch word (checked in QA). */}
    <Sfx at={0.05} file="saas-ui-sfx/01-phone-typing.wav" volume={0.05} />
    <Sfx at={0.42} file="typography-sfx/04-blur-up.wav" volume={0.06} />
    <Sfx at={OLD.in} file="typography-sfx/04-blur-up.wav" volume={0.06} />
    <Sfx at={OLD.heart} file="typography-sfx/02-pop.wav" volume={0.08} />
    <Sfx at={OLD.ring} file="saas-ui-sfx/04-click-08.wav" volume={0.07} />
    <Sfx at={OLD.baby} file="meme-sfx/08-cartoon-pop.wav" volume={0.12} />
    <Sfx at={HUG.in} file="meme-sfx/06-cartoon-run.wav" volume={0.07} />
    <Sfx at={HUG.meet} file="typography-sfx/03-bouncy.wav" volume={0.1} />
    <EndCardSfx at={DIV.end} />
  </AbsoluteFill>
);

export const BrendaDairy: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <RoughFilter />
    <Stage cfg={DAIRY} />
    <Shade end={DAIRY.end} />
    <Hook k1="BRENDA PONTIFF" k2="DUCK FOOT · SAN DIEGO" a="RAISED ON A" b="DAIRY FARM" size={124} />
    <Farm />
    <LittleGirl />
    <Cow />
    <Captions caps={dairyData.captions as Cap[]} top={CAP_TOP} until={DAIRY.end} voices={[[35.6, 41.4, "GREAT-GRANDMA"], [63.6, 69.3, "MOM"], [93.2, 97.9, "GRAMMY"]]} />
    <EndCardFollow at={DAIRY.end} tagline="There Is Some Technique To It" live={<>LIVE AT <span style={{ color: LIME }}>DUCK FOOT</span> · SAN DIEGO</>} cutout="brenda/holiday/brenda_headshot.png" cutoutW={540} />
    <Sfx at={0.05} file="saas-ui-sfx/01-phone-typing.wav" volume={0.05} />
    <Sfx at={0.42} file="typography-sfx/04-blur-up.wav" volume={0.06} />
    <Sfx at={FARM.in} file="typography-sfx/04-blur-up.wav" volume={0.06} />
    <Sfx at={FARM.lantern + 0.1} file="saas-ui-sfx/04-click-08.wav" volume={0.06} />
    <Sfx at={FARM.wake} file="meme-sfx/08-cartoon-pop.wav" volume={0.1} />
    <Sfx at={COW.in} file="typography-sfx/01-slide-up.wav" volume={0.08} />
    <Sfx at={GIRL.in} file="typography-sfx/02-pop.wav" volume={0.07} />
    <Sfx at={GIRL.spin} file="typography-sfx/03-bouncy.wav" volume={0.08} />
    <Sfx at={GIRL.out - 0.3} file="trending-sfx/06-deep-whoosh.wav" volume={0.05} />
    <Sfx at={COW.wink + 0.3} file="trending-sfx/05-sparkle.wav" volume={0.08} />
    <EndCardSfx at={DAIRY.end} />
  </AbsoluteFill>
);

export const BrendaDuckCompositions: React.FC = () => (
  <>
    <Composition id="BrendaDivisive" component={BrendaDivisive} durationInFrames={f(DIV.end + DIV_END)} fps={FPS} width={1080} height={1920} />
    <Composition id="BrendaDairy" component={BrendaDairy} durationInFrames={f(DAIRY.end + DAIRY_END)} fps={FPS} width={1080} height={1920} />
  </>
);
