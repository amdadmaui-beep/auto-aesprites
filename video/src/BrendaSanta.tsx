// Brenda Pontiff, The Comedy Chateau (Dec 2024 set), holiday two-parter (Nov 2026 order, $30 each), 9:16.
// Full-screen like the Duck Foot clips (the user dropped the framed "holiday special" layout: Brenda never asked
// for a frame). The square source is cropped full height and glides to re-centre her when she walks.
// The Christmas feel lives in the text and animation (no effects on the video itself): holiday captions,
// Christmas-wrapped cards, Santa, and a Santa hat on her photo in the end card. Captions sit over her waist.
//   BrendaSanta (part 1): source 0:11.60-0:52.60, "Yes, yes, I love Christmas" ... "give to the poor".
//     Moments: a toy-drive box card, and a smug Santa (elephant pin) who padlocks his sack on the last laugh.
//   BrendaJesus (part 2, our pitch): source 0:52.50-1:38.70 minus the "frustrated Democrat" exchange (her ask).
//     Moments: the wise men's gift list (frankincense? myrrh?) and a "MYRRH (n.)" dictionary card.
import React from "react";
import { AbsoluteFill, Composition, Freeze, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Captions, Card, EndCardFollow, EndCardSfx, Heart, Hook, INK, INTER, ANTON, MARKER, LIME, OFF, PAPER, PURPLE, RoughFilter, Sfx, Star4, FPS, clamp, f, lerp, type Cap } from "./brenda/holiday/kit";
import xmasData from "./brenda/holiday/xmas_captions.json";
import jesusData from "./brenda/holiday/jesus_captions.json";
import xmasTrack from "./brenda/holiday/xmas_track.json";
import jesusTrack from "./brenda/holiday/jesus_track.json";

const CAP_TOP = 1140; // caption block (420 tall) over her waist

// Square 1080x1080 source, full-height crop: scale 1920/1080, crop 607.5 source px wide.
const SQ = 1080;
const S = 1920 / SQ;
const CROP_W = 1080 / S;
type Cfg = { src: string; track: number[]; end: number; audioOut: number; endCx: number; part: 1 | 2 };

