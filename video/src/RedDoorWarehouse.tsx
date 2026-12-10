// The Red Door Podcast PH - Ep 109 - "Sino ang nasa aisle M?" (warehouse night-shift story). Free sample, v2 (Dec 1).
// Opens on the real Eric's phone call from outside the gate, so the question is set in 3 s: who is in aisle M?
// Then the fake Eric (whisper, shoes on the wrong feet, neck cracking) and the CCTV payoff: the body walks away,
// the face stays turned toward where he hid. Edit list + captions: tools/reddoor_caps.py -> src/reddoor/warehouse_caps.json.
// v2 notes from Jeff: question hook that stays on screen, story context first, designed captions (not auto-caption pops),
// quoted voices in their own colour, horror-styled graphics, no blinking, music a bit louder.
// Look: show's red/black brand + logo, no colour grade (vignette + grain only). Fonts: IM Fell English SC (hook, big words),
// Cormorant Garamond (narration), Special Elite (quoted voices, cards).
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, Freeze, Img, OffthreadVideo, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadFell } from "@remotion/google-fonts/IMFellEnglishSC";
import { loadFont as loadCorm } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadElite } from "@remotion/google-fonts/SpecialElite";
import data from "./reddoor/warehouse_caps.json";

const { fontFamily: FELL } = loadFell("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: CORM } = loadCorm("normal", { weights: ["600", "700"], subsets: ["latin"] });
const { fontFamily: ELITE } = loadElite("normal", { weights: ["400"], subsets: ["latin"] });

const FPS = 60;
const TALK = data.talkEnd;
const END_CARD = 2.8;
export const RED_DOOR_WAREHOUSE_FRAMES = Math.round((TALK + END_CARD) * FPS);
const MUSIC = "reddoor/music/mk-188.mp3"; // "Echoes", Mixkit (Mixkit Stock Music Free License); earshot: dark ambient pad, z +3.6

const BONE = "#ECE5D5";
const RED = "#E0161C";
const BLOOD = "#8E0000";
const PHONE = "#9CC8FF"; // the real Eric, on the phone
const FAKE = "#B9E86A"; // the thing that sounds like Eric
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);
const f = (s: number) => Math.round(s * FPS);

const FILES: Record<string, { src: string; off: number }> = {
  A: { src: staticFile("reddoor/ep109_warehouse_a.mp4"), off: 1705 },
  B: { src: staticFile("reddoor/ep109_warehouse.mp4"), off: 1735 },
  C: { src: staticFile("reddoor/ep109_warehouse_c.mp4"), off: 1684 },
};
type Box = { x: number; y: number; w: number; h: number };
const ONE: Box = { x: 463, y: 418, w: 1000, h: 559 }; // single-cam layout (Jeimuzu)
const JEI: Box = { x: 972, y: 418, w: 852, h: 557 }; // two-cam layout, right (Jeimuzu)
const IAN: Box = { x: 98, y: 418, w: 852, h: 557 }; // two-cam layout, left (Ian Lee)
const TWO_CAM_FROM = 1805.72; // the show switches to its two-camera layout here (episode seconds)
const SWITCH_ANIM = [1805.36, 1805.74]; // the show's own layout animation: covered by a still of the new shot + a glitch

const allWords = data.caps.flatMap((c) => c.words);
const wordAt = (text: string, n = 0) => allWords.filter((w) => w.w.toLowerCase().replace(/[?.,!]/g, "") === text)[n]?.s ?? 0;
const T = {
  aisle: wordAt("aisle", 2), // "Nasa aisle L"
  zoom: wordAt("zinoom", 0),
  face: wordAt("mukha", 0) - 0.6,
  hid: wordAt("nagtatago", 0),
};
const TWO_CAM_FROM_OUT = data.segs[8].at + (TWO_CAM_FROM - data.segs[8].from);

