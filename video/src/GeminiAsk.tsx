// Spec ad, round 2: rebuilt from a 10 fps / 30 fps frame study of the
// "Everything starts with one question" reference (.reanimate/snapgram/spec.md).
// All positions are fractions of the 1920x1080 frame measured from the reference.
// Spec concept only, not an official Google ad.
import {loadFont} from '@remotion/google-fonts/GoogleSans';
import {ThreeCanvas} from '@remotion/three';
import React, {useId, useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Composition, Easing, interpolate, useCurrentFrame} from 'remotion';

const {fontFamily: GS} = loadFont('normal', {weights: ['400', '500', '600', '700'], subsets: ['latin']});

const W = 1920;
const H = 1080;
const FPS = 60;
const DUR = 666;
const DT = 1 / 30; // motion-blur and speed math stay in 30 fps units so the look matches the reference

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (t: number, a: number, b: number, from = 0, to = 1, e: (x: number) => number = (x) => x) =>
  interpolate(t, [a, b], [from, to], {...clamp, easing: e});
const eo = Easing.out(Easing.cubic);
const eio = Easing.inOut(Easing.cubic);

// Smooth curve through keyframes [time, value] (cubic Hermite, flat ends).
type K = [number, number][];
const herm = (t: number, k: K) => {
  const n = k.length;
  if (t <= k[0][0]) return k[0][1];
  if (t >= k[n - 1][0]) return k[n - 1][1];
  let i = 0;
  while (t > k[i + 1][0]) i++;
  const m = (j: number) => (j <= 0 || j >= n - 1 ? 0 : (k[j + 1][1] - k[j - 1][1]) / (k[j + 1][0] - k[j - 1][0]));
  const [t0, v0] = k[i];
  const [t1, v1] = k[i + 1];
  const h = t1 - t0;
  const u = (t - t0) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * h * m(i + 1);
};
// keyframes as [t, a, b, c...] rows -> evaluate column
const col = (rows: number[][], c: number): K => rows.map((r) => [r[0], r[c]]);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const mix = (c1: string, c2: string, p: number) => {
  const a = new THREE.Color(c1);
  const b = new THREE.Color(c2);
  return '#' + a.lerp(b, Math.max(0, Math.min(1, p))).getHexString();
};

const G = {red: '#ea4335', yellow: '#fbbc04', green: '#34a853', blue: '#4285f4'};
const STAR_PATH = (() => {
  // concave four-point sparkle, unit box -1..1
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    pts.push(`${(Math.sign(c) * Math.abs(c) ** 2.6).toFixed(4)},${(-Math.sign(s) * Math.abs(s) ** 2.6).toFixed(4)}`);
  }
  return pts;
})();

// ---------- 2D sparkle (answer icon, logo sparkle) ----------
const Sparkle2D: React.FC<{size: number; rot?: number; style?: React.CSSProperties}> = ({size, rot = 0, style}) => {
  const id = 'sp' + useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <svg width={size} height={size} viewBox="-1 -1 2 2" style={{transform: `rotate(${rot}deg)`, overflow: 'visible', ...style}}>
      <defs>
        <radialGradient id={id + 'r'} cx="0.5" cy="0.08" r="0.55">
          <stop offset="0" stopColor={G.red} />
          <stop offset="1" stopColor={G.red} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'y'} cx="0.05" cy="0.5" r="0.55">
          <stop offset="0" stopColor={G.yellow} />
          <stop offset="1" stopColor={G.yellow} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id + 'g'} cx="0.5" cy="0.95" r="0.55">
          <stop offset="0" stopColor={G.green} />
          <stop offset="1" stopColor={G.green} stopOpacity="0" />
        </radialGradient>
        <clipPath id={id + 'c'}>
          <polygon points={STAR_PATH.join(' ')} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={-1} y={-1} width={2} height={2} fill={G.blue} />
        <rect x={-1} y={-1} width={2} height={2} fill={`url(#${id}r)`} />
        <rect x={-1} y={-1} width={2} height={2} fill={`url(#${id}y)`} />
        <rect x={-1} y={-1} width={2} height={2} fill={`url(#${id}g)`} />
      </g>
    </svg>
  );
};

// ---------- 3D star (pillow sparkle with Gemini colours) ----------
const useStarGeo = () =>
  useMemo(() => {
    const N = 120;
    const R = 7;
    const p = 2.45;
    const d = 0.2;
    const pos: number[] = [];
    const cols: number[] = [];
    const idx: number[] = [];
    const cTop = new THREE.Color(G.red);
    const cLeft = new THREE.Color(G.yellow);
    const cBot = new THREE.Color(G.green);
    const cRight = new THREE.Color(G.blue);
    const cMid = new THREE.Color('#4a86f2');
    const angCol = (a: number) => {
      // a in radians; right=0 blue, top=pi/2 red, left=pi yellow, bottom=3pi/2 green
      const seq = [cRight, cTop, cLeft, cBot, cRight];
      const k = ((a / (Math.PI * 2)) % 1 + 1) % 1 * 4;
      const i = Math.floor(k);
      const f = k - i;
      return seq[i].clone().lerp(seq[i + 1], f * f * (3 - 2 * f));
    };
    // front (side=1) and back (side=-1) rings; ring R is the shared rim
    const vid = (side: number, ring: number, j: number) => {
      if (ring === R) return j; // rim
      return N + (side > 0 ? 0 : 1) * (1 + (R - 1) * N) + (ring === 0 ? 0 : 1 + (ring - 1) * N + j);
    };
    // rim
    for (let j = 0; j < N; j++) {
      const a = (j / N) * Math.PI * 2;
      const c = Math.cos(a);
      const s = Math.sin(a);
      pos.push(Math.sign(c) * Math.abs(c) ** p, Math.sign(s) * Math.abs(s) ** p, 0);
      const cc = angCol(a);
      cols.push(cc.r, cc.g, cc.b);
    }
    for (const side of [1, -1]) {
      pos.push(0, 0, side * d);
      cols.push(cMid.r, cMid.g, cMid.b);
      for (let ring = 1; ring < R; ring++) {
        const sc = ring / R;
        for (let j = 0; j < N; j++) {
          const a = (j / N) * Math.PI * 2;
          const c = Math.cos(a);
          const s = Math.sin(a);
          pos.push(sc * Math.sign(c) * Math.abs(c) ** p, sc * Math.sign(s) * Math.abs(s) ** p, side * d * Math.sqrt(1 - sc * sc));
          const cc = cMid.clone().lerp(angCol(a), sc ** 0.45);
          cols.push(cc.r, cc.g, cc.b);
        }
      }
      for (let j = 0; j < N; j++) {
        const j2 = (j + 1) % N;
        const a0 = vid(side, 0, 0);
        const b = vid(side, 1, j);
        const c = vid(side, 1, j2);
        if (side > 0) idx.push(a0, b, c);
        else idx.push(a0, c, b);
        for (let ring = 1; ring < R; ring++) {
          const p1 = vid(side, ring, j);
          const p2 = vid(side, ring, j2);
          const q1 = vid(side, ring + 1, j);
          const q2 = vid(side, ring + 1, j2);
          if (side > 0) idx.push(p1, q1, q2, p1, q2, p2);
          else idx.push(p1, q2, q1, p1, p2, q2);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);

const useCursorGeo = () =>
  useMemo(() => {
    // folded paper-plane arrow, tip at +y
    const tip = [0, 1, 0.05];
    const notch = [0, -0.36, 0.05];
    const l = [-0.64, -0.78, -0.22];
    const r = [0.64, -0.78, -0.22];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...tip, ...l, ...notch, ...tip, ...notch, ...r], 3));
    g.computeVertexNormals();
    return g;
  }, []);

type Pose = {x: number; y: number; size: number; rx: number; ry: number; rz: number; sx?: number; sy?: number; o?: number};
const px = (x: number, y: number): [number, number, number] => [x * W - W / 2, H / 2 - y * H, 0];

// ghost samples = cheap motion blur for fast moves
const Ghosts: React.FC<{at: (t: number) => Pose | null; t: number; geo: THREE.BufferGeometry; kind: 'star' | 'cursor'}> = ({at, t, geo, kind}) => {
  const now = at(t);
  const prev = at(t - DT);
  if (!now) return null;
  const speed = prev ? Math.hypot((now.x - prev.x) * W, (now.y - prev.y) * H) : 0;
  const shutter = 0.6 * Math.min(1, Math.max(0, (speed - 4) / 26));
  const n = shutter > 0.02 ? 7 : 1;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const tt = n === 1 ? t : t - (i / (n - 1)) * shutter * DT;
    const p = at(tt);
    if (!p) continue;
    const alpha = (n === 1 ? 1 : 0.42) * (p.o ?? 1);
    const half = (p.size * W) / 2;
    out.push(
      <mesh
        key={i}
        position={px(p.x, p.y)}
        rotation={new THREE.Euler(p.rx, p.ry, p.rz, 'ZYX')}
        scale={kind === 'star' ? [half * (p.sx ?? 1), half * (p.sy ?? 1), half] : [half * 1.5, half * 1.5, half * 1.5]}
        geometry={geo}
        renderOrder={kind === 'cursor' ? 2 : 1}
      >
        {kind === 'star' ? (
          <meshBasicMaterial vertexColors transparent opacity={alpha} depthWrite={n === 1} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#f5f7ff" emissive="#4a5fae" roughness={0.35} metalness={0} side={THREE.DoubleSide} transparent opacity={alpha} depthWrite={n === 1} toneMapped={false} />
        )}
      </mesh>,
    );
  }
  return <>{out}</>;
};

