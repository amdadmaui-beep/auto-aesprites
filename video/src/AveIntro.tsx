// AVE Studio brand intro, 9:16, ~32.6 s. Brief: a premium monochrome motion piece in the editorial style of the
// Solution Wagon reference (bright conceptual spaces, grid, metallic corners, dark logo card), our own script and art.
// Narration: Fish "Narration" voice (sign-off re-recorded so AVE is said uh-VAY). Music: "New Bass 01" by Lily J (Mixkit), drop on "It's about the hook".
// Times below are film seconds; the narration starts at VO_AT, words are from public/ave/intro/words.json.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Html5Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont } from "@remotion/google-fonts/Inter";
import { loadFont as loadSerif } from "@remotion/google-fonts/InstrumentSerif";

const { fontFamily: INTER } = loadFont("normal", { weights: ["400", "500", "600", "800", "900"], subsets: ["latin"] });
const { fontFamily: SERIF } = loadSerif("italic", { weights: ["400"], subsets: ["latin"] });

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const VO_AT = 0.3;
const v = (t: number) => t + VO_AT; // narration time -> film time
const END_T = 32.6;

const BLACK = "#080808";
const OFF = "#F4F4F0";
const LIME = "#C8FF2E";
const GRAY = "#777777";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Fish images (B&W conceptual renders), cut out onto the paper.
const IMG: Record<string, string | null> = {
  boats: "ave/intro/cut/01-boats.png",
  crt: "ave/intro/cut/02-crt.png",
  chess: "ave/intro/cut/03-chess.png",
  mic: "ave/cut/02-mic.png", // from the earlier AVE promo, same look
  reel: "ave/cut/03-reel.png",
  phone: "ave/cut/01-phone.png",
  logo: "ave/intro/logo-white-studio.png", // the real AVE Studio mark, cut from the user's file (white on transparent)
};

// Scene boundaries (film s), cut just before the line that opens each scene.
const DROP = v(18.1); // "It's about the hook": scene 6 cuts in on the music's drop
const B = [0, v(4.6), v(7.55), v(11.45), v(14.85), DROP, v(22.45), v(24.95), END_T];
// Sign-off take with the right "AVE" (uh-VAY): starts where the old take said "AV Studio"; word times inside it.
const TAG_AT = v(25.2);
const TAG = { every: 1.92, purpose: 3.1, end: 3.87 };

// ---------- design system ----------
const Paper: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: OFF,
      backgroundImage:
        "linear-gradient(rgba(8,8,8,.05) 1.5px,transparent 1.5px),linear-gradient(90deg,rgba(8,8,8,.05) 1.5px,transparent 1.5px)",
      backgroundSize: "90px 90px",
      backgroundPosition: "45px 45px",
    }}
  >
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%,transparent 50%,rgba(0,0,0,.14))" }} />
  </AbsoluteFill>
);

// Brushed-metal corner brackets (our take on the reference's metallic frame).
const METAL = "linear-gradient(135deg,#f7f7f7 0%,#9a9a9a 28%,#e9e9e9 46%,#6f6f6f 70%,#cfcfcf 100%)";
const Corners: React.FC<{ dark?: boolean }> = ({ dark }) => {
  const arm = (style: React.CSSProperties) => (
    <div style={{ position: "absolute", background: METAL, boxShadow: dark ? "none" : "0 2px 4px rgba(0,0,0,.25)", borderRadius: 2, ...style }} />
  );
  const L = 74, T = 7, I = 46;
  return (
    <AbsoluteFill style={{ opacity: dark ? 0.55 : 1 }}>
      {arm({ left: I, top: I, width: L, height: T })}
      {arm({ left: I, top: I, width: T, height: L })}
      {arm({ right: I, top: I, width: L, height: T })}
      {arm({ right: I, top: I, width: T, height: L })}
      {arm({ left: I, bottom: I, width: L, height: T })}
      {arm({ left: I, bottom: I, width: T, height: L })}
      {arm({ right: I, bottom: I, width: L, height: T })}
      {arm({ right: I, bottom: I, width: T, height: L })}
    </AbsoluteFill>
  );
};

