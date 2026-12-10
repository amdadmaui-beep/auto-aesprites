// AVE Studio promo v3, 9:16, ~30 s. Voiceover (Fish "Slax") drives the cut; real footage (Mixkit, free licence)
// graded black-and-white, word-timed captions with lime keywords, logo card at the end.
// Music: "New Bass 01" by Lily J (Mixkit, 126 BPM), started so its drop lands on "We build the moment".
// Voice and caption timings come from public/ave/captions.json (built from the voice's own word timings).
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Easing,
  Html5Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";
import CAP from "../public/ave/captions.json";

const { fontFamily: MONT } = loadMont("normal", { weights: ["600", "800", "900"], subsets: ["latin"] });

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const MUSIC_START = 7.665; // source bar 5: the drop (source 22.90 s) then lands on CAP.DROP
const DROP = CAP.DROP;
const END_CARD = CAP.end.A - 0.1; // logo card cuts in just before "AVE Studio" (the sign-off)
const END_T = CAP.end.last + 2.2;
const DURATION = f(END_T);

const LIME = "#C8F82C";
const INK = "#0E0E0E";
const OFF = "#F2EFE8";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type Cap = (typeof CAP.captions)[number];
const C = CAP.captions;

// ---------- footage ----------
// One shot per caption. `from` = seconds into the clip, `x` = horizontal crop position (16:9 -> 9:16).
type Shot = { file: string; from: number; x?: number; start: number; end: number; punch?: boolean; dark?: boolean };
const cut = (i: number) => C[i].t0 - 0.12; // cut a beat before the caption's first word
const SHOTS: Shot[] = [
  { file: "vlogger", from: 1, start: 0, end: cut(1) },
  { file: "cursor", from: 1, x: 85, start: cut(1), end: cut(2) }, // right side: keeps the clip's file name out of frame
  { file: "podcast2", from: 2, x: 62, start: cut(2), end: cut(3) },
  { file: "yawn", from: 2.4, x: 50, start: cut(3), end: cut(4) },
  { file: "scroll", from: 2, x: 47, start: cut(4), end: cut(5) },
  { file: "mic", from: 0, x: 35, start: cut(5), end: cut(6) },
  { file: "mic", from: 1.7, x: 35, start: cut(6), end: cut(7), dark: true }, // "dies." the empty stage, lights down
  { file: "editor", from: 3, x: 40, start: cut(7), end: C[8].t1 + 0.12 },
  // C[8].t1 .. DROP: black, music stopped, "we don't just cut." held
  { file: "applause", from: 2, start: DROP, end: cut(10), punch: true },
  { file: "scrollman", from: 1, x: 55, start: cut(10), end: cut(11) },
  { file: "vidpod", from: 1, x: 50, start: cut(11), end: cut(12) },
  { file: "clap", from: 2, x: 60, start: cut(12), end: cut(13), punch: true },
  { file: "creator", from: 1, start: cut(13), end: cut(14), punch: true },
  { file: "women", from: 2, x: 52, start: cut(14), end: cut(15), punch: true },
  { file: "grade", from: 10, x: 60, start: cut(15), end: END_CARD },
];

