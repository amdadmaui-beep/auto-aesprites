// Suites With Keith: paid test reel "Venice to the Dolomites with Aman" (brief: Keith's PDF, Dec 15 2026).
// Keith's own audio is the voiceover; Keith is a large cutout (public/keith/keith_cutout.webm) over hotel footage the
// whole time. Footage: 1080x1920 copies in public/keith/px/. No music. Brand: Instrument Serif headlines (one italic
// word, #F2EFE6), Instrument Serif uppercase labels (#9FA890), Newsreader captions (#F2EFE6), boxes #161712 square.
// Times below are in the SOURCE timeline of root/talk_6E21.mp4; the reel starts OFF seconds into it.
import React from "react";
import {
  AbsoluteFill, Audio, Composition, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame, Easing,
} from "remotion";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadNews } from "@remotion/google-fonts/Newsreader";

const serif = loadSerif("normal", { weights: ["400"] }).fontFamily;
loadSerif("italic", { weights: ["400"] });
const news = loadNews("normal", { weights: ["400"] }).fontFamily;

const FPS = 60;
// Animation timings below were written in 30 fps steps; useT() keeps them the same length at 60 fps.
const useT = () => useCurrentFrame() * 30 / FPS;
// Version B sets the emphasis words in italic.
const Slant = React.createContext(false);
// Brief-safe version: Keith large in the lower half (his brief), captions moved above him, no music.
const Safe = React.createContext(false);
const It: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontStyle: React.useContext(Slant) ? "italic" : "normal" }}>{children}</span>
);
const OFF = 0.9; // trim the silent start so the voice comes in at once
const SRC_END = 43.62; // "itinerary" ends 43.52-43.65; he reaches for the phone right after
const CARD = 2.2; // full-screen "Comment AMAN" card
// Dead air removed: each pause over ~0.3 s is cut down to ~0.24 s (0.12 s kept each side).
const PAUSES: [number, number][] = [[5.86, 7.82], [14.28, 14.64], [16.24, 17.7], [22.14, 22.48], [23.68, 24.1],
  [27.9, 30.3], [32.42, 32.74], [36.96, 37.44], [40.5, 41.02]];
// Tighter cuts where Jeff flagged dead air (5 s, 13 s, 22-23 s): edges set from the measured voice energy.
const TIGHT: Record<string, [number, number]> = { "5.86": [5.95, 7.8], "16.24": [16.33, 17.6], "27.9": [27.96, 30.18] };
const CUTS = PAUSES.map(([e, s]) => TIGHT[String(e)] ?? ([e + 0.12, s - 0.12] as [number, number])).filter(([a, b]) => b - a > 0.05);
const outT = (src: number) => {
  let x = src - OFF;
  for (const [a, b] of CUTS) { if (src >= b) x -= b - a; else if (src > a) x -= src - a; }
  return x;
};
// Kept source ranges, played back to back.
const KEEP: [number, number][] = (() => {
  const r: [number, number][] = []; let s = OFF;
  for (const [a, b] of CUTS) { r.push([s, a]); s = b; }
  r.push([s, SRC_END]); return r;
})();
const f = (src: number) => Math.round(outT(src) * FPS);
export const KA_FRAMES = f(SRC_END) + Math.round(CARD * FPS);

const INK = "#F2EFE6";
const SAGE = "#9FA890";
const BOX = "#161712";

