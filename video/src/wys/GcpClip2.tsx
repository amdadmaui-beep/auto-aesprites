// Group Chat Ep 1001 vertical clip v4: "A shoe company just went 7X".
// Layers (reference style): footage -> big words BEHIND his head -> person cutout (rembg, public/wys/clip/matte)
// -> swap words / basic captions / Braiden-style 3D cards at the bottom -> Braiden white-silhouette flash cuts.
// No whips, no shakes, no face brackets. Music: "timeless" (battles/music/timeless.mp3) from its downbeat at 24.54 s.
import React from "react";
import { AbsoluteFill, Audio, Composition, Img, OffthreadVideo, Sequence, interpolate, registerRoot, staticFile, useCurrentFrame } from "remotion";
import { Big, Swap, OneByOne, Basic, Card, TopHook } from "./RefStyle";
import DATA from "./clip2.json";
import MATTES from "../../out/wys/_work/matte_list.json";

const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SEGS = DATA.segs as [number, number, "navy" | "blue", number][];
const TAIL = 0.6;
const OFF: number[] = [];
{ let o = 0; for (const s of SEGS) { OFF.push(o); o += s[1] - s[0]; } }
const END = DATA.total + TAIL;
export const FRAMES = Math.round(END * FPS);
const HAVE = new Set((MATTES as [string, number][]).map(([c, i]) => `${c}_${i}`));
const FLASH_SEGS = [1, 6, 10, 13, 15, 20]; // Braiden white-silhouette cut into these segments

const segAt = (t: number) => { for (let i = SEGS.length - 1; i >= 0; i--) if (t >= OFF[i] - 1e-6) return i; return 0; };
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
      <OffthreadVideo src={staticFile(`wys/clip/${cam}.mp4`)} startFrom={Math.round(s0 * FPS)} muted style={camStyle(i, fr)} />
    </AbsoluteFill>
  );
};

// person cutout on top of the big words (same transform as the shot underneath)
const Cutout: React.FC<{ silhouette?: boolean }> = ({ silhouette }) => {
  const fr = useCurrentFrame();
  const i = segAt(fr / FPS);
  const local = fr - Math.round(OFF[i] * FPS);
  const [s0, , cam] = SEGS[i];
  const idx = Math.round(s0 * FPS) + local;
  if (!HAVE.has(`${cam}_${idx}`)) return null;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(`wys/clip/matte/${cam}_${String(idx).padStart(5, "0")}.png`)} style={{ ...camStyle(i, local), filter: silhouette ? "brightness(0) invert(1)" : undefined }} />
    </AbsoluteFill>
  );
};

// Braiden flash: 2 frames of black with the person as a white silhouette, right on the cut
const SilhouetteFlash: React.FC = () => {
  const fr = useCurrentFrame();
  const on = FLASH_SEGS.some((i) => { const c = Math.round(OFF[i] * FPS); return fr >= c && fr < c + 2; });
  if (!on) return null;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Cutout silhouette />
    </AbsoluteFill>
  );
};

const TOPY = 960; // big words at chest height, in front, never on a face
const BY = 1380; // cards: bottom area, clear of faces
type Ev = { a: number; b: number; el: React.ReactNode; behind?: boolean; caption?: boolean; sfx: [number, string, number][] };
const WH = "premium-sfx/03-depth-whoosh-hit.wav", SP = "trending-sfx/05-sparkle.wav", CL = "trending-sfx/02-button-2.wav", BC = "cine-sfx/04-basscrack.wav",
  BH = "premium-sfx/06-bass-hit.wav", CASH = "uisfx/organic-purchase.mp3", CNT = "premium-sfx/02-game-counter.wav", POP = "mixkit-ave/soft-pop.wav", CUT = "mixkit-ave/whoosh-impact.wav";