// ---------- footage ----------
const Cam: React.FC<{ file: string; from: number; box: Box; width: number; top: number; push: number; muted?: boolean; dx?: number; split?: number }> = ({ file, from, box, width, top, push, muted, dx = 0, split = 0 }) => {
  const k = width / box.w;
  const F = FILES[file];
  return (
    <div style={{ position: "absolute", left: (1080 - width) / 2, top, width, height: box.h * k, overflow: "hidden", borderRadius: 14, boxShadow: `0 0 0 2px rgba(142,0,0,.7), 0 30px 90px rgba(0,0,0,.9), 0 0 80px rgba(142,0,0,.28)` }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push}) translateX(${dx}px)`, transformOrigin: "50% 40%", filter: split ? `drop-shadow(${split}px 0 0 rgba(255,0,30,.7)) drop-shadow(${-split}px 0 0 rgba(0,220,255,.45))` : undefined }}>
        <OffthreadVideo src={F.src} startFrom={f(from - F.off)} muted={muted} style={{ position: "absolute", width: 1920 * k, height: 1080 * k, left: -box.x * k, top: -box.y * k, maxWidth: "none" }} />
      </div>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 75% at 50% 45%, transparent 60%, rgba(0,0,0,.55) 100%)" }} />
    </div>
  );
};

const BASE = [1.0, 1.06, 1.12, 1.0, 1.1, 1.0, 1.12, 1.0, 1.06, 1.0, 1.0, 1.06, 1.0]; // a new framing on every jump cut

const Segment: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const s = data.segs[i];
  const len = (s.to - s.from) * FPS;
  const t = frame / FPS + s.at;
  const src = s.from + frame / FPS;
  let push = BASE[i] + interpolate(frame, [0, len], [0, 0.03], clamp);
  let dx = 0, split = 0;
  if (i === 10) push += interpolate(t, [T.face, T.hid], [0, 0.22], { ...clamp, easing: Easing.inOut(Easing.quad) });
  if (t >= T.hid && t < T.hid + 0.45) {
    const k = 1 - (t - T.hid) / 0.45;
    dx = (random(frame) - 0.5) * 34 * k;
    split = 9 * k;
  }
  if (i === data.segs.length - 1) {
    return (
      <>
        <Cam file={s.file} from={s.from} box={IAN} width={880} top={480} push={1.0} />
        <Cam file={s.file} from={s.from} box={JEI} width={880} top={1065} push={1.0} muted />
      </>
    );
  }
  const two = src >= TWO_CAM_FROM;
  const inAnim = src >= SWITCH_ANIM[0] && src < SWITCH_ANIM[1];
  if (inAnim) {
    const g = 1 - (src - SWITCH_ANIM[0]) / (SWITCH_ANIM[1] - SWITCH_ANIM[0]);
    return (
      <>
        <div style={{ opacity: 0 }}><Cam file={s.file} from={s.from} box={ONE} width={1080} top={500} push={push} /></div>
        <Freeze frame={0}>
          <Sequence from={0}>
            <Cam file={s.file} from={SWITCH_ANIM[1] + 0.02} box={JEI} width={1080} top={470} push={push} muted dx={(random(frame) - 0.5) * 24 * g} split={8 * g} />
          </Sequence>
        </Freeze>
      </>
    );
  }
  return <Cam file={s.file} from={s.from} box={two ? JEI : ONE} width={1080} top={two ? 470 : 500} push={push} dx={dx} split={split} />;
};

const capTop = (t: number) => (t >= data.segs[data.segs.length - 1].at ? 1640 : t >= TWO_CAM_FROM_OUT ? 1240 : 1170);

// ---------- captions: phrases that write themselves in, word by word, as they are said ----------
const Ink: React.FC<{ at: number; red?: boolean; children: React.ReactNode }> = ({ at, red, children }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = interpolate(t, [at - 0.06, at + 0.16], [0, 1], { ...clamp, easing: eo });
  return (
    <span style={{ opacity: p, filter: `blur(${(1 - p) * 7}px)`, color: red ? RED : undefined, textShadow: red ? `0 3px 0 #000, 0 0 22px rgba(224,22,28,.55)` : undefined }}>
      {children}
    </span>
  );
};