// ---------- typography ----------
// Two voices: Inter Black for statements, Instrument Serif italic for accent words (editorial contrast).
// In a line's text, "*word" = serif accent, "_word" = lime hand-drawn underline ("*_word" = both).
// Every move uses one expo-out curve: fast start, long soft settle ("buttery").
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (fr: number, a: number, d: number) => interpolate(fr, [a, a + d], [0, 1], { ...clamp, easing: EASE });

type Anim = "rise" | "chars" | "track" | "wipe" | "slam" | "drop";

// Lime underline drawn on like a marker stroke.
const Scribble: React.FC<{ at: number }> = ({ at }) => {
  const fr = useCurrentFrame();
  const p = ease(fr, at, 16);
  return (
    <svg viewBox="0 0 120 16" preserveAspectRatio="none" style={{ position: "absolute", left: "-4%", width: "108%", bottom: "-0.06em", height: "0.24em", overflow: "visible" }}>
      <path d="M3 11 C 30 4, 62 13, 90 7 S 114 6, 117 8" fill="none" stroke={LIME} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={p > 0.01 ? 1 : 0} />
    </svg>
  );
};

const Line: React.FC<{
  text: string; at: number; anim?: Anim; size?: number; weight?: number; color?: string;
  stagger?: number; out?: number; dim?: number; style?: React.CSSProperties;
}> = ({ text, at, anim = "rise", size = 120, weight = 900, color = BLACK, stagger, out, dim, style }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  const step = stagger ?? (anim === "chars" ? 1.3 : 3);
  const dimP = dim === undefined ? 0 : ease(fr, dim, 14);
  let ci = 0; // running character index for "chars"
  return (
    <div
      style={{
        textAlign: "center", fontSize: size, lineHeight: 1.02, whiteSpace: "nowrap",
        transform: `scale(${1 - dimP * 0.16})`, opacity: 1 - dimP * 0.62, transformOrigin: "50% 50%",
        letterSpacing: anim === "track" ? `${interpolate(ease(fr, at, 26), [0, 1], [0.45, -0.03])}em` : undefined,
        ...style,
      }}
    >
      {words.map((raw, i) => {
        const serif = raw.includes("*");
        const mark = raw.includes("_");
        const w = raw.replace(/[*_]/g, "");
        const a = at + i * step;
        const o = out === undefined ? 0 : ease(fr, out + i * 2, 12);
        const face: React.CSSProperties = serif
          ? { fontFamily: SERIF, fontStyle: "italic", fontWeight: 400, fontSize: "1.12em", letterSpacing: "-0.01em" }
          : { fontFamily: INTER, fontWeight: weight, letterSpacing: anim === "track" ? undefined : "-0.035em" };
        let inner: React.CSSProperties = {};
        let body: React.ReactNode = w;
        if (anim === "rise") {
          const p = ease(fr, a, 22);
          inner = { transform: `translateY(${(1 - p) * 70}%) rotate(${(1 - p) * 5}deg)`, filter: `blur(${(1 - p) * 10}px)`, opacity: p };
        } else if (anim === "chars") {
          body = w.split("").map((ch) => {
            const p = ease(fr, at + ci++ * step, 20);
            return <span key={ci} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 95}%) rotate(${(1 - p) * 9}deg)`, opacity: Math.min(1, p * 1.6) }}>{ch}</span>;
          });
          ci++;
        } else if (anim === "track") {
          const p = ease(fr, a, 26);
          inner = { filter: `blur(${(1 - p) * 14}px)`, opacity: p, transform: `scale(${1.08 - 0.08 * p})` };
        } else if (anim === "wipe") {
          const p = ease(fr, a, 20);
          inner = { clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)`, transform: `translateX(${(1 - p) * -30}px)` };
        } else if (anim === "slam") {
          const s = spring({ frame: fr - a, fps, config: { damping: 13, stiffness: 210 } });
          inner = { transform: `scale(${1.7 - 0.7 * s})`, filter: `blur(${Math.max(0, 1 - s) * 16}px)`, opacity: Math.min(1, s * 1.5) };
        } else if (anim === "drop") {
          const s = spring({ frame: fr - a, fps, config: { damping: 11, stiffness: 190 } });
          inner = { transform: `translateY(${(1 - s) * -110}%)`, opacity: Math.min(1, s * 2) };
        }
        return (
          <span key={i} style={{ display: "inline-block", position: "relative", margin: "0 0.13em", overflow: anim === "chars" || anim === "rise" ? "hidden" : "visible", padding: "0.04em 0.04em 0.14em", verticalAlign: "bottom" }}>
            <span style={{ display: "inline-block", color, ...face, ...inner, transform: `${inner.transform ?? ""} translateY(${-o * 60}%)`, filter: `${inner.filter ?? ""} blur(${o * 10}px)`, opacity: (inner.opacity === undefined ? 1 : Number(inner.opacity)) * (1 - o) }}>
              {body}
            </span>
            {mark && <Scribble at={a + 10} />}
          </span>
        );
      })}
    </div>
  );
};