// ================= SCENE 1: headline (0 - 2.37 s) =================
const S1_STAR = [
  // t, x, y, size
  [0.22, 0.58, 0.285, 0.008],
  [0.3, 0.567, 0.3, 0.017],
  [0.4, 0.54, 0.31, 0.018],
  [0.5, 0.525, 0.32, 0.02],
  [0.6, 0.517, 0.35, 0.026],
  [0.7, 0.51, 0.41, 0.045],
  [0.8, 0.53, 0.35, 0.065],
  [0.9, 0.54, 0.4, 0.072],
  [1.0, 0.546, 0.5, 0.082],
  [1.1, 0.55, 0.59, 0.082],
  [1.2, 0.58, 0.66, 0.085],
  [1.3, 0.6, 0.45, 0.032],
  [1.4, 0.59, 0.47, 0.045],
  [1.5, 0.6, 0.49, 0.06],
  [1.6, 0.69, 0.485, 0.05],
  [1.7, 0.646, 0.497, 0.03],
  [1.8, 0.63, 0.5, 0.025],
  [1.9, 0.615, 0.5, 0.024],
  [2.0, 0.6, 0.5, 0.024],
  [2.1, 0.585, 0.5, 0.026],
  [2.2, 0.55, 0.5, 0.045],
  [2.3, 0.49, 0.5, 0.055],
  [2.36, 0.44, 0.5, 0.06],
];
const s1Star = (t: number): Pose | null => {
  if (t < 0.22 || t > 2.36) return null;
  const ry = herm(t, [[0.3, 0.2], [0.7, Math.PI / 2 - 0.08], [0.85, 0.5], [1.0, 0.35], [1.25, 0.9], [1.5, 0.2], [1.8, 0.1], [2.2, 0.2], [2.36, 0.1]]);
  const rx = herm(t, [[0.3, 0.4], [0.8, -0.35], [1.1, 0.45], [1.4, 0.1], [1.6, 0.9], [1.75, 0.15], [2.36, 0.15]]);
  const rz = herm(t, [[0.22, 0.75], [0.6, 1.5], [1.0, 2.05], [1.4, 2.6], [1.7, 3.55], [2.0, 3.9], [2.36, 4.45]]);
  const squash = lin(t, 2.18, 2.34, 0, 1, Easing.in(Easing.quad));
  const smear = lin(t, 1.45, 1.52) * (1 - lin(t, 1.62, 1.7));
  return {
    x: herm(t, col(S1_STAR, 1)),
    y: herm(t, col(S1_STAR, 2)),
    size: herm(t, col(S1_STAR, 3)) * 1.25,
    rx,
    ry,
    rz,
    sx: 1 + squash * 0.7 + smear * 0.8,
    sy: 1 - squash * 0.45 - smear * 0.4,
    o: lin(t, 0.22, 0.3),
  };
};
const S1_CUR = [
  // t, x, y, tip angle deg, roll, scale
  [0.26, 0.975, 0.17, 180, 0.2, 1],
  [0.3, 0.948, 0.178, 180, 0.3, 1],
  [0.4, 0.885, 0.178, 175, 0.5, 1],
  [0.5, 0.858, 0.19, 135, 0.8, 1],
  [0.6, 0.84, 0.26, 20, 1.2, 1],
  [0.7, 0.79, 0.54, -90, 1.5, 1],
  [0.8, 0.71, 0.785, -180, 2.6, 1],
  [0.9, 0.61, 0.83, -350, 3.2, 1],
  [1.0, 0.527, 0.8, -275, 3.0, 1],
  [1.1, 0.49, 0.78, -255, 2.9, 1],
  [1.2, 0.475, 0.77, -265, 2.9, 1],
  [1.3, 0.47, 0.775, -268, 2.9, 1],
  [1.4, 0.49, 0.79, -275, 3.0, 1],
  [1.5, 0.59, 0.826, -355, 3.3, 1],
  [1.6, 0.635, 0.815, -415, 3.5, 1],
  [1.8, 0.61, 0.815, -420, 3.4, 1],
  [2.0, 0.52, 0.826, -415, 3.3, 1],
  [2.1, 0.45, 0.83, -410, 3.4, 1],
  [2.2, 0.354, 0.837, -395, 3.6, 1.1],
  [2.3, 0.167, 0.785, -372, 3.9, 1.7],
  [2.36, 0.07, 0.77, -365, 4.1, 2.1],
];
const s1Cursor = (t: number): Pose | null => {
  if (t < 0.26 || t > 2.36) return null;
  const th = (herm(t, col(S1_CUR, 3)) * Math.PI) / 180;
  return {
    x: herm(t, col(S1_CUR, 1)),
    y: herm(t, col(S1_CUR, 2)),
    size: 0.036 * herm(t, col(S1_CUR, 5)),
    rx: 0.25,
    ry: herm(t, col(S1_CUR, 4)),
    rz: th - Math.PI / 2,
    o: lin(t, 0.26, 0.32),
  };
};

