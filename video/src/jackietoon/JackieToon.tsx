// Jackie as a code-drawn character: every part is a vector shape on its own joint,
// so motion can be interpolated every frame (smooth), not swapped between pictures.
// Character space: 400 x 900, feet at y ~840, neck pivot (200, 310), hip pivot (200, 580).
import React from "react";

export type Look = "flat" | "rubber" | "riso" | "clay";
export type Outfit = "denim" | "tux";
export type Pose = {
  lean: number; // body lean, degrees (around hips)
  tilt: number; // head tilt, degrees (around neck)
  L: [number, number]; // viewer-left free arm: [upper outward deg, forearm bend deg]
  R: [number, number]; // viewer-right mic arm
  mouth: "smile" | "open" | "smirk" | "o";
  eyes: "open" | "blink" | "side";
  brows: "neutral" | "up" | "skeptic";
  ghostsL?: [number, number][]; // onion-skin arm poses (shows the in-betweens)
};

const L1 = 95;
const L2 = 120;
const rad = (d: number) => (d * Math.PI) / 180;

export const armPoints = (sx: number, sy: number, s: 1 | -1, th1: number, th2: number) => {
  const up = 90 - s * th1;
  const fo = up - s * th2;
  const E = { x: sx + L1 * Math.cos(rad(up)), y: sy + L1 * Math.sin(rad(up)) };
  const H = { x: E.x + L2 * Math.cos(rad(fo)), y: E.y + L2 * Math.sin(rad(fo)) };
  return { S: { x: sx, y: sy }, E, H, fo };
};

type Pal = {
  skin: string; skinShade: string; blush: string; hair: string; hairShade: string; glasses: string;
  jacket: string; jacketShade: string; lapel: string; inner: string; innerShade: string;
  pants: string; pantsShade: string; shoes: string; outline: string; mic: string; micHead: string;
  lips: string; mouthDark: string; eye: string; hand: string; cuff: string; star: string; stripe: string;
};

export const palette = (look: Look, outfit: Outfit, id: string): Pal => {
  const denim = outfit === "denim";
  if (look === "rubber") {
    return {
      skin: "#f3e6cc", skinShade: "#ddc9a6", blush: "#d9b9a0", hair: "#3b3431", hairShade: "#221d1b",
      glasses: "#1a1614", jacket: denim ? "#a49d90" : "#2a2624", jacketShade: denim ? "#857e72" : "#151312",
      lapel: denim ? "#857e72" : "#3d3835", inner: denim ? "#5f5853" : "#f6efe0", innerShade: denim ? "#4a4440" : "#dcd2c0",
      pants: denim ? "#7d776d" : "#2a2624", pantsShade: denim ? "#615c53" : "#151312", shoes: "#1a1614",
      outline: "#1a1614", mic: "#1a1614", micHead: "#4a4440", lips: "#1a1614", mouthDark: "#1a1614",
      eye: "#1a1614", hand: "#ffffff", cuff: "#f6efe0", star: "#f6efe0", stripe: "#3b3431",
    };
  }
  if (look === "riso") {
    const pink = "#ff48b0", blue = "#0078bf", cream = "#f5efe0", yellow = "#ffe800";
    return {
      skin: `url(#${id}-dotPink)`, skinShade: pink, blush: pink, hair: pink, hairShade: "#e0399a",
      glasses: blue, jacket: denim ? `url(#${id}-dotBlue)` : blue, jacketShade: blue, lapel: denim ? blue : "#005a91",
      inner: denim ? pink : cream, innerShade: denim ? "#e0399a" : yellow, pants: denim ? `url(#${id}-dotBlue)` : blue,
      pantsShade: blue, shoes: blue, outline: blue, mic: blue, micHead: blue, lips: pink, mouthDark: blue,
      eye: blue, hand: `url(#${id}-dotPink)`, cuff: cream, star: cream, stripe: pink,
    };
  }
  const clay = look === "clay";
  const base: Pal = {
    skin: clay ? "#f8d3b6" : "#f6c9a8", skinShade: "#e9a988", blush: "#f19a8a", hair: clay ? "#d07a45" : "#c46a3a",
    hairShade: "#9c4d27", glasses: denim ? "#b08a52" : "#151515",
    jacket: clay ? "#9cc0e0" : "#8db3d6", jacketShade: "#6f97be", lapel: "#7aa2c9",
    inner: clay ? "#d9474d" : "#c8343a", innerShade: "#a52a30", pants: clay ? "#8fb2d4" : "#7da2c6", pantsShade: "#5f86ad",
    shoes: "#f2efe8", outline: clay ? "transparent" : "#2b1d1a", mic: "#2a2a2a", micHead: "#6b6b6b",
    lips: "#c2574f", mouthDark: "#5a1f1f", eye: "#2b1d1a", hand: clay ? "#f8d3b6" : "#f6c9a8", cuff: "#b9d2ea",
    star: "#ffffff", stripe: "#c8343a",
  };
  if (!denim) {
    Object.assign(base, {
      jacket: clay ? "#2c2c34" : "#1d1d22", jacketShade: "#0e0e12", lapel: clay ? "#3a3a44" : "#2b2b33",
      inner: "#ffffff", innerShade: "#e4e4e4", pants: clay ? "#2c2c34" : "#1d1d22", pantsShade: "#0e0e12",
      shoes: "#111111", cuff: "#ffffff",
    });
  }
  return base;
};

