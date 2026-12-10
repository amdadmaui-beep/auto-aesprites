// Fat Cow Skincare trial edit v4 (approved storyboard, Nov 15):
//  - Fat Cow packaging cards (greige, black type, blobs, marker hand) for OIL, the symptom list and the chart
//  - the skin science split into five camera setups; a seal on "barrier"; a jolt on the crack
//  - hand-drawn loop + arrow + chip on the real ingredient label (tracked to the box)
//  - "get rid of" struck through with the same marker that crossed out OIL
//  - plain white big words; a clear ask on the end card
//  - music: "Sounds Good" (Mixkit, Stock Music Free License), ~50 satisfying SFX from the house library
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BigWord, SmallCaptions, anton } from "./fatcow2/BigCaptions";
import { SkinMacro } from "./fatcow2/SkinMacro";
import { TR, Transitioned, TType } from "./fatcow2/Transition";
import { BUTTER, CREAM, FPS, f, rand, sans } from "./fatcow2/theme";
import { ChartPack, INK, OilPack, SymptomPack, pop } from "./fatcow4/Cards";
import { LabelMarkup } from "./fatcow4/Label";

const MASKS: Record<string, { n: number; fps: number }> = {
  h3_look: { n: 80, fps: 29.97 }, t5_face: { n: 83, fps: 29.97 },
};

const END = 40.3;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);

type Item = { id: string; from: number; to: number; tin: TType; kind: "video" | "macro" | "balm" | "oil"; src?: string; zoom?: number; origin?: string; matte?: string };
const v = (id: string, src: string, from: number, to: number, tin: TType, zoom = 1, origin = "50% 50%", matte?: string): Item =>
  ({ id, from, to, tin, kind: "video", src, zoom, origin, matte });

const ITEMS: Item[] = [
  v("a", "shots2/h1_jar", 0, 0.8, "cut", 1.15, "30% 80%"),
  v("b", "shots2/h2_slab", 0.8, 1.56, "zoom", 1.05),
  v("c", "shots2/h3_look", 1.56, 3.5, "whip", 1.08, "40% 40%", "h3_look"),
  v("d", "shots2/h4_arm", 3.5, 4.6, "zoom"),
  { id: "oil", from: 4.6, to: 6.6, tin: "zoom", kind: "oil" },
  { id: "m1", from: 6.6, to: 19.51, tin: "diag", kind: "macro" },
  v("e", "shots2/t1_block", 19.51, 20.3, "iris"),
  v("f", "shots2/t2_label", 20.3, 22.2, "whip", 1, "58% 56%"),
  v("g", "shots2/t3_melt2", 22.2, 23.7, "zoom"),
  v("i", "shots2/t5_face", 23.7, 25.68, "zoom", 1.05, "45% 40%", "t5_face"),
  v("j", "shots2/t6_tiger", 25.68, 27.0, "whip"),
  v("k", "shots2/t7_sleeve", 27.0, 28.2, "zoom", 1.05, "40% 55%"),
  { id: "m2", from: 28.2, to: 30.93, tin: "dive", kind: "balm" },
  v("l", "shots/s08_pipe", 30.93, 32.2, "iris"),
  v("n", "shots/s12a_lid", 32.2, 33.3, "whip"),
  v("o", "shots/s12b_tub", 33.3, 34.13, "zoom"),
  v("p", "shots2/r1_open", 34.13, 35.3, "zoom", 1.1, "35% 65%"),
  v("q", "shots2/r2_scoop", 35.3, 36.48, "whip", 1.1, "30% 30%"),
  v("r", "shots/s14_hero", 36.48, END, "zoom", 1.35, "45% 72%"),
];
const MATTE_WINDOWS = ITEMS.filter((i) => i.matte).map((i) => [i.from, i.to] as const);
const inMatteShot = (t: number) => MATTE_WINDOWS.some(([a, b]) => t >= a && t < b);
const startOf = (it: Item) => it.from - TR / 2 / FPS; // timeline second at which a shot's Sequence (and its file) starts

