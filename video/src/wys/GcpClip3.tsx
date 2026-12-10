// Group Chat Ep 1001 vertical clip rev1 (Josh notes: BIRD hook first, speaker-correct cameras): "A shoe company just went 7X".
// Layers (reference style): footage -> big words BEHIND his head -> person cutout (rembg, public/wys/clip/matte)
// -> swap words / basic captions / Braiden-style 3D cards at the bottom -> Braiden white-silhouette flash cuts.
// No whips, no shakes, no face brackets. Music: "timeless" (battles/music/timeless.mp3) from its downbeat at 24.54 s.
import React from "react";
import { AbsoluteFill, Audio, Composition, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from "remotion";
import { Big, Swap, OneByOne, Basic, Card, TopHook } from "./RefStyle";
import DATA from "./clip3.json";

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SEGS = DATA.segs as [number, number, "navy" | "blue", number][];
const TAIL = 0.6;
const OFF: number[] = [];
{ let o = 0; for (const s of SEGS) { OFF.push(o); o += s[1] - s[0]; } }
const END = DATA.total + TAIL;
export const FRAMES = Math.round(END * FPS);
const FLASH_SEGS: number[] = []; // Braiden white-silhouette cut into these segments

const camStyle = (i: number, local: number): React.CSSProperties => {
  const [s0, s1, cam, z] = SEGS[i];
  const push = interpolate(local, [0, (s1 - s0) * FPS], [z, z * 1.025], clamp);
  const settle = FLASH_SEGS.includes(i) ? interpolate(local, [2, 9], [0.06, 0], clamp) : 0; // Braiden: settle after the flash
  const focus = cam === "blue" ? interpolate(local, [2, 12], [0, 0.3], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) }) : 0; // punch in on his face
  return { width: 1080, height: 1920, transform: `scale(${push + settle + focus})`, transformOrigin: cam === "navy" ? "48% 30%" : "50% 22%" };
};

const Shot: React.FC<{ i: number }> = ({ i }) => {
  const fr = useCurrentFrame();
  const [s0, , cam] = SEGS[i];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(`wys/clip3/${cam}.mp4`)} startFrom={Math.round(s0 * FPS)} muted style={camStyle(i, fr)} />
    </AbsoluteFill>
  );
};

const TOPY = 960; // big words at chest height, in front, never on a face
const BY = 1380; // cards: bottom area, clear of faces
type Ev = { a: number; b: number; el: React.ReactNode; behind?: boolean; caption?: boolean; sfx: [number, string, number][] };
const WH = "premium-sfx/03-depth-whoosh-hit.wav", SP = "trending-sfx/05-sparkle.wav", CL = "trending-sfx/02-button-2.wav", BC = "cine-sfx/04-basscrack.wav",
  BH = "premium-sfx/06-bass-hit.wav", CASH = "uisfx/organic-purchase.mp3", CNT = "premium-sfx/02-game-counter.wav", POP = "mixkit-ave/soft-pop.wav";