// Scene camera: slow push, zoom-through blur on the way out (the reference's signature transition).
const Cam: React.FC<{ len: number; children: React.ReactNode; push?: number }> = ({ len, children, push = 0.06 }) => {
  const fr = useCurrentFrame();
  const inP = interpolate(fr, [0, 9], [1, 0], { ...clamp, easing: EASE });
  const out = interpolate(fr, [len - 7, len], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const scale = 1 + (fr / len) * push + out * 0.4 - inP * 0.06;
  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, filter: `blur(${(inP + out) * 10}px)`, opacity: 1 - out * 0.6 }}>{children}</AbsoluteFill>
  );
};

// ---------- scenes (local frames) ----------
const len = (i: number) => f(B[i + 1]) - f(B[i]);
const at = (i: number, t: number) => f(t) - f(B[i]); // film time -> frame inside scene i

// B&W cut-out on the paper (keyed by tools/cutout_white.py --mode multiply): rises out of a blur,
// then keeps a slow camera drift (scale + rise) like the reference's stills.
const FEATHER = "linear-gradient(90deg,transparent 0%,#000 16%,#000 84%,transparent 100%),linear-gradient(180deg,transparent 0%,#000 30%,#000 100%)";
const Hero: React.FC<{ src: string; top: number; width: number; len: number; delay?: number; from?: number; to?: number; rot?: number; feather?: boolean }> = ({ src, top, width, len: L, delay = 2, from = 1, to = 1.08, rot = 0, feather }) => {
  const fr = useCurrentFrame();
  const s = ease(fr, delay, 30);
  const drift = interpolate(fr, [0, L], [from, to]);
  return (
    <div
      style={{
        position: "absolute", top, left: (1080 - width) / 2, width, height: width,
        opacity: s, filter: `blur(${(1 - s) * 14}px)`,
        transform: `translateY(${(1 - s) * 90 - (fr / L) * 30}px) scale(${(0.94 + 0.06 * s) * drift}) rotate(${(fr / L) * rot}deg)`,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%", height: "100%", objectFit: "contain",
          ...(feather ? { WebkitMaskImage: FEATHER, WebkitMaskComposite: "source-in", maskImage: FEATHER, maskComposite: "intersect" } : {}),
        }}
      />
    </div>
  );
};

const Type: React.FC<{ children: React.ReactNode; top?: number }> = ({ children, top = 270 }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0 }}>{children}</div>
);
const SOFT = "#5b5b57";

// 1. "If you're comparing us to other editing agencies, you're looking at the wrong category."
const S1: React.FC = () => {
  const L = len(0);
  const swap = at(0, v(3.3));
  return (
    <Cam len={L} push={0.04}>
      <Hero src={IMG.boats!} top={700} width={1020} len={L} from={1.0} to={1.12} />
      <Type>
        <Line text="*If *you're" at={at(0, v(0.0))} size={64} color={SOFT} out={swap - 8} />
        <Line text="comparing us?" at={at(0, v(0.36))} anim="chars" size={118} out={swap - 6} />
      </Type>
      <Type top={250}>
        <Line text="WRONG" at={swap} anim="track" size={150} />
        <Line text="*_category." at={swap + 5} anim="slam" size={170} />
      </Type>
    </Cam>
  );
};