// ---------- end card ----------
const END_AT = 39.0;
const Rise: React.FC<{ k: number; at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ k, at, children, style }) => {
  const p = interpolate(k, [at, at + 0.55], [0, 1], { ...clamp, easing: eo });
  return (
    <div style={{ overflow: "hidden", paddingBottom: 4, ...style }}>
      <div style={{ transform: `translateY(${(1 - p) * 105}%)` }}>{children}</div>
    </div>
  );
};
const EndBig: React.FC<{ t: number }> = ({ t }) => {
  const k = t - END_AT;
  if (k < 0) return null;
  const shade = interpolate(k, [0, 0.5], [0, 1], { ...clamp, easing: eo });
  const rule = interpolate(k, [0.55, 1.1], [0, 1], { ...clamp, easing: eo });
  const pill = interpolate(k, [0.85, 1.2], [0, 1], { ...clamp, easing: eo });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(14,8,6,${0.82 * shade}) 0%, rgba(14,8,6,${0.6 * shade}) 40%, rgba(14,8,6,0) 64%)` }} />
      <div style={{ position: "absolute", left: 96, top: 210 }}>
        <Rise k={k} at={0}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 66, letterSpacing: -1.5, color: CREAM }}>YOUR SKIN NEEDS</div></Rise>
        <Rise k={k} at={0.12} style={{ marginTop: -6 }}>
          <div style={{ fontFamily: anton, fontSize: 400, lineHeight: 0.9, color: BUTTER, letterSpacing: 2 }}>FAT.</div>
        </Rise>
        <div style={{ height: 3, width: 300 * rule, background: CREAM, opacity: 0.9, margin: "26px 0 22px" }} />
        <Rise k={k} at={0.6}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 46, letterSpacing: -0.5, color: CREAM }}>Fat Cow Skincare</div></Rise>
        <div style={{
          marginTop: 22, display: "inline-flex", alignItems: "center", gap: 16, padding: "18px 30px", borderRadius: 999, background: CREAM,
          fontFamily: pop, fontWeight: 800, fontSize: 36, color: INK, opacity: pill, transform: `translateY(${(1 - pill) * 24}px) scale(${0.9 + 0.1 * pill})`, transformOrigin: "0 50%",
          boxShadow: "0 12px 30px rgba(0,0,0,.35)",
        }}>
          Shop the balm <span style={{ fontWeight: 600, opacity: 0.75 }}>· fatcowskin.com</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Footage: React.FC<{ item: Item; dur: number; lead: number }> = ({ item, dur, lead }) => {
  const frame = useCurrentFrame();
  const t = item.from - lead / FPS + frame / FPS; // timeline seconds
  const drift = interpolate(frame, [0, dur + TR], [1, 1.05]);
  // v4.2 hook: the first frame is already moving (snap-in on Ryan + jar), and FAT lands with a camera punch + tiny shake
  const snap = item.id === "a" ? interpolate(t, [0, 0.32], [1.16, 1], { ...clamp, easing: eo }) : 1;
  const punch = item.id === "b" ? interpolate(t, [1.0, 1.08, 1.45], [0, 1, 0], { ...clamp, easing: eo }) : 0;
  const shake = item.id === "b" ? interpolate(t, [1.02, 1.06, 1.3], [0, 10, 0], clamp) : 0;
  const tf: React.CSSProperties = {
    width: "100%", height: "100%", objectFit: "cover", transformOrigin: item.origin,
    transform: `translate(${Math.sin(t * 90) * shake}px, ${Math.cos(t * 70) * shake * 0.6}px) scale(${item.zoom! * drift * snap * (1 + 0.07 * punch)})`,
  };
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0806", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(`fatcow/${item.src}.mp4`)} muted style={tf} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 62%, rgba(0,0,0,.28) 100%)" }} />
      {item.id === "f" && (
        // markup rides in the footage's own transform so it stays on the label
        <AbsoluteFill style={{ transform: tf.transform, transformOrigin: tf.transformOrigin }}>
          <LabelMarkup t={t} fileT={frame / FPS} />
        </AbsoluteFill>
      )}
      {item.id === "r" && <EndBig t={t} />}
      {item.matte && <>
        <BigWord t={t} fx />
        {(() => {
          const m = MASKS[item.matte];
          const idx = Math.min(m.n - 1, Math.floor((frame / FPS) * m.fps));
          const url = `url(${staticFile(`fatcow/masks/${item.matte}/${String(idx).padStart(4, "0")}.png`)})`;
          return <OffthreadVideo src={staticFile(`fatcow/${item.src}.mp4`)} muted
            style={{ ...tf, position: "absolute", inset: 0, WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }} />;
        })()}
      </>}
    </AbsoluteFill>
  );
};

const inScene = (t: number) => (t >= 4.6 && t < 19.51) || (t >= 28.2 && t < 30.93);
const onLabel = (t: number) => t >= 20.3 && t < 22.72;
const onCard = (t: number) => t >= 4.52 && t < 6.6; // OIL board: captions in ink
const onChart = (t: number) => t >= 29.3 && t < 30.93; // the chart carries its own headline

const Overlay: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t >= END_AT) return null;
  return (
    <>
      {!inMatteShot(t) && !onChart(t) && <BigWord t={t} fx top={inScene(t) ? 200 : onLabel(t) ? 150 : 300} />}
      {!onChart(t) && <SmallCaptions t={t} y={inScene(t) ? 1520 : onLabel(t) ? 1500 : 1010} ink={onCard(t)}
        strike={{ words: ["get", "rid", "of"], at: 33.45, dur: 0.42 }} />}
    </>
  );
};

// ---------- sound ----------
// hit = the moment the sound's peak should land; start = hit - peak offset (measured per file)
// v4.1 palette (from the user's sound-design references): creamy pops + clicky taps + glass/kalimba dings, short swishes.
// No stretchy/rubber sounds. uisfx files are CC0 (sfx/uisfx/LICENSE-AUDIO.txt).
const PEAK: Record<string, number> = {
  "mixkit-ave/soft-pop.wav": 0.09, "trending-sfx/05-sparkle.wav": 0.52,
  "typography-sfx/01-slide-up.wav": 0.48, "cine-sfx/05-ripple-texture.wav": 0.35, "cine-sfx/06-ripple-texture-2.wav": 0.22,
  "typography-sfx/04-blur-up.wav": 0.21, "premium-sfx/06-bass-hit.wav": 0.29, "saas-ui-sfx/10-zoom-3.wav": 0.23, "trending-sfx/06-deep-whoosh.wav": 0.29,
  "premium-sfx/03-depth-whoosh-hit.wav": 0.09, "saas-ui-sfx/08-click-digital-3.wav": 0.08, "cine-sfx/04-basscrack.wav": 0.09,
  "uisfx/minimal-release.mp3": 0.05, "uisfx/zen-copy.mp3": 0.05, "uisfx/minimal-swipe.mp3": 0.06, "uisfx/minimal-seek.mp3": 0.13,
  "uisfx/studio-typing.mp3": 0.01, "uisfx/organic-typing.mp3": 0.05, "uisfx/glass-badge.mp3": 0.45, "uisfx/glass-reward.mp3": 0.36,
  "uisfx/organic-purchase.mp3": 0.38, "mixkit-ave/key-hard.wav": 0.15, "mixkit-ave/key-a.wav": 0.05,
};
// creamy: soft wet pops for balm presses, rubs and scoops
const CREAM1 = "uisfx/minimal-release.mp3", CREAM2 = "uisfx/zen-copy.mp3", CREAM3 = "uisfx/minimal-swipe.mp3", POP = "mixkit-ave/soft-pop.wav";
// clicky: soft key / toggle clicks
const CLK1 = "mixkit-ave/key-hard.wav", CLK2 = "uisfx/organic-typing.mp3", CLK3 = "uisfx/studio-typing.mp3", CLK4 = "mixkit-ave/key-a.wav";
const MARK = "saas-ui-sfx/08-click-digital-3.wav", SEEK = "uisfx/minimal-seek.mp3";
const DING = "uisfx/glass-badge.mp3", DING2 = "uisfx/glass-reward.mp3", KALIMBA = "uisfx/organic-purchase.mp3";
const WH = "trending-sfx/06-deep-whoosh.wav", HIT = "premium-sfx/03-depth-whoosh-hit.wav", RIP = "cine-sfx/05-ripple-texture.wav", RIP2 = "cine-sfx/06-ripple-texture-2.wav";
const SLIDE = "typography-sfx/01-slide-up.wav", SPARK = "trending-sfx/05-sparkle.wav";

// droplet plinks: the moments drops touch the underside of the barrier in the low-angle setup (same maths as SkinMacro)
const plinks = (() => {
  const t0 = 6.6 - TR / 2 / FPS, out: number[] = [];
  const cand: number[] = [];
  for (let i = 2; i <= 6; i++) {
    const id = 400 + i * 13, per = 1.3 + rand(id + 2) * 0.7, off = rand(id + 3) * per;
    for (let k = 0; k < 12; k++) { const tt = t0 + per * (k + 0.5) - off; if (tt > 11.85 && tt < 13.0) cand.push(tt); }
  }
  cand.sort((a, b) => a - b);
  for (const c of cand) if (!out.length || c - out[out.length - 1] > 0.3) out.push(c);
  return out.slice(0, 3);
})();

// [file, hit second, volume, max length (s)]
const SFX: [string, number, number, number?][] = [
  // act 1
  // v4.2: fewer, bolder. Secondary layers cut; the big moments (FAT, OIL struck, the label, the chart dot,
  // "get rid of" struck, the end card) keep full sounds and the music ducks under them.
  [HIT, 0.81, 0.28], [CREAM1, 1.06, 0.5], [POP, 1.12, 0.38], ["premium-sfx/06-bass-hit.wav", 1.05, 0.18],
  [WH, 1.62, 0.12], ["typography-sfx/04-blur-up.wav", 2.76, 0.7], [CREAM3, 3.9, 0.28],
  [WH, 4.66, 0.14], [CREAM2, 4.86, 0.7], [SEEK, 5.0, 0.28], [MARK, 5.78, 1.0], [CLK3, 5.8, 1.0],
  // act 2
  [HIT, 6.54, 0.22], [POP, 7.1, 0.4],
  [WH, 8.95, 0.1], [CLK1, 10.68, 0.9],
  [WH, 11.45, 0.07], ...plinks.map((p, i): [string, number, number] => [i % 2 ? CREAM2 : POP, p, i % 2 ? 0.5 : 0.32]),
  [WH, 13.25, 0.07], [RIP2, 14.2, 0.14],
  ["cine-sfx/04-basscrack.wav", 15.39, 0.24],
  [CLK1, 17.74, 0.9], [CLK1, 18.4, 0.9], [CLK1, 18.96, 0.9],
  // act 3
  [WH, 19.69, 0.16], [HIT, 19.6, 0.24], [WH, 20.3, 0.12], [MARK, 20.55, 0.9], [POP, 21.18, 0.5], [DING, 21.2, 0.24],
  [WH, 22.2, 0.08], [CREAM1, 22.98, 0.5],
  [CREAM3, 24.1, 0.28],
  [WH, 25.68, 0.1], [CREAM3, 27.45, 0.3],
  [WH, 28.34, 0.2], ["saas-ui-sfx/10-zoom-3.wav", 29.98, 0.22], [POP, 30.62, 0.5], [DING2, 30.64, 0.22],
  // act 4
  [WH, 31.14, 0.12], [CLK2, 32.4, 0.95], [CLK3, 32.7, 1.0], [CLK2, 33.05, 0.95], [MARK, 33.47, 1.0],
  [CLK1, 34.3, 0.9], [CREAM2, 35.85, 0.7], [KALIMBA, 37.85, 0.28],
  [HIT, 39.19, 0.22], [DING2, 39.87, 0.32],
];

// music: "Sounds Good" (117 BPM). Offset so a bar downbeat (track 9.71 s) lands on "FAT" (1.02 s);
// the track's own quieter passage then falls under the science section.
const MUSIC_FROM = 9.706 - 1.02;

export const FatCow4: React.FC = () => {
  // duck the music ~45% under each big moment so it lands
  const duck = (fr: number) => [5.72, 20.52, 30.55, 33.42].reduce((m, s) =>
    m * interpolate(fr, [f(s) - 4, f(s), f(s + 0.45), f(s + 0.7)], [1, 0.55, 0.55, 1], clamp), 1);
  const musicVol = (fr: number) => duck(fr) * interpolate(fr,
    [0, 6, f(6.4), f(7.0), f(19.3), f(19.7), f(30.85), f(31.1), f(31.5), f(31.9), f(38.9), f(39.3), f(END) - 24, f(END)],
    [0, 0.11, 0.11, 0.075, 0.075, 0.11, 0.11, 0.05, 0.05, 0.1, 0.1, 0.3, 0.3, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0806" }}>
      {ITEMS.map((it, k) => {
        const next = ITEMS[k + 1];
        const tout: TType = next ? next.tin : "cut";
        const dur = f(it.to) - f(it.from);
        const lead = TR / 2;
        const t0 = startOf(it);
        return (
          <Sequence key={it.id} from={f(it.from) - lead} durationInFrames={dur + TR}>
            <Transitioned id={it.id} dur={dur} tin={it.from === 0 ? "cut" : it.tin} tout={tout} origin={it.kind === "video" ? it.origin : "50% 45%"}>
              {it.kind === "video" && <Footage item={it} dur={dur} lead={lead} />}
              {it.kind === "macro" && <>
                <SkinMacro mode="story" t0={t0} dur={(dur + TR) / FPS} bigText={false} v4 />
                <SymptomPack t0={t0} />
              </>}
              {it.kind === "balm" && <>
                <SkinMacro mode="balm" t0={t0} dur={(dur + TR) / FPS} bigText={false} />
                <ChartPack t0={t0} />
              </>}
              {it.kind === "oil" && <OilPack t0={t0} />}
            </Transitioned>
          </Sequence>
        );
      })}

      <Overlay />

      <Audio src={staticFile("fatcow/vo/vo_clean.wav")} />
      <Audio src={staticFile("fatcow/music/sounds_good.mp3")} startFrom={f(MUSIC_FROM)} volume={musicVol} />
      {SFX.map(([file, hit, vol, len], i) => {
        const start = Math.max(0, hit - (PEAK[file] ?? 0));
        const n = f(len ?? 2);
        return (
          <Sequence key={i} from={f(start)} durationInFrames={n}>
            <Audio src={staticFile(`sfx/${file}`)} volume={(fr) => vol * interpolate(fr, [n - 9, n], [1, 0], clamp)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const FatCow4Composition: React.FC = () => (
  <Composition id="FatCow4" component={FatCow4} durationInFrames={f(END)} fps={FPS} width={1080} height={1920} />
);
