// Davidsyn sample v3: "My Dad Just Passed" (special "Who Is This Davidsyn"), 9:16 at 60 fps.
// Tyrrell/Jackie mix, after the user's notes on v2: captions centred with no side bar, small story
// cards that sit low (between his chest and the captions, never over his face) and stay only as long
// as the line needs them, calm ease-in/ease-out motion (no bouncy overshoot), a smoother hook.
// Every timing is in seconds (s()), so the 60 fps render plays at the right speed.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Freeze,
  Html5Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import data from "./davidsyn/passed.json";

const { fontFamily: BEBAS } = loadBebas();
const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "800"], subsets: ["latin"] });

type Line = { kind: "small" | "big" | "lime" | "punch"; text: string; t: number };
type Cap = { t0: number; t1: number; lines: Line[]; text: string };

const FPS = 60;
const f = (sec: number) => Math.round(sec * FPS);
const ACCENT = "#FF8A2B"; // orange: pops on the blue curtain
const HOOK_END = 3.1;
const HERO_T = 63.29; // "We die."
const END = 66.9; // end card after the laugh on "We die."
const AUDIO_OUT = 67.08;
const DURATION = f(END + 2.6);
const INK = "#0B0B0A";
const OFF = "#F7F5F0";
const GREY = "#8a857c";
const SHADOW = "0 3px 8px rgba(0,0,0,0.5), 0 8px 28px rgba(0,0,0,0.45)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE_OUT = { ...clamp, easing: Easing.out(Easing.cubic) };
const EASE_EXPO = { ...clamp, easing: Easing.out(Easing.exp) };
const EASE_IN = { ...clamp, easing: Easing.in(Easing.cubic) };
// The last caption ("WE DIE.") is replaced by the hero words around him.
const CAPTIONS = (data.captions as Cap[]).filter((c) => c.t0 < HERO_T - 0.01);

// Seconds since a moment, for this frame.
const useT = () => useCurrentFrame() / FPS;
const prog = (t: number, a: number, dur: number, opts = EASE_OUT) => interpolate(t, [a, a + dur], [0, 1], opts);

// ---------- Hook: kicker eases its letter spacing in, then each word rises out of a mask
// (staggered), the accent line gets an underline; all leave by sliding up together.
const HookWord: React.FC<{ text: string; at: number; size: number; color: string }> = ({ text, at, size, color }) => {
  const t = useT();
  const k = prog(t, at, 0.55, EASE_EXPO);
  return (
    <span style={{ display: "inline-block", overflow: "hidden", verticalAlign: "top", paddingBottom: 6, margin: `0 ${Math.round(size * 0.1)}px 0 ${Math.round(size * 0.07)}px` }}>
      <span style={{ display: "inline-block", fontFamily: BEBAS, fontSize: size, lineHeight: `${Math.round(size * 0.95)}px`, color, textShadow: SHADOW,
        transform: `translateY(${(1 - k) * 105}%)`, opacity: Math.min(1, k * 2) }}>{text}</span>
    </span>
  );
};
const Hook: React.FC = () => {
  const t = useT();
  if (t >= HOOK_END) return null;
  const leave = prog(t, HOOK_END - 0.35, 0.35, EASE_IN);
  const kick = prog(t, 0.05, 0.7, EASE_EXPO);
  const under = prog(t, 0.95, 0.5, EASE_EXPO);
  const l1 = ["SHE", "SAID", "HER", "DAD"];
  const l2 = ["JUST", "PASSED."];
  // Old (Tyrrell) corner style: his name small in the top-left corner, the title left-aligned under it.
  return (
    <div style={{ position: "absolute", top: 86, left: 58, display: "flex", flexDirection: "column", alignItems: "flex-start",
      opacity: 1 - leave, transform: `translateY(${-30 * leave}px)`, filter: `blur(${6 * leave}px)` }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 14 - 7 * kick, color: OFF, opacity: kick * 0.9, marginBottom: 18 }}>
        DAVIDSYN
      </div>
      <div style={{ marginLeft: -10 }}>{l1.map((w, i) => <HookWord key={w} text={w} at={0.2 + i * 0.07} size={104} color={OFF} />)}</div>
      <div style={{ position: "relative", marginLeft: -10 }}>
        {l2.map((w, i) => <HookWord key={w} text={w} at={0.55 + i * 0.1} size={150} color={ACCENT} />)}
        <div style={{ position: "absolute", left: 12, right: 14, bottom: 8, height: 8, borderRadius: 4, background: ACCENT, transformOrigin: "left", transform: `scaleX(${under})` }} />
      </div>
    </div>
  );
};

