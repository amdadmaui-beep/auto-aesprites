// Fat Cow Skincare trial edit v3: v2's shots, transitions and macro scenes with the new caption style
// (sentence case, FULL CAPS emphasis words as huge condensed type, sitting behind the subject where cut out).
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

// subject masks (tools/mask_frames.py): frame count + source fps per shot
const MASKS: Record<string, { n: number; fps: number }> = {
  h3_look: { n: 80, fps: 29.97 }, t5_face: { n: 83, fps: 29.97 }, t7_sleeve: { n: 59, fps: 29.97 }, s14_hero: { n: 129, fps: 30 },
};
import { BigWord, SmallCaptions, SymptomList, anton } from "./fatcow2/BigCaptions";
import { SkinMacro } from "./fatcow2/SkinMacro";
import { OilCard } from "./fatcow2/OilCard";
import { TR, Transitioned, TType } from "./fatcow2/Transition";
import { BUTTER, CREAM, FPS, f, sans } from "./fatcow2/theme";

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
  { id: "m1", from: 6.6, to: 19.51, tin: "dive", kind: "macro" },
  v("e", "shots2/t1_block", 19.51, 20.3, "iris"),
  // "made up of natural fats": the real ingredient panel (Adeps Bovis / Beef Tallow, Sweet Almond Oil)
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