// 2. "Most agencies compete on deliverables."
const S2: React.FC = () => {
  const L = len(1);
  return (
    <Cam len={L}>
      <Hero src={IMG.mic!} top={760} width={960} len={L} from={1.04} to={1.12} rot={-2} />
      <Type>
        <Line text="Most agencies compete" at={at(1, v(5.22))} size={66} weight={600} color={SOFT} />
        <Line text="*on" at={at(1, v(6.48))} anim="rise" size={96} />
        <Line text="_deliverables." at={at(1, v(6.7))} anim="slam" size={124} />
      </Type>
    </Cam>
  );
};

// 3. "More clips. Faster edits. More content." Each phrase types in letter by letter; the earlier ones fall back.
const S3_WORDS: [string, number][] = [["MORE CLIPS", 8.04], ["FASTER EDITS", 9.4], ["MORE CONTENT", 10.34]];
const S3: React.FC = () => {
  const L = len(2);
  return (
    <Cam len={L}>
      <Hero src={IMG.crt!} top={800} width={1000} len={L} from={1.0} to={1.1} />
      <Type top={250}>
        {S3_WORDS.map(([w, t], k) => (
          <Line key={w} text={w} at={at(2, v(t))} anim="chars" size={104} dim={k < 2 ? at(2, v(S3_WORDS[k + 1][1])) : undefined} />
        ))}
      </Type>
    </Cam>
  );
};

// 4. "But more content doesn't mean more attention." Strategy (the king) over volume (the pawn).
const S4: React.FC = () => {
  const fr = useCurrentFrame();
  const L = len(3);
  const tNe = at(3, v(13.28));
  const s = spring({ frame: fr - tNe, fps: FPS, config: { damping: 10, stiffness: 180 } });
  return (
    <Cam len={L} push={0.03}>
      <Hero src={IMG.chess!} top={720} width={1180} len={L} from={1.14} to={1.0} delay={0} feather />
      <Type top={240}>
        <Line text="More content" at={at(3, v(11.96))} anim="wipe" size={116} />
        <div style={{ display: "flex", justifyContent: "center", margin: "14px 0" }}>
          <div style={{ width: 118, height: 118, borderRadius: 59, background: LIME, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 900, fontSize: 92, color: BLACK, transform: `scale(${s}) rotate(${(1 - s) * -120}deg)` }}>≠</div>
        </div>
        <Line text="more *_attention." at={tNe + 4} anim="rise" size={116} />
      </Type>
    </Cam>
  );
};

// 5. "Because great editing isn't just about cutting footage." "cutting." gets cut in two.
const CutWord: React.FC<{ at: number; size: number }> = ({ at: a, size }) => {
  const fr = useCurrentFrame();
  const inP = ease(fr, a, 18);
  const cut = ease(fr, a + 12, 16);
  const slash = ease(fr, a + 9, 8);
  const word = (clip: string, dx: number, dy: number) => (
    <div style={{ position: "absolute", inset: 0, clipPath: clip, transform: `translate(${dx}px,${dy}px)` }}>
      <span style={{ fontFamily: SERIF, fontStyle: "italic", fontSize: size * 1.12, color: BLACK }}>cutting.</span>
    </div>
  );
  return (
    <div style={{ position: "relative", height: size * 1.2, width: "100%", textAlign: "center", opacity: inP, filter: `blur(${(1 - inP) * 10}px)` }}>
      {word("polygon(0 0,100% 0,100% 46%,0 58%)", -26 * cut, -6 * cut)}
      {word("polygon(0 58%,100% 46%,100% 100%,0 100%)", 26 * cut, 6 * cut)}
      <div style={{ position: "absolute", left: "16%", right: "16%", top: "52%", height: 5, background: LIME, transform: `rotate(-4deg) scaleX(${slash})`, opacity: 1 - cut * 0.6 }} />
    </div>
  );
};
const S5: React.FC = () => {
  const L = len(4);
  return (
    <Cam len={L} push={0.05}>
      <Hero src={IMG.reel!} top={780} width={980} len={L} from={1.0} to={1.1} rot={6} />
      <Type top={250}>
        <Line text="Editing isn't" at={at(4, v(15.22))} anim="chars" size={116} />
        <Line text="just" at={at(4, v(16.4))} anim="rise" size={116} />
        <CutWord at={at(4, v(16.94))} size={124} />
      </Type>
    </Cam>
  );
};