// ---------- Captions: centred, no bar. Each line lands when its first word is said (never early):
// a quick fade + small rise + de-blur; key lines get an underline that draws from the centre.
const BEBAS_EM = 0.4; // Bebas caps run about 0.4 em per character
const MAX_W = 960;
const CapLine: React.FC<{ line: Line }> = ({ line }) => {
  const t = useT();
  const k = prog(t, line.t, 0.22);
  const fit = (base: number) => Math.min(base, Math.floor(MAX_W / (BEBAS_EM * line.text.length)));
  const base: React.CSSProperties = { fontFamily: BEBAS, whiteSpace: "nowrap", opacity: k, filter: `blur(${(1 - k) * 6}px)`, transform: `translateY(${(1 - k) * 14}px)`, textShadow: SHADOW };
  if (line.kind === "small") {
    const sz = fit(68);
    return <div style={{ ...base, fontSize: sz, lineHeight: `${Math.round(sz * 1.02)}px`, color: OFF, letterSpacing: 1 }}>{line.text}</div>;
  }
  if (line.kind === "punch") {
    const sz = fit(140);
    const p = prog(t, line.t, 0.28, EASE_EXPO);
    return (
      <div style={{ ...base, textShadow: "none", fontSize: sz, lineHeight: `${sz}px`, margin: "8px 0", padding: "8px 22px 0", color: INK, background: ACCENT,
        transform: `scale(${1.12 - 0.12 * p})`, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>{line.text}</div>
    );
  }
  const isKey = line.kind === "lime";
  const sz = fit(isKey ? 124 : 114);
  const under = prog(t, line.t + 0.1, 0.35, EASE_EXPO);
  return (
    <div style={{ ...base, position: "relative", fontSize: sz, lineHeight: `${Math.round(sz * 0.98)}px`, color: isKey ? ACCENT : OFF, paddingBottom: isKey ? 10 : 0 }}>
      {line.text}
      {isKey && <div style={{ position: "absolute", left: 2, right: 4, bottom: 4, height: 6, borderRadius: 3, background: ACCENT, transform: `scaleX(${under})` }} />}
    </div>
  );
};

const CAP_TOP = 1090; // lower chest
const Caption: React.FC<{ cap: Cap }> = ({ cap }) => {
  const t = useT();
  if (t < cap.t0 || t >= cap.t1) return null;
  const out = interpolate(t, [cap.t1 - 0.12, cap.t1], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: CAP_TOP, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", opacity: out }}>
      {cap.lines.map((l, i) => <CapLine key={i} line={l} />)}
    </div>
  );
};

// ---------- Story cards: small white cards, centred, bottom edge just above the captions
// (y 1055), so they sit on his chest, never on his face. Calm in (0.3 s ease) and out (0.2 s).
const CARD_BOTTOM = 1920 - 1055; // cards end just above the captions
const Card: React.FC<{ a: number; b: number; children: React.ReactNode; w?: number; tilt?: number }> = ({ a, b, children, w = 470, tilt = -1.5 }) => {
  const t = useT();
  if (t < a || t >= b) return null;
  const inn = prog(t, a, 0.3, EASE_EXPO);
  const out = prog(t, b - 0.2, 0.2, EASE_IN);
  return (
    <div style={{ position: "absolute", bottom: CARD_BOTTOM, left: (1080 - w) / 2, width: w, opacity: inn * (1 - out),
      transform: `translateY(${(1 - inn) * 26 - out * 10}px) scale(${0.95 + 0.05 * inn}) rotate(${tilt}deg)` }}>
      <div style={{ background: "#FFFFFF", borderRadius: 22, padding: "18px 22px", boxShadow: "0 14px 40px rgba(0,0,0,0.4)", fontFamily: INTER, color: INK }}>{children}</div>
    </div>
  );
};

// 1. "A friend of mine called me" -> incoming call (2 s).
const CallCard: React.FC = () => {
  const t = useT();
  const ring = Math.sin(t * 22) * 7 * interpolate(t, [5.6, 6.6], [1, 0.3], clamp);
  return (
    <Card a={5.55} b={7.6} w={430}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ width: 64, height: 64, borderRadius: 32, background: "#E8E4DC", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 28, color: GREY }}>W</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: 2.5, color: GREY }}>INCOMING CALL</div>
          <div style={{ fontSize: 30, fontWeight: 800, lineHeight: "36px" }}>White girl</div>
        </div>
        <div style={{ width: 60, height: 60, borderRadius: 30, background: "#2BD45A", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${ring}deg)` }}>
          <svg width="30" height="30" viewBox="0 0 24 24"><path d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" fill="#fff" /></svg>
        </div>
      </div>
    </Card>
  );
};

// 2. During the laugh after "WOW": what "passed" means where (2.4 s).
const DictCard: React.FC = () => {
  const t = useT();
  const row2 = prog(t, 13.2, 0.3);
  return (
    <Card a={12.45} b={14.9} w={470} tilt={1.5}>
      <div style={{ fontFamily: BEBAS, fontSize: 58, lineHeight: "56px" }}>PASSED <span style={{ fontFamily: INTER, fontSize: 20, fontWeight: 600, color: GREY }}>/pæst/ verb</span></div>
      <div style={{ height: 2, background: INK, opacity: 0.12, margin: "8px 0 10px" }} />
      <div style={{ fontSize: 28, fontWeight: 600, lineHeight: "40px" }}><b>Canada:</b> died</div>
      <div style={{ fontSize: 28, fontWeight: 600, lineHeight: "40px", opacity: row2, transform: `translateX(${(1 - row2) * 12}px)` }}><b>Lagos:</b> <span style={{ background: ACCENT, padding: "0 7px", borderRadius: 5 }}>finally did well</span></div>
    </Card>
  );
};

// 3. "Congratulations now": a short confetti burst around the punch box (0.9 s).
const Confetti: React.FC<{ at: number; y: number }> = ({ at, y }) => {
  const t = useT() - at;
  if (t < 0 || t > 0.9) return null;
  const k = interpolate(t, [0, 0.45], [0, 1], EASE_EXPO);
  const o = interpolate(t, [0.5, 0.9], [1, 0], clamp);
  return (
    <svg width="1080" height="700" style={{ position: "absolute", left: 0, top: y - 350, opacity: o }}>
      {Array.from({ length: 18 }).map((_, i) => {
        const ang = (i / 18) * Math.PI * 2 + (i % 3) * 0.2;
        const r = (200 + (i % 5) * 40) * k;
        const x = 540 + Math.cos(ang) * r * 1.3, yy = 350 + Math.sin(ang) * r * 0.7 + t * t * 120;
        return i % 2 ? <rect key={i} x={x} y={yy} width={18} height={8} rx={3} fill={i % 4 === 1 ? OFF : ACCENT} transform={`rotate(${i * 37 + t * 300} ${x} ${yy})`} />
          : <circle key={i} cx={x} cy={yy} r={6} fill={ACCENT} />;
      })}
    </svg>
  );
};

// 4. "Failed at his job, his marriage, driving test many times" -> Dad's report card ticking F's,
//    then "He finally PASSED something" stamps it (5.8 s, driven by the words).
const ReportCard: React.FC = () => {
  const t = useT();
  const rows: [string, number, string][] = [["Life", 31.69, "F"], ["Job", 32.3, "F"], ["Marriage", 33.3, "F"], ["Driving", 34.0, "F F F"]];
  const st = prog(t, 35.79, 0.3, EASE_EXPO);
  return (
    <Card a={31.69} b={37.5} w={440}>
      <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 4, color: GREY }}>DAD'S REPORT CARD</div>
      <div style={{ height: 2, background: INK, opacity: 0.12, margin: "8px 0 4px" }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 26 }}>
        {rows.map(([k, at, g]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 25, fontWeight: 600, lineHeight: "40px", opacity: prog(t, at, 0.2) }}>
            <span>{k}</span><span style={{ fontFamily: BEBAS, fontSize: 34, color: "#E5372B" }}>{g}</span>
          </div>
        ))}
      </div>
      {t >= 35.79 && (
        <div style={{ position: "absolute", left: 120, top: 38, transform: `rotate(-10deg) scale(${1.5 - 0.5 * st})`, opacity: st,
          border: `6px solid ${ACCENT}`, borderRadius: 12, padding: "4px 14px 0", fontFamily: BEBAS, fontSize: 64, lineHeight: "64px", color: ACCENT, background: "rgba(255,255,255,0.9)" }}>PASSED ✓</div>
      )}
    </Card>
  );
};

// 5. "That's when it clicked": a small bulb that switches on (1.4 s).
const Bulb: React.FC = () => {
  const t = useT();
  if (t < 43.71 || t >= 45.1) return null;
  const inn = prog(t, 43.71, 0.25, EASE_EXPO);
  const on = prog(t, 43.9, 0.12);
  const out = prog(t, 44.9, 0.2, EASE_IN);
  return (
    <svg width="150" height="180" viewBox="0 0 100 120" style={{ position: "absolute", bottom: CARD_BOTTOM, left: 465, opacity: inn * (1 - out), transform: `translateY(${(1 - inn) * 20}px)` }}>
      <circle cx="50" cy="44" r="44" fill={ACCENT} opacity={0.25 * on} />
      <path d="M 30 62 C 18 50, 22 18, 50 16 C 78 18, 82 50, 70 62 L 66 76 L 34 76 Z" fill={ACCENT} fillOpacity={on} stroke={OFF} strokeWidth={4} strokeLinejoin="round" />
      <path d="M 36 84 L 64 84 M 38 92 L 62 92 M 44 100 L 56 100" stroke={OFF} strokeWidth={4} strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI + (i * Math.PI) / 4; return <path key={i} opacity={on} d={`M ${50 + Math.cos(a) * 52} ${44 + Math.sin(a) * 52} L ${50 + Math.cos(a) * 62} ${44 + Math.sin(a) * 62}`} stroke={ACCENT} strokeWidth={4} strokeLinecap="round" />; })}
    </svg>
  );
};

// 6. "White people pass" / "black people don't pass": a small two-column scoreboard, shown twice,
//    only while each verdict is said (not through the whole laugh).
const Scoreboard: React.FC<{ a: number; b: number; showBlack: boolean }> = ({ a, b, showBlack }) => {
  const t = useT();
  const verdict = (text: string, at: number, hot: boolean) => {
    const k = prog(t, at, 0.25, EASE_EXPO);
    return t >= at ? <div style={{ fontFamily: BEBAS, fontSize: 56, lineHeight: "56px", padding: "5px 12px 0", borderRadius: 8, color: hot ? INK : OFF, background: hot ? ACCENT : INK, opacity: k, transform: `scale(${1.15 - 0.15 * k})` }}>{text}</div> : null;
  };
  const col = (title: string, v: React.ReactNode) => (
    <div style={{ flex: 1, textAlign: "center" }}>
      <div style={{ fontWeight: 800, fontSize: 17, letterSpacing: 3, color: GREY }}>{title}</div>
      <div style={{ height: 68, display: "flex", alignItems: "center", justifyContent: "center" }}>{v}</div>
    </div>
  );
  return (
    <Card a={a} b={b} w={520} tilt={0}>
      <div style={{ display: "flex", gap: 12 }}>
        {col("WHITE PEOPLE", verdict("PASS", 51.05, false))}
        <div style={{ width: 2, background: INK, opacity: 0.12 }} />
        {col("BLACK PEOPLE", showBlack ? verdict("DON'T PASS", 61.19, true) : <div style={{ fontFamily: BEBAS, fontSize: 56, color: "#d6d2ca" }}>?</div>)}
      </div>
    </Card>
  );
};

// 7. Hero: "WE" left of him, "DIE." right of him on the wide shot (his cutout stays on top).
const MATTE_FROM = 62.9;
const HeroWords: React.FC = () => {
  const t = useT();
  if (t < HERO_T || t >= END) return null;
  const fade = interpolate(t, [END - 0.2, END], [1, 0], clamp);
  const drift = interpolate(t, [HERO_T, END], [0, 1], clamp);
  // He stands at about x 320-725 in this crop.
  const word = (text: string, style: React.CSSProperties, at: number) => {
    const k = prog(t, at, 0.4, EASE_EXPO);
    return (
      <div style={{ position: "absolute", top: 450, fontFamily: BEBAS, fontSize: 280, lineHeight: "280px", letterSpacing: 4, whiteSpace: "nowrap", color: ACCENT,
        opacity: k, filter: `blur(${(1 - k) * 16}px)`, transform: `scale(${1.1 - 0.1 * k + 0.04 * drift})`, textShadow: "0 12px 40px rgba(0,0,0,0.35)", ...style }}>{text}</div>
    );
  };
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      {word("WE", { right: 1080 - 305, transformOrigin: "right center" }, HERO_T)}
      {word("DIE.", { left: 718, transformOrigin: "left center" }, 63.77)}
    </AbsoluteFill>
  );
};
const HeroMatte: React.FC = () => (
  <Sequence from={f(MATTE_FROM)} durationInFrames={f(END) - f(MATTE_FROM)} layout="none">
    <AbsoluteFill><OffthreadVideo src={staticFile("davidsyn/wedie_matte.webm")} transparent muted /></AbsoluteFill>
  </Sequence>
);

// ---------- End card: the shot keeps a slow push-in, dimmed, and a dictionary card for DAVIDSYN
// (same look as the "PASSED" card) eases up with his handle and a FOLLOW button.
const EndCard: React.FC = () => {
  const t = useT();
  if (t < END) return null;
  const inn = prog(t, END + 0.05, 0.5, EASE_EXPO);
  const l2 = prog(t, END + 0.45, 0.3);
  const btn = prog(t, END + 0.7, 0.35, EASE_EXPO);
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
      <div style={{ width: 860, marginTop: 160, opacity: inn, transform: `translateY(${(1 - inn) * 50}px) scale(${0.96 + 0.04 * inn}) rotate(-1.5deg)` }}>
        <div style={{ background: "#FFFFFF", borderRadius: 30, padding: "34px 40px 36px", boxShadow: "0 24px 70px rgba(0,0,0,0.55)", fontFamily: INTER, color: INK }}>
          <div style={{ fontFamily: BEBAS, fontSize: 120, lineHeight: "112px" }}>DAVIDSYN <span style={{ fontFamily: INTER, fontSize: 30, fontWeight: 600, color: GREY }}>noun</span></div>
          <div style={{ height: 3, background: INK, opacity: 0.12, margin: "14px 0 18px" }} />
          <div style={{ fontSize: 40, fontWeight: 600, lineHeight: "56px" }}><b>1.</b> Lagos-raised comic in Canada.</div>
          <div style={{ fontSize: 40, fontWeight: 600, lineHeight: "56px", opacity: l2, transform: `translateX(${(1 - l2) * 14}px)` }}><b>2.</b> Funny in <span style={{ background: ACCENT, padding: "0 10px", borderRadius: 8 }}>both</span> meanings of English.</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 28 }}>
            <div style={{ fontFamily: BEBAS, fontSize: 64, lineHeight: "64px" }}>@IAMDAVIDSYN</div>
            <div style={{ fontFamily: BEBAS, fontSize: 52, lineHeight: "52px", padding: "14px 28px 8px", borderRadius: 40, background: ACCENT, color: INK, opacity: btn, transform: `scale(${0.85 + 0.15 * btn})` }}>FOLLOW</div>
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: 4, color: GREY, marginTop: 18 }}>FULL SPECIAL: WHO IS THIS DAVIDSYN · YOUTUBE</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(2)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

// Hand-set crops per shot, centred on his face (public/davidsyn/passed_crop_cut.json, tools/reframe_keys.py).
const SRC = "davidsyn/passed_9x16.mp4";

export const DavidsynPassed: React.FC = () => {
  const t = useT();
  const endDim = interpolate(t, [END, END + 0.35], [1, 0.55], EASE_OUT);
  const push = interpolate(t, [END, DURATION / FPS], [1, 1.07], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      <OffthreadVideo src={staticFile(SRC)} volume={(fr) => interpolate(fr, [0, 12], [0, 1], clamp) * interpolate(fr, [f(AUDIO_OUT) - 12, f(AUDIO_OUT)], [1, 0], clamp)} />
      <div style={{ position: "absolute", top: 0, width: "100%", height: 760, background: "linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0))", opacity: 1 - prog(t, HOOK_END - 0.35, 0.35) }} />
      <div style={{ position: "absolute", bottom: 0, width: "100%", height: 900, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.45))" }} />
      <HeroWords />
      <HeroMatte />
      <Sequence from={f(END)} layout="none">
        <AbsoluteFill style={{ filter: `brightness(${endDim})`, transform: `scale(${push})` }}>
          <Freeze frame={0}><OffthreadVideo src={staticFile(SRC)} muted startFrom={f(END)} /></Freeze>
        </AbsoluteFill>
      </Sequence>
      <Hook />
      <CallCard />
      <DictCard />
      <ReportCard />
      <Bulb />
      <Scoreboard a={50.07} b={53.2} showBlack={false} />
      <Scoreboard a={60.12} b={63.15} showBlack />
      <Confetti at={24.97} y={1250} />
      {CAPTIONS.map((c, i) => <Caption key={i} cap={c} />)}
      <EndCard />
      <Sfx at={0.05} file="premium-sfx/06-bass-hit.wav" volume={0.14} />
      <Sfx at={END} file="trending-sfx/06-deep-whoosh.wav" volume={0.16} />
    </AbsoluteFill>
  );
};

export const DavidsynPassedComposition: React.FC = () => (
  <Composition id="DavidsynPassed" component={DavidsynPassed} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);