// A Santa hat on the hook title and a sprig of holly by its underline (hook only, first 3 s).
const HookDeco: React.FC<{ hatX: number }> = ({ hatX }) => {
  const frame = useCurrentFrame();
  if (frame >= f(3.0)) return null;
  const a = spring({ frame: frame - 10, fps: FPS, config: { damping: 10, stiffness: 200 } });
  const b = spring({ frame: frame - 22, fps: FPS, config: { damping: 10, stiffness: 200 } });
  const out = interpolate(frame, [f(3.0) - 5, f(3.0)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, opacity: out }}>
      <svg width={150} height={130} viewBox="0 0 150 130" style={{ position: "absolute", left: hatX, top: 150, transform: `rotate(16deg) scale(${0.8 * a})`, transformOrigin: "50% 100%", overflow: "visible" }}>
        <path d="M 14 104 C 30 40 70 6 118 22 C 104 40 96 70 100 104 Z" fill="#D7262E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={122} cy={22} r={16} fill={OFF} stroke={INK} strokeWidth={4} />
        <rect x={4} y={94} width={110} height={30} rx={15} fill={OFF} stroke={INK} strokeWidth={4} />
      </svg>
      <svg width={120} height={90} viewBox="-60 -45 120 90" style={{ position: "absolute", left: 440, top: 415, transform: `scale(${b}) rotate(-10deg)`, overflow: "visible" }}>
        {[-1, 1].map((s) => <path key={s} transform={`scale(${s} 1)`} d="M 0 0 C 10 -12 22 -6 30 -18 C 34 -6 42 -2 52 -6 C 46 4 50 12 44 20 C 34 14 26 18 20 26 C 16 14 8 12 0 0 Z" fill="#2E9E4F" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />)}
        {[[-8, -4], [8, -4], [0, 8]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#E8322E" stroke={INK} strokeWidth={3} />)}
      </svg>
    </div>
  );
};

const Plate: React.FC<{ src: string; cx: number; volume?: (fr: number) => number; muted?: boolean; startFrom?: number }> = ({ src, cx, volume, muted, startFrom }) => {
  const c = Math.min(SQ - CROP_W / 2, Math.max(CROP_W / 2, cx));
  return (
    <div style={{ position: "absolute", left: -(c - CROP_W / 2) * S, top: 0, width: SQ * S, height: SQ * S }}>
      <OffthreadVideo src={staticFile(src)} muted={muted} startFrom={startFrom} volume={muted ? 0 : volume} style={{ width: "100%", height: "100%" }} />
    </div>
  );
};

const Stage: React.FC<{ cfg: Cfg }> = ({ cfg }) => {
  const frame = useCurrentFrame();
  const vol = (fr: number) => interpolate(fr, [f(cfg.audioOut) - 20, f(cfg.audioOut)], [1, 0], clamp);
  const endBlur = interpolate(frame, [f(cfg.end), f(cfg.end) + 6], [0, 22], clamp);
  const endDim = interpolate(frame, [f(cfg.end), f(cfg.end) + 6], [1, 0.35], clamp);
  return (
    <>
      <Sequence durationInFrames={f(cfg.end)} layout="none">
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <Plate src={cfg.src} cx={cfg.track[Math.min(frame, cfg.track.length - 1)]} volume={vol} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={f(cfg.end)} layout="none">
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

// Shade so the captions read over the white wall, and behind the hook.
const Shade: React.FC<{ end: number }> = ({ end }) => {
  const frame = useCurrentFrame();
  if (frame >= f(end)) return null;
  return (
    <>
      <div style={{ position: "absolute", top: 1060, width: "100%", height: 600, background: "radial-gradient(ellipse 80% 50% at 50% 50%, rgba(0,0,0,0.5), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", top: 60, left: 0, width: 900, height: 520, background: "radial-gradient(ellipse 60% 50% at 35% 50%, rgba(0,0,0,0.45), rgba(0,0,0,0))", opacity: interpolate(frame, [f(2.8), f(3.0)], [1, 0], clamp) }} />
    </>
  );
};

// Cards sit top-left over the venue sign, clear of her face (she is kept near the centre).
const CARD = { left: 24, top: 170, width: 340 };

// ---------- Part 1, moment 1: the toy-drive box, toys dropping in as she explains.
const TOYS = { in: 6.0, drops: [8.0, 10.42, 11.85], out: 14.6 };
const ToyDrive: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const toy = (i: number) => spring({ frame: frame - f(TOYS.drops[i]), fps: FPS, config: { damping: 11, stiffness: 160 } });
  const fill = TOYS.drops.filter((d) => frame >= f(d)).length;
  const bump = TOYS.drops.map((d) => (frame >= f(d) + 6 && frame < f(d) + 12 ? Math.sin((frame - f(d) - 6) * 2) * 4 : 0)).reduce((a, b) => a + b, 0);
  return (
    <Card holiday a={TOYS.in} b={TOYS.out} left={CARD.left} top={CARD.top} width={CARD.width} tag="TOY DRIVE" tilt={2}>
      <svg width={292} height={207} viewBox="0 0 352 250" style={{ display: "block", overflow: "visible" }}>
        {/* teddy */}
        {frame >= f(TOYS.drops[0]) && (
          <g transform={`translate(${130} ${lerp(-120, 110, toy(0))}) rotate(${-10 + 10 * toy(0)})`}>
            <circle cx={-22} cy={-30} r={12} fill="#C98B52" stroke={INK} strokeWidth={3} />
            <circle cx={22} cy={-30} r={12} fill="#C98B52" stroke={INK} strokeWidth={3} />
            <circle r={32} fill="#C98B52" stroke={INK} strokeWidth={4} />
            <ellipse cy={10} rx={14} ry={10} fill="#E8C49A" />
            <circle cx={-11} cy={-6} r={4} fill={INK} /><circle cx={11} cy={-6} r={4} fill={INK} />
            <path d="M -5 8 L 5 8 L 0 14 Z" fill={INK} />
          </g>
        )}
        {/* ball */}
        {frame >= f(TOYS.drops[1]) && (
          <g transform={`translate(${222} ${lerp(-120, 118, toy(1))}) rotate(${t * 90})`}>
            <circle r={28} fill={PURPLE} stroke={INK} strokeWidth={4} />
            <path d="M -28 0 Q 0 -14 28 0 M -28 0 Q 0 14 28 0" stroke={LIME} strokeWidth={5} fill="none" />
          </g>
        )}
        {/* toy car */}
        {frame >= f(TOYS.drops[2]) && (
          <g transform={`translate(${176} ${lerp(-120, 98, toy(2))}) rotate(${12 - 18 * toy(2)}) scale(1.3)`}>
            <path d="M -26 6 L -24 -6 L -12 -8 L -6 -18 L 12 -18 L 20 -8 L 28 -6 L 28 6 Z" fill="#E8432E" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            <path d="M -4 -15 L 10 -15 L 15 -8 L -8 -8 Z" fill="#9fd3ff" stroke={INK} strokeWidth={2} />
            <circle cx={-14} cy={8} r={6} fill={INK} /><circle cx={16} cy={8} r={6} fill={INK} />
          </g>
        )}
        {/* the box (drawn over the toys so they drop in) */}
        <g transform={`translate(0 ${bump})`}>
          <path d="M 70 132 L 282 132 L 266 244 L 86 244 Z" fill="#E9D3A6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 70 132 L 40 104 L 120 104 L 150 132 Z M 282 132 L 312 104 L 232 104 L 202 132 Z" fill="#D8BE8C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={112} y={160} width={128} height={46} rx={8} fill={LIME} stroke={INK} strokeWidth={4} />
          <text x={176} y={192} textAnchor="middle" fontFamily={ANTON} fontSize={26} letterSpacing={2} fill={INK}>FOR KIDS</text>
          <Heart x={176} y={228} s={1.1} />
        </g>
        <text x={330} y={50} textAnchor="end" fontFamily={ANTON} fontSize={30} fill={OFF}>{fill}/3</text>
      </svg>
    </Card>
  );
};

// ---------- Part 1, moment 2: a smug Santa rises in the frame's corner on the "Republican" laugh,
// hugging his sack (an elephant pin on his coat), and padlocks it on the "give to the poor" laugh.
const SANTA = { in: 33.45, lock: 39.05, hoho: 39.45, out: 40.7 }; // HO HO NO! after the last caption leaves (39.4)
const Santa: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < f(SANTA.in) || frame >= f(SANTA.out)) return null;
  const t = frame / FPS;
  const up = spring({ frame: frame - f(SANTA.in), fps: FPS, config: { damping: 12, stiffness: 130 } });
  const lock = spring({ frame: frame - f(SANTA.lock), fps: FPS, config: { damping: 9, stiffness: 260 } });
  const locked = frame >= f(SANTA.lock);
  const shake = locked && frame - f(SANTA.lock) < 8 ? Math.sin((frame - f(SANTA.lock)) * 3) * 5 : 0;
  const nod = Math.sin(t * 2.4) * 3;
  const SKIN = "#F2C29E";
  const RED = "#D7262E";
  return (
    <div style={{ position: "absolute", left: 640, top: 1420 + (1 - up) * 600, transform: `rotate(${-4 + nod * 0.4}deg) translateX(${shake}px)`, transformOrigin: "50% 100%" }}>
      <svg width={420} height={560} viewBox="-210 -260 420 560" style={{ overflow: "visible" }}>
        {/* the sack, hugged: stitched burlap with a rope tie */}
        <path d="M 22 128 C -14 60 24 -16 112 -12 C 196 -8 230 66 204 142 C 186 206 66 214 22 128 Z" fill="#C8955C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 60 40 C 100 30 150 34 186 50" stroke="#9C6B39" strokeWidth={4} fill="none" strokeDasharray="10 9" />
        <path d="M 44 110 C 90 128 150 130 196 108" stroke="#9C6B39" strokeWidth={4} fill="none" strokeDasharray="10 9" />
        <path d="M 88 -10 C 92 -40 112 -52 128 -40 C 140 -30 132 -12 112 -8 Z" fill="#C8955C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 78 -6 Q 112 12 146 -6" stroke="#7a5530" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M 140 -4 Q 160 10 152 30 M 140 -4 Q 168 -2 172 18" stroke="#7a5530" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* round body: red coat with a darker side, white fur down the front and at the hem */}
        <path d="M -176 300 C -184 150 -130 74 -40 70 C 50 72 104 140 102 300 Z" fill={RED} stroke={INK} strokeWidth={6} />
        <path d="M 40 90 C 84 130 100 200 100 300 L 60 300 C 64 210 58 140 40 90 Z" fill="#A81C22" />
        <path d="M -52 78 C -58 140 -58 220 -54 300 L -26 300 C -30 220 -30 140 -26 78 Z" fill={OFF} stroke={INK} strokeWidth={4} />
        {[110, 160, 250].map((y) => <circle key={y} cx={-40} cy={y} r={6} fill="#D9D3C7" />)}
        <rect x={-168} y={196} width={262} height={34} rx={6} fill="#1a1a1a" stroke={INK} strokeWidth={4} />
        <rect x={-62} y={190} width={50} height={46} rx={8} fill="none" stroke="#FFD24A" strokeWidth={9} />
        {/* elephant pin */}
        <g transform="translate(-118 132) scale(0.34)">
          <circle r={40} fill={OFF} stroke={INK} strokeWidth={8} />
          <ellipse cx={8} cy={-2} rx={26} ry={20} fill="#D7262E" />
          <path d="M -14 0 Q -30 10 -24 26" stroke="#D7262E" strokeWidth={10} fill="none" strokeLinecap="round" />
        </g>
        {/* arm round the sack, fur cuff, green mitten */}
        <path d="M -110 118 Q -20 196 70 160" stroke={INK} strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d="M -110 118 Q -20 196 70 160" stroke={RED} strokeWidth={36} fill="none" strokeLinecap="round" />
        <ellipse cx={74} cy={156} rx={18} ry={26} transform="rotate(-20 74 156)" fill={OFF} stroke={INK} strokeWidth={4} />
        <path d="M 88 132 C 118 122 134 142 126 164 C 120 184 96 186 88 172 Z" fill="#2E7D32" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 112 128 C 124 116 138 122 134 136" fill="#2E7D32" stroke={INK} strokeWidth={4} />
        {/* head */}
        <circle cx={-40} cy={-44} r={66} fill={SKIN} stroke={INK} strokeWidth={5} />
        <ellipse cx={-90} cy={-40} rx={12} ry={18} fill={SKIN} stroke={INK} strokeWidth={4} />
        {/* big cloud beard */}
        <path d="M -108 -40 C -128 10 -116 70 -84 100 C -70 124 -40 136 -14 120 C 16 108 32 70 30 30 C 30 0 22 -26 12 -40 C -10 -6 -84 -6 -108 -40 Z" fill={OFF} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {[[-96, 40], [-70, 84], [-36, 104], [0, 76], [16, 32], [-60, 40], [-24, 50]].map(([x, y], i) => (
          <path key={i} d={`M ${x - 10} ${y} q 10 -12 20 0`} stroke="#D9D3C7" strokeWidth={4} fill="none" strokeLinecap="round" />
        ))}
        {/* rosy cheeks */}
        <circle cx={-82} cy={-26} r={13} fill="#FF8FA3" opacity={0.7} />
        <circle cx={4} cy={-26} r={13} fill="#FF8FA3" opacity={0.7} />
        {/* smug little grin under the moustache */}
        <path d="M -56 12 Q -40 24 -22 12" stroke="#7a1f2b" strokeWidth={6} fill="none" strokeLinecap="round" />
        {/* curly moustache and round nose */}
        <path d="M -40 -6 C -56 -20 -84 -14 -90 2 C -80 -2 -70 4 -62 0 C -54 -2 -46 -2 -40 -6 Z" fill={OFF} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -40 -6 C -24 -20 4 -14 10 2 C 0 -2 -10 4 -18 0 C -26 -2 -34 -2 -40 -6 Z" fill={OFF} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={-40} cy={-20} r={14} fill="#E9897C" stroke={INK} strokeWidth={4} />
        <circle cx={-44} cy={-24} r={4} fill="#FFFFFF" opacity={0.7} />
        {/* smug half-closed eyes with a twinkle, bushy brows (one raised) */}
        <path d="M -74 -50 Q -64 -42 -54 -50" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M -26 -50 Q -16 -42 -6 -50" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M -84 -66 Q -66 -80 -50 -68" stroke={OFF} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M -30 -72 Q -14 -88 2 -76" stroke={OFF} strokeWidth={12} fill="none" strokeLinecap="round" />
        <Star4 x={-2} y={-56} r={6 + 2 * Math.sin(t * 6)} fill="#FFF6C8" />
        {/* hat: floppy red cone with a fur brim and a pom-pom */}
        <path d="M -112 -82 C -96 -170 -10 -200 50 -170 C 86 -150 104 -116 96 -86 C 84 -112 62 -124 40 -116 L 26 -86 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -60 -150 C -30 -176 10 -180 40 -164" stroke="#ff7a7a" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.55} />
        <circle cx={98} cy={-80} r={22} fill={OFF} stroke={INK} strokeWidth={4} />
        <path d="M -122 -92 C -80 -110 0 -112 40 -96 C 46 -84 44 -70 36 -62 C -10 -78 -80 -76 -120 -60 C -128 -70 -128 -84 -122 -92 Z" fill={OFF} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {/* the padlock on the sack */}
        {locked && (
          <g transform={`translate(150 ${40 - (1 - lock) * 120}) scale(${0.6 + 0.4 * lock})`}>
            <path d="M -22 0 L -22 -24 Q -22 -46 0 -46 Q 22 -46 22 -24 L 22 0" stroke="#9aa0ad" strokeWidth={10} fill="none" />
            <rect x={-34} y={-4} width={68} height={56} rx={10} fill="#FFD24A" stroke={INK} strokeWidth={5} />
            <circle cy={20} r={7} fill={INK} />
            <path d="M 0 22 L 0 38" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          </g>
        )}
        {locked && [[60, -40], [230, 20], [210, -80]].map(([x, y], i) => <Star4 key={i} x={x} y={y} r={14 * lock} fill={i % 2 ? OFF : LIME} />)}
        {frame >= f(SANTA.hoho) && (
          <g transform={`translate(-200 -200) scale(${spring({ frame: frame - f(SANTA.hoho), fps: FPS, config: { damping: 9, stiffness: 240 } })}) rotate(-6)`}>
            <path d="M -170 -60 Q -170 -96 -130 -96 L 120 -96 Q 160 -96 160 -60 L 160 0 Q 160 36 120 36 L 10 36 L 40 86 L -30 36 L -130 36 Q -170 36 -170 0 Z" fill={OFF} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <text x={-5} y={10} textAnchor="middle" fontFamily={ANTON} fontSize={78} fill="#D7262E" letterSpacing={2}>HO HO NO!</text>
          </g>
        )}
      </svg>
    </div>
  );
};