const EV: Ev[] = [
  { a: 0, b: 3.0, el: <TopHook label="GROUP CHAT · EP 1001" line1="a shoe company" line2="just went 7x" y={52} out={3.1} />, sfx: [[0.28, BC, 0.35]] },
  { a: 2.34, b: 4.6, caption: false, el: <Card scale={1.3} c={{ kind: "ticker", sym: "$BIRD", move: "7x" }} at={2.34} out={4.6} x={300} y={BY} tilt={-3} />, sfx: [[2.34, POP, 0.4]] },
  { a: 3.15, b: 4.0, behind: true, el: <Big text="bird" entry="punch" at={3.2} out={4.0} y={TOPY} lead={[{ t: 2.34, text: "stock symbol" }]} />, sfx: [[3.15, WH, 0.35]] },
  { a: 5.24, b: 6.7, el: <Swap head={{ t: 5.24, text: "$156m" }} entry="outline" count={{ to: 156 }} subs={[]} out={6.7} y={940} />, sfx: [[5.21, CNT, 0.1], [5.8, CASH, 0.28]] },
  { a: 6.8, b: 8.1, behind: true, el: <OneByOne y={TOPY} size={210} out={8.1} words={[{ t: 6.8, text: "it's" }, { t: 7.18, text: "7x" }, { t: 7.62, text: "today" }]} />, sfx: [[7.16, BC, 0.3]] },
  { a: 6.9, b: 8.1, caption: false, el: <Card scale={1.3} c={{ kind: "chart", title: "$BIRD", sub: "7x" }} at={6.9} out={8.1} x={325} y={BY} tilt={4} />, sfx: [[6.9, POP, 0.35]] },
  { a: 8.22, b: 9.35, caption: false, el: <Card scale={1.3} c={{ kind: "info", icon: "sneaker", label: "SHOE BRAND", title: "Allbirds" }} at={8.22} out={9.35} x={325} y={BY - 30} tilt={5} />, sfx: [[8.22, POP, 0.4]] },
  { a: 11.19, b: 13.62, el: <Swap head={{ t: 11.19, text: "sold" }} subs={[{ t: 11.45, text: "their IP" }, { t: 12.41, text: "the assets" }, { t: 13.13, text: "the business" }]} out={13.62} y={940} />, sfx: [[11.16, CL, 0.3]] },
  { a: 14.15, b: 15.25, caption: false, el: <Card scale={1.3} c={{ kind: "info", icon: "briefcase", label: "BUYER", title: "Private equity" }} at={14.15} out={15.25} x={325} y={BY - 30} tilt={-5} />, sfx: [[14.15, POP, 0.4]] },
  { a: 15.3, b: 17.50, behind: true, el: <Big text="$39m" entry="outline" count={{ to: 39 }} at={16.4} out={17.50} y={TOPY} lead={[{ t: 15.3, text: "for like" }]} />, sfx: [[16.35, CNT, 0.1], [16.9, CASH, 0.32]] },
  { a: 16.4, b: 17.50, caption: false, el: <><Card scale={1.3} c={{ kind: "tile", glyph: "$" }} at={16.4} out={17.50} x={170} y={BY} tilt={-8} /><Card scale={1.3} c={{ kind: "info", icon: "sneaker", label: "SOLD FOR", title: "$39M" }} at={16.4} out={17.50} x={545} y={BY - 40} tilt={6} delay={0.12} /></>, sfx: [[16.4, POP, 0.35]] },
  { a: 17.60, b: 19.00, behind: true, el: <Big text="insolvent" entry="punch" at={18.42} out={19.00} y={TOPY} lead={[{ t: 17.60, text: "the company was" }]} />, sfx: [[18.37, WH, 0.35]] },
  { a: 24.98, b: 27.20, el: <Swap head={{ t: 24.98, text: "$20m" }} entry="outline" count={{ to: 20 }} subs={[{ t: 26.28, text: "not being traded" }]} out={27.20} y={940} />, sfx: [[24.95, CNT, 0.1]] },
  { a: 29.72, b: 31.20, el: <Swap head={{ t: 29.72, text: "$50m" }} entry="outline" count={{ to: 50 }} subs={[{ t: 30.26, text: "injection" }]} out={31.20} y={940} />, sfx: [[29.69, CNT, 0.1], [30.25, CASH, 0.32]] },
  { a: 29.75, b: 31.20, caption: false, el: <Card scale={1.3} c={{ kind: "tile", glyph: "$" }} at={29.75} out={31.20} x={390} y={BY} tilt={7} />, sfx: [[29.75, POP, 0.35]] },
  { a: 31.60, b: 33.15, behind: true, el: <Big text="GPUs" entry="punch" at={32.50} out={33.15} y={TOPY} lead={[{ t: 31.60, text: "they're" }, { t: 32.10, text: "buying" }]} />, sfx: [[32.45, WH, 0.35], [32.75, SP, 0.15]] },
  { a: 32.10, b: 33.15, caption: false, el: <Card scale={1.3} c={{ kind: "info", icon: "chip", label: "BUYING", title: "GPUs" }} at={32.10} out={33.15} x={325} y={BY - 30} tilt={-5} />, sfx: [[32.10, POP, 0.4]] },
  { a: 36.51, b: 37.45, caption: false, el: <Card scale={1.3} c={{ kind: "info", icon: "chip", label: "THE PLAN", title: "Buy GPUs" }} at={36.51} out={37.45} x={325} y={BY - 30} tilt={5} />, sfx: [[36.51, POP, 0.35]] },
  { a: 39.37, b: 40.85, el: <Swap head={{ t: 39.37, text: "nobody" }} subs={[{ t: 39.57, text: "even knows" }, { t: 39.91, text: "what GPU is" }]} out={40.85} y={940} />, sfx: [[39.34, CL, 0.18]] },
  { a: 42.76, b: END, behind: true, el: <Big text="meme stock" entry="punch" at={43.34} out={END} y={TOPY} lead={[{ t: 42.76, text: "so it's a" }]} />, sfx: [[43.29, WH, 0.35], [43.55, BH, 0.3]] },
];
const TRIM: Record<string, number> = {
  "mixkit-ave/whoosh-impact.wav": 0.28, "premium-sfx/03-depth-whoosh-hit.wav": 0.45, "cine-sfx/04-basscrack.wav": 0.45, "premium-sfx/06-bass-hit.wav": 0.4,
  "uisfx/organic-purchase.mp3": 0.6, "trending-sfx/02-button-2.wav": 0.7, "premium-sfx/02-game-counter.wav": 0.8, "trending-sfx/05-sparkle.wav": 0.8, "mixkit-ave/soft-pop.wav": 0.7,
};
const busy = (t: number) => EV.some((e) => e.caption !== false && t >= e.a && t < e.b);
const BASIC = (DATA.words as { w: string; s: number; e: number }[]).map((w) => ({
  ...w, w: w.w.replace(/[.,!?]+$/g, "").replace(/^(?!IP$|GPUs?$|BIRD$|7X$)(.*)$/, (m) => m.toLowerCase()).replace("allbirds", "Allbirds").replace("BIRD", "bird").replace("7X", "7x"),
}));