const S1BG: React.FC<{t: number}> = ({t}) => {
  if (t > 2.355) return null;
  const ex = herm(t, [[0, 0.64], [0.5, 0.6], [1.0, 0.57], [1.5, 0.5], [1.8, 0.42], [2.0, 0.33], [2.35, 0.26]]) * W;
  const ey = herm(t, [[0, 1.02], [0.5, 0.96], [1.0, 0.88], [1.5, 0.74], [1.8, 0.52], [2.0, 0.4], [2.35, 0.3]]) * H;
  const pool = lin(t, 0.6, 2.2);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: pool, background: 'radial-gradient(ellipse 45% 55% at 82% 78%, #0d2153 0%, #071330 45%, transparent 80%)'}} />
      <svg width={W} height={H} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="beam" x1="0" y1="0" x2="0.15" y2="1">
            <stop offset="0" stopColor="#3b8eff" />
            <stop offset="0.32" stopColor="#2f7df7" />
            <stop offset="0.5" stopColor="#1f8fa0" />
            <stop offset="0.72" stopColor="#17a56a" />
            <stop offset="1" stopColor="#0f7a4c" />
          </linearGradient>
          <filter id="bsoft" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="55" />
          </filter>
          <filter id="bwide" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="150" />
          </filter>
        </defs>
        <polygon points={`-200,-200 ${ex * 1.25 + 120},-200 -200,${ey * 1.25 + 120}`} fill="#1f5fd6" opacity={0.35} filter="url(#bwide)" />
        <polygon points={`-200,-200 ${ex + 60},-200 -200,${ey + 60}`} fill="url(#beam)" filter="url(#bsoft)" />
      </svg>
    </AbsoluteFill>
  );
};