// [clip, src start, src end, offset into clip (s)]
const SHOTS: [string, number, number, number][] = [
  ["IMG_1112", OFF, 3.8, 0.5], // palazzo on the Grand Canal ("wake up on the Grand Canal")
  ["CAM_0609_D", 3.8, 7.75, 0.0], // Dolomites, cut on "and be in the Dolomites"
  ["IMG_1132", 7.75, 9.6, 0.5], // Aman Venice garden facade
  ["IMG_1119", 9.6, 11.5, 0.5], // palazzo gate and staircase
  ["IMG_1126", 11.5, 13.1, 0.5], // a room, canal window
  ["IMG_1128", 13.1, 14.0, 0.5], // frescoed ceiling
  ["IMG_1138", 14.0, 14.7, 0.4], // silk walls
  ["IMG_1137", 14.7, 16.2, 0.5], // garden terrace on the canal
  ["IMG_1136", 16.2, 17.65, 0.5], // garden dining
  ["IMG_1142", 17.65, 20.1, 0.3], // water taxi on the Grand Canal
  ["IMG_0972", 20.1, 22.45, 0.5], // taxis at the dock
  ["IMG_0510", 22.45, 24.05, 0.5], // the road, San Cassiano church and peaks
  ["IMG_0490", 24.05, 25.95, 0.5], // Rosa Alpina lobby ("from the hotel")
  ["IMG_0509", 25.95, 27.2, 0.8], // suite living room with mountain view ("arrange the flight")
  ["IMG_0508", 27.2, 30.25, 0.5], // forest balcony
  ["IMG_0497", 30.25, 32.0, 0.5], // Rosa Alpina window: church and peaks
  ["IMG_0496", 32.0, 32.72, 0.5], // suite living room
  ["IMG_0491", 32.72, 33.4, 0.5], // warm wood stairs
  ["IMG_0503", 33.4, 33.9, 0.5], // marble bath
  ["IMG_0587", 33.9, 34.9, 1.0], // hiking in summer
  ["IMG_0493", 34.9, 37.4, 0.5], // suite lounge
  ["IMG_1123", 37.4, 38.65, 0.5], // Venice fresco salon
  ["IMG_0501", 38.65, 40.95, 0.5], // mountain-view room
  ["CAM_0609_D", 40.95, SRC_END, 9.5], // Dolomites for the close (flows into the end card)
];

// [src start, src end, label, headline with *one* italic word]
const HEADS: [number, number, string, string][] = [
  [OFF, 7.7, "VENICE · DOLOMITES", "Grand Canal to the/*Dolomites* in a day"],
  [7.8, 9.6, "No. 1 · Nights 1–2", "Aman *Venice*"],
  [9.62, 17.6, "No. 1 · Aman Venice", "16th-century *palazzo*/24 rooms"],
  [17.68, 22.4, "DAY 3", "Water taxi, then/3 hours *north*"],
  [22.46, 24.05, "", "Or skip the *road*"],
  [24.08, 30.2, "BY HELICOPTER", "*8 minutes* from the hotel"],
  [30.28, 32.7, "No. 2 · Nights 3–5", "Aman Rosa *Alpina*"],
  [32.72, 37.38, "No. 2 · San Cassiano", "Hiking in *summer*/Lifts 2 min away in winter"],
  [37.42, 40.9, "AMAN", "Packaged *together*,/transfer included"],
];

