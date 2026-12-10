// Brenda as a code-drawn presenter (no AI art), aiming for the reference's semi-realistic illustrated look:
// warm dark outlines, soft blurred shading and highlights, hair in clumps and strands, realistic eyes and lips,
// leather-jacket shine and folds. Chest-up, for the bottom-right corner of the explainer layout.
// Animated parts: pointing arm (point 0..1), open-palm arm (palm 0..1), mouth 0..1, blink 0..1, head tilt, t.
import React from "react";

const INK = "#3A2418";
const SKIN = "#F4C9AE";
const SKIN_S = "#D9937A"; // shadow
const SKIN_H = "#FFE6D6"; // highlight
const HAIR_L = "#F7C089";
const HAIR = "#DE8E52";
const HAIR_D = "#A85A2A";
const HAIR_DD = "#7C3E1C";
const JK = "#24222A";
const JK_L = "#4A4652";
const JK_H = "#8C8796";
const PL = "#C4313A";
const PL_D = "#6E1720";

export type Pose = { point: number; palm: number; mouth: number; blink: number; tilt: number; t: number };

const Defs: React.FC = () => (
  <defs>
    <filter id="soft6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" /></filter>
    <filter id="soft12" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12" /></filter>
    <filter id="soft3"><feGaussianBlur stdDeviation="3" /></filter>
    <clipPath id="faceClip"><path d={FACE} /></clipPath>
    <clipPath id="neckClip"><path d={NECK} /></clipPath>
    <clipPath id="torsoClip"><path d={TORSO} /></clipPath>
    <linearGradient id="hairG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor={HAIR_L} />
      <stop offset="35%" stopColor={HAIR} />
      <stop offset="100%" stopColor={HAIR_D} />
    </linearGradient>
    <linearGradient id="hairSide" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor={HAIR_D} />
      <stop offset="50%" stopColor={HAIR} />
      <stop offset="100%" stopColor={HAIR_D} />
    </linearGradient>
    <radialGradient id="iris" cx="45%" cy="40%" r="60%">
      <stop offset="0%" stopColor="#A9CBEB" />
      <stop offset="55%" stopColor="#5C8DC4" />
      <stop offset="100%" stopColor="#2D4F7E" />
    </radialGradient>
    <linearGradient id="jkG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor={JK_L} />
      <stop offset="55%" stopColor={JK} />
      <stop offset="100%" stopColor="#141218" />
    </linearGradient>
    <linearGradient id="lipG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#C9566A" />
      <stop offset="100%" stopColor="#E5848F" />
    </linearGradient>
    <pattern id="plaidP" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(-10)">
      <rect width="30" height="30" fill={PL} />
      <rect y="10" width="30" height="9" fill={PL_D} opacity={0.7} />
      <rect x="10" width="9" height="30" fill={PL_D} opacity={0.7} />
      <rect y="14" width="30" height="1.6" fill="#0d0d0d" opacity={0.4} />
      <rect x="14" width="1.6" height="30" fill="#0d0d0d" opacity={0.4} />
    </pattern>
  </defs>
);

const FACE = "M -104 -46 C -108 40 -76 118 -24 140 C -10 146 10 146 24 140 C 76 118 108 40 104 -46 C 100 -128 -100 -128 -104 -46 Z";
const NECK = "M -42 112 C -44 150 -46 190 -54 224 L 54 224 C 46 190 44 150 42 112 Z";
const TORSO = "M -250 420 C -254 320 -226 258 -150 232 C -110 220 -70 214 -46 212 L 46 212 C 70 214 110 220 150 232 C 226 258 254 320 250 420 Z";

// A hand pointing up, palm towards the viewer (origin = wrist).
const PointHand: React.FC = () => (
  <g>
    <path d="M -26 4 C -32 -18 -26 -42 -4 -48 C 18 -52 32 -36 28 -12 C 26 6 12 16 -4 16 C -16 16 -24 12 -26 4 Z" fill={SKIN} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -10 -44 C -14 -74 -12 -104 -2 -112 C 8 -118 16 -108 15 -84 L 13 -46" fill={SKIN} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -3 -104 C 1 -108 7 -106 8 -100" stroke="#F7DCCB" strokeWidth={3} fill="none" strokeLinecap="round" />
    <path d="M 14 -40 C 28 -40 32 -26 22 -20 M 18 -22 C 32 -20 32 -6 20 -4" stroke={INK} strokeWidth={3.5} fill={SKIN} strokeLinecap="round" />
    <path d="M -24 -22 C -38 -26 -44 -8 -30 -2" fill={SKIN} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -18 -4 C -8 4 8 4 16 -2" stroke={SKIN_S} strokeWidth={3} fill="none" opacity={0.7} />
  </g>
);