const HEAD = 'Everything starts with one question';
const charT = (i: number): number => {
  // reveal time per char
  if (i < 10) return 0; // Everything
  if (i < 17) return 0.27; // " starts"
  if (i < 22) return 0.37; // " with"
  if (i < 26) return 1.25 + (i - 22) * 0.06; // " one"
  return 1.5 + (i - 26) * 0.024; // " question"
};
const charOut = (i: number): number => {
  if (i >= 26) return 2.13 + (HEAD.length - 1 - i) * 0.011; // question 2.13-2.22
  if (i >= 22) return 2.235 + (25 - i) * 0.012; // one
  if (i >= 17) return 2.29 + (21 - i) * 0.008; // with
  if (i >= 10) return 2.335; // starts
  return 9; // Everything stays until the flash
};
const Headline: React.FC<{t: number}> = ({t}) => {
  if (t > 2.43) return null;
  const left = herm(t, [[0, 0.4], [0.1, 0.396], [0.2, 0.38], [0.3, 0.3], [0.4, 0.277], [0.5, 0.267], [0.7, 0.252], [0.9, 0.244], [1.1, 0.229], [1.3, 0.208], [1.4, 0.19], [1.5, 0.142], [1.6, 0.081], [1.7, 0.056], [1.8, 0.044], [1.9, 0.035], [2.1, 0.029], [2.37, 0.029]]);
  const y = herm(t, [[0, 0.6], [0.25, 0.5], [2.42, 0.5]]);
  const g1 = mix('#3db8ff', '#8d5bff', lin(t, 0.2, 1.9));
  const g2 = mix('#4b8cff', '#7a6bff', lin(t, 0.2, 1.9));
  const eA = lin(t, -0.3, -0.01) * (1 - lin(t, 2.37, 2.43));
  const eBlur = (1 - eA) * 6 + 4 * Math.sin(Math.PI * lin(t, 0.12, 0.5));
  return (
    <div style={{position: 'absolute', left: left * W, top: y * H, transform: 'translateY(-50%)', fontFamily: GS, fontSize: 65, whiteSpace: 'pre', display: 'flex', letterSpacing: -0.3}}>
      <span style={{opacity: eA, filter: eBlur > 0.2 ? `blur(${eBlur}px)` : undefined, fontWeight: 700, display: 'flex'}}>
        {'Everything'.split('').map((ch, i) => (
          <span key={i} style={{color: mix(g1, g2, i / 9)}}>
            {ch}
          </span>
        ))}
      </span>
      {HEAD.split('').map((ch, i) => {
        if (i < 10 || t > 2.36) return null;
        const a = lin(t, charT(i), charT(i) + (i < 22 ? 0.14 : 0.07));
        if (a <= 0) return null;
        const o = lin(t, charOut(i), charOut(i) + 0.025);
        if (o >= 1) return null;
        const dragged = i >= 22 ? 1 - a : 0;
        return (
          <span
            key={i}
            style={{
              opacity: a * (1 - o),
              fontWeight: 500,
              filter: `blur(${(1 - a) * 5 + o * 6}px)`,
              transform: `translateX(${-dragged * 18 - o * 30}px)`,
              color: mix('#7d8290', '#eef0f6', a),
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

// blue comet arcs orbiting the star (1.55 - 2.36 s)
const Comets: React.FC<{t: number}> = ({t}) => {
  if (t < 1.55 || t > 2.36) return null;
  const cx = herm(t, [[1.55, 0.7], [1.8, 0.75], [2.0, 0.72], [2.2, 0.62], [2.36, 0.47]]) * W;
  const cy = herm(t, [[1.55, 0.49], [1.8, 0.48], [2.0, 0.52], [2.2, 0.5], [2.36, 0.5]]) * H;
  const r = herm(t, [[1.55, 0.03], [1.65, 0.08], [1.85, 0.1], [2.05, 0.09], [2.22, 0.06], [2.36, 0.04]]) * W;
  const o = lin(t, 1.55, 1.63);
  const phi = t * 8.5;
  return (
    <svg width={W} height={H} style={{position: 'absolute', opacity: o}}>
      <defs>
        <filter id="cglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      {[0, 1, 2].map((k) => {
        const a0 = phi + (k * Math.PI * 2) / 3;
        const pts = Array.from({length: 14}, (_, j) => {
          const a = a0 + (j / 13) * 0.45;
          return `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r * 0.82}`;
        }).join(' ');
        return (
          <g key={k}>
            <polyline points={pts} fill="none" stroke="#2f6bff" strokeWidth={10} strokeLinecap="round" filter="url(#cglow)" opacity={0.8} />
            <polyline points={pts} fill="none" stroke="#6f9dff" strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
    </svg>
  );
};

// ================= SCENE 2: chat (2.37 - 5.66 s) =================
// camera: screen = 0.5 + (ui - 0.5) * z + tx
const CAM2 = [
  // t, z, tx, ty
  [2.3, 0.7, 0, 0],
  [2.45, 0.85, 0, 0],
  [2.6, 0.92, 0, 0],
  [3.0, 1.0, 0, 0],
  [3.1, 1.01, 0.006, 0],
  [3.2, 1.02, 0.017, 0],
  [3.3, 1.05, 0.03, 0],
  [3.4, 1.08, 0.058, 0],
  [3.5, 1.16, 0.11, 0],
  [3.6, 1.23, 0.177, 0],
  [3.7, 1.27, 0.22, 0],
  [3.8, 1.29, 0.244, 0],
  [3.9, 1.31, 0.26, 0],
  [4.05, 1.33, 0.272, 0],
  [4.2, 1.33, 0.268, 0],
  [4.3, 1.33, 0.26, 0],
  [4.4, 1.33, 0.22, 0],
  [4.5, 1.33, 0.177, 0],
  [4.6, 1.33, 0.09, 0],
  [4.7, 1.33, -0.06, 0],
  [4.8, 1.33, -0.22, 0],
  [4.9, 1.33, -0.31, 0],
  [5.0, 1.33, -0.365, 0],
  [5.1, 1.33, -0.4, 0.005],
  [5.2, 1.33, -0.425, 0.02],
  [5.3, 1.33, -0.437, 0.03],
  [5.4, 1.33, -0.442, 0.03],
  [5.5, 1.33, -0.446, 0.05],
  [5.66, 1.33, -0.45, 0.07],
];
const cam2 = (t: number) => ({z: herm(t, col(CAM2, 1)), tx: herm(t, col(CAM2, 2)), ty: herm(t, col(CAM2, 3))});
const toScreen = (c: {z: number; tx: number; ty: number}, ux: number, uy: number) => ({
  x: 0.5 + (ux - 0.5) * c.z + c.tx,
  y: 0.5 + (uy - 0.5) * c.z + c.ty,
});

const S2_STAR = [
  // t, x, y, size, rx, ry
  [2.38, 0.42, 0.39, 0.075, 0.1, 1.5],
  [2.433, 0.417, 0.38, 0.07, 0.1, 1.42],
  [2.467, 0.41, 0.25, 0.06, 0.15, 0.9],
  [2.5, 0.4, 0.21, 0.055, 0.2, 0.45],
  [2.533, 0.396, 0.195, 0.05, 0.2, 0.25],
  [2.6, 0.38, 0.163, 0.045, 0.2, 0.15],
  [2.8, 0.369, 0.148, 0.043, 0.15, -0.05],
  [3.0, 0.36, 0.14, 0.042, 0.1, -0.15],
  [3.1, 0.356, 0.14, 0.042, 0.1, 0.0],
  [3.2, 0.35, 0.148, 0.043, 0.1, 0.6],
  [3.3, 0.344, 0.17, 0.045, 0.1, 1.3],
  [3.4, 0.35, 0.22, 0.048, 0.1, 1.48],
  [3.5, 0.37, 0.42, 0.05, 0.1, 1.4],
  [3.6, 0.4, 0.65, 0.052, 0.15, 0.8],
  [3.7, 0.406, 0.715, 0.055, 0.2, 0.35],
  [3.8, 0.4, 0.74, 0.056, 0.2, 0.15],
  [4.0, 0.396, 0.76, 0.058, 0.2, 0.05],
  [4.1, 0.385, 0.76, 0.058, 0.25, 0.05],
  [4.2, 0.37, 0.76, 0.06, 0.2, 0.12],
  [4.3, 0.344, 0.76, 0.064, 0.15, 0.4],
  [4.4, 0.3, 0.758, 0.07, 0.12, 0.7],
  [4.5, 0.235, 0.745, 0.074, 0.1, 0.95],
  [4.6, 0.115, 0.73, 0.078, 0.1, 1.05],
  [4.7, -0.06, 0.7, 0.078, 0.1, 1.05],
];
const s2Star = (t: number): Pose | null => {
  if (t < 2.38 || t > 4.72) return null;
  return {
    x: herm(t, col(S2_STAR, 1)),
    y: herm(t, col(S2_STAR, 2)),
    size: herm(t, col(S2_STAR, 3)) * 1.25,
    rx: herm(t, col(S2_STAR, 4)),
    ry: herm(t, col(S2_STAR, 5)),
    rz: herm(t, [[2.38, 0.25], [3.0, 0.55], [3.6, 0.95], [4.0, 1.3], [4.3, 1.5], [4.45, Math.PI / 2], [4.72, Math.PI / 2]]),
    sy: 1 + lin(t, 4.35, 4.6, 0, 1, Easing.in(Easing.quad)) * 0.3,
  };
};

// Astroid outline flying past the frame edges (2.38 - 2.66 s)
const Astroid: React.FC<{t: number}> = ({t}) => {
  if (t < 2.37 || t > 2.68) return null;
    const r = herm(t, [[2.36, 0.45], [2.45, 1.05], [2.55, 1.45], [2.68, 2.0]]) * W;
  const pts = Array.from({length: 181}, (_, i) => {
    const a = (i / 180) * Math.PI * 2;
    return `${W / 2 + r * Math.cos(a) ** 3},${H / 2 + r * 0.8 * Math.sin(a) ** 3}`;
  }).join(' ');
  return (
    <svg width={W} height={H} style={{position: 'absolute', opacity: 1 - lin(t, 2.52, 2.68)}}>
      <defs>
        <filter id="aglow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id="aglow2" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <polyline points={pts} fill="none" stroke="#2a4fc0" strokeWidth={44} filter="url(#aglow)" opacity={0.8} />
      <polyline points={pts} fill="none" stroke="#4c72dc" strokeWidth={14} opacity={0.7} filter="url(#aglow2)" />
    </svg>
  );
};

const PROMPT = 'make me pictures of the ocean';
const GREET = [
  {w: 'Hi', t: 2.45, line: 0},
  {w: 'Jeff,', t: 2.53, line: 0},
  {w: 'Ready', t: 2.64, line: 1},
  {w: 'when', t: 2.71, line: 1},
  {w: 'you', t: 2.8, line: 1},
  {w: 'are.', t: 2.88, line: 1},
];
const Mic = () => (
  <svg width={22} height={30} viewBox="0 0 22 30">
    <rect x={6} y={1} width={10} height={17} rx={5} fill="none" stroke="#cfd5e3" strokeWidth={2.2} />
    <path d="M2 14 a9 9 0 0 0 18 0 M11 23 v5" fill="none" stroke="#cfd5e3" strokeWidth={2.2} strokeLinecap="round" />
  </svg>
);
const SendBtn: React.FC<{d: number; arrow: number; color?: string}> = ({d, arrow, color = '#3f51d8'}) => (
  <div style={{width: d, height: d, borderRadius: d / 2, background: color, display: 'grid', placeItems: 'center', boxShadow: '0 0 18px rgba(70,90,240,0.35)'}}>
    <svg width={d * 0.42} height={d * 0.42} viewBox="0 0 20 20" style={{opacity: arrow}}>
      <path d="M10 17 V3 M4 9 L10 3 L16 9" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

const Scene2: React.FC<{t: number}> = ({t}) => {
  if (t < 2.37 || t > 5.74) return null;
  const c = cam2(t);
  const vx = (cam2(t).tx - cam2(t - DT).tx) * W; // px per 1/30 s
  const hblur = Math.max(0, Math.min(18, (Math.abs(vx) - 45) * 0.3));
  const drop = lin(t, 5.42, 5.72, 0, 1, Easing.in(Easing.quad));
  const vblur = lin(t, 5.57, 5.68, 0, 1, Easing.in(Easing.quad)) * 30;
  const fadeOut = lin(t, 5.62, 5.67, 0, 1, Easing.in(Easing.quad));
  const barIn = lin(t, 2.37, 2.6);
  const promptA = lin(t, 3.55, 3.7);
  const tf = `translate(${c.tx * W}px, ${c.ty * H}px) scale(${c.z})`;
  const b0 = toScreen(cam2(Math.min(t, 5.3)), 1588 / W, 539 / H);
  const bp = lin(t, 5.1, 5.3, 0, 1, eio);
  const btn = {x: lerp(b0.x, 0.506, bp), y: lerp(b0.y, 0.507, bp)};
  const btnD = 52 * cam2(Math.min(t, 5.42)).z * lin(t, 5.5, 5.64, 1, 0.85);
  return (
    <AbsoluteFill style={{opacity: 1 - fadeOut, zIndex: t > 5.5 ? 2 : undefined}}>
      <AbsoluteFill style={{transform: tf, transformOrigin: '50% 50%'}}>
        <div
          style={{
            position: 'absolute',
            left: -W,
            top: -H,
            width: W * 3,
            height: H * 3,
            opacity: 1 - fadeOut,
            background: `radial-gradient(ellipse ${0.46 * W}px ${0.62 * H}px at ${W * 1.5}px ${H * 1.68}px, rgba(14,52,160,0.95) 0%, rgba(11,42,135,0.8) 30%, rgba(8,30,95,0.45) 60%, rgba(5,18,60,0.15) 82%, transparent 100%),
              radial-gradient(ellipse ${0.34 * W}px ${0.34 * H}px at ${W * 1.53}px ${H * 1.2}px, rgba(12,44,130,0.7) 0%, rgba(9,32,100,0.4) 45%, rgba(6,20,64,0.12) 80%, transparent 100%)`,
          }}
        />
      </AbsoluteFill>
      {/* world (moves with the camera) */}
      <AbsoluteFill style={{transform: tf, transformOrigin: '50% 50%', filter: hblur > 0.5 ? `url(#hb)` : undefined}}>
        <div style={{position: 'absolute', inset: 0, transform: `translateY(${drop * 0.28 * H}px)`, opacity: 1 - fadeOut, filter: vblur > 0.5 ? 'url(#vb)' : undefined}}>
          {/* greeting */}
          {[0, 1].map((line) => (
            <div
              key={line}
              style={{
                position: 'absolute',
                left: 0,
                width: W,
                top: (line === 0 ? 0.323 : 0.383) * H,
                transform: 'translate(10px,-50%)',
                textAlign: 'center',
                fontFamily: GS,
                fontSize: 41,
                fontWeight: 400,
                color: '#e7eaf1',
                whiteSpace: 'pre',
              }}
            >
              {GREET.filter((g) => g.line === line).map((g, i) => {
                const a = lin(t, g.t, g.t + 0.32, 0, 1, eo);
                return (
                  <span key={i} style={{opacity: a, filter: `blur(${(1 - a) * 9}px)`}}>
                    {(i ? ' ' : '') + g.w}
                  </span>
                );
              })}
            </div>
          ))}
          {/* input bar */}
          <div
            style={{
              position: 'absolute',
              left: 282,
              top: 539 - 51,
              width: 1356,
              height: 102,
              borderRadius: 51,
              background: 'linear-gradient(180deg, rgba(30,36,64,0.94), rgba(20,25,48,0.94))',
              border: '1.5px solid rgba(140,160,230,0.2)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.06)',
              opacity: barIn,
              fontFamily: GS,
            }}
          >
            <svg width={34} height={34} viewBox="0 0 34 34" style={{position: 'absolute', left: 31, top: 34}}>
              <path d="M17 3 V31 M3 17 H31" stroke="#e1e5ee" strokeWidth={2.4} strokeLinecap="round" />
            </svg>
            <div
              style={{
                position: 'absolute',
                left: 88,
                top: 51,
                transform: 'translateY(-50%)',
                fontSize: 22,
                fontWeight: 500,
                color: '#eef0f6',
                opacity: promptA,
                filter: `blur(${(1 - promptA) * 6}px)`,
                clipPath: `inset(0 ${(1 - lin(t, 3.55, 3.66)) * 100}% 0 0)`,
              }}
            >
              {PROMPT}
            </div>
            <div style={{position: 'absolute', left: 1069, top: 51, transform: 'translateY(-50%)', fontSize: 24, color: '#d2d8e6', display: 'flex', alignItems: 'center', gap: 10}}>
              Carbon
              <svg width={14} height={9} viewBox="0 0 14 9"><path d="M2 2 L7 7 L12 2" fill="none" stroke="#d2d8e6" strokeWidth={2} strokeLinecap="round" /></svg>
            </div>
            <div style={{position: 'absolute', left: 1220, top: 36}}>
              <Mic />
            </div>
          </div>
        </div>
      </AbsoluteFill>
      {/* send button (stays put while the UI falls, then becomes the dot) */}
      {t < 5.68 && (
        <div style={{position: 'absolute', left: btn.x * W - btnD / 2, top: btn.y * H - btnD / 2, opacity: barIn, filter: hblur > 0.5 ? `url(#hb)` : undefined}}>
          <SendBtn d={btnD} arrow={1 - lin(t, 5.5, 5.6)} color={mix('#3f51d8', '#4a5ee0', lin(t, 5.5, 5.65))} />
        </div>
      )}
    </AbsoluteFill>
  );
};

// ================= SCENE 3: answer + image cards (5.62 - 8.95 s) =================
const CAM3 = [
  // t, z, tx, ty
  [5.6, 1, 0, 0],
  [7.3, 1, 0, 0],
  [7.5, 0.97, -0.003, -0.005],
  [7.9, 0.9, -0.01, -0.015],
  [8.0, 0.86, -0.012, -0.022],
  [8.3, 0.8, -0.015, -0.035],
  [8.7, 0.78, -0.016, -0.04],
  [8.95, 0.77, -0.016, -0.042],
];
const cam3 = (t: number) => ({z: herm(t, col(CAM3, 1)), tx: herm(t, col(CAM3, 2)), ty: herm(t, col(CAM3, 3))});

const LINE1 = 'Here are your ocean images.';
const LINE2 = 'Want to explore more of the deep sea?';
const RAIN = [G.red, G.yellow, G.green, G.blue];
const typeT1 = (i: number) => interpolate(i, [0, 6, LINE1.length], [5.95, 6.1, 6.2]);
const typeT2 = (i: number) => interpolate(i, [0, 11, 27, 32, 35, LINE2.length], [6.16, 6.2, 6.3, 6.4, 6.5, 6.58]);
const Typed: React.FC<{text: string; t: number; at: (i: number) => number}> = ({text, t, at}) => (
  <div style={{whiteSpace: 'pre', display: 'flex'}}>
    {text.split('').map((ch, i) => {
      const age = t - at(i);
      if (age < 0) return null;
      const a = lin(age, 0, 0.06);
      const white = lin(age, 0.12, 0.3);
      return (
        <span key={i} style={{opacity: a, filter: `blur(${(1 - a) * 4}px)`, color: mix(RAIN[Math.floor(i / 3) % 4], '#f1f3f7', white)}}>
          {ch}
        </span>
      );
    })}
  </div>
);

// --- card art (dark blue underwater thumbnails) ---
const CardArt: React.FC<{kind: number}> = ({kind}) => (
  <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id={`cb${kind}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#123a73" />
        <stop offset="0.55" stopColor="#0a2450" />
        <stop offset="1" stopColor="#050f26" />
      </linearGradient>
      <radialGradient id={`cg${kind}`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#bff4ff" />
        <stop offset="0.5" stopColor="#4fc3ff" stopOpacity="0.7" />
        <stop offset="1" stopColor="#1a6dff" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width={100} height={100} fill={`url(#cb${kind})`} />
    <path d="M35 0 L48 100 L56 100 L45 0Z M62 0 L70 100 L74 100 L66 0Z" fill="#5aa8ff" opacity={0.07} />
    {kind === 0 && (
      // jellyfish
      <g>
        {[
          [38, 36, 13],
          [66, 52, 9],
          [34, 72, 8],
        ].map(([x, y, r], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={r * 1.6} ry={r * 1.3} fill={`url(#cg${kind})`} />
            <path d={`M${x - r} ${y} Q${x} ${y - r * 1.4} ${x + r} ${y} Z`} fill="#c8f6ff" opacity={0.85} />
            {[-0.6, -0.2, 0.2, 0.6].map((k) => (
              <path key={k} d={`M${x + k * r} ${y} q${2} ${r * 0.8} ${-1} ${r * 1.7}`} stroke="#8fdcff" strokeWidth={0.8} fill="none" opacity={0.7} />
            ))}
          </g>
        ))}
      </g>
    )}
    {kind === 1 && (
      // sunken ruins
      <g fill="#0f2d5a" stroke="#3f6ea8" strokeWidth={0.8}>
        <rect x={18} y={30} width={64} height={7} />
        {[24, 40, 56, 70].map((x) => (
          <rect key={x} x={x} y={37} width={7} height={45} />
        ))}
        <rect x={12} y={82} width={76} height={10} fill="#0a2246" />
      </g>
    )}
    {kind === 2 && (
      // fish swirl
      <g fill="#cfe3ff">
        {Array.from({length: 70}, (_, i) => {
          const a = i * 0.32;
          const r = 10 + i * 0.48;
          return <ellipse key={i} cx={50 + Math.cos(a) * r} cy={52 + Math.sin(a) * r * 0.75} rx={2.2} ry={0.8} transform={`rotate(${(a * 180) / Math.PI + 90} ${50 + Math.cos(a) * r} ${52 + Math.sin(a) * r * 0.75})`} opacity={0.75} />;
        })}
      </g>
    )}
    {kind === 3 && (
      // manta ray
      <g>
        <path d="M18 58 Q40 40 52 44 Q66 36 86 30 Q70 50 60 56 Q50 64 36 62 Z" fill="#d6e6ff" opacity={0.9} />
        <path d="M52 56 L30 76" stroke="#b8d0f5" strokeWidth={1.2} />
      </g>
    )}
  </svg>
);
const Card: React.FC<{kind: number; size: number}> = ({kind, size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.08, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.55)', border: '1px solid rgba(120,150,220,0.12)'}}>
    <CardArt kind={kind} />
  </div>
);
// orbit: segment from card A (manta) to card D (jellyfish), screen fractions
const ORBIT = [
  // t, ax, ay, bx, by, size(px), rotY, rotX
  [6.25, 0.1, 0.24, 0.28, 0.2, 105, -55, 5],
  [6.3, 0.2, 0.22, 0.38, 0.2, 110, -55, 5],
  [6.4, 0.49, 0.17, 0.67, 0.17, 130, -40, 5],
  [6.5, 0.575, 0.19, 0.75, 0.19, 160, -22, 6],
  [6.6, 0.62, 0.2, 0.8, 0.2, 165, -22, 8],
  [6.7, 0.66, 0.2, 0.845, 0.24, 165, -22, 10],
  [6.8, 0.685, 0.21, 0.855, 0.26, 165, -22, 12],
  [6.9, 0.71, 0.215, 0.87, 0.29, 163, -22, 14],
  [7.0, 0.733, 0.237, 0.878, 0.355, 160, -20, 16],
  [7.1, 0.745, 0.24, 0.9, 0.38, 143, -24, 20],
  [7.2, 0.76, 0.25, 0.91, 0.43, 142, -20, 24],
  [7.3, 0.775, 0.26, 0.915, 0.46, 141, -16, 28],
  [7.4, 0.79, 0.27, 0.915, 0.5, 140, -12, 32],
  [7.5, 0.8, 0.28, 0.9, 0.53, 140, -8, 34],
  [7.6, 0.82, 0.3, 0.89, 0.57, 139, -4, 34],
  [7.7, 0.84, 0.34, 0.87, 0.62, 138, 4, 30],
  [7.8, 0.85, 0.38, 0.81, 0.64, 137, 12, 22],
  [7.9, 0.86, 0.47, 0.71, 0.64, 136, 18, 12],
];
const Scene3: React.FC<{t: number}> = ({t}) => {
  if (t < 5.6 || t > 9.0) return null;
  const c = cam3(t);
  const bgIn = lin(t, 5.6, 5.7, 0, 1, Easing.inOut(Easing.quad));
  const out = lin(t, 8.6, 8.95, 0, 1, Easing.in(Easing.quad));
  // dot -> sparkle
  const dotA = lin(t, 5.6, 5.64) * (1 - lin(t, 5.75, 5.8));
  const ring = lin(t, 5.72, 5.78) * (1 - lin(t, 5.78, 5.82));
  const spark = lin(t, 5.76, 5.86, 0, 1, Easing.out(Easing.back(2.2)));
  const starX = herm(t, [[5.9, 0.496], [6.0, 0.485], [6.1, 0.47], [6.2, 0.4375], [6.3, 0.358], [6.4, 0.323], [6.5, 0.3125]]);
  const dotY = herm(t, [[5.62, 0.53], [5.75, 0.515], [5.9, 0.505]]);
  const sc = (ux: number, uy: number) => toScreen(c, ux, uy);
  const rowLeft = [677, 856, 1035, 1214];
  const rowSize = 154;
  
  const cards = t >= 6.25
    ? [0, 1, 2, 3].map((i) => {
        const tt = Math.min(t, 7.9);
        const k = i / 3;
        const ox = lerp(herm(tt, col(ORBIT, 1)), herm(tt, col(ORBIT, 3)), k);
        const oy = lerp(herm(tt, col(ORBIT, 2)), herm(tt, col(ORBIT, 4)), k);
        const os = herm(tt, col(ORBIT, 5));
        const slot = 3 - i;
        const settle = lin(t, 7.9 + slot * 0.035, 8.04 + slot * 0.035, 0, 1, eio);
        const rp = sc((rowLeft[slot] + rowSize / 2) / W, 684 / H);
        const x = lerp(ox, rp.x, settle);
        const y = lerp(oy, rp.y, settle);
        const size = lerp(os, rowSize * c.z, settle);
        const ry = herm(tt, col(ORBIT, 6)) * (1 - settle);
        const rx = herm(tt, col(ORBIT, 7)) * (1 - settle);
        const a = lin(t, 6.25, 6.45) * (1 - 0.75 * Math.sin(Math.PI * settle));
        return {i, x, y, size, ry, rx, a};
      })
    : [];
  return (
    <AbsoluteFill style={{opacity: bgIn}}>
      <AbsoluteFill style={{background: '#010207'}} />
      <AbsoluteFill
        style={{
          opacity: herm(t, [[5.66, 0], [5.8, 0.42], [6.0, 0.6], [6.3, 0.84], [6.6, 0.95], [7.0, 1]]) * (1 - lin(t, 8.86, 9.0, 0, 1, Easing.in(Easing.quad))) * (1 + 0.1 * lin(t, 8.6, 8.82)),
          background: `radial-gradient(ellipse ${herm(t, [[5.6, 62], [7.3, 64], [8.6, 68]])}% ${herm(t, [[5.6, 48], [7.3, 52], [8.6, 56]])}% at 50% -4%, #17336f 0%, #10265a 35%, #0a1938 60%, transparent 100%)`,
        }}
      />
      <Dots opacity={0.5 * (1 - out)} mask="radial-gradient(ellipse 70% 55% at 50% 0%, #000 0%, transparent 100%)" />
      <AbsoluteFill style={{opacity: 1 - out, filter: out > 0.02 ? `blur(${out * 8}px)` : undefined}}>
        {/* dot that becomes the sparkle */}
        {t < 5.82 && (
          <div style={{position: 'absolute', left: 0.505 * W - 29, top: dotY * H - 29, width: 58, height: 58, borderRadius: 29, opacity: dotA, background: ring > 0 ? `radial-gradient(circle, #4553d6 ${62 - ring * 20}%, transparent ${64 - ring * 20}%), conic-gradient(${G.red}, ${G.yellow}, ${G.green}, ${G.blue}, ${G.red})` : 'radial-gradient(circle at 40% 35%, #5d6cf0, #3446c8)'}} />
        )}
        {/* answer block (ui space) */}
        {t >= 5.76 && (
          <div
            style={{
              position: 'absolute',
              left: sc(starX, 0).x * W - 32 * c.z,
              top: sc(0, 0.5).y * H,
              transform: `translateY(-50%) scale(${c.z})`,
              transformOrigin: '0 50%',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 22,
              fontFamily: GS,
              fontSize: 43,
              lineHeight: '57px',
              color: '#f1f3f7',
            }}
          >
            <Sparkle2D size={74} rot={(1 - spark) * 60} style={{transform: `scale(${spark}) rotate(${(1 - spark) * 60}deg)`, marginTop: 8, flex: 'none'}} />
            <div style={{marginTop: -2}}>
              <Typed text={LINE1} t={t} at={typeT1} />
              {t >= typeT2(0) && <Typed text={LINE2} t={t} at={typeT2} />}
            </div>
          </div>
        )}
        {/* cards (later ones on top) */}
        {cards.map((k) => (
          <div
            key={k.i}
            style={{
              position: 'absolute',
              left: k.x * W - k.size / 2,
              top: k.y * H - k.size / 2,
              opacity: k.a,
              filter: k.a < 1 ? `blur(${(1 - k.a) * 10}px)` : undefined,
              transform: `perspective(900px) rotateY(${k.ry}deg) rotateX(${k.rx}deg)`,
              zIndex: k.i,
            }}
          >
            <Card kind={3 - k.i} size={k.size} />
          </div>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Dots: React.FC<{opacity: number; mask: string}> = ({opacity, mask}) => (
  <AbsoluteFill
    style={{
      opacity,
      backgroundImage: 'radial-gradient(circle, rgba(150,175,255,0.22) 1.1px, transparent 1.6px)',
      backgroundSize: '7px 7px',
      WebkitMaskImage: mask,
      maskImage: mask,
    }}
  />
);

// ================= SCENE 4: logo (8.7 - 11.1 s) =================
const S4_STAR = [
  // t, x, y, size
  [8.81, 1.02, -0.06, 0.42],
  [8.87, 0.88, 0.1, 0.32],
  [8.94, 0.77, 0.22, 0.21],
  [9.0, 0.75, 0.3, 0.15],
  [9.1, 0.74, 0.35, 0.14],
  [9.2, 0.733, 0.39, 0.135],
  [9.3, 0.7, 0.43, 0.13],
  [9.35, 0.69, 0.44, 0.13],
  [9.4, 0.656, 0.455, 0.13],
  [9.45, 0.633, 0.47, 0.13],
  [9.483, 0.6, 0.477, 0.125],
  [9.517, 0.56, 0.49, 0.115],
  [9.55, 0.48, 0.49, 0.1],
  [9.583, 0.25, 0.4, 0.065],
  [9.6, 0.225, 0.33, 0.035],
];
const s4Star = (t: number): Pose | null => {
  if (t < 8.81 || t > 9.6) return null;
  const sq = lin(t, 9.43, 9.55, 0, 1, Easing.in(Easing.quad));
  return {
    x: herm(t, col(S4_STAR, 1)),
    y: herm(t, col(S4_STAR, 2)),
    size: herm(t, col(S4_STAR, 3)),
    rx: 0.32 * Math.sin(t * 5.2) - 0.1,
    ry: 0.42 * Math.sin(t * 4.1 + 1),
    rz: 0.12 * Math.sin(t * 3.3) - 0.05,
    sx: 1 + sq * 0.75 + 0.08 * Math.sin(Math.PI * lin(t, 9.3, 9.45)),
    sy: 1 - sq * 0.3 + 0.06 * Math.sin(Math.PI * lin(t, 9.3, 9.45)),
  };
};
// ribbon head path after the star stretches into the wordmark
const HEADP = [
  [9.517, 0.56, 0.49],
  [9.55, 0.48, 0.49],
  [9.583, 0.25, 0.4],
  [9.6, 0.225, 0.33],
  [9.617, 0.3, 0.262],
  [9.65, 0.46, 0.265],
  [9.683, 0.505, 0.29],
  [9.717, 0.52, 0.31],
  [9.75, 0.522, 0.325],
  [9.783, 0.523, 0.34],
  [9.85, 0.534, 0.37],
  [9.92, 0.539, 0.384],
  [10.05, 0.542, 0.392],
];
const head = (t: number) => ({x: herm(t, col(HEADP, 1)), y: herm(t, col(HEADP, 2))});
const Ribbon: React.FC<{t: number}> = ({t}) => {
  if (t < 9.55 || t > 9.8) return null;
  const w = herm(t, [[9.55, 170], [9.6, 150], [9.65, 105], [9.7, 62], [9.75, 26], [9.8, 0]]);
  const span = 0.085;
  const N = 28;
  const pts = Array.from({length: N}, (_, i) => {
    const tt = t - (i / (N - 1)) * span;
    const p = head(Math.max(9.517, tt));
    return {x: p.x * W, y: p.y * H, k: i / (N - 1)};
  });
  const stripes = [G.red, G.yellow, G.green, G.blue];
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <defs>
        <filter id="rb" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <g filter="url(#rb)">
        {stripes.map((colr, s) => {
          const off = (s - 1.5) / 4;
          const line = pts
            .map((p, i) => {
              const q = pts[Math.min(N - 1, i + 1)];
              const r0 = pts[Math.max(0, i - 1)];
              let nx = -(q.y - r0.y);
              let ny = q.x - r0.x;
              const l = Math.hypot(nx, ny) || 1;
              nx /= l;
              ny /= l;
              const ww = w * (1 - p.k * 0.75);
              return `${p.x + nx * off * ww},${p.y + ny * off * ww}`;
            })
            .join(' ');
          return <polyline key={s} points={line} fill="none" stroke={colr} strokeWidth={w / 4 + 2} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />;
        })}
      </g>
    </svg>
  );
};
const WORD = 'Gemini';
const Scene4: React.FC<{t: number}> = ({t}) => {
  if (t < 8.66) return null;
  const bg = lin(t, 8.7, 9.0, 0, 1, eio) * 0.62 * (1 - 0.13 * lin(t, 9.6, 11.1));
  const spark = lin(t, 9.76, 9.95, 0, 1, eo);
  const hp = head(Math.max(9.76, t));
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          opacity: bg,
          background: `linear-gradient(162deg, transparent 0%, transparent 42%, rgba(14,34,92,0.55) 62%, rgba(22,48,122,0.85) 100%),
            radial-gradient(ellipse 60% 45% at 30% 100%, rgba(30,58,140,0.75) 0%, transparent 70%),
            radial-gradient(ellipse 50% 40% at 88% 62%, rgba(20,44,112,0.6) 0%, transparent 75%), #010206`,
        }}
      />
      <Dots opacity={0.75 * bg} mask="linear-gradient(162deg, transparent 45%, #000 85%)" />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{transform: 'translateY(-5px)', fontFamily: GS, fontWeight: 500, fontSize: 168, color: '#ececef', letterSpacing: -2, whiteSpace: 'pre', display: 'flex'}}>
          {WORD.split('').map((ch, i) => {
            const at = 9.5 + (WORD.length - 1 - i) * 0.022;
            const a = lin(t, at, at + 0.05);
            return (
              <span key={i} style={{opacity: a, filter: `blur(${(1 - a) * 8}px)`}}>
                {ch}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
      {t >= 9.76 && (
        <div style={{position: 'absolute', left: hp.x * W, top: hp.y * H, transform: 'translate(-50%,-50%)'}}>
          <Sparkle2D size={lerp(30, 66, spark)} rot={(1 - spark) * 35} />
        </div>
      )}
      <Ribbon t={t} />
      <div style={{position: 'absolute', bottom: 34, width: '100%', textAlign: 'center', fontFamily: GS, fontSize: 16, color: 'rgba(240,244,250,0.3)', opacity: lin(t, 10.0, 10.3)}}>
        Spec concept by AVE Studio, not affiliated with Google
      </div>
    </AbsoluteFill>
  );
};

// ================= main =================
export const GeminiAsk: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const starGeo = useStarGeo();
  const curGeo = useCursorGeo();
  const c2 = cam2(t);
  const hb = Math.max(0.001, Math.min(18, (Math.abs((c2.tx - cam2(t - DT).tx) * W) - 45) * 0.3));
  const vb = Math.max(0.001, lin(t, 5.57, 5.68, 0, 1, Easing.in(Easing.quad)) * 30);
  const star = (tt: number) => s1Star(tt) ?? s2Star(tt) ?? s4Star(tt);
  const flash = t >= 71 / 30 - 1e-6 && t < 72 / 30 - 1e-6 ? 1 : 0;
  return (
    <AbsoluteFill style={{background: '#010206', overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id="hb" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={`${hb} 0`} />
        </filter>
        <filter id="vb" x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation={`0 ${vb}`} />
        </filter>
      </svg>
      <S1BG t={t} />
      <Scene2 t={t} />
      <Astroid t={t} />
      <Scene3 t={t} />
      <Scene4 t={t} />
      <Comets t={t} />
      <Headline t={t} />
      <ThreeCanvas width={W} height={H} orthographic camera={{zoom: 1, position: [0, 0, 1000], near: 0.1, far: 5000}} style={{position: 'absolute', inset: 0}}>
        <ambientLight intensity={0.68} />
        <directionalLight position={[-300, 500, 900]} intensity={0.32} />
        <directionalLight position={[600, -200, 400]} intensity={0.14} color="#9fb4ff" />
        <Ghosts at={star} t={t} geo={starGeo} kind="star" />
        <Ghosts at={s1Cursor} t={t} geo={curGeo} kind="cursor" />
      </ThreeCanvas>
      {flash > 0 && (
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 60% at 60% 55%, #dfe6ff 0%, #f6f7ff 55%, #ffffff 100%)'}}>
          <div style={{position: 'absolute', left: 0.02 * W, top: 0.5 * H, transform: 'translateY(-50%)', fontFamily: GS, fontWeight: 700, fontSize: 60, color: '#9a7bff', filter: 'blur(3px)', opacity: 0.8, letterSpacing: -0.3}}>
            Everything starts
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const GeminiAskComposition = () => <Composition id="GeminiAsk" component={GeminiAsk} durationInFrames={DUR} fps={FPS} width={W} height={H} />;