// Captions: Keith's script wording, timed to his words (Whisper). [src start, src end, text]
const CAPS: [number, number, string][] = [
  [1.18, 2.26, "Most people don't realize"], [2.26, 3.16, "you can wake up"], [3.16, 3.8, "on the Grand Canal"],
  [3.8, 4.88, "and be in the Dolomites"], [4.88, 6.4, "by the afternoon."],
  [7.82, 8.86, "Start with two nights"], [8.86, 9.62, "at Aman Venice."], [9.66, 11.02, "It's a 16th-century palazzo"],
  [11.02, 11.56, "on the Grand Canal"], [11.56, 13.1, "with just 24 rooms,"], [13.12, 14.0, "original frescoes,"],
  [14.0, 14.62, "silk walls,"], [14.62, 15.14, "and gardens"], [15.14, 16.9, "right on the water."],
  [17.7, 18.72, "On day three,"], [18.72, 19.72, "a water taxi takes you"], [19.72, 20.14, "to the car,"],
  [20.14, 20.66, "and it's roughly"], [20.66, 21.34, "three hours north"], [21.34, 22.44, "to San Cassiano."],
  [22.46, 23.04, "Or skip the road"], [23.04, 24.08, "entirely:"], [24.08, 24.86, "the nearest helipad"],
  [24.86, 25.94, "is about eight minutes"], [25.94, 26.58, "from the hotel,"], [26.58, 27.54, "and I can arrange"],
  [27.54, 28.9, "the flight."],
  [30.3, 31.1, "And then you have"], [31.1, 31.62, "three nights at"], [31.62, 32.72, "Aman Rosa Alpina."],
  [32.72, 33.9, "Warm wood, marble,"], [33.9, 34.88, "hiking in the summer,"], [34.88, 35.48, "and in the winter"],
  [35.48, 36.04, "the lifts are just"], [36.04, 37.4, "two minutes away."],
  [37.42, 38.32, "Aman even packages"], [38.32, 38.96, "the two together,"], [38.96, 40.95, "with the transfer included."],
  [41.0, 41.62, "Comment AMAN"], [41.62, 42.5, "and I'll send you"], [42.5, SRC_END, "the full itinerary."],
];

const ease = Easing.bezier(0.25, 0.1, 0.25, 1);

const Shot: React.FC<{ clip: string; from: number; len: number }> = ({ clip, from, len }) => {
  const t = useCurrentFrame();
  const z = interpolate(t, [0, len], [1, 1.035], { extrapolateRight: "clamp" });
  return (
  <AbsoluteFill style={{ transform: `scale(${z})` }}>
    <OffthreadVideo
      muted
      src={staticFile(`keith/px/${clip}.mp4`)}
      startFrom={Math.round(from * FPS)}
      endAt={Math.round(from * FPS) + len + 2}
      style={{ width: 1080, height: 1920, objectFit: "cover", filter: React.useContext(Safe) ? "contrast(1.1) saturate(1.06) brightness(0.8)" : "contrast(1.06) saturate(1.04) brightness(0.92)" }}
    />
  </AbsoluteFill>
  );
};

const HeadIt: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ fontStyle: React.useContext(Slant) || React.useContext(Safe) ? "italic" : "normal" }}>{children}</span>
);

const Italic: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(\*[^*]+\*)/).map((p, i) =>
      p.startsWith("*") ? <HeadIt key={i}>{p.slice(1, -1)}</HeadIt> : <span key={i}>{p}</span>,
    )}
  </>
);

// Brief: boxes only "when needed". Measured brightness (80th-percentile luma, 0-255) behind the headline and
// caption areas of each shot; a box is used only where the footage there is bright or busy (> 125).
const LUMA: [number, number, number, number][] = [
  [0.9, 3.4, 120, 213], [3.4, 4.48, 185, 224], [4.48, 7.75, 169, 197], [7.75, 9.6, 209, 163], [9.6, 11.5, 186, 139],
  [11.5, 13.1, 89, 230], [13.1, 14.0, 217, 186], [14.0, 14.7, 105, 223], [14.7, 16.2, 121, 221], [16.2, 17.65, 112, 160],
  [17.65, 20.1, 163, 174], [20.1, 22.45, 187, 205], [22.45, 24.05, 101, 166], [24.05, 27.2, 170, 196], [27.2, 30.25, 194, 148],
  [30.25, 32.0, 140, 217], [32.0, 32.72, 159, 187], [32.72, 33.4, 85, 113], [33.4, 33.9, 201, 144], [33.9, 34.9, 147, 191],
  [34.9, 37.4, 111, 181], [37.4, 38.65, 140, 172], [38.65, 40.95, 184, 157], [40.95, 43.85, 168, 197],
];
const needBox = (a: number, b: number, col: 2 | 3) => LUMA.some((r) => r[0] < b && r[1] > a && r[col] > 125);