const Footage: React.FC<{ s: Shot }> = ({ s }) => {
  const fr = useCurrentFrame();
  const len = f(s.end) - f(s.start);
  // Every cut opens with a short punch-in out of blur, then a slow push.
  const inP = interpolate(fr, [0, 5], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const scale = 1.04 + (fr / len) * 0.06 + inP * (s.punch ? 0.22 : 0.1);
  const dim = s.dark ? interpolate(fr, [4, 18], [0.85, 0.35], clamp) : 0.85;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, filter: `grayscale(1) contrast(1.18) brightness(${dim}) blur(${inP * 8}px)` }}>
        <OffthreadVideo
          src={staticFile(`ave/stock/${s.file}.mp4`)}
          muted
          trimBefore={f(s.from)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${s.x ?? 50}% 50%` }}
        />
      </AbsoluteFill>
      {/* bottom shade so captions read on any shot */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg,rgba(0,0,0,.35) 0%,transparent 22%,transparent 50%,rgba(0,0,0,.6) 100%)" }} />
    </AbsoluteFill>
  );
};

// Lime frame flash on the drop.
const Flash: React.FC = () => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{ background: LIME, opacity: interpolate(fr, [0, 1, 5], [1, 0.9, 0], clamp) }} />;
};

const Logo: React.FC = () => (
  <div style={{ position: "absolute", top: 86, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 30, letterSpacing: 10, color: OFF }}>
    AVE <span style={{ display: "inline-block", width: 16, height: 16, borderRadius: 8, background: LIME, verticalAlign: 3, margin: "0 6px" }} /> STUDIO
  </div>
);

// ---------- captions ----------
// Each word appears as it is spoken; keywords get a lime box. A caption stays until the next one starts
// (or 0.6 s after its last word), never leaving before its last word ends.
const BIG_CAPS = new Set([6, 9, 12, 13, 14]); // "dies." "moment." "Comedy," "content," "conversation,"
const Caption: React.FC<{ c: Cap; big: boolean }> = ({ c, big }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = c.t0;
  return (
    <div style={{ position: "absolute", top: big ? 1060 : 1160, left: 70, right: 70, textAlign: "center", lineHeight: 1.12 }}>
      {c.words.map((w, k) => {
        const at = f(w.s - t0) - 1;
        const s = spring({ frame: fr - at, fps, config: { damping: 13, stiffness: 260 } });
        const box = interpolate(fr, [at + 1, at + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        return (
          <span key={k} style={{ display: "inline-block", margin: "6px 12px", opacity: s > 0.01 ? 1 : 0, transform: `translateY(${(1 - s) * 40}px) scale(${0.7 + 0.3 * s})` }}>
            <span style={{ position: "relative", display: "inline-block", padding: w.key ? "0 16px" : 0 }}>
              {w.key && <span style={{ position: "absolute", inset: "4% 0 0 0", background: LIME, borderRadius: 10, transformOrigin: "left", transform: `scaleX(${box})` }} />}
              <span
                style={{
                  position: "relative",
                  fontFamily: MONT,
                  fontWeight: 900,
                  fontSize: big ? Math.min(150, 1300 / w.w.length) : 86, // long single words shrink to fit
                  letterSpacing: -1,
                  textTransform: "uppercase",
                  color: w.key && box > 0.5 ? INK : OFF,
                  textShadow: w.key && box > 0.5 ? "none" : "0 4px 18px rgba(0,0,0,.55)",
                }}
              >
                {w.w}
              </span>
            </span>
          </span>
        );
      })}
    </div>
  );
};

const capEnd = (i: number) => Math.min(i + 1 < C.length ? C[i + 1].t0 - 0.02 : END_CARD, Math.max(C[i].t1 + 0.6, i === 8 ? DROP : 0));

// ---------- end card: letters land on the voice saying "A, V, E, Studio" ----------
const EndCard: React.FC = () => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (t: number) => f(t - END_CARD);
  const E = CAP.end;
  const letters: [string, number][] = [
    ["A", E.A], ["V", E.V], ["E", E.E], [".", E.E + 0.18],
    ...("STUDIO".split("").map((ch, i) => [ch, E.studio + i * 0.04] as [string, number])),
  ];
  const tag = interpolate(fr, [at(E.edits) - 2, at(E.edits) + 6], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <div style={{ position: "absolute", top: 820, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 132, letterSpacing: 12, color: OFF }}>
        {letters.map(([ch, t], i) => {
          const s = spring({ frame: fr - at(t), fps, config: { damping: 14, stiffness: 220 } });
          return (
            <span key={i} style={{ display: "inline-block", color: ch === "." ? LIME : OFF, opacity: s, transform: `translateY(${(1 - s) * 50}px)`, filter: `blur(${(1 - s) * 8}px)` }}>{ch}</span>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: 1010, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 52, letterSpacing: 3, color: LIME, opacity: tag, transform: `translateY(${(1 - tag) * 20}px)` }}>
        Edits that land.
      </div>
    </AbsoluteFill>
  );
};

// ---------- sound ----------
const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

// Music sits under the voice, stops dead after "we don't just cut." and comes back on the drop,
// lifts on the logo card after the last word, then fades out.
const UNDER = 0.3;
const musicVolume = (fr: number) => {
  const t = fr / FPS;
  const stop = interpolate(t, [C[8].t1 + 0.05, C[8].t1 + 0.12, DROP - 0.02, DROP], [1, 0, 0, 1], clamp);
  const lift = interpolate(t, [CAP.end.last, CAP.end.last + 0.3], [1, 1.6], clamp);
  const tail = interpolate(t, [END_T - 1.6, END_T], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  return UNDER * stop * lift * tail;
};

export const AvePromo: React.FC = () => (
  <AbsoluteFill style={{ background: INK }}>
    {SHOTS.map((s, i) => (
      <Sequence key={i} from={f(s.start)} durationInFrames={f(s.end) - f(s.start)}>
        <Footage s={s} />
      </Sequence>
    ))}
    <Sequence from={f(DROP)} durationInFrames={6}>
      <Flash />
    </Sequence>
    <Sequence durationInFrames={f(END_CARD)}>
      <Logo />
    </Sequence>
    {C.map((c, i) => (
      <Sequence key={i} from={f(c.t0) - 1} durationInFrames={f(capEnd(i)) - f(c.t0) + 1}>
        <Caption c={c} big={BIG_CAPS.has(i)} />
      </Sequence>
    ))}
    <Sequence from={f(END_CARD)}>
      <EndCard />
    </Sequence>

    {/* voice: part A up to "cut.", then the pause, then part B from "We build" on the drop */}
    <Sequence from={f(CAP.A_OFF)} durationInFrames={f(CAP.SPLIT_VO)}>
      <Html5Audio src={staticFile("ave/vo/vo-slax.mp3")} />
    </Sequence>
    <Sequence from={f(CAP.B_VO + CAP.B_OFF)}>
      <Html5Audio src={staticFile("ave/vo/vo-slax.mp3")} trimBefore={f(CAP.B_VO)} />
    </Sequence>

    <Html5Audio src={staticFile("ave/music/new-bass-01_lily-j_mixkit-720.mp3")} trimBefore={f(MUSIC_START)} volume={musicVolume} />

    <Sfx at={C[3].t0 - 0.15} file="trending-sfx/06-deep-whoosh.wav" volume={0.08} />
    <Sfx at={C[6].t0 + 0.05} file="meme-sfx/03-awkward-pause.wav" volume={0.22} />
    <Sfx at={C[8].words[3].s} file="premium-sfx/05-mac-click.wav" volume={0.45} />
    <Sfx at={DROP - 0.12} file="premium-sfx/03-depth-whoosh-hit.wav" volume={0.45} />
    {[12, 13, 14].map((i) => (
      <Sfx key={i} at={C[i].t0} file="typography-sfx/02-pop.wav" volume={0.22} />
    ))}
    <Sfx at={CAP.end.E + 0.18} file="trending-sfx/05-sparkle.wav" volume={0.16} />
  </AbsoluteFill>
);

export const AvePromoComposition: React.FC = () => (
  <Composition id="AvePromo" component={AvePromo} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
);