const EV: Ev[] = [
  // HOOK (0-3 s): big centred stack in the clip's text design (Jackie/Brenda-style hook)
  { a: 0, b: 3.0, el: <TopHook label="GROUP CHAT · EP 1001" line1="a shoe company" line2="just went 7x" y={52} out={3.2} />, sfx: [[0.28, BC, 0.35]] },
  { a: 3.0, b: 4.15, caption: false, el: <Card scale={1.3} c={{ kind: "info", icon: "sneaker", label: "SHOE BRAND", title: "Allbirds" }} at={3.0} out={4.15} x={325} y={BY - 30} tilt={5} />, sfx: [[3.0, POP, 0.4]] },
  { a: 4.16, b: 6.62, el: <Swap head={{ t: 4.16, text: "sold" }} subs={[{ t: 4.42, text: "their IP" }, { t: 5.40, text: "the assets" }, { t: 6.10, text: "the business" }]} out={6.62} y={940} />, sfx: [[4.13, CL, 0.3]] },
  { a: 7.14, b: 8.26, caption: false, el: <Card scale={1.3} c={{ kind: "info", icon: "briefcase", label: "BUYER", title: "Private equity" }} at={7.14} out={8.26} x={325} y={BY - 30} tilt={-5} />, sfx: [[7.14, POP, 0.4]] },
  { a: 8.26, b: 9.80, behind: true, el: <Big text="$39m" entry="outline" count={{ to: 39 }} at={8.66} out={9.80} y={TOPY} lead={[{ t: 8.26, text: "for like" }]} />, sfx: [[8.61, CNT, 0.1], [9.15, CASH, 0.32]] },
  { a: 8.66, b: 9.80, caption: false, el: <><Card scale={1.3} c={{ kind: "tile", glyph: "$" }} at={8.66} out={9.80} x={170} y={BY} tilt={-8} /><Card scale={1.3} c={{ kind: "info", icon: "sneaker", label: "SOLD FOR", title: "$39M" }} at={8.66} out={9.80} x={545} y={BY - 40} tilt={6} delay={0.12} /></>, sfx: [[8.66, POP, 0.35]] },
  { a: 9.84, b: 11.06, behind: true, el: <Big text="insolvent" entry="punch" at={10.46} out={11.06} y={TOPY} lead={[{ t: 9.84, text: "the company was" }]} />, sfx: [[10.41, WH, 0.35]] },
  { a: 16.36, b: 18.16, el: <Swap head={{ t: 16.36, text: "$20m" }} entry="outline" count={{ to: 20 }} subs={[{ t: 17.38, text: "not being traded" }]} out={18.16} y={940} />, sfx: [[16.33, CNT, 0.1]] },
  { a: 20.26, b: 21.90, el: <Swap head={{ t: 20.26, text: "$50m" }} entry="outline" count={{ to: 50 }} subs={[{ t: 21.16, text: "injection" }]} out={21.90} y={940} />, sfx: [[20.23, CNT, 0.1], [20.8, CASH, 0.32]] },
  { a: 20.30, b: 21.90, caption: false, el: <Card scale={1.3} c={{ kind: "tile", glyph: "$" }} at={20.30} out={21.90} x={390} y={BY} tilt={7} />, sfx: [[20.30, POP, 0.35]] },
  { a: 22.16, b: 23.94, behind: true, el: <Big text="GPUs" entry="punch" at={23.06} out={23.94} y={TOPY} lead={[{ t: 22.16, text: "they're" }, { t: 22.66, text: "buying" }]} />, sfx: [[23.01, WH, 0.35], [23.3, SP, 0.15]] },
  { a: 22.66, b: 23.94, caption: false, el: <Card scale={1.3} c={{ kind: "info", icon: "chip", label: "BUYING", title: "GPUs" }} at={22.66} out={23.94} x={325} y={BY - 30} tilt={-5} />, sfx: [[22.66, POP, 0.4]] },
  { a: 26.28, b: 27.94, behind: true, el: <Big text="bird" entry="punch" at={27.28} out={27.94} y={TOPY} lead={[{ t: 26.28, text: "stock symbol" }]} />, sfx: [[27.23, WH, 0.35]] },
  { a: 26.40, b: 29.30, caption: false, el: <Card scale={1.3} c={{ kind: "ticker", sym: "$BIRD", move: "7x" }} at={26.40} out={29.30} x={300} y={BY} tilt={-3} />, sfx: [[26.40, POP, 0.4]] },
  { a: 27.98, b: 29.30, el: <Swap head={{ t: 27.98, text: "$156m" }} entry="outline" count={{ to: 156 }} subs={[]} out={29.30} y={940} />, sfx: [[27.95, CNT, 0.1], [28.62, CASH, 0.28]] },
  { a: 29.44, b: 30.46, behind: true, el: <OneByOne y={TOPY} size={210} out={30.46} words={[{ t: 29.44, text: "it's" }, { t: 29.60, text: "7x" }, { t: 30.02, text: "today" }]} />, sfx: [[29.58, BC, 0.3]] },
  { a: 29.50, b: 30.46, caption: false, el: <Card scale={1.3} c={{ kind: "chart", title: "$BIRD", sub: "7x" }} at={29.50} out={30.46} x={325} y={BY} tilt={4} />, sfx: [[29.50, POP, 0.35]] },
  { a: 33.82, b: 34.70, caption: false, el: <Card scale={1.3} c={{ kind: "info", icon: "chip", label: "THE PLAN", title: "Buy GPUs" }} at={33.82} out={34.70} x={325} y={BY - 30} tilt={5} />, sfx: [[33.82, POP, 0.35]] },
  { a: 36.50, b: 37.66, el: <Swap head={{ t: 36.50, text: "nobody" }} subs={[{ t: 36.60, text: "even knows" }, { t: 36.94, text: "what a GPU is" }]} out={37.66} y={940} />, sfx: [[36.47, CL, 0.18]] },
  { a: 39.32, b: END, behind: true, el: <Big text="meme stock" entry="punch" at={39.86} out={END} y={TOPY} lead={[{ t: 39.32, text: "so it's a" }]} />, sfx: [[39.81, WH, 0.35], [40.1, BH, 0.3]] },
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
  const drop = interpolate(t, [39.1, 39.3, 40.05, 40.15], [1, 0, 0, 1], clamp);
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
    <Audio src={staticFile("wys/clip/clip_edit.wav")} />
    <Audio src={staticFile("battles/music/timeless.mp3")} startFrom={Math.round(MUSIC_IN * FPS)} volume={musicVol} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.28) 100%)" }} />
    {EV.map((e, i) => <React.Fragment key={"f" + i}>{e.el}</React.Fragment>)}
    <Basic words={BASIC} y={1130} hidden={busy} />
    <SilhouetteFlash />
    {EV.flatMap((e) => e.sfx).map(([t, file, v], i) => (
      <Sequence key={"s" + i} from={Math.max(0, Math.round(t * FPS))}>
        <Audio src={staticFile("sfx/" + file)} volume={v * (TRIM[file] ?? 0.5)} />
      </Sequence>
    ))}
  </AbsoluteFill>
);

const Root: React.FC = () => <Composition id="GcpClip2" component={Clip} width={1080} height={1920} fps={FPS} durationInFrames={FRAMES} />;
registerRoot(Root);