// 6. "It's about the hook, the story, and the moments people remember." Three different entrances.
const S6: React.FC = () => {
  const L = len(5);
  const tH = at(5, v(18.84)), tS = at(5, v(19.5)), tM = at(5, v(20.62));
  return (
    <Cam len={L} push={0.04}>
      <Hero src={IMG.phone!} top={840} width={880} len={L} delay={0} from={1.0} to={1.08} rot={-3} />
      <Type top={230}>
        <Line text="*the HOOK." at={tH} anim="drop" size={112} dim={tS} />
        <Line text="*the STORY." at={tS} anim="wipe" size={112} dim={tM} />
        <Line text="*the _MOMENT." at={tM} anim="slam" size={124} />
      </Type>
    </Cam>
  );
};

// 7. "We make every second count." Type-only beat: a running timecode and a timeline filling up.
const S7: React.FC = () => {
  const fr = useCurrentFrame();
  const L = len(6);
  const abs = f(B[6]) + fr;
  const tc = `00:00:${String(Math.floor(abs / FPS)).padStart(2, "0")}:${String(abs % FPS).padStart(2, "0")}`;
  const fill = interpolate(fr, [6, L - 6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ticks = 12;
  return (
    <Cam len={L} push={0.03}>
      <div style={{ position: "absolute", top: 640, width: "100%", textAlign: "center", fontFamily: INTER, fontWeight: 500, fontSize: 40, letterSpacing: 6, color: GRAY, fontVariantNumeric: "tabular-nums", opacity: ease(fr, 2, 16) }}>{tc}</div>
      <Type top={720}>
        <Line text="EVERY SECOND" at={at(6, v(23.2))} anim="chars" size={112} />
        <Line text="*_counts." at={at(6, v(23.92))} anim="slam" size={170} />
      </Type>
      <div style={{ position: "absolute", top: 1250, left: 140, right: 140, height: 80, opacity: ease(fr, 4, 16) }}>
        {Array.from({ length: ticks + 1 }).map((_, k) => (
          <div key={k} style={{ position: "absolute", left: `${(k / ticks) * 100}%`, top: k % 3 ? 26 : 12, width: 3, height: k % 3 ? 18 : 32, background: k / ticks <= fill ? BLACK : "#c9c9c3" }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 54, height: 8, borderRadius: 4, background: "#dcdcd6" }} />
        <div style={{ position: "absolute", left: 0, width: `${fill * 100}%`, top: 54, height: 8, borderRadius: 4, background: LIME }} />
        <div style={{ position: "absolute", left: `calc(${fill * 100}% - 3px)`, top: 0, width: 6, height: 76, background: BLACK }} />
      </div>
    </Cam>
  );
};

// 8. Logo card: black, the mark revealed with a lime light sweep, tagline under it.
// The sign-off is a separate take ("Uh-vay Studio. Every frame, on purpose.") placed at TAG_AT.
const S8: React.FC = () => {
  const fr = useCurrentFrame();
  const mark = ease(fr, at(7, TAG_AT) - 2, 26);
  const sweep = interpolate(fr, [at(7, TAG_AT + 0.4), at(7, TAG_AT + 1.4)], [-40, 140], clamp);
  const fadeOut = interpolate(fr, [len(7) - 10, len(7)], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: BLACK }}>
      <AbsoluteFill style={{ opacity: fadeOut }}>
        <Corners dark />
        <div style={{ position: "absolute", top: 760, width: "100%", textAlign: "center", opacity: mark, transform: `scale(${0.92 + 0.08 * mark})`, filter: `blur(${(1 - mark) * 12}px)` }}>
          <div style={{ display: "inline-block", position: "relative" }}>
            <Img src={staticFile(IMG.logo!)} style={{ width: 640 }} />
            {/* lime light sweep */}
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg,transparent ${sweep - 18}%,rgba(200,255,46,.85) ${sweep}%,transparent ${sweep + 18}%)`, mixBlendMode: "multiply" }} />
          </div>
        </div>
        <Type top={1150}>
          <Line text="Every frame, on" at={at(7, TAG_AT + TAG.every)} anim="rise" size={56} weight={500} color={OFF} />
          <Line text="*purpose." at={at(7, TAG_AT + TAG.purpose)} anim="slam" size={84} color={LIME} />
        </Type>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- sound ----------
const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at: t, file, volume }) => (
  <Sequence from={f(t)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

// Track 720's drop (source 22.90 s) lands on DROP. Low under the narration, a breakdown dip in scene 5,
// lifts on the logo once the last word is out, then resolves out.
const MUSIC_START = 22.9 - DROP;
const musicVolume = (fr: number) => {
  const t = fr / FPS;
  const dip = interpolate(t, [B[4], B[4] + 0.4, DROP - 0.15, DROP], [1, 0.45, 0.45, 1], clamp);
  const lift = interpolate(t, [TAG_AT + TAG.end, TAG_AT + TAG.end + 0.4], [1, 1.7], clamp);
  const tail = interpolate(t, [END_T - 2.4, END_T], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  return 0.26 * dip * lift * tail;
};

export const AveIntro: React.FC<{ stem?: "vo" | "bed" }> = ({ stem }) => {
  const scenes = [S1, S2, S3, S4, S5, S6, S7];
  return (
    <AbsoluteFill style={{ background: OFF }}>
      <Sequence durationInFrames={f(B[7])}>
        <Paper />
        {scenes.map((S, i) => (
          <Sequence key={i} from={f(B[i])} durationInFrames={len(i)}>
            <S />
          </Sequence>
        ))}
        <Corners />
      </Sequence>
      <Sequence from={f(B[7])}>
        <S8 />
      </Sequence>

      {stem !== "bed" && (
        <>
          <Sequence from={f(VO_AT)} durationInFrames={f(25.1)}>
            <Html5Audio src={staticFile("ave/intro/vo-narration.mp3")} />
          </Sequence>
          <Sequence from={f(TAG_AT)}>
            <Html5Audio src={staticFile("ave/intro/vo-tag-uhvay.mp3")} />
          </Sequence>
        </>
      )}
      {stem !== "vo" && <Bed />}
    </AbsoluteFill>
  );
};

// Music + SFX bed (one stem).
const Bed: React.FC = () => (
    <>
      <Html5Audio src={staticFile("ave/music/new-bass-01_lily-j_mixkit-720.mp3")} trimBefore={f(MUSIC_START)} volume={musicVolume} />

      {/* transitions */}
      {[B[1], B[2], B[3], B[4], B[6]].map((t) => (
        <Sfx key={t} at={t - 0.25} file="trending-sfx/06-deep-whoosh.wav" volume={0.07} />
      ))}
      <Sfx at={v(3.3)} file="typography-sfx/04-blur-up.wav" volume={0.22} />
      <Sfx at={v(6.7)} file="premium-sfx/06-bass-hit.wav" volume={0.22} />
      {/* scene 3: restrained mechanical ticks */}
      {S3_WORDS.map(([, t]) => (
        <Sfx key={t} at={v(t)} file="premium-sfx/05-mac-click.wav" volume={0.35} />
      ))}
      <Sfx at={v(13.28)} file="premium-sfx/06-bass-hit.wav" volume={0.3} />
      <Sfx at={DROP - 0.12} file="premium-sfx/03-depth-whoosh-hit.wav" volume={0.32} />
      {/* scene 6: magnetic connections */}
      <Sfx at={v(18.84)} file="saas-ui-sfx/06-click-digital-1.wav" volume={0.3} />
      <Sfx at={v(19.5)} file="saas-ui-sfx/07-click-digital-2.wav" volume={0.3} />
      <Sfx at={v(20.62)} file="saas-ui-sfx/08-click-digital-3.wav" volume={0.32} />
      <Sfx at={TAG_AT + 0.4} file="trending-sfx/05-sparkle.wav" volume={0.14} />
    </>
);

export const AveIntroComposition: React.FC = () => (
  <Composition id="AveIntro" component={AveIntro} defaultProps={{}} durationInFrames={f(END_T)} fps={FPS} width={1080} height={1920} />
);
