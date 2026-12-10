// While You're Sleeping test - Group Chat Ep 1001 vertical clip: "A shoe company just went 7X".
// Source: public/wys/clip/{navy,blue}.mp4 (1080x1920 crops of the two 4K cams, synced) + clip_audio.wav (mixdown).
// Clip-local time 0 = mixdown 30:05 (1805 s). Style: v6 gold Anton titles (approved) + tiny one-word captions.
import React from "react";
import {
  AbsoluteFill, Audio, Composition, Easing, OffthreadVideo, Sequence, interpolate, registerRoot, spring, staticFile, useCurrentFrame,
} from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadIT } from "@remotion/google-fonts/InterTight";
import WORDS_RAW from "./clip_words.json";

const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: IT } = loadIT("normal", { weights: ["600"], subsets: ["latin"] });
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type Cam = "navy" | "blue";
// [srcStart, srcEnd, camera, zoom]  (cuts sit in silences between words, checked against word timings)
const SEGS: [number, number, Cam, number][] = [
  [74.70, 76.14, "navy", 1.18], // hook: "It's seven X today."
  [12.00, 17.50, "navy", 1.0], // "Allbirds last week announced that they had sold their IP and the assets of their business"
  [17.50, 20.80, "navy", 1.12], // "to a private equity firm that's doing consumer brands."
  [22.85, 24.30, "navy", 1.0], // "for like $39 million."
  [27.55, 28.85, "blue", 1.06], // "the company was insolvent."
  [39.65, 44.20, "navy", 1.12], // "and so that left this publicly traded entity"
  [44.20, 47.95, "navy", 1.0], // "just sitting worth 20 million bucks, not being traded."
  [48.55, 49.75, "navy", 1.12], // "Today they announced"
  [51.10, 53.90, "navy", 1.12], // "that they got a $50 million injection."
  [55.30, 57.70, "navy", 1.0], // "Convertible note, and they're like buying GPUs."
  [64.85, 68.85, "navy", 1.12], // "But this stupid company with the stock symbol bird"
  [72.55, 76.85, "navy", 1.0], // "It's 156 million. It's seven X today. Seven X."
  [85.25, 86.50, "navy", 1.12], // "They went up"
  [87.75, 91.20, "navy", 1.0], // "seven X based on the fact that they're going to buy GPUs."
  [91.45, 94.95, "navy", 1.12], // "Nobody knows what they're doing with them. Nobody even knows what a GPU is."
  [95.05, 97.85, "blue", 1.06], // "No chance. Nobody knows. So it's a meme stock."
];
const TAIL = 0.6;
const OFF: number[] = [];
{ let o = 0; for (const s of SEGS) { OFF.push(o); o += s[1] - s[0]; } }
const TALK = SEGS.reduce((a, s) => a + s[1] - s[0], 0);
export const GCP_CLIP_FRAMES = Math.round((TALK + TAIL) * FPS);
const srcToOut = (t: number) => { for (let i = SEGS.length - 1; i >= 1; i--) if (t >= SEGS[i][0] - 0.005 && t <= SEGS[i][1] + 0.005) return OFF[i] + t - SEGS[i][0]; return -1; };

// ---- words on the output timeline ----
type W = { w: string; s: number; e: number };
const WORDS: W[] = [];
for (const seg of WORDS_RAW as { words: { w: string; s: number; e: number }[] }[])
  for (const w of seg.words) {
    SEGS.forEach((sg, i) => {
    if (!(w.s >= sg[0] - 0.01 && w.e <= sg[1] + 0.06)) return;
    WORDS.push({ w: w.w.trim(), s: OFF[i] + w.s - SEGS[i][0], e: Math.min(OFF[i] + w.e - SEGS[i][0], OFF[i] + SEGS[i][1] - SEGS[i][0]) });
    });
  }
WORDS.sort((a, b) => a.s - b.s);