const BigWord: React.FC<{ w: string; at: number; top: number }> = ({ w, at, top }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS - at;
  const p = interpolate(t, [-0.03, 0.18], [0, 1], { ...clamp, easing: eo });
  const shake = t < 0.2 ? (random(frame) - 0.5) * 10 * (1 - t / 0.2) : 0;
  const s = 1 + 0.06 * interpolate(t, [0, 1.25], [0, 1], clamp);
  const word = w.replace(/[.,?!]/g, "").toUpperCase();
  const size = word.length > 9 ? 112 : 136;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", opacity: p, transform: `translateX(${shake}px) scale(${s})`, filter: `blur(${(1 - p) * 10}px)` }}>
      <span style={{ fontFamily: FELL, fontSize: size, color: RED, letterSpacing: 2, textShadow: `3px 0 0 rgba(0,220,255,.35), -3px 0 0 rgba(255,0,40,.55), 0 6px 0 #000, 0 0 40px rgba(224,22,28,.6)` }}>{word}</span>
      <div style={{ margin: "-6px auto 0", width: interpolate(p, [0, 1], [0, 520]), height: 6, background: `linear-gradient(90deg, transparent, ${BLOOD} 15%, ${RED} 50%, ${BLOOD} 85%, transparent)`, opacity: 0.8 }} />
    </div>
  );
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const k = data.caps.findIndex((c, j) => t >= c.s - 0.05 && t < (data.caps[j + 1]?.s ?? c.e + 0.8) - 0.02);
  if (k < 0 || t >= TALK) return null;
  const cap = data.caps[k];
  const end = data.caps[k + 1]?.s ?? cap.e + 0.8;
  const out = interpolate(t, [end - 0.22, end - 0.02], [1, 0], clamp);
  const big = cap.words.find((w) => w.big && t >= w.s - 0.03 && t < Math.min(w.s + 1.25, end));
  if (big) return <BigWord w={big.w} at={big.s} top={capTop(cap.e) - 40} />;
  const voice = cap.voice as "real" | "fake" | null;
  const col = voice === "real" ? PHONE : voice === "fake" ? FAKE : BONE;
  const jitter = voice === "fake" ? (random(Math.floor(frame / 4)) - 0.5) * 1.6 : 0;
  return (
    <div style={{ position: "absolute", top: capTop(cap.e), left: 56, right: 56, textAlign: "center", opacity: out }}>
      {voice && (
        <div style={{ marginBottom: 14 }}>
          <span style={{ fontFamily: ELITE, fontSize: 28, letterSpacing: 4, color: col, border: `1.5px solid ${col}`, padding: "4px 14px", background: "rgba(0,0,0,.55)" }}>
            {voice === "real" ? "☎  ERIC · SA PHONE" : "“ERIC” ?"}
          </span>
        </div>
      )}
      <div style={{ fontFamily: voice ? ELITE : CORM, fontWeight: voice ? 400 : 700, fontSize: voice ? 62 : 78, lineHeight: voice ? 1.2 : 1.05, color: col, transform: `translateX(${jitter}px)`, textShadow: "0 3px 0 #000, 0 0 18px rgba(0,0,0,.95), 0 0 2px #000" }}>
        {voice && <Ink at={cap.words[0].s}>{"“"}</Ink>}
        {cap.words.map((w, j) => (
          <React.Fragment key={j}>
            <Ink at={w.s} red={w.red}>{w.w}</Ink>
            {j < cap.words.length - 1 ? " " : ""}
          </React.Fragment>
        ))}
        {voice && <Ink at={cap.words[cap.words.length - 1].s}>{"”"}</Ink>}
      </div>
    </div>
  );
};

// ---------- the question, on screen the whole time ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = interpolate(t, [0.0, 0.5], [0, 1], { ...clamp, easing: eo }) * interpolate(t, [TALK - 0.1, TALK + 0.3], [1, 0], clamp); // gone on the end card
  const drift = Math.sin(t * 0.9) * 1.5;
  return (
    <div style={{ position: "absolute", top: 238, left: 0, right: 0, textAlign: "center", opacity: p, filter: `blur(${(1 - p) * 12}px)`, transform: `translateY(${drift}px)` }}>
      <div style={{ fontFamily: FELL, fontSize: 58, lineHeight: 1.0, color: BONE, letterSpacing: 8, textShadow: "0 4px 0 #000, 0 0 30px rgba(142,0,0,.9)" }}>SINO ANG NASA</div>
      <div style={{ fontFamily: FELL, fontSize: 104, lineHeight: 1.0, color: RED, letterSpacing: 4, marginTop: 2, textShadow: "3px 0 0 rgba(0,220,255,.25), -3px 0 0 rgba(255,0,40,.4), 0 5px 0 #000, 0 0 36px rgba(224,22,28,.6)" }}>AISLE M?</div>
    </div>
  );
};