const star = (cx: number, cy: number, r: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 === 0 ? r : r * 0.45;
    const a = rad(-90 + i * 36);
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(" ");
};

export const ToonDefs: React.FC<{ id: string }> = ({ id }) => (
  <defs>
    <pattern id={`${id}-dotPink`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(20)">
      <rect width="7" height="7" fill="#f5efe0" />
      <circle cx="3.5" cy="3.5" r="2.2" fill="#ff48b0" />
    </pattern>
    <pattern id={`${id}-dotBlue`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="7" height="7" fill="#f5efe0" />
      <circle cx="3.5" cy="3.5" r="2.9" fill="#0078bf" />
    </pattern>
    <filter id={`${id}-clay`} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b" />
      <feSpecularLighting in="b" surfaceScale="5" specularConstant="0.75" specularExponent="16" lightingColor="#ffffff" result="s">
        <fePointLight x="60" y="-120" z="320" />
      </feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
      <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="b2" />
      <feOffset in="b2" dx="0" dy="9" result="o" />
      <feComposite in="SourceAlpha" in2="o" operator="out" result="rim" />
      <feFlood floodColor="#000" floodOpacity="0.18" />
      <feComposite in2="rim" operator="in" result="rimShade" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="rimShade" />
        <feMergeNode in="s2" />
      </feMerge>
    </filter>
    <filter id={`${id}-riso`} x="-10%" y="-10%" width="120%" height="120%">
      <feOffset in="SourceAlpha" dx="7" dy="4" result="o" />
      <feFlood floodColor="#ff48b0" floodOpacity="0.5" />
      <feComposite in2="o" operator="in" result="p" />
      <feMerge>
        <feMergeNode in="p" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);

const Arm: React.FC<{
  a: ReturnType<typeof armPoints>; c: Pal; ow: number; look: Look; outfit: Outfit; opacity?: number; part: (k: string) => string | undefined;
}> = ({ a, c, ow, look, outfit, opacity = 1, part }) => {
  const { S, E, H, fo } = a;
  const noodle = look === "rubber";
  const d = noodle
    ? `M ${S.x} ${S.y} Q ${E.x} ${E.y} ${H.x} ${H.y}`
    : `M ${S.x} ${S.y} L ${E.x} ${E.y} L ${H.x} ${H.y}`;
  const cuffA = { x: H.x - 26 * Math.cos(rad(fo)), y: H.y - 26 * Math.sin(rad(fo)) };
  const cuffB = { x: H.x - 12 * Math.cos(rad(fo)), y: H.y - 12 * Math.sin(rad(fo)) };
  const sw = noodle ? 28 : 36;
  const mid = { x: (S.x + E.x) / 2, y: (S.y + E.y) / 2 };
  return (
    <g opacity={opacity} filter={part("arm")}>
      <path d={d} stroke={c.outline} strokeWidth={sw + ow * 2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={c.jacket} strokeWidth={sw} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {outfit === "denim" && look !== "riso" ? (
        <polygon points={star(mid.x, mid.y, 9)} fill={c.star} />
      ) : null}
      <line x1={cuffA.x} y1={cuffA.y} x2={cuffB.x} y2={cuffB.y} stroke={c.outline} strokeWidth={sw + ow * 2 + 2} strokeLinecap="round" />
      <line x1={cuffA.x} y1={cuffA.y} x2={cuffB.x} y2={cuffB.y} stroke={c.cuff} strokeWidth={sw + 2} strokeLinecap="round" />
      <circle cx={H.x} cy={H.y} r={noodle ? 21 : 17} fill={c.hand} stroke={c.outline} strokeWidth={ow} />
    </g>
  );
};

export const JackieToon: React.FC<{ look: Look; outfit: Outfit; pose: Pose; id: string }> = ({ look, outfit, pose, id }) => {
  const c = palette(look, outfit, id);
  const ow = look === "clay" ? 0 : look === "rubber" ? 7 : 5;
  const part = (_k: string) => (look === "clay" ? `url(#${id}-clay)` : undefined);
  const stroke = { stroke: c.outline, strokeWidth: ow, strokeLinejoin: "round" as const };
  const denim = outfit === "denim";

  const armL = armPoints(112, 345, -1, pose.L[0], pose.L[1]);
  const armR = armPoints(288, 345, 1, pose.R[0], pose.R[1]);

  // microphone: points from the hand towards the mouth
  const mouthPt = { x: 214, y: 280 };
  const vx = mouthPt.x - armR.H.x, vy = mouthPt.y - armR.H.y;
  const vl = Math.hypot(vx, vy) || 1;
  const ux = vx / vl, uy = vy / vl;
  const micHead = { x: armR.H.x + ux * 44, y: armR.H.y + uy * 44 };
  const micTail = { x: armR.H.x - ux * 34, y: armR.H.y - uy * 34 };

  const eyeL = { x: 178, y: 232 }, eyeR = { x: 222, y: 232 };
  const side = pose.eyes === "side" ? 6 : 0;
  const big = look === "rubber" ? 1.6 : 1;

  const Eye = ({ p }: { p: { x: number; y: number } }) =>
    pose.eyes === "blink" ? (
      <path d={`M ${p.x - 8} ${p.y + 1} Q ${p.x} ${p.y + 6} ${p.x + 8} ${p.y + 1}`} stroke={c.eye} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    ) : (
      <g>
        <ellipse cx={p.x + side} cy={p.y + 1} rx={5.5 * big} ry={6.5 * big} fill={c.eye} />
        <circle cx={p.x + side + 1.8} cy={p.y - 1.5} r={1.8 * big} fill="#fff" />
        {pose.eyes === "side" ? <rect x={p.x - 12} y={p.y - 12} width={24} height={11} fill={c.skin} /> : null}
        {pose.eyes === "side" ? <line x1={p.x - 11} y1={p.y - 1} x2={p.x + 11} y2={p.y - 1} stroke={c.eye} strokeWidth={3} strokeLinecap="round" /> : null}
      </g>
    );

  const browY = pose.brows === "up" ? -8 : 0;
  const browRY = pose.brows === "skeptic" ? -9 : browY;
  const browLY = pose.brows === "skeptic" ? 2 : browY;

  const mouth = (() => {
    switch (pose.mouth) {
      case "open":
        return (
          <g>
            <path d="M 183 270 Q 200 266 217 270 Q 215 295 200 297 Q 185 295 183 270 Z" fill={c.mouthDark} stroke={c.outline === "transparent" ? c.mouthDark : c.outline} strokeWidth={Math.min(ow, 3)} />
            <path d="M 186 271 Q 200 268 214 271 L 213 276 Q 200 274 187 276 Z" fill="#fff" />
            <ellipse cx={200} cy={290} rx={9} ry={4.5} fill="#e57a7a" />
          </g>
        );
      case "o":
        return <ellipse cx={201} cy={281} rx={8} ry={10} fill={c.mouthDark} />;
      case "smirk":
        return <path d="M 186 280 Q 202 284 216 270" stroke={c.lips} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
      default:
        return <path d="M 185 274 Q 200 287 215 274" stroke={c.lips} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    }
  })();

  const jacketL = "M 100 572 L 108 362 Q 110 330 142 325 L 172 325 L 184 420 L 170 588 L 118 588 Q 100 588 100 572 Z";
  const jacketR = "M 300 572 L 292 362 Q 290 330 258 325 L 228 325 L 216 420 L 230 588 L 282 588 Q 300 588 300 572 Z";

  return (
    <g filter={look === "riso" ? `url(#${id}-riso)` : undefined}>
      {/* legs + shoes */}
      <g filter={part("legs")}>
        <path d="M 114 575 L 286 575 L 282 826 L 210 826 L 200 640 L 190 826 L 118 826 Z" fill={c.pants} {...stroke} />
        <path d="M 200 640 L 206 826" stroke={c.pantsShade} strokeWidth={4} />
        <ellipse cx={152} cy={838} rx={46} ry={19} fill={c.shoes} {...stroke} />
        <ellipse cx={248} cy={838} rx={46} ry={19} fill={c.shoes} {...stroke} />
      </g>

      <g transform={`rotate(${pose.lean} 200 580)`}>
        {/* back hair */}
        <g transform={`rotate(${pose.tilt} 200 310)`} filter={part("hairback")}>
          <path d="M 200 138 C 138 138 114 182 116 242 L 114 302 Q 116 324 146 320 L 254 320 Q 284 324 286 302 L 284 242 C 286 182 262 138 200 138 Z" fill={c.hairShade} {...stroke} />
        </g>

        {/* torso */}
        <g filter={part("torso")}>
          <path d="M 110 360 Q 110 328 142 324 L 258 324 Q 290 328 290 360 L 298 574 Q 298 590 280 590 L 120 590 Q 102 590 102 574 Z" fill={c.inner} {...stroke} />
          {denim
            ? [190, 200, 210].map((x) => <path key={x} d={`M ${x} 360 L ${x} 585`} stroke={c.innerShade} strokeWidth={3} />)
            : <circle cx={200} cy={440} r={4} fill={c.innerShade} />}
          <path d="M 178 324 Q 200 346 222 324" fill="none" stroke={denim ? c.innerShade : c.outline} strokeWidth={denim ? 7 : 3} />
          <path d={jacketL} fill={c.jacket} {...stroke} />
          <path d={jacketR} fill={c.jacket} {...stroke} />
          {denim ? (
            <g>
              {look !== "rubber" ? [350, 364].map((y) => (
                <g key={y}>
                  <path d={`M 112 ${y} L 170 ${y}`} stroke={c.stripe} strokeWidth={6} />
                  <path d={`M 230 ${y} L 288 ${y}`} stroke={c.stripe} strokeWidth={6} />
                </g>
              )) : null}
              <polygon points={star(130, 400, 11)} fill={c.star} />
              <polygon points={star(268, 410, 11)} fill={c.star} />
              <rect x={124} y={430} width={38} height={30} rx={4} fill="none" stroke={c.jacketShade} strokeWidth={4} />
              <rect x={238} y={430} width={38} height={30} rx={4} fill="none" stroke={c.jacketShade} strokeWidth={4} />
              <path d="M 104 540 L 172 540 M 228 540 L 296 540" stroke={c.jacketShade} strokeWidth={5} />
            </g>
          ) : (
            <g>
              <path d="M 142 325 L 172 325 L 184 420 L 150 380 L 162 365 Z" fill={c.lapel} {...stroke} />
              <path d="M 258 325 L 228 325 L 216 420 L 250 380 L 238 365 Z" fill={c.lapel} {...stroke} />
              <circle cx={176} cy={470} r={5} fill={c.lapel} />
            </g>
          )}
        </g>

        {/* free arm (with onion-skin in-betweens when asked) */}
        {(pose.ghostsL ?? []).map((g, i) => (
          <Arm key={i} a={armPoints(112, 345, -1, g[0], g[1])} c={c} ow={ow} look={look} outfit={outfit} opacity={0.22 + i * 0.08} part={() => undefined} />
        ))}
        <Arm a={armL} c={c} ow={ow} look={look} outfit={outfit} part={part} />

        {/* neck + head */}
        <rect x={186} y={290} width={28} height={44} fill={c.skinShade} {...stroke} />
        <g transform={`rotate(${pose.tilt} 200 310)`}>
          <g filter={part("face")}>
            <ellipse cx={200} cy={240} rx={64} ry={66} fill={c.skin} {...stroke} />
          </g>
          <circle cx={141} cy={300} r={6} fill={look === "riso" ? c.outline : "#e2b23c"} />
          <circle cx={259} cy={300} r={6} fill={look === "riso" ? c.outline : "#e2b23c"} />
          <ellipse cx={164} cy={262} rx={11} ry={6} fill={c.blush} opacity={0.55} />
          <ellipse cx={236} cy={262} rx={11} ry={6} fill={c.blush} opacity={0.55} />
          <Eye p={eyeL} />
          <Eye p={eyeR} />
          <path d={`M 166 ${207 + browLY} Q 178 ${200 + browLY} 191 ${205 + browLY}`} stroke={c.hairShade} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M 209 ${205 + browRY} Q 222 ${200 + browRY} 234 ${207 + browRY}`} stroke={c.hairShade} strokeWidth={5} fill="none" strokeLinecap="round" />
          {/* glasses */}
          <g fill="rgba(255,255,255,0.18)" stroke={c.glasses} strokeWidth={look === "rubber" ? 5 : 4.5}>
            <rect x={159} y={216} width={38} height={31} rx={12} />
            <rect x={203} y={216} width={38} height={31} rx={12} />
            <path d="M 197 228 Q 200 224 203 228 M 159 226 L 144 222 M 241 226 L 256 222" fill="none" />
          </g>
          <path d="M 201 242 Q 196 256 203 259" stroke={c.skinShade} strokeWidth={4} fill="none" strokeLinecap="round" />
          {mouth}
          {/* front hair: side-swept bangs and side locks */}
          <g filter={part("hair")}>
            <path d="M 140 232 C 134 170 168 146 206 146 C 248 146 270 176 262 230 C 252 202 236 188 214 186 C 194 192 170 204 150 240 Z" fill={c.hair} {...stroke} />
            <path d="M 142 222 Q 130 272 148 316 L 124 318 Q 112 270 124 222 Z" fill={c.hair} {...stroke} />
            <path d="M 258 222 Q 270 272 252 316 L 276 318 Q 288 270 276 222 Z" fill={c.hair} {...stroke} />
            {look !== "riso" ? <path d="M 170 168 Q 200 160 232 172 M 160 186 Q 186 172 214 178" stroke={c.hairShade} strokeWidth={3} fill="none" opacity={0.6} /> : null}
          </g>
        </g>

        {/* mic arm: in front of the face */}
        <path d={`M ${micTail.x} ${micTail.y} Q ${micTail.x + 50} ${micTail.y + 160} ${micTail.x + 10} ${micTail.y + 560}`} stroke={c.mic} strokeWidth={4} fill="none" opacity={0.85} />
        <Arm a={armR} c={c} ow={ow} look={look} outfit={outfit} part={part} />
        <g filter={part("mic")}>
          <line x1={micTail.x} y1={micTail.y} x2={micHead.x} y2={micHead.y} stroke={c.mic} strokeWidth={13} strokeLinecap="round" />
          <circle cx={micHead.x} cy={micHead.y} r={15} fill={c.micHead} stroke={c.mic} strokeWidth={3} />
          <path d={`M ${micHead.x - 10} ${micHead.y - 4} L ${micHead.x + 10} ${micHead.y - 4} M ${micHead.x - 10} ${micHead.y + 4} L ${micHead.x + 10} ${micHead.y + 4}`} stroke={c.mic} strokeWidth={2} opacity={0.6} />
        </g>
        <circle cx={armR.H.x} cy={armR.H.y} r={look === "rubber" ? 21 : 17} fill={c.hand} stroke={c.outline} strokeWidth={ow} filter={part("hand")} />
      </g>
    </g>
  );
};