// music: "timeless" (-10.5 LUFS master) from its full-energy downbeat; ducks under speech (~17 dB under the voice),
// drops out for "meme stock" and lands back on the bass hit
const MUSIC_IN = 24.54;
const SPEECH: [number, number][] = (DATA.words as { s: number; e: number }[]).map((w) => [w.s, w.e]);
const musicVol = (f: number) => {
  const t = f / FPS;
  let n = 0; for (let k = -3; k <= 3; k++) { const u = t + k * 0.05; if (SPEECH.some(([a, b]) => u >= a - 0.05 && u < b + 0.12)) n++; }
  const base = 0.062 - 0.024 * (n / 7);
  const drop = interpolate(t, [43.10, 43.25, 44.00, 44.10], [1, 0, 0, 1], clamp);
  const fade = interpolate(t, [END - 0.5, END], [1, 0], clamp);
  return base * drop * fade;
};

const Clip: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SEGS.map((s, i) => (
      <Sequence key={i} from={Math.round(OFF[i] * FPS)} durationInFrames={Math.round((i === SEGS.length - 1 ? s[1] - s[0] + TAIL : s[1] - s[0]) * FPS) + (i === SEGS.length - 1 ? 0 : 1)}>
        <Shot i={i} />
      </Sequence>
    ))}
    <Audio src={staticFile("wys/clip3/clip_edit.wav")} />
    <Audio src={staticFile("battles/music/timeless.mp3")} startFrom={Math.round(MUSIC_IN * FPS)} volume={musicVol} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.28) 100%)" }} />
    {EV.map((e, i) => <React.Fragment key={"f" + i}>{e.el}</React.Fragment>)}
    <Basic words={BASIC} y={1130} hidden={busy} />
    {EV.flatMap((e) => e.sfx).map(([t, file, v], i) => (
      <Sequence key={"s" + i} from={Math.max(0, Math.round(t * FPS))}>
        <Audio src={staticFile("sfx/" + file)} volume={v * (TRIM[file] ?? 0.5)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

const Root: React.FC = () => <Composition id="GcpClip3" component={Clip} width={1080} height={1920} fps={FPS} durationInFrames={FRAMES} />;
registerRoot(Root);