// ---------- cards: horror props, glitch in, dissolve out ----------
const GlitchIn: React.FC<{ at: number; dur: number; top: number; children: React.ReactNode }> = ({ at, dur, top, children }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t < at || t > at + dur) return null;
  const u = t - at;
  const g = interpolate(u, [0, 0.22], [1, 0], clamp);
  const q = interpolate(t, [at + dur - 0.35, at + dur], [1, 0], clamp);
  const off = (random(Math.floor(frame / 2)) - 0.5) * 40 * g;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: interpolate(u, [0, 0.06], [0, 1], clamp) * q, filter: `blur(${(1 - q) * 6}px)` }}>
      <div style={{ transform: `translateX(${off}px)`, filter: g > 0.05 ? `drop-shadow(${8 * g}px 0 0 rgba(255,0,30,.8)) drop-shadow(${-8 * g}px 0 0 rgba(0,220,255,.5))` : undefined }}>{children}</div>
    </div>
  );
};

const Scratches: React.FC<{ seed: number }> = ({ seed }) => (
  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
    <filter id={`n${seed}`}><feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="3" seed={seed} /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0" /></filter>
    <rect width="100%" height="100%" filter={`url(#n${seed})`} />
    {[...Array(9)].map((_, k) => (
      <line key={k} x1={`${random(`x${seed}${k}`) * 100}%`} y1="0%" x2={`${random(`y${seed}${k}`) * 100}%`} y2="100%" stroke="rgba(255,255,255,.08)" strokeWidth={1} />
    ))}
  </svg>
);

const AisleSign: React.FC = () => (
  <div style={{ position: "relative", width: 300, height: 150, background: "linear-gradient(160deg, #3a2a22 0%, #1d1512 55%, #2b1a14 100%)", border: "3px solid #4a3328", borderRadius: 6, boxShadow: "0 18px 50px rgba(0,0,0,.9), inset 0 0 40px rgba(0,0,0,.8), 0 0 60px rgba(142,0,0,.35)", overflow: "hidden" }}>
    <Scratches seed={3} />
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
      <span style={{ fontFamily: ELITE, fontSize: 40, color: "#cdbfa6", letterSpacing: 6 }}>AISLE</span>
      <span style={{ fontFamily: FELL, fontSize: 104, color: RED, textShadow: "0 0 24px rgba(224,22,28,.7)" }}>L</span>
    </div>
    {[14, 270].map((x) => <div key={x} style={{ position: "absolute", top: 12, left: x, width: 12, height: 12, borderRadius: 6, background: "radial-gradient(#777, #222)" }} />)}
  </div>
);

const CctvCard: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS - T.zoom;
  const secs = 22 + Math.floor(Math.max(0, t));
  const roll = ((frame * 2.2) % 220) - 20;
  return (
    <div style={{ position: "relative", width: 560, height: 120, background: "linear-gradient(180deg, #101410, #070907)", border: "2px solid #6f7c6a", overflow: "hidden", boxShadow: "0 18px 50px rgba(0,0,0,.9)" }}>
      <Scratches seed={7} />
      <div style={{ position: "absolute", left: 0, right: 0, top: roll, height: 26, background: "linear-gradient(180deg, transparent, rgba(190,220,180,.10), transparent)" }} />
      <div style={{ position: "absolute", inset: 0, backgroundImage: "repeating-linear-gradient(0deg, rgba(255,255,255,.04) 0 2px, transparent 2px 5px)" }} />
      <div style={{ position: "absolute", inset: "14px 22px", display: "flex", flexDirection: "column", justifyContent: "space-between", fontFamily: ELITE, color: "#c9d8c2" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30 }}>
          <span><span style={{ color: RED }}>●</span> REC</span>
          <span>CAM 07 · AISLE L</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, opacity: 0.85 }}>
          <span>NIGHT SHIFT</span>
          <span>01:38:{String(secs).padStart(2, "0")} AM</span>
        </div>
      </div>
    </div>
  );
};