// ---- big gold titles (src start, src end) ----
type T = { a: number; b: number; top: string; bottom?: string; above?: string; size?: number };
const TITLES: T[] = [
  { a: 74.82, b: 76.14, top: "7X", bottom: "TODAY", size: 330 },
  { a: 15.08, b: 17.50, top: "SOLD", bottom: "THEIR IP" },
  { a: 23.42, b: 24.30, top: "$39", bottom: "MILLION" },
  { a: 28.10, b: 28.85, top: "INSOLVENT", size: 200 },
  { a: 52.36, b: 53.90, top: "$50", bottom: "MILLION" },
  { a: 56.64, b: 57.70, above: "BUYING", top: "GPUs" },
  { a: 67.64, b: 68.85, above: "STOCK SYMBOL", top: "BIRD" },
  { a: 73.12, b: 74.40, top: "156", bottom: "MILLION" },
  { a: 74.82, b: 76.85, top: "7X", bottom: "TODAY", size: 330 },
  { a: 93.34, b: 94.95, top: "NOBODY", bottom: "KNOWS WHAT A GPU IS", size: 230 },
  { a: 97.26, b: 97.85 + 0.01, top: "MEME", bottom: "STOCK", size: 300 },
].map((t, i) => (i === 0 ? t : t)) as T[];
// output-time windows; the hook title belongs to segment 0 only
const TW = TITLES.map((t, i) => {
  const a = i === 0 ? OFF[0] + t.a - SEGS[0][0] : srcToOut(t.a);
  let b = i === 0 ? OFF[0] + t.b - SEGS[0][0] : srcToOut(t.b);
  if (t.top === "MEME") b = TALK + TAIL;
  return { ...t, oa: a, ob: b };
}).filter((t) => t.oa >= 0 && t.ob > t.oa);

// ---------- footage ----------
const Shot: React.FC<{ i: number }> = ({ i }) => {
  const fr = useCurrentFrame();
  const [s0, s1, cam, z] = SEGS[i];
  const len = (s1 - s0) * FPS;
  const push = interpolate(fr, [0, len], [z, z * 1.025], clamp);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(`wys/clip/${cam}.mp4`)} startFrom={Math.round(s0 * FPS)} muted
        style={{ width: 1080, height: 1920, transform: `scale(${push})`, transformOrigin: cam === "navy" ? "48% 30%" : "50% 32%" }} />
    </AbsoluteFill>
  );
};

// ---------- v6 gold title ----------
const PIX = [[-300, -150, 46, .9], [-250, -60, 30, .6], [-330, 40, 38, .7], [-200, 120, 26, .5], [270, -170, 40, .8], [320, -70, 28, .55], [250, 30, 50, .75], [340, 110, 30, .6], [-120, -210, 24, .5], [160, -220, 32, .6], [-60, 170, 22, .45], [110, 160, 36, .6], [-380, -20, 20, .4], [390, 0, 24, .45]];
const goldWord = (sz: number): React.CSSProperties => ({
  display: "block", fontFamily: ANTON, fontSize: sz, lineHeight: 0.98, letterSpacing: "0.01em", textTransform: "uppercase", whiteSpace: "nowrap",
  backgroundImage: "linear-gradient(180deg, #FFF3B0 0%, #FFD640 45%, #F0A90A 100%)", WebkitBackgroundClip: "text", color: "transparent",
  filter: `drop-shadow(0 ${sz * 0.035}px 0 #5A3600) drop-shadow(0 ${sz * 0.06}px 0 rgba(40,22,0,.85)) drop-shadow(0 0 ${sz * 0.12}px rgba(255,196,40,.55)) drop-shadow(0 0 ${sz * 0.35}px rgba(255,170,0,.30))`,
});
const Title: React.FC<{ t: (typeof TW)[number] }> = ({ t }) => {
  const fr = useCurrentFrame();
  const local = fr - Math.round(t.oa * FPS);
  const end = Math.round(t.ob * FPS) - Math.round(t.oa * FPS);
  const p = spring({ frame: local, fps: FPS, config: { damping: 12, stiffness: 200, mass: 0.6 } });
  const out = interpolate(local, [end - 4, end], [1, 0], clamp);
  const blur = interpolate(local, [0, 5], [8, 0], clamp);
  const size = t.size ?? 300;
  const lineSz = Math.min(size * 0.5, 980 / Math.max(1, (t.bottom ?? "").length * 0.5));
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 940, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 2) * out }}>
      <div style={{ position: "relative", textAlign: "center", transform: `scale(${interpolate(p, [0, 1], [1.3, 1]) * interpolate(out, [0, 1], [0.92, 1])})`, filter: blur ? `blur(${blur}px)` : undefined }}>
        {PIX.map(([x, y, w, o], i) => {
          const q = interpolate(local, [i * 0.6, i * 0.6 + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
          const flick = 0.75 + 0.25 * Math.sin((fr + i * 7) * 0.9);
          return <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: w, height: w, marginLeft: x * (0.6 + 0.4 * q), marginTop: y * (0.6 + 0.4 * q), background: "#FFCF3A", opacity: o * 0.85 * q * flick, transform: `scale(${q})`, boxShadow: "0 0 18px rgba(255,190,40,.8)", filter: i % 3 === 0 ? "blur(2px)" : undefined }} />;
        })}
        {t.above && <span style={goldWord(size * 0.42)}>{t.above}</span>}
        <span style={goldWord(size)}>{t.top}</span>
        {t.bottom && <span style={goldWord(lineSz)}>{t.bottom}</span>}
      </div>
    </div>
  );
};