const END_AT = 39.0;
// End card: left-aligned lockup over the hero jar. Type rises out of a mask (no blur, no glow);
// one accent (balm yellow) on FAT. only.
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
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(14,8,6,${0.82 * shade}) 0%, rgba(14,8,6,${0.6 * shade}) 38%, rgba(14,8,6,0) 62%)` }} />
      <div style={{ position: "absolute", left: 96, top: 210 }}>
        <Rise k={k} at={0}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 66, letterSpacing: -1.5, color: CREAM }}>YOUR SKIN NEEDS</div></Rise>
        <Rise k={k} at={0.12} style={{ marginTop: -6 }}>
          <div style={{ fontFamily: anton, fontSize: 400, lineHeight: 0.9, color: BUTTER, letterSpacing: 2 }}>FAT.</div>
        </Rise>
        <div style={{ height: 3, width: 300 * rule, background: CREAM, opacity: 0.9, margin: "26px 0 22px" }} />
        <Rise k={k} at={0.6}><div style={{ fontFamily: sans, fontWeight: 800, fontSize: 46, letterSpacing: -0.5, color: CREAM }}>Fat Cow Skincare</div></Rise>
        <Rise k={k} at={0.72}><div style={{ fontFamily: sans, fontWeight: 600, fontSize: 36, color: "rgba(245,239,227,.72)", marginTop: 6 }}>Grass-fed tallow balm  ·  fatcowskin.com</div></Rise>
      </div>
    </AbsoluteFill>
  );
};

const Footage: React.FC<{ item: Item; dur: number; lead: number }> = ({ item, dur, lead }) => {
  const frame = useCurrentFrame();
  const t = item.from - lead / FPS + frame / FPS; // timeline seconds
  const drift = interpolate(frame, [0, dur + TR], [1, 1.05]);
  const tf: React.CSSProperties = { width: "100%", height: "100%", objectFit: "cover", transform: `scale(${item.zoom! * drift})`, transformOrigin: item.origin };
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0806", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(`fatcow/${item.src}.mp4`)} muted style={tf} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 62%, rgba(0,0,0,.28) 100%)" }} />
      {item.id === "r" && <EndBig t={t} />}
      {item.matte && <>
        <BigWord t={t} />
        {(() => {
          const m = MASKS[item.matte];
          const idx = Math.min(m.n - 1, Math.floor((frame / FPS) * m.fps));
          const url = `url(${staticFile(`fatcow/masks/${item.matte}/${String(idx).padStart(4, "0")}.png`)})`;
          // the subject again, from the same video, cut out by its mask: sits on top of the big word
          return <OffthreadVideo src={staticFile(`fatcow/${item.src}.mp4`)} muted
            style={{ ...tf, position: "absolute", inset: 0, WebkitMaskImage: url, maskImage: url, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }} />;
        })()}
      </>}
    </AbsoluteFill>
  );
};

const inScene = (t: number) => (t >= 4.6 && t < 19.51) || (t >= 28.2 && t < 30.93);
// keep text off the ingredient panel (big word above it, caption below it; the caption group runs to 22.72)
const onLabel = (t: number) => t >= 20.3 && t < 22.72;

const Overlay: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t >= END_AT) return null;
  return (
    <>
      {!inMatteShot(t) && <BigWord t={t} top={inScene(t) ? 200 : onLabel(t) ? 150 : 300} />}
      <SmallCaptions t={t} y={inScene(t) ? 1520 : onLabel(t) ? 1500 : 1010} />
      <SymptomList t={t} />
    </>
  );
};

const SFX: [string, number, number][] = [
  ["sfx/premium-sfx/03-depth-whoosh-hit.wav", 0.72, 0.28],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 1.45, 0.12],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 4.5, 0.14],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 5.9, 0.18],
  ["sfx/premium-sfx/03-depth-whoosh-hit.wav", 6.45, 0.22],
  ["sfx/typography-sfx/02-pop.wav", 7.0, 0.14],
  ["sfx/typography-sfx/02-pop.wav", 8.9, 0.14],
  ["sfx/cine-sfx/04-basscrack.wav", 15.3, 0.26],
  ["sfx/typography-sfx/02-pop.wav", 17.72, 0.2],
  ["sfx/typography-sfx/02-pop.wav", 18.38, 0.2],
  ["sfx/typography-sfx/02-pop.wav", 18.94, 0.2],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 19.4, 0.16],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 28.05, 0.2],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 30.85, 0.12],
  ["sfx/premium-sfx/03-depth-whoosh-hit.wav", 39.1, 0.22],
];

export const FatCow3: React.FC = () => {
  const musicVol = (fr: number) => interpolate(fr,
    [0, 12, f(30.9), f(31.2), f(34.0), f(34.4), f(38.9), f(39.4), f(END) - 30, f(END)],
    [0, 0.09, 0.09, 0.045, 0.045, 0.09, 0.09, 0.32, 0.32, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0806" }}>
      {ITEMS.map((it, k) => {
        const next = ITEMS[k + 1];
        const tout: TType = next ? next.tin : "cut";
        const dur = f(it.to) - f(it.from);
        const lead = TR / 2;
        const t0 = it.from - lead / FPS;
        return (
          <Sequence key={it.id} from={f(it.from) - lead} durationInFrames={dur + TR}>
            <Transitioned id={it.id} dur={dur} tin={it.from === 0 ? "cut" : it.tin} tout={tout} origin={it.kind === "video" ? it.origin : "50% 45%"}>
              {it.kind === "video" && <Footage item={it} dur={dur} lead={lead} />}
              {it.kind === "macro" && <SkinMacro mode="story" t0={t0} dur={(dur + TR) / FPS} bigText={false} />}
              {it.kind === "balm" && <SkinMacro mode="balm" t0={t0} dur={(dur + TR) / FPS} bigText={false} />}
              {it.kind === "oil" && <OilCard t0={t0} display={anton} />}
            </Transitioned>
          </Sequence>
        );
      })}

      <Overlay />

      <Audio src={staticFile("fatcow/vo/vo_clean.wav")} />
      <Audio src={staticFile("fatcow/music/feeling_blue.mp3")} volume={musicVol} />
      {SFX.map(([file, t, vol], i) => (
        <Sequence key={i} from={f(t)} durationInFrames={f(2)}><Audio src={staticFile(file)} volume={vol} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const FatCow3Composition: React.FC = () => (
  <Composition id="FatCow3" component={FatCow3} durationInFrames={f(END)} fps={FPS} width={1080} height={1920} />
);
