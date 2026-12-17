// Spec / concept ad: motion cloned from the "Everything starts with one question" reference
// (.reanimate/snapgram/spec.md), re-themed for Cursor. Not an official Cursor ad.
import {ThreeCanvas} from '@remotion/three';
import {
  AbsoluteFill,
  Composition,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

const W = 1920;
const H = 1080;
const FPS = 30;
const DUR = 333;
const s = (sec: number) => Math.round(sec * FPS);

const fontCss = `@font-face{font-family:Satoshi;font-weight:500;src:url(${staticFile('fonts/satoshi/Satoshi-Medium.woff2')}) format('woff2')}`;
const FONT = 'Satoshi, Inter, sans-serif';
const MONO = '"Geist Mono", "Consolas", monospace';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (f: number, a: number, b: number, from: number, to: number, e = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, b], [from, to], {...clamp, easing: e});

// ---------- 3D cube (Cursor-style mark) ----------
const Cube: React.FC<{x: number; y: number; scale: number; rx: number; ry: number; opacity?: number}> = ({
  x,
  y,
  scale,
  rx,
  ry,
  opacity = 1,
}) => (
  <mesh position={[x, y, 0]} rotation={[rx, ry, 0.3]} scale={scale}>
    <boxGeometry args={[1, 1, 1]} />
    <meshPhysicalMaterial
      color="#e9edf5"
      metalness={0.6}
      roughness={0.18}
      iridescence={1}
      iridescenceIOR={1.6}
      clearcoat={1}
      transparent
      opacity={opacity}
    />
  </mesh>
);