// Open palm, fingers relaxed (origin = wrist).
const PalmHand: React.FC = () => (
  <g>
    <path d="M -8 12 C -36 12 -66 -2 -80 -18 C -86 -26 -78 -32 -68 -26 C -62 -38 -48 -40 -40 -30 C -34 -42 -18 -42 -12 -30 C -4 -40 12 -38 14 -24 C 24 -32 38 -22 30 -8 C 22 6 10 12 -8 12 Z" fill={SKIN} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -60 -22 C -50 -14 -38 -12 -28 -14 M -40 -24 C -30 -16 -18 -16 -8 -20 M -20 -2 C -6 4 10 2 20 -6" stroke={SKIN_S} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.75} />
  </g>
);

// A tapered leather sleeve from shoulder to wrist through an elbow point, with a fold and shine.
const Sleeve: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; c: { x: number; y: number }; w0: number; w1: number }> = ({ a, b, c, w0, w1 }) => {
  const nrm = (p: { x: number; y: number }, q: { x: number; y: number }, w: number) => {
    const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1;
    return { x: (-dy / l) * w, y: (dx / l) * w };
  };
  const n0 = nrm(a, b, w0), n1 = nrm(b, c, (w0 + w1) / 2), n2 = nrm(b, c, w1);
  const d = `M ${a.x + n0.x} ${a.y + n0.y} Q ${b.x + n1.x} ${b.y + n1.y} ${c.x + n2.x} ${c.y + n2.y} L ${c.x - n2.x} ${c.y - n2.y} Q ${b.x - n1.x} ${b.y - n1.y} ${a.x - n0.x} ${a.y - n0.y} Z`;
  return (
    <g>
      <path d={d} fill="url(#jkG)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${a.x + n0.x * 0.5} ${a.y + n0.y * 0.5} Q ${b.x + n1.x * 0.5} ${b.y + n1.y * 0.5} ${c.x + n2.x * 0.5} ${c.y + n2.y * 0.5}`} stroke={JK_H} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.45} />
      <path d={`M ${b.x - n1.x * 0.6} ${b.y - n1.y * 0.6} q ${(c.x - b.x) * 0.15} ${(c.y - b.y) * 0.15} ${n1.x * 0.6} ${n1.y * 0.6}`} stroke="#0e0d11" strokeWidth={3} fill="none" opacity={0.6} />
      {/* cuff */}
      <path d={`M ${c.x + n2.x} ${c.y + n2.y} L ${c.x - n2.x} ${c.y - n2.y}`} stroke={JK_L} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

export const Presenter: React.FC<Pose & { scale?: number }> = ({ point, palm, mouth, blink, tilt, t, scale = 1 }) => {
  const m = Math.max(0, Math.min(1, mouth));
  const eo = 1 - Math.max(0, Math.min(1, blink));
  const bob = Math.sin(t * 5.5) * 2.5 * Math.min(1, m * 2) + Math.sin(t * 1.3) * 1.5;
  // pointing arm (her right = our left)
  const S1 = { x: -160, y: 262 };
  const E1 = { x: -230 - 20 * point, y: 400 - 190 * point };
  const W1 = { x: -250 + 10 * point, y: 470 - 360 * point };
  // palm arm (our right)
  const S2 = { x: 164, y: 266 };
  const E2 = { x: 236 + 6 * palm, y: 410 - 60 * palm };
  const W2 = { x: 230 - 40 * palm, y: 500 - 210 * palm };
  return (
    <svg width={620 * scale} height={780 * scale} viewBox="-310 -360 620 780" style={{ overflow: "visible", display: "block" }}>
      <Defs />
      <g transform={`translate(0 ${bob * 0.4})`}>
        {/* back hair */}
        <g transform={`rotate(${tilt} 0 100)`}>
          <path d="M -132 -110 C -176 -10 -184 140 -160 262 C -120 292 120 292 160 262 C 184 140 176 -10 132 -110 C 96 -200 -96 -200 -132 -110 Z" fill="url(#hairSide)" stroke={INK} strokeWidth={4.5} />
          {[-120, -96, 96, 120].map((x, i) => <path key={i} d={`M ${x} 0 C ${x * 1.12} 90 ${x * 1.1} 180 ${x * 1.02} 260`} stroke={HAIR_DD} strokeWidth={3} fill="none" opacity={0.55} />)}
        </g>

        {/* torso: plaid shirt + leather jacket */}
        <path d={TORSO} fill="url(#jkG)" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
        <g clipPath="url(#torsoClip)">
          <path d="M -60 212 L 60 212 L 40 420 L -40 420 Z" fill="url(#plaidP)" />
          <path d="M -60 212 L 60 212 L 40 420 L -40 420 Z" fill="none" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={246} rx={70} ry={30} fill="#000" opacity={0.25} filter="url(#soft6)" />
          {/* leather shine on the shoulders */}
          <path d="M -210 300 C -190 262 -160 246 -128 240" stroke={JK_H} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.5} filter="url(#soft3)" />
          <path d="M 210 300 C 190 262 160 246 128 240" stroke={JK_H} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.35} filter="url(#soft3)" />
        </g>
        {/* shirt collar points */}
        <path d="M -56 210 L -10 300 L 0 236 Z" fill="url(#plaidP)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 56 210 L 10 300 L 0 236 Z" fill="url(#plaidP)" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {/* jacket lapels with shading + zip line */}
        <path d="M -150 232 L -64 214 L -14 330 L -60 420 L -110 420 L -76 330 Z" fill={JK_L} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M 150 232 L 64 214 L 14 330 L 60 420 L 110 420 L 76 330 Z" fill={JK} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M -128 246 L -74 236 L -36 322" stroke={JK_H} strokeWidth={3} fill="none" opacity={0.6} />
        <path d="M -176 300 C -168 340 -160 380 -156 420" stroke="#A9A6B2" strokeWidth={3} fill="none" />
        <path d="M 176 300 C 168 340 160 380 156 420" stroke="#A9A6B2" strokeWidth={3} fill="none" />

        {/* neck with soft shadow under the chin */}
        <path d={NECK} fill={SKIN} stroke={INK} strokeWidth={4.5} />
        <g clipPath="url(#neckClip)">
          <ellipse cx={0} cy={118} rx={60} ry={34} fill={SKIN_S} opacity={0.85} filter="url(#soft6)" />
          <ellipse cx={26} cy={180} rx={14} ry={40} fill={SKIN_S} opacity={0.35} filter="url(#soft6)" />
        </g>

        {/* head */}
        <g transform={`translate(0 ${bob}) rotate(${tilt} 0 120)`}>
          <ellipse cx={-108} cy={-4} rx={15} ry={25} fill={SKIN} stroke={INK} strokeWidth={4} />
          <ellipse cx={108} cy={-4} rx={15} ry={25} fill={SKIN} stroke={INK} strokeWidth={4} />
          <path d={FACE} fill={SKIN} stroke={INK} strokeWidth={5} />
          {/* soft painted shading: light from the upper left */}
          <g clipPath="url(#faceClip)">
            <path d="M 60 -120 C 120 -60 120 60 70 140 L 140 140 L 140 -120 Z" fill={SKIN_S} opacity={0.55} filter="url(#soft12)" />
            <ellipse cx={0} cy={-108} rx={120} ry={30} fill={SKIN_S} opacity={0.6} filter="url(#soft12)" />
            <ellipse cx={-40} cy={-60} rx={38} ry={26} fill={SKIN_H} opacity={0.7} filter="url(#soft12)" />
            <ellipse cx={-56} cy={40} rx={30} ry={18} fill={SKIN_H} opacity={0.55} filter="url(#soft6)" />
            <ellipse cx={-62} cy={52} rx={28} ry={16} fill="#F2918E" opacity={0.35} filter="url(#soft6)" />
            <ellipse cx={62} cy={52} rx={26} ry={15} fill="#E88380" opacity={0.3} filter="url(#soft6)" />
            <ellipse cx={0} cy={132} rx={44} ry={14} fill={SKIN_S} opacity={0.5} filter="url(#soft6)" />
            {/* nose shading */}
            <path d="M 10 -14 C 18 12 22 34 16 50" stroke={SKIN_S} strokeWidth={12} fill="none" opacity={0.45} filter="url(#soft6)" />
            <path d="M -6 -12 C -8 10 -8 26 -6 40" stroke={SKIN_H} strokeWidth={8} fill="none" opacity={0.8} filter="url(#soft3)" />
          </g>
          {/* eyes */}
          {[-44, 44].map((x, i) => (
            <g key={i}>
              <path d={`M ${x - 26} -12 Q ${x - 4} ${-32 * eo - 6} ${x + 26} -10 Q ${x + 2} ${12 * eo - 2} ${x - 26} -12 Z`} fill="#FBF6F2" />
              {eo > 0.35 && (
                <g clipPath={undefined}>
                  <circle cx={x + 1} cy={-10} r={12.5 * eo} fill="url(#iris)" stroke="#1F3150" strokeWidth={1.5} />
                  <circle cx={x + 1} cy={-10} r={5.5 * eo} fill="#14161E" />
                  <circle cx={x + 6} cy={-15} r={3.6} fill="#fff" />
                  <circle cx={x - 4} cy={-5} r={1.6} fill="#fff" opacity={0.8} />
                </g>
              )}
              {/* upper lid line + lashes, crease, lower lid */}
              <path d={`M ${x - 28} -10 Q ${x - 4} ${-36 * eo - 6} ${x + 28} -12`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
              <path d={`M ${x + (i ? 20 : -20)} ${-24 * eo - 4} l ${i ? 9 : -9} -6 M ${x + (i ? 26 : -26)} ${-16 * eo - 6} l ${i ? 9 : -9} -3`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
              <path d={`M ${x - 22} -30 Q ${x} -44 ${x + 24} -32`} stroke={SKIN_S} strokeWidth={3} fill="none" opacity={0.7} />
              <path d={`M ${x - 18} 2 Q ${x} 8 ${x + 18} 2`} stroke={SKIN_S} strokeWidth={2.5} fill="none" opacity={0.7} />
            </g>
          ))}
          {/* tapered brows */}
          <path d={`M -76 ${-46 - 6 * m} Q -50 ${-62 - 6 * m} -18 ${-52 - 4 * m} Q -48 ${-56 - 6 * m} -76 ${-42 - 6 * m} Z`} fill={HAIR_D} stroke={HAIR_DD} strokeWidth={2} />
          <path d={`M 18 ${-52 - 4 * m} Q 50 ${-64 - 8 * m} 78 ${-46 - 6 * m} Q 50 ${-58 - 8 * m} 18 ${-48 - 4 * m} Z`} fill={HAIR_D} stroke={HAIR_DD} strokeWidth={2} />
          {/* nose */}
          <path d="M -10 44 C -4 50 6 50 12 44" stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          <path d="M -14 40 C -18 44 -16 48 -10 48 M 16 40 C 20 44 18 48 12 48" stroke={INK} strokeWidth={2.5} fill="none" opacity={0.6} />
          {/* mouth */}
          {m < 0.12 ? (
            <g>
              <path d="M -32 86 Q -16 80 0 84 Q 16 80 32 86 Q 16 92 0 91 Q -16 92 -32 86 Z" fill="#C9566A" stroke={INK} strokeWidth={2.5} />
              <path d="M -26 89 Q 0 108 26 89 Q 0 98 -26 89 Z" fill="url(#lipG)" stroke={INK} strokeWidth={2} />
              <path d="M -6 97 Q 0 99 8 97" stroke="#fff" strokeWidth={2.5} opacity={0.6} strokeLinecap="round" />
              <path d="M -36 84 Q -40 82 -42 78 M 36 84 Q 40 82 42 78" stroke={INK} strokeWidth={2.5} strokeLinecap="round" opacity={0.6} />
            </g>
          ) : (
            <g>
              <path d={`M -36 82 Q 0 ${74 - 3 * m} 36 82 Q 30 ${98 + 32 * m} 0 ${102 + 34 * m} Q -30 ${98 + 32 * m} -36 82 Z`} fill="#5E1622" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              <path d={`M -28 83 Q 0 ${78 - 2 * m} 28 83 L 26 ${88 + 3 * m} Q 0 ${85 + 2 * m} -26 ${88 + 3 * m} Z`} fill="#FBF7F2" />
              <ellipse cx={0} cy={96 + 26 * m} rx={15 + 6 * m} ry={5 + 6 * m} fill="#D9667A" />
              <path d={`M -36 82 Q -16 74 0 78 Q 16 74 36 82`} stroke="#C9566A" strokeWidth={6} fill="none" strokeLinecap="round" />
              <path d={`M -30 ${96 + 28 * m} Q 0 ${110 + 36 * m} 30 ${96 + 28 * m}`} stroke="#E5848F" strokeWidth={7} fill="none" strokeLinecap="round" />
            </g>
          )}
          {/* front hair: centre part, clumped curtains with strands and shine */}
          <path d="M 0 -150 C -54 -152 -102 -118 -112 -52 C -116 -16 -116 24 -114 60 C -100 14 -88 -36 -62 -78 C -40 -108 -16 -126 0 -128 Z" fill="url(#hairG)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M 0 -150 C 54 -152 102 -118 112 -52 C 116 -16 116 24 114 60 C 100 14 88 -36 62 -78 C 40 -108 16 -126 0 -128 Z" fill="url(#hairG)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M -112 -40 C -146 40 -150 150 -130 250 C -112 206 -106 124 -112 40 Z" fill="url(#hairG)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d="M 112 -40 C 146 40 150 150 130 250 C 112 206 106 124 112 40 Z" fill="url(#hairG)" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          {/* strand lines */}
          {[[-14, -140, -60, -98, -96, -40], [-30, -140, -80, -100, -104, -10], [14, -140, 60, -98, 96, -40], [30, -140, 82, -100, 104, -10]].map(([a, b, c, d, e, g], i) => (
            <path key={i} d={`M ${a} ${b} Q ${c} ${d} ${e} ${g}`} stroke={HAIR_DD} strokeWidth={2.5} fill="none" opacity={0.55} />
          ))}
          {[[-126, 0, -134, 120, -126, 220], [-118, 20, -124, 130, -120, 200], [126, 0, 134, 120, 126, 220], [118, 20, 124, 130, 120, 200]].map(([a, b, c, d, e, g], i) => (
            <path key={i} d={`M ${a} ${b} Q ${c} ${d} ${e} ${g}`} stroke={HAIR_DD} strokeWidth={2.5} fill="none" opacity={0.5} />
          ))}
          {/* shine bands */}
          <path d="M -20 -142 C -50 -134 -78 -110 -92 -76" stroke="#FFE1B8" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.75} filter="url(#soft3)" />
          <path d="M 22 -142 C 50 -134 76 -112 88 -80" stroke="#FFE1B8" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.55} filter="url(#soft3)" />
          {/* flyaways */}
          <path d="M -6 -150 C -20 -166 -40 -168 -52 -160 M 8 -150 C 24 -168 40 -166 50 -158" stroke={HAIR} strokeWidth={2.5} fill="none" strokeLinecap="round" />
          {/* gold hoops */}
          <circle cx={-112} cy={30} r={15} fill="none" stroke="#C9962C" strokeWidth={6} transform={`rotate(${Math.sin(t * 3) * 8} -112 15)`} />
          <circle cx={-112} cy={30} r={15} fill="none" stroke="#F3D27A" strokeWidth={2} transform={`rotate(${Math.sin(t * 3) * 8} -112 15)`} />
        </g>

        {/* arms */}
        <Sleeve a={S1} b={E1} c={W1} w0={40} w1={26} />
        <g transform={`translate(${W1.x} ${W1.y}) rotate(${(1 - point) * 170 - 8 + 4 * Math.sin(t * 2.4) * point})`}><PointHand /></g>
        <Sleeve a={S2} b={E2} c={W2} w0={40} w1={26} />
        <g transform={`translate(${W2.x} ${W2.y}) rotate(${(1 - palm) * 120 - 6})`}><PalmHand /></g>
      </g>
    </svg>
  );
};