// ---------- Part 2, moment 1: the wise men's gift list; GOLD gets a tick, the other two get "??".
const GIFTS = { in: 6.63, frank: 9.33, myrrh: 10.18, pop: 10.63, out: 11.58 };
const Gifts: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const row = (at: number) => spring({ frame: frame - f(at), fps: FPS, config: { damping: 12, stiffness: 200 } });
  const q = spring({ frame: frame - f(GIFTS.pop), fps: FPS, config: { damping: 8, stiffness: 240 } });
  const items: { name: string; at: number; ok: boolean; c: string }[] = [
    { name: "GOLD", at: GIFTS.in + 0.25, ok: true, c: "#FFD24A" },
    { name: "FRANKINCENSE", at: GIFTS.frank, ok: false, c: PURPLE },
    { name: "MYRRH", at: GIFTS.myrrh, ok: false, c: LIME },
  ];
  return (
    <Card holiday a={GIFTS.in} b={GIFTS.out} left={CARD.left} top={CARD.top} width={CARD.width} tag="THE WISE MEN BROUGHT" tilt={2}>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((it, i) => {
          const k = row(it.at);
          if (frame < f(it.at)) return <div key={i} style={{ height: 58 }} />;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, height: 58, opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 40}px)` }}>
              <svg width={52} height={52} viewBox="-26 -26 52 52">
                <rect x={-20} y={-14} width={40} height={36} rx={4} fill={it.c} stroke={INK} strokeWidth={3.5} />
                <rect x={-24} y={-20} width={48} height={12} rx={3} fill={it.c} stroke={INK} strokeWidth={3.5} />
                <path d="M 0 -20 L 0 22" stroke={OFF} strokeWidth={5} />
                <path d="M 0 -20 Q -14 -34 -10 -20 M 0 -20 Q 14 -34 10 -20" stroke={OFF} strokeWidth={4} fill="none" />
              </svg>
              <div style={{ flex: 1, fontFamily: ANTON, fontSize: 34, lineHeight: "40px", color: OFF, letterSpacing: 1 }}>{it.name}</div>
              {it.ok ? (
                <svg width={40} height={40} viewBox="0 0 40 40"><path d="M 6 22 L 16 32 L 36 8" stroke={LIME} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
              ) : frame >= f(GIFTS.pop) ? (
                <div style={{ fontFamily: ANTON, fontSize: 42, color: INK, background: LIME, borderRadius: 10, padding: "0 10px", transform: `scale(${q}) rotate(${Math.sin(t * 8 + i) * 8}deg)` }}>??</div>
              ) : null}
            </div>
          );
        })}
      </div>
    </Card>
  );
};

// Part 2, moment 2: a dictionary card for MYRRH, its two meanings typed in as she says them.
const DICT = { in: 20.03, l1: 20.83, l2: 23.69, out: 25.73 };
const Dict: React.FC = () => {
  const frame = useCurrentFrame();
  const typed = (s: string, at: number) => s.slice(0, Math.max(0, Math.floor((frame - f(at)) * 1.6)));
  const l1 = "an anti-inflammatory";
  const l2 = "used to embalm people";
  const done2 = frame >= f(DICT.l2) + Math.ceil(l2.length / 1.6);
  const skull = spring({ frame: frame - (f(DICT.l2) + Math.ceil(l2.length / 1.6)), fps: FPS, config: { damping: 9, stiffness: 220 } });
  return (
    <Card holiday a={DICT.in} b={DICT.out} left={CARD.left} top={CARD.top} width={CARD.width} tag="LOOKED IT UP" tilt={-2}>
      <div style={{ background: PAPER, borderRadius: 12, padding: "16px 20px 18px", color: INK, boxShadow: "0 8px 18px rgba(0,0,0,0.4)" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <div style={{ fontFamily: ANTON, fontSize: 52, lineHeight: "58px" }}>MYRRH</div>
          <div style={{ fontFamily: MARKER, fontSize: 24, opacity: 0.7 }}>(n.)</div>
        </div>
        <div style={{ borderTop: `3px solid ${INK}`, margin: "4px 0 10px" }} />
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 24, lineHeight: "34px", minHeight: 34 }}>{frame >= f(DICT.l1) ? <>1. {typed(l1, DICT.l1)}</> : null}</div>
        <div style={{ position: "relative", fontFamily: INTER, fontWeight: 800, fontSize: 24, lineHeight: "34px", minHeight: 34, background: done2 ? LIME : undefined, margin: "4px -8px 0", padding: "0 8px" }}>
          {frame >= f(DICT.l2) ? <>2. {typed(l2, DICT.l2)}</> : null}
          {done2 && (
            <svg width={44} height={44} viewBox="-22 -22 44 44" style={{ position: "absolute", right: -30, top: -26, transform: `scale(${skull}) rotate(12deg)` }}>
              <path d="M -16 2 Q -18 -18 0 -18 Q 18 -18 16 2 Q 14 8 8 10 L 8 16 L -8 16 L -8 10 Q -14 8 -16 2 Z" fill={OFF} stroke={INK} strokeWidth={3} />
              <circle cx={-6} cy={-4} r={4.5} fill={INK} /><circle cx={6} cy={-4} r={4.5} fill={INK} />
            </svg>
          )}
        </div>
      </div>
    </Card>
  );
};

const XMAS: Cfg = { src: "brenda/santa/xmas_src.mp4", track: xmasTrack, end: 40.7, audioOut: 40.85, endCx: xmasTrack[Math.round(40.7 * FPS) - 1], part: 1 }; // "poor." ends 38.94; her next line at 41.16
// 2026-11-18: Brenda asked to start right at "he's got 33 years" (jesus_v3 = jesus_v2 from 6.20 s), title "What did Jesus get for Christmas?".
// Brenda asked (2026-11-17) to drop the "frustrated Democrat" line: jesus_v2_src.mp4 = jesus_src 0-6.45 + 14.52-end
// (cut after "And I said, yes." to "he's got 33 years"; everything after is 8.07 s earlier).
const JESUS: Cfg = { src: "brenda/santa/jesus_v3_src.mp4", track: jesusTrack, end: 31.13, audioOut: 31.73, endCx: jesusTrack[Math.round(31.13 * FPS) - 1], part: 2 }; // "baby." ends 36.31; "Oh, here you go" at 38.25
const END_LEN = 4.2;
const LIVE = <>LIVE AT <span style={{ color: LIME }}>THE COMEDY CHATEAU</span></>;

export const BrendaSanta: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <RoughFilter />
    <Stage cfg={XMAS} />
    <Shade end={XMAS.end} />
    <Hook k1="BRENDA PONTIFF" k2="AUNT BRENDA'S HOLIDAY SPECIAL · PART 1" a="THE TRUTH" b="ABOUT SANTA" size={112} color="#FF3B3B" />
    <HookDeco hatX={385} />
    <ToyDrive />
    <Santa />
    <Captions caps={xmasData.captions as Cap[]} top={CAP_TOP} until={XMAS.end} holiday="candy" voices={[[15.9, 25.0, "NEPHEW"]]} />
    <EndCardFollow at={XMAS.end} tagline="Santa Claus Is a Republican" live={LIVE} cutout="brenda/holiday/brenda_headshot.png" cutoutW={540} holiday="candy" />
    <Sfx at={0.05} file="saas-ui-sfx/01-phone-typing.wav" volume={0.05} />
    <Sfx at={0.42} file="typography-sfx/04-blur-up.wav" volume={0.06} />
    <Sfx at={TOYS.in} file="typography-sfx/04-blur-up.wav" volume={0.06} />
    {TOYS.drops.map((d, i) => <Sfx key={i} at={d + 0.15} file="typography-sfx/02-pop.wav" volume={0.06} />)}
    <Sfx at={SANTA.in} file="typography-sfx/01-slide-up.wav" volume={0.08} />
    <Sfx at={SANTA.lock + 0.1} file="premium-sfx/06-bass-hit.wav" volume={0.1} />
    <Sfx at={SANTA.hoho} file="typography-sfx/03-bouncy.wav" volume={0.1} />
    <EndCardSfx at={XMAS.end} />
  </AbsoluteFill>
);

export const BrendaJesus: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <RoughFilter />
    <Stage cfg={JESUS} />
    <Shade end={JESUS.end} />
    <Hook k1="BRENDA PONTIFF" k2="AUNT BRENDA'S HOLIDAY SPECIAL · PART 2" a="WHAT DID JESUS GET" b="FOR CHRISTMAS?" size={96} color="#FFD24A" />
    <HookDeco hatX={770} />
    <Gifts />
    <Dict />
    <Captions caps={jesusData.captions as Cap[]} top={CAP_TOP} until={JESUS.end} holiday="star" voices={[[12.7, 18.3, "WISE MAN"]]} />
    <EndCardFollow at={JESUS.end} tagline="Great Gift for a Baby" live={LIVE} cutout="brenda/holiday/brenda_headshot.png" cutoutW={540} holiday="star" />
    <Sfx at={0.05} file="saas-ui-sfx/01-phone-typing.wav" volume={0.05} />
    <Sfx at={0.42} file="typography-sfx/04-blur-up.wav" volume={0.06} />
    <Sfx at={GIFTS.in} file="typography-sfx/04-blur-up.wav" volume={0.06} />
    <Sfx at={GIFTS.pop} file="meme-sfx/08-cartoon-pop.wav" volume={0.1} />
    <Sfx at={DICT.in} file="typography-sfx/04-blur-up.wav" volume={0.06} />
    <Sfx at={DICT.l1} file="saas-ui-sfx/01-phone-typing.wav" volume={0.04} />
    <EndCardSfx at={JESUS.end} />
  </AbsoluteFill>
);

export const BrendaSantaCompositions: React.FC = () => (
  <>
    <Composition id="BrendaSanta" component={BrendaSanta} durationInFrames={f(XMAS.end + END_LEN)} fps={FPS} width={1080} height={1920} />
    <Composition id="BrendaJesus" component={BrendaJesus} durationInFrames={f(JESUS.end + END_LEN)} fps={FPS} width={1080} height={1920} />
  </>
);