// Flight path of the cube in "world units" (camera z=10, fov 30 -> about +-4.8 x, +-2.7 y visible).
const cubeState = (f: number) => {
  // beat 3: fly in from top, orbit the headline, land at the end of the line (0.3-2.2 s)
  if (f < s(2.3)) {
    const t = interpolate(f, [s(0.3), s(2.2)], [0, 1], clamp);
    const x = interpolate(t, [0, 0.3, 0.55, 0.8, 1], [1.2, 3.2, -0.6, 1.6, 2.9]);
    const y = interpolate(t, [0, 0.3, 0.55, 0.8, 1], [3.4, 0.9, 0.2, -0.4, 0.25]);
    const sc = interpolate(t, [0, 0.5, 1], [0.35, 0.55, 0.12]);
    return {x, y, sc, rx: f * 0.09, ry: f * 0.13, o: interpolate(f, [s(0.3), s(0.45), s(2.1), s(2.3)], [0, 1, 1, 0], clamp)};
  }
  // beat 14-15: big cube flies in from top right, squeezes into the wordmark (8.7-9.8 s)
  const t = interpolate(f, [s(8.7), s(9.5)], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const squeeze = interpolate(f, [s(9.4), s(9.75)], [1, 0], {...clamp, easing: Easing.in(Easing.cubic)});
  return {
    x: interpolate(t, [0, 1], [4.5, -0.2]),
    y: interpolate(t, [0, 1], [2.8, 0]),
    sc: interpolate(t, [0, 1], [1.6, 1.0]) * squeeze,
    rx: f * 0.05,
    ry: f * 0.07,
    o: f < s(8.7) ? 0 : squeeze > 0.02 ? 1 : 0,
  };
};

// ---------- background glow ----------
const Glow: React.FC<{f: number}> = ({f}) => {
  // 0-2.3 s: blue -> grey bloom top-left; then deep blue pool that drifts.
  const intro = interpolate(f, [0, s(2.3), s(2.45)], [1, 0.85, 0], clamp);
  const pool = interpolate(f, [s(2.3), s(2.6)], [0, 1], clamp);
  const drift = interpolate(f, [0, DUR], [0, 1]);
  return (
    <AbsoluteFill style={{background: '#030405'}}>
      <AbsoluteFill
        style={{
          opacity: intro,
          background: `radial-gradient(ellipse 60% 70% at ${8 + drift * 20}% ${-5 + drift * 15}%, #4a7dff 0%, #2b4fd8 30%, #0d1e5c 55%, transparent 75%),
                       radial-gradient(ellipse 40% 50% at 0% 60%, #b9c4d6 0%, transparent 60%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: pool,
          background: `radial-gradient(ellipse 55% 60% at ${50 + Math.sin(f / 40) * 8}% ${55 + Math.cos(f / 50) * 6}%, #1b3a8f 0%, #0c1a4a 40%, transparent 75%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- beat 2/5: headline ----------
const WORDS = [
  {w: 'Every', t: 0.0, grad: true},
  {w: 'great', t: 0.18, grad: true},
  {w: 'app', t: 0.3, grad: true},
  {w: 'starts', t: 0.45},
  {w: 'with', t: 0.6},
  {w: 'one', t: 1.4},
  {w: 'prompt', t: 1.7},
];
const Headline: React.FC<{f: number}> = ({f}) => {
  if (f > s(2.35)) return null;
  const shown = WORDS.filter((x) => f >= s(x.t)).length;
  const shift = interpolate(shown, [1, WORDS.length], [-60, 0]);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{display: 'flex', gap: 14, fontFamily: FONT, fontWeight: 500, fontSize: 62, transform: `translateX(${shift}px)`}}>
        {WORDS.map((x, i) => {
          const a = ease(f, s(x.t), s(x.t) + 8, 0, 1);
          // beat 5: collapse right-to-left into the cube 1.9-2.3 s
          const out = ease(f, s(1.95) + (WORDS.length - i) * 1.2, s(2.25), 0, 1, Easing.in(Easing.cubic));
          return (
            <span
              key={x.w}
              style={{
                opacity: a * (1 - out),
                filter: `blur(${(1 - a) * 8 + out * 10}px)`,
                transform: `translateY(${(1 - a) * 14}px) translateX(${out * 120}px)`,
                color: '#f2f4f8',
                background: x.grad ? 'linear-gradient(90deg,#7da2ff,#c7d3ff)' : undefined,
                WebkitBackgroundClip: x.grad ? 'text' : undefined,
                WebkitTextFillColor: x.grad ? 'transparent' : undefined,
              }}
            >
              {x.w}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- cursor arrow (beat 4) ----------
const Arrow: React.FC<{f: number}> = ({f}) => {
  if (f < s(0.3) || f > s(2.3)) return null;
  const x = interpolate(f, [s(0.3), s(1.2), s(2.2)], [1260, 980, 1060], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const y = interpolate(f, [s(0.3), s(1.2), s(2.2)], [160, 640, 700], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const rot = interpolate(f, [s(0.3), s(2.2)], [-25, 10], clamp);
  const o = interpolate(f, [s(0.3), s(0.5), s(2.1), s(2.3)], [0, 1, 1, 0], clamp);
  return (
    <svg width={34} height={40} viewBox="0 0 34 40" style={{position: 'absolute', left: x, top: y, opacity: o, transform: `rotate(${rot}deg)`}}>
      <path d="M3 2 L31 20 L17 22 L11 37 Z" fill="#f4f6fa" stroke="#9aa6bd" strokeWidth={1.5} />
    </svg>
  );
};

// ---------- beat 6: star-shaped wipe ----------
const Wipe: React.FC<{f: number}> = ({f}) => {
  const t = interpolate(f, [s(2.2), s(2.5)], [0, 1], {...clamp, easing: Easing.in(Easing.quad)});
  if (t <= 0 || t >= 1) return null;
  const r = 60 + t * 1500;
  const pts = Array.from({length: 121}, (_, i) => {
    const a = (i / 120) * Math.PI * 2;
    // astroid: x=cos^3, y=sin^3
    return `${W / 2 + r * Math.cos(a) ** 3},${H / 2 + r * Math.sin(a) ** 3}`;
  }).join(' ');
  return (
    <svg width={W} height={H} style={{position: 'absolute'}}>
      <polyline points={pts} fill="none" stroke="#5c7fe0" strokeWidth={10 + t * 30} opacity={1 - t * 0.6} style={{filter: 'blur(6px)'}} />
    </svg>
  );
};

// ---------- beats 7-9: chat UI ----------
const PROMPT = 'build a landing page for my studio';
const Chat: React.FC<{f: number}> = ({f}) => {
  if (f < s(2.35) || f > s(5.6)) return null;
  const inA = ease(f, s(2.45), s(3.5), 0, 1);
  const push = ease(f, s(4.2), s(5.35), 1, 1.3, Easing.inOut(Easing.cubic));
  const panX = ease(f, s(3.4), s(4.3), 0, 260, Easing.inOut(Easing.cubic)) - ease(f, s(4.3), s(5.35), 0, 620, Easing.inOut(Easing.cubic));
  const whip = ease(f, s(5.3), s(5.55), 0, 1, Easing.in(Easing.cubic));
  const typed = Math.floor(interpolate(f, [s(3.6), s(4.25)], [0, PROMPT.length], clamp));
  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity: inA * (1 - whip * 0.9),
        filter: `blur(${(1 - inA) * 12}px)`,
        transform: `translateX(${panX - whip * 1800}px) scale(${push}) skewX(${whip * -8}deg)`,
      }}
    >
      <div style={{width: 1320, fontFamily: FONT, color: '#eef1f7'}}>
        <div style={{textAlign: 'center', fontSize: 44, lineHeight: 1.3, marginBottom: 44, fontWeight: 500, filter: `blur(${whip * 14}px)`}}>
          Hi Jeff,
          <br />
          What are we building?
        </div>
        <div
          style={{
            height: 84,
            borderRadius: 42,
            background: 'rgba(24,30,46,0.82)',
            border: '1px solid rgba(140,160,210,0.25)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 22px',
            gap: 16,
            fontSize: 19,
            filter: `blur(${whip * 18}px)`,
          }}
        >
          <span style={{opacity: 0.7, fontSize: 26}}>+</span>
          <span style={{flex: 1, fontFamily: MONO, fontSize: 23}}>
            {PROMPT.slice(0, typed)}
            {typed < PROMPT.length && Math.floor(f / 8) % 2 === 0 ? '|' : ''}
          </span>
          <span style={{opacity: 0.6, fontSize: 15}}>Agent ▾</span>
          <span style={{width: 30, height: 30, borderRadius: 15, background: '#4d6fff', display: 'grid', placeItems: 'center', fontSize: 16}}>↑</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- beat 10: dot -> sparkle ----------
const Dot: React.FC<{f: number}> = ({f}) => {
  if (f < s(5.5) || f > s(6.05)) return null;
  const a = ease(f, s(5.5), s(5.6), 0, 1);
  const grow = ease(f, s(5.65), s(5.85), 0, 1);
  const out = ease(f, s(5.9), s(6.05), 0, 1);
  const size = 22 + grow * 20;
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: a * (1 - out)}}>
      <div
        style={{
          width: size,
          height: size,
          background: grow > 0.5 ? '#e9edf5' : '#3d63e6',
          borderRadius: interpolate(grow, [0, 1], [50, 8]) + '%',
          transform: `rotate(${grow * 45}deg)`,
        }}
      />
    </AbsoluteFill>
  );
};

// ---------- beats 11-13: answer + cards ----------
const LINE1 = "Here's your landing page.";
const LINE2 = 'Want me to add a pricing section?';
const Card: React.FC<{i: number}> = ({i}) => {
  const rows = [
    ['#7da2ff', '#c7d3ff', '#ffffff'],
    ['#ffb86b', '#7da2ff', '#ffffff'],
    ['#9be39b', '#c7d3ff', '#ffffff'],
    ['#ff7aa8', '#7da2ff', '#ffffff'],
  ][i];
  return (
    <div style={{width: 150, height: 104, borderRadius: 12, background: '#111726', border: '1px solid rgba(140,160,210,0.3)', padding: 10, boxSizing: 'border-box'}}>
      {[0.8, 0.55, 0.7, 0.4, 0.6].map((w, k) => (
        <div key={k} style={{height: 7, width: `${w * 100}%`, marginLeft: k % 2 ? 12 : 0, borderRadius: 4, background: rows[k % 3], opacity: 0.75, marginBottom: 6}} />
      ))}
    </div>
  );
};
const Answer: React.FC<{f: number}> = ({f}) => {
  if (f < s(5.9) || f > s(9.0)) return null;
  const a = ease(f, s(5.9), s(6.1), 0, 1);
  const out = ease(f, s(8.6), s(8.95), 0, 1);
  const n1 = interpolate(f, [s(6.0), s(6.35)], [0, LINE1.length], clamp);
  const n2 = interpolate(f, [s(6.25), s(6.75)], [0, LINE2.length], clamp);
  const sweep = (n: number, line: string) =>
    line.split('').map((c, k) => {
      const age = n - k;
      const col = age < 0 ? 'transparent' : age < 6 ? ['#ff7aa8', '#ffb86b', '#9be39b', '#7da2ff'][k % 4] : '#eef1f7';
      return (
        <span key={k} style={{color: col}}>
          {c}
        </span>
      );
    });
  // cards: orbit in from top-right in an arc (6.3-8.0), settle in a row under the text (8.0-8.7)
  const settle = ease(f, s(8.0), s(8.6), 0, 1, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{opacity: a * (1 - out), filter: `blur(${out * 10}px)`}}>
      <div style={{position: 'absolute', left: 640, top: 480, fontFamily: FONT, fontSize: 36, lineHeight: 1.4, color: '#eef1f7', display: 'flex', gap: 16}}>
        <div style={{width: 24, height: 24, marginTop: 12, background: '#e9edf5', transform: 'rotate(45deg)', borderRadius: 3}} />
        <div>
          <div>{sweep(n1, LINE1)}</div>
          <div>{sweep(n2, LINE2)}</div>
        </div>
      </div>
      {[0, 1, 2, 3].map((i) => {
        const t = interpolate(f, [s(6.3) + i * 3, s(8.0)], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
        const ang = interpolate(t, [0, 1], [-0.4, 2.2]) + i * 0.45;
        const ox = 1500 + Math.cos(ang) * 260;
        const oy = 160 + Math.sin(ang) * 140;
        const rowX = 680 + i * 166;
        const rowY = 625;
        const x = interpolate(settle, [0, 1], [ox, rowX]);
        const y = interpolate(settle, [0, 1], [oy, rowY]);
        const sc = interpolate(settle, [0, 1], [0.75 + Math.sin(ang) * 0.25, 1]);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `scale(${sc})`, opacity: interpolate(t, [0, 0.15], [0, 1], clamp)}}>
            <Card i={i} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- beats 15-16: wordmark ----------
const Wordmark: React.FC<{f: number}> = ({f}) => {
  if (f < s(9.45)) return null;
  const a = ease(f, s(9.45), s(9.85), 0, 1);
  const spark = ease(f, s(9.7), s(10.0), 0, 1, Easing.out(Easing.back(2)));
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{position: 'relative', fontFamily: FONT, fontWeight: 500, fontSize: 132, color: '#f4f6fa', letterSpacing: -2, opacity: a, filter: `blur(${(1 - a) * 16}px)`, transform: `scaleX(${1.25 - a * 0.25})`}}>
        Cursor
        <div style={{position: 'absolute', left: -70, top: 52, width: 40, height: 40, background: '#e9edf5', transform: `rotate(45deg) scale(${spark})`, borderRadius: 6}} />
      </div>
      <div style={{position: 'absolute', bottom: 40, fontFamily: FONT, fontSize: 16, color: 'rgba(240,244,250,0.35)'}}>Spec concept by AVE Studio, not affiliated with Cursor</div>
    </AbsoluteFill>
  );
};

export const CursorAsk: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const c = cubeState(f);
  const floor = interpolate(f, [s(9.4), s(9.9)], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#030405', overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <Glow f={f} />
      <AbsoluteFill style={{opacity: floor, background: 'radial-gradient(ellipse 70% 35% at 50% 100%, #1b3a8f 0%, transparent 70%)'}} />
      <Headline f={f} />
      <Arrow f={f} />
      <Wipe f={f} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 60% at 55% 50%, #ffffff 0%, #e8eeff 55%, #c9d6ff 100%)', opacity: interpolate(f, [s(2.2), s(2.32), s(2.38), s(2.5)], [0, 1, 1, 0], clamp)}} />
      <Chat f={f} />
      <Dot f={f} />
      <Answer f={f} />
      <Wordmark f={f} />
      <ThreeCanvas width={width} height={height} camera={{position: [0, 0, 10], fov: 30}} style={{position: 'absolute'}}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 5, 6]} intensity={2.4} />
        <pointLight position={[-4, -2, 4]} intensity={30} color="#4d6fff" />
        <pointLight position={[4, 2, 3]} intensity={20} color="#ff7aa8" />
        {c.o > 0 ? <Cube x={c.x} y={c.y} scale={c.sc} rx={c.rx} ry={c.ry} opacity={c.o} /> : null}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

export const CursorAskComposition = () => (
  <Composition id="CursorAsk" component={CursorAsk} durationInFrames={DUR} fps={FPS} width={W} height={H} />
);