const Head: React.FC<{ label: string; text: string; len: number; still?: boolean; box?: boolean }> = ({ label, text, len, still, box }) => {
  const raw = useCurrentFrame();
  const t = still ? 999 : raw * 30 / FPS;
  const inn = still ? 1 : interpolate(t, [0, 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const out = still ? interpolate(raw, [len - 12, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : interpolate(raw, [len - 12, len], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const safe = React.useContext(Safe);
  return (
    <div style={{ position: "absolute", left: 60, top: 200, maxWidth: 860, ...(safe ? (box ? { background: BOX } : OUTLINE) : { textShadow: GLOW }), padding: "26px 34px 32px", opacity: Math.min(inn, out), transform: `translateY(${(1 - inn) * 8}px)` }}>
      {label ? (
        <div style={{ fontFamily: serif, fontSize: 34, letterSpacing: 8, color: INK, marginBottom: 14, ...(safe ? { display: "inline-block", background: BOX, padding: "8px 14px 8px 16px", WebkitTextStroke: "0px transparent" } : {}), textTransform: "uppercase" }}>{label}</div>
      ) : null}
      <div style={{ fontFamily: serif, fontSize: 82, lineHeight: 1.04, color: INK, letterSpacing: -0.3 }}>
        {text.split("/").map((l, i) => {
          const r = interpolate(t, [3 + i * 4, 15 + i * 4], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
          return (
            <div key={i} style={{ overflow: "hidden", paddingBottom: 14, marginBottom: -12 }}>
              <div style={{ transform: `translateY(${r * 105}%)` }}><Italic text={l} /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Emphasis: inside a caption the key name/place/detail is set big on its own line, the rest small above/below
// (stacked layout). The whole block slides up once (5 frames), no letter-by-letter, no early fade.
const KEYS = ["Grand Canal", "Dolomites", "Aman Venice", "16th-century", "24 rooms", "frescoes", "silk walls",
  "water taxi", "three hours", "San Cassiano", "helipad", "eight minutes", "Aman Rosa Alpina", "wood", "hiking",
  "two minutes", "together", "AMAN"];
// Brief-safe readability: a thin dark outline drawn behind the letters (no shadow, no box).
const OUTLINE: React.CSSProperties = { WebkitTextStroke: "2.5px rgba(14,14,12,0.6)", paintOrder: "stroke fill" } as React.CSSProperties;
const GLOW = "0 0 22px rgba(0,0,0,0.85), 0 0 6px rgba(0,0,0,0.7)";

// Small text: soft fade + short rise, staggered per line. Big word: its own masked slide-up, slightly later.
const SmallLine: React.FC<{ text: string; delay: number; size?: number }> = ({ text, delay, size = 48 }) => {
  const t = useT();
  const p = interpolate(t, [delay, delay + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  return (
    <div style={{ fontFamily: news, fontSize: size, fontWeight: 500, lineHeight: 1.1, opacity: p, transform: `translateY(${(1 - p) * 18}px)` }}>
      {text}
    </div>
  );
};

const BigWord: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
  const t = useT();
  const r = interpolate(t, [delay, delay + 7], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  return (
    <div style={{ overflow: "hidden", padding: "6px 20px 18px", margin: "-6px -20px -18px" }}>
      <div style={{ fontFamily: serif, fontSize: text.length > 12 ? 112 : 136, lineHeight: 1, transform: `translateY(${r * 110}%)` }}>
        <It>{text}</It>
      </div>
    </div>
  );
};

const Caption: React.FC<{ text: string; box?: boolean }> = ({ text, box }) => {
  const key = KEYS.find((k) => text.includes(k));
  let body: React.ReactNode = <SmallLine text={text} delay={0} size={56} />;
  if (key) {
    const i = text.indexOf(key);
    const pre = text.slice(0, i).trim(), post = text.slice(i + key.length).trim().replace(/^[,.:]\s*/, "");
    body = (
      <>
        {pre && <SmallLine text={pre} delay={0} />}
        <BigWord text={key} delay={pre ? 2 : 0} />
        {post && <SmallLine text={post} delay={5} />}
      </>
    );
  }
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: React.useContext(Safe) ? 640 : 900, display: "flex", justifyContent: "center" }}>
      <div style={{ color: INK, textAlign: "center", ...(React.useContext(Safe) ? (box ? { background: BOX, padding: "16px 34px 22px" } : { padding: "16px 34px 22px", ...OUTLINE }) : { padding: "0 40px", textShadow: GLOW }), display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        {body}
      </div>
    </div>
  );
};

// Keith cutout: large, lower part of the frame, never full screen, never a small bubble.
const KSCALE = 0.46;
const Keith: React.FC = () => {
  const safe = React.useContext(Safe);
  const S = safe ? 0.6 : KSCALE;
  return (
  <>{KEEP.map(([a, b], i) => (
  <Sequence key={i} from={f(a)} durationInFrames={f(b) - f(a)}>
  <OffthreadVideo
    transparent
    muted
    src={staticFile("keith/keith_cutout.webm")}
    startFrom={Math.round(a * FPS)}
    style={{ position: "absolute", width: 1080 * S, height: 1920 * S, left: safe ? -85 : -50, top: 1920 - 1920 * S + (safe ? 20 : 30),
      // soften the source frame's right edge where his shoulder meets it (no hard vertical line)
      WebkitMaskImage: "linear-gradient(to left, transparent 0px, #000 70px)", maskImage: "linear-gradient(to left, transparent 0px, #000 70px)" }}
  />
  </Sequence>))}</>
  );
};

// Journal-style route card: Venice -> San Cassiano (roughly north), drawn on "three hours north".
const RouteMap: React.FC<{ drawAt: number; heliAt: number }> = ({ drawAt, heliAt }) => {
  const t = useCurrentFrame();
  const o = interpolate(t, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: ease });
  const d = interpolate(t, [drawAt, drawAt + 30], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const h = interpolate(t, [heliAt, heliAt + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
  const L = 330;
  return (
    <div style={{ position: "absolute", left: 60, top: 560, width: 560, height: 360, filter: "drop-shadow(0 0 10px rgba(0,0,0,0.8))", textShadow: "0 0 24px rgba(0,0,0,0.8), 0 0 6px rgba(0,0,0,0.65)", opacity: o }}>
      <svg width={560} height={360}>
        <line x1={30} y1={222} x2={330} y2={222} stroke={SAGE} strokeWidth={1} opacity={0.5} />
        <path d="M 470 210 C 470 150, 400 120, 360 70" fill="none" stroke={INK} strokeWidth={3}
          strokeDasharray={L} strokeDashoffset={L * d} />
        <circle cx={470} cy={210} r={9} fill={INK} />
        <circle cx={360} cy={70} r={9} fill={INK} opacity={1 - d * 0.8} />
      </svg>
      <div style={{ position: "absolute", left: 400, top: 230, fontFamily: serif, fontSize: 26, letterSpacing: 6, color: INK }}>VENICE</div>
      <div style={{ position: "absolute", left: 100, top: 56, width: 240, textAlign: "right", fontFamily: serif, fontSize: 26, letterSpacing: 6, color: INK }}>SAN CASSIANO</div>
      <div style={{ position: "absolute", left: 30, top: 236, fontFamily: serif, fontSize: 40, color: INK }}>
        3 hours <span style={{}}>by car</span>
      </div>
      <div style={{ position: "absolute", left: 30, top: 286, fontFamily: serif, fontSize: 40, color: INK, opacity: h }}>
        or 8 min <span style={{}}>from the helipad</span>
      </div>
    </div>
  );
};

const EndCard: React.FC = () => {
  const t = useT();
  const r = interpolate(t, [0, 6], [1, 0], { extrapolateRight: "clamp", easing: ease });
  return (
    <AbsoluteFill>
      <OffthreadVideo muted src={staticFile("keith/px/CAM_0609_D.mp4")} startFrom={60}
        style={{ width: 1080, height: 1920, objectFit: "cover", filter: "contrast(1.06) saturate(1.04) brightness(0.92)" }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 760, display: "flex", justifyContent: "center", color: INK,
        transform: `translateY(${r * 40}px)`, opacity: 1 - r * 0.6 }}>
        <div style={{ textAlign: "center", ...(React.useContext(Safe) ? OUTLINE : { textShadow: GLOW }) }}>
        <div style={{ fontFamily: serif, fontSize: 150, lineHeight: 1 }}>Comment <HeadIt>AMAN</HeadIt></div>
        <div style={{ fontFamily: news, fontSize: 52, fontWeight: 500, marginTop: 30 }}>for the full itinerary</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const KeithAman: React.FC<{ slant?: boolean; safe?: boolean }> = ({ slant = false, safe = false }) => {
  const end = f(SRC_END);
  return (
    <Slant.Provider value={slant}>
    <Safe.Provider value={safe}>
    <AbsoluteFill style={{ background: BOX }}>
      {SHOTS.map(([clip, a, b, off], i) => (
        <Sequence key={i} from={f(a)} durationInFrames={f(b) - f(a)}>
          <Shot clip={clip} from={off} len={f(b) - f(a)} />
        </Sequence>
      ))}
      <Sequence from={0} durationInFrames={end}>
        <Keith />
      </Sequence>
      {HEADS.map(([a, b, label, text], i) => (
        <Sequence key={i} from={f(a)} durationInFrames={f(b) - f(a)}>
          <Head label={label} text={text} len={f(b) - f(a)} still={i === 0} box={false} />
        </Sequence>
      ))}
      {HEADS.map(([a], i) => (
        <Sequence key={"s" + i} from={f(a)} durationInFrames={40}>
          <Audio src={staticFile("sfx/minimal-swipe.mp3")} volume={0.22} />
        </Sequence>
      ))}
      {CAPS.map(([a, b, text], i) => (
        <Sequence key={i} from={f(a)} durationInFrames={Math.max(1, f(b) - f(a))}>
          <Caption text={text} box={false} />
        </Sequence>
      ))}
      <Sequence from={end} durationInFrames={KA_FRAMES - end}>
        <EndCard />
      </Sequence>
      {!safe && <Audio src={staticFile("music/mk-649.mp3")} volume={(fr) => interpolate(fr, [0, 15, end - 10, end + 20, KA_FRAMES - 15, KA_FRAMES], [0, 0.11, 0.11, 0.2, 0.2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} />}
      {KEEP.map(([a, b], i) => (
        <Sequence key={"a" + i} from={f(a)} durationInFrames={f(b) - f(a)}>
          <Audio src={staticFile("keith/root/talk_6E21.mp4")} startFrom={Math.round(a * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
    </Safe.Provider>
    </Slant.Provider>
  );
};

// Cover: hotel names centred so they survive the 4:5 / 1:1 grid crop.
export const KeithAmanCover: React.FC = () => (
  <AbsoluteFill>
    <OffthreadVideo muted src={staticFile("keith/px/IMG_1038.mp4")} startFrom={30}
      style={{ width: 1080, height: 1920, objectFit: "cover", filter: "contrast(1.06) saturate(1.04) brightness(0.88)" }} />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ textShadow: "0 0 24px rgba(0,0,0,0.8), 0 0 6px rgba(0,0,0,0.65)", padding: "44px 56px 52px", textAlign: "center" }}>
        <div style={{ fontFamily: serif, fontSize: 40, letterSpacing: 10, color: INK }}>VENICE · DOLOMITES</div>
        <div style={{ fontFamily: serif, fontSize: 118, color: INK, lineHeight: 1.02, marginTop: 22 }}>
          Aman Venice<br />to Aman Rosa <span style={{}}>Alpina</span>
        </div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);

// Covers in Keith's own grid format (all text inside the 4:5 grid-safe band, y 285-1635).
const CREAM = "#F2EFE6";
const Spaced: React.FC<{ children: React.ReactNode; size?: number; color?: string }> = ({ children, size = 28, color = BOX }) => (
  <div style={{ fontFamily: serif, fontSize: size, letterSpacing: size * 0.32, color, textTransform: "uppercase" }}>{children}</div>
);
const Frame: React.FC<{ clip: string; at: number; style: React.CSSProperties }> = ({ clip, at, style }) => (
  <div style={{ overflow: "hidden", ...style }}>
    <OffthreadVideo muted src={staticFile(`keith/px/${clip}.mp4`)} startFrom={at}
      style={{ width: "100%", height: "100%", objectFit: "cover", filter: "contrast(1.05) saturate(1.03) brightness(0.95)" }} />
  </div>
);

// Option A: photo cover, label + big serif headline over the sky (his "Where I'd stay" format).
export const KeithAmanCoverPhoto: React.FC = () => (
  <AbsoluteFill>
    <Frame clip="IMG_1038" at={30} style={{ position: "absolute", inset: 0 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,11,10,0.28) 0%, rgba(11,11,10,0) 45%)" }} />
    <div style={{ position: "absolute", top: 360, left: 0, width: 1080, textAlign: "center", color: CREAM, textShadow: GLOW }}>
      <Spaced size={30} color={CREAM}>Venice · The Dolomites</Spaced>
      <div style={{ fontFamily: serif, fontSize: 150, lineHeight: 0.98, marginTop: 34 }}>
        Two Amans,<br />one <span style={{ fontStyle: "italic" }}>trip</span>
      </div>
      <div style={{ fontFamily: news, fontStyle: "italic", fontSize: 44, marginTop: 30 }}>Grand Canal to the mountains in a day</div>
    </div>
  </AbsoluteFill>
);

// Option B: cream editorial card (his "10 best hotels" format) with two photo windows.
export const KeithAmanCoverCard: React.FC = () => (
  <AbsoluteFill style={{ background: CREAM, color: BOX }}>
    <div style={{ position: "absolute", top: 300, left: 90, right: 90, display: "flex", justifyContent: "space-between" }}>
      <Spaced size={24}>Italy</Spaced><Spaced size={24}>Toured in person</Spaced>
    </div>
    <div style={{ position: "absolute", top: 400, left: 90, right: 90, display: "flex", gap: 24 }}>
      {[["IMG_1112", 30, "Nights 1–2 · Venice"], ["CAM_0609_D", 60, "Nights 3–5 · Dolomites"]].map(([c, at, cap]) => (
        <div key={c as string} style={{ flex: 1 }}>
          <Frame clip={c as string} at={at as number} style={{ height: 470, borderRadius: "210px 210px 0 0" }} />
          <div style={{ marginTop: 18, textAlign: "center" }}><Spaced size={20}>{cap}</Spaced></div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", top: 1000, left: 90, right: 90, borderTop: `1px solid rgba(22,23,18,0.25)`, paddingTop: 50 }}>
      <div style={{ fontFamily: serif, fontSize: 132, lineHeight: 0.98 }}>
        Venice to the<br /><span style={{ fontStyle: "italic" }}>Dolomites</span>
      </div>
      <div style={{ fontFamily: news, fontStyle: "italic", fontSize: 40, marginTop: 26, opacity: 0.85 }}>
        Aman Venice to Aman Rosa Alpina, in one trip.
      </div>
    </div>
    <div style={{ position: "absolute", top: 1560, left: 90, right: 90, display: "flex", justifyContent: "space-between" }}>
      <Spaced size={20}>Suites with Keith</Spaced><Spaced size={20}>Comment AMAN →</Spaced>
    </div>
  </AbsoluteFill>
);

// Cover v2: hotel names first, hook headline, two full-height arches (no empty cream).
export const KeithAmanCoverCard2: React.FC = () => (
  <AbsoluteFill style={{ background: CREAM, color: BOX }}>
    <div style={{ position: "absolute", top: 150, left: 80, right: 80, display: "flex", justifyContent: "space-between" }}>
      <Spaced size={22}>Italy</Spaced><Spaced size={22}>Toured in person</Spaced>
    </div>
    <div style={{ position: "absolute", top: 300, left: 80, right: 80, display: "flex", gap: 24 }}>
      {[["IMG_1112", 30], ["CAM_0609_D", 60]].map(([c, at]) => (
        <Frame key={c as string} clip={c as string} at={at as number} style={{ flex: 1, height: 820, borderRadius: "230px 230px 0 0" }} />
      ))}
    </div>
    <div style={{ position: "absolute", top: 1170, left: 0, width: 1080, textAlign: "center" }}>
      <Spaced size={26}>Aman Venice · Aman Rosa Alpina</Spaced>
      <div style={{ fontFamily: serif, fontSize: 140, lineHeight: 0.96, marginTop: 22 }}>
        Two Amans,<br />One Trip
      </div>
      <div style={{ fontFamily: news, fontSize: 40, marginTop: 28, opacity: 0.85 }}>
        Nights 1–2 in Venice · Nights 3–5 in the Dolomites
      </div>
    </div>
    <div style={{ position: "absolute", top: 1790, left: 80, right: 80, display: "flex", justifyContent: "space-between" }}>
      <Spaced size={20}>Suites with Keith</Spaced><Spaced size={20}>Comment AMAN →</Spaced>
    </div>
  </AbsoluteFill>
);

// Cover v3: text-only, in Keith's own "10 best hotels" card format (no photos).
export const KeithAmanCoverText: React.FC = () => (
  <AbsoluteFill style={{ background: CREAM, color: BOX }}>
    <div style={{ position: "absolute", top: 330, left: 100, right: 100, display: "flex", justifyContent: "space-between" }}>
      <Spaced size={24}>Italy</Spaced><Spaced size={24}>Toured in person</Spaced>
    </div>
    <div style={{ position: "absolute", top: 400, left: 84, fontFamily: serif, fontSize: 560, lineHeight: 1 }}>2</div>
    <div style={{ position: "absolute", top: 1010, left: 100, right: 100, borderTop: "1px solid rgba(22,23,18,0.22)" }} />
    <div style={{ position: "absolute", top: 1060, left: 100, right: 100 }}>
      <div style={{ fontFamily: serif, fontSize: 138, lineHeight: 0.98 }}>Aman Hotels,<br />One Trip</div>
      <div style={{ fontFamily: news, fontSize: 40, marginTop: 34, opacity: 0.85 }}>Venice to the Dolomites, transfer included.</div>
    </div>
    <div style={{ position: "absolute", top: 1560, left: 100, right: 100, display: "flex", justifyContent: "space-between" }}>
      <Spaced size={20}>Suites with Keith</Spaced><Spaced size={20}>Comment AMAN →</Spaced>
    </div>
  </AbsoluteFill>
);

export const KeithAmanComposition: React.FC = () => (
  <>
    <Composition id="KeithAman" component={KeithAman} durationInFrames={KA_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="KeithAmanSafe" component={KeithAman} defaultProps={{ safe: true }} durationInFrames={KA_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="KeithAmanSlant" component={KeithAman} defaultProps={{ slant: true }} durationInFrames={KA_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="KeithAmanCoverPhoto" component={KeithAmanCoverPhoto} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="KeithAmanCoverText" component={KeithAmanCoverText} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="KeithAmanCoverCard2" component={KeithAmanCoverCard2} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="KeithAmanCoverCard" component={KeithAmanCoverCard} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="KeithAmanCover" component={KeithAmanCover} durationInFrames={1} fps={FPS} width={1080} height={1920} />
  </>
);