// ---------- frame dressing ----------
const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const seed = Math.floor(frame / 3) % 10;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: 0.09, mixBlendMode: "overlay" }}>
      <svg width="1080" height="1920">
        <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} /></filter>
        <rect width="1080" height="1920" filter={`url(#g${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

const Logo: React.FC = () => (
  <Img src={staticFile("reddoor/logo.png")} style={{ position: "absolute", top: 64, left: (1080 - 400) / 2, width: 400, maskImage: "radial-gradient(ellipse 60% 62% at 50% 50%, #000 62%, transparent 100%)", WebkitMaskImage: "radial-gradient(ellipse 60% 62% at 50% 50%, #000 62%, transparent 100%)" }} />
);

const ScarePulse: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const a = interpolate(t, [T.hid, T.hid + 0.08, T.hid + 1.2], [0, 0.75, 0], clamp);
  return <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 70% 60% at 50% 45%, transparent 35%, rgba(150,0,0,1) 100%)", opacity: a }} />;
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 30], [0, 1], { ...clamp, easing: eo });
  return (
    <AbsoluteFill style={{ background: "#050101", alignItems: "center", justifyContent: "center", opacity: p }}>
      <Img src={staticFile("reddoor/logo.png")} style={{ width: 800, marginTop: 120, transform: `scale(${0.97 + 0.03 * p})` }} />
      <div style={{ fontFamily: ELITE, fontSize: 52, color: BONE, marginTop: 36, letterSpacing: 4 }}>
        BUONG KWENTO: <span style={{ color: RED }}>EP. 109</span>
      </div>
      <div style={{ fontFamily: ELITE, fontSize: 30, color: "rgba(236,229,213,.65)", marginTop: 16, letterSpacing: 2 }}>The Red Door Podcast PH · YouTube</div>
    </AbsoluteFill>
  );
};

// ---------- sound ----------
const sfx = (p: string) => staticFile(`sfx/${p}.wav`);
const Sfx: React.FC<{ at: number; src: string; vol: number }> = ({ at, src, vol }) => (
  <Sequence from={Math.max(0, f(at))}><Audio src={sfx(src)} volume={vol} /></Sequence>
);

export const RedDoorWarehouse: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const bgPulse = 0.42 + 0.08 * Math.sin(t * 0.8);
  const bigs = allWords.filter((w) => w.big);
  return (
    <AbsoluteFill style={{ background: "#050101" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 55% at 50% 45%, rgba(110,4,4,${bgPulse}) 0%, rgba(35,0,0,.6) 45%, #030101 100%)` }} />
      <Logo />
      {data.segs.map((s, i) => (
        <Sequence key={i} from={f(s.at)} durationInFrames={f(s.to - s.from) + (i === data.segs.length - 1 ? 1 : 0)}>
          <Segment i={i} />
        </Sequence>
      ))}
      <Captions />
      <GlitchIn at={T.aisle - 0.05} dur={2.4} top={1400}><AisleSign /></GlitchIn>
      <GlitchIn at={T.zoom - 0.15} dur={3.4} top={1460}><CctvCard /></GlitchIn>
      <ScarePulse />
      <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 75% 60% at 50% 48%, transparent 55%, rgba(0,0,0,.78) 100%)" }} />
      <Grain />
      <Sequence from={f(TALK)}><EndCard /></Sequence>
      <Hook />

      <Audio src={staticFile(MUSIC)} volume={(fr) => {
        const s = fr / fps;
        const inn = interpolate(s, [0, 2.5], [0.15, 1], clamp);
        if (s < T.face) return 0.45 * inn * interpolate(s, [T.face - 0.35, T.face], [1, 0], clamp);
        if (s < T.hid + 0.6) return 0;
        return interpolate(s, [T.hid + 0.6, T.hid + 1.8], [0, 0.32], clamp);
      }} />
      <Sfx at={0} src="premium-sfx/06-bass-hit" vol={0.4} />
      <Sfx at={T.aisle - 0.1} src="cine-sfx/03-distorting-glitch" vol={0.3} />
      {bigs.map((w, k) => <Sfx key={k} at={w.s - 0.05} src={w.w.startsWith("nagtatago") ? "cine-sfx/02-cine-strike" : w.w.startsWith("binabali") ? "cine-sfx/04-basscrack" : "trending-sfx/06-deep-whoosh"} vol={w.w.startsWith("nagtatago") ? 0.6 : 0.4} />)}
      <Sfx at={T.zoom - 0.2} src="cine-sfx/03-distorting-glitch" vol={0.25} />
      <Sfx at={TALK} src="premium-sfx/06-bass-hit" vol={0.4} />
    </AbsoluteFill>
  );
};

export const RedDoorWarehouseComposition: React.FC = () => (
  <Composition id="RedDoorWarehouse" component={RedDoorWarehouse} durationInFrames={RED_DOOR_WAREHOUSE_FRAMES} fps={FPS} width={1080} height={1920} />
);