// ---------- tiny one-word captions (hidden while a gold title is up: the title is the caption) ----------
const SHADOW = "0 2px 4px rgba(0,0,0,.55), 0 6px 22px rgba(0,0,0,.45)";
const Small: React.FC = () => {
  const fr = useCurrentFrame();
  const t = fr / FPS;
  if (TW.some((x) => t >= x.oa && t < x.ob)) return null;
  const cur = [...WORDS].reverse().find((w) => t >= w.s && t < Math.max(w.e, w.s + 0.25) + 0.12);
  if (!cur) return null;
  const p = interpolate(fr, [Math.round(cur.s * FPS), Math.round(cur.s * FPS) + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const txt = cur.w.replace(/[.,!?]+$/g, "").toLowerCase().replace(/^\$/, "$").replace("gpus", "GPUs").replace(/^gpu$/, "GPU").replace(/^ip$/, "IP").replace("allbirds", "Allbirds");
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 1690, textAlign: "center", fontFamily: IT, fontWeight: 600, fontSize: 58, color: "#fff", letterSpacing: "-0.01em", textShadow: SHADOW, opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>{txt}</div>
  );
};

const Clip: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SEGS.map((s, i) => (
      <Sequence key={i} from={Math.round(OFF[i] * FPS)} durationInFrames={Math.round((i === SEGS.length - 1 ? s[1] - s[0] + TAIL : s[1] - s[0]) * FPS) + (i === SEGS.length - 1 ? 0 : 1)}>
        <Shot i={i} />
        <Audio src={staticFile("wys/clip/clip_audio.wav")} startFrom={Math.round(s[0] * FPS)} endAt={Math.round(s[1] * FPS)}
          volume={(f) => interpolate(f, [0, 2, (s[1] - s[0]) * FPS - 2, (s[1] - s[0]) * FPS], [0, 1, 1, 0], clamp)} />
      </Sequence>
    ))}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 62%, rgba(0,0,0,.35) 100%)" }} />
    {TW.map((t, i) => (
      <Sequence key={"t" + i} from={0}><Title t={t} /></Sequence>
    )).filter((_, i) => true)}
    <Small />
  </AbsoluteFill>
);

const Root: React.FC = () => (
  <>
    <Composition id="GcpClip" component={Clip} width={1080} height={1920} fps={FPS} durationInFrames={GCP_CLIP_FRAMES} />
  </>
);
registerRoot(Root);
