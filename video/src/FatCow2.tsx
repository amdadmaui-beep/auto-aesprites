// Fat Cow Skincare trial edit v2: "Your Skin Needs Fat" (9:16, 60 fps).
// House style from their reels (fast cuts, lowercase 1-3 word captions) made premium:
// buttery per-word caption motion, serif-italic key words, zoom/whip/dive/iris transitions,
// a macro "inside the skin" scene and a typographic "oil" wipe.
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Captions } from "./fatcow2/Captions";
import { SkinMacro } from "./fatcow2/SkinMacro";
import { OilCard } from "./fatcow2/OilCard";
import { TR, Transitioned, TType } from "./fatcow2/Transition";
import { BUTTER, CREAM, FPS, f, sans, serif } from "./fatcow2/theme";

const END = 40.3;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const eo = Easing.bezier(0.16, 1, 0.3, 1);

type Item = { id: string; from: number; to: number; tin: TType; kind: "video" | "macro" | "balm" | "oil"; src?: string; zoom?: number; origin?: string };
const v = (id: string, src: string, from: number, to: number, tin: TType, zoom = 1, origin = "50% 50%"): Item => ({ id, from, to, tin, kind: "video", src, zoom, origin });

const ITEMS: Item[] = [
  v("a", "shots2/h1_jar", 0, 0.8, "cut", 1.15, "30% 80%"),
  v("b", "shots2/h2_slab", 0.8, 1.56, "zoom", 1.05),
  v("c", "shots2/h3_look", 1.56, 3.5, "whip", 1.08, "40% 40%"),
  v("d", "shots2/h4_arm", 3.5, 4.6, "zoom"),
  { id: "oil", from: 4.6, to: 6.6, tin: "zoom", kind: "oil" },
  { id: "m1", from: 6.6, to: 19.51, tin: "dive", kind: "macro" },
  v("e", "shots2/t1_block", 19.51, 20.3, "iris"),
  v("f", "shots2/t2_slab", 20.3, 21.3, "whip", 1.05),
  v("g", "shots2/t3_melt", 21.3, 22.2, "zoom"),
  v("h", "shots2/t4_box", 22.2, 23.7, "whip", 1.1, "45% 45%"),
  v("i", "shots2/t5_face", 23.7, 25.68, "zoom", 1.05, "45% 40%"),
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

const Footage: React.FC<{ src: string; zoom: number; origin: string; dur: number }> = ({ src, zoom, origin, dur }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, dur + TR], [1, 1.05]); // slow push on every shot
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0806", overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(`fatcow/${src}.mp4`)} muted
        style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom * drift})`, transformOrigin: origin }} />
      {/* soft top/bottom shade so captions sit cleanly, like a graded reel */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.18) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,.28) 100%)" }} />
      {/* soft shade where the captions sit (centre), so light footage never swallows them */}
      <AbsoluteFill style={{ background: "radial-gradient(70% 9% at 50% 56%, rgba(0,0,0,.32) 0%, rgba(0,0,0,0) 100%)" }} />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const p = (a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: eo });
  const shade = p(0, 0.6);
  const l1 = p(0.05, 0.6), l2 = p(0.25, 0.85), l3 = p(0.6, 1.1);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(14,8,6,${0.25 * shade}) 0%, rgba(14,8,6,${0.78 * shade}) 70%)`, justifyContent: "center", alignItems: "center" }}>
      <div style={{ textAlign: "center", transform: "translateY(-80px)" }}>
        <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 92, letterSpacing: -2, color: CREAM, lineHeight: 1, opacity: l1, filter: `blur(${(1 - l1) * 12}px)`, transform: `translateY(${(1 - l1) * 30}px)` }}>your skin</div>
        <div style={{ fontFamily: serif, fontStyle: "italic", fontSize: 230, letterSpacing: -4, color: BUTTER, lineHeight: 0.95, opacity: l2, filter: `blur(${(1 - l2) * 16}px)`, transform: `translateY(${(1 - l2) * 40}px)`, textShadow: "0 12px 50px rgba(0,0,0,.45)" }}>needs fat.</div>
        <div style={{ marginTop: 46, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, opacity: l3 }}>
          <div style={{ height: 2, width: 90 * l3, background: CREAM, opacity: 0.6 }} />
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 30, letterSpacing: 9, color: CREAM }}>FAT COW SKINCARE</div>
          <div style={{ height: 2, width: 90 * l3, background: CREAM, opacity: 0.6 }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// caption position: centred on footage (house style), lower on the designed scenes
const inScene = (t: number) => (t >= 4.6 && t < 19.51) || (t >= 28.2 && t < 30.93);
const lift = (t: number) => (inScene(t) ? 470 : 0);
const hidden = (t: number) => (t >= 10.55 && t < 11.18) || (t >= 17.66 && t < 19.51) || t >= 39.0;

// sound: quiet whooshes on transitions, a few hits on the story beats
const SFX: [string, number, number][] = [
  ["sfx/premium-sfx/03-depth-whoosh-hit.wav", 0.72, 0.28],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 1.45, 0.12],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 4.5, 0.14],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 5.9, 0.18],
  ["sfx/premium-sfx/03-depth-whoosh-hit.wav", 6.45, 0.22],
  ["sfx/typography-sfx/02-pop.wav", 7.0, 0.16],
  ["sfx/typography-sfx/02-pop.wav", 8.9, 0.16],
  ["sfx/typography-sfx/02-pop.wav", 12.4, 0.14],
  ["sfx/cine-sfx/04-basscrack.wav", 15.3, 0.26],
  ["sfx/typography-sfx/02-pop.wav", 17.72, 0.22],
  ["sfx/typography-sfx/02-pop.wav", 18.38, 0.22],
  ["sfx/typography-sfx/02-pop.wav", 18.94, 0.22],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 19.4, 0.16],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 28.05, 0.2],
  ["sfx/trending-sfx/06-deep-whoosh.wav", 30.85, 0.12],
  ["sfx/premium-sfx/03-depth-whoosh-hit.wav", 38.95, 0.2],
];

export const FatCow2: React.FC = () => {
  const musicVol = (fr: number) => interpolate(fr,
    [0, 12, f(30.9), f(31.2), f(34.0), f(34.4), f(38.9), f(39.4), f(END) - 30, f(END)],
    [0, 0.11, 0.11, 0.055, 0.055, 0.11, 0.11, 0.3, 0.3, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E0806" }}>
      {ITEMS.map((it, k) => {
        const next = ITEMS[k + 1];
        const tout: TType = next ? next.tin : "cut";
        const startF = f(it.from) - TR / 2;
        const dur = f(it.to) - f(it.from);
        const lead = TR / 2;
        return (
          <Sequence key={it.id} from={startF} durationInFrames={dur + TR}>
            <Transitioned id={it.id} dur={dur} tin={it.from === 0 ? "cut" : it.tin} tout={tout} origin={it.kind === "video" ? it.origin : "50% 45%"}>
              {it.kind === "video" && <Footage src={it.src!} zoom={it.zoom!} origin={it.origin!} dur={dur} />}
              {it.kind === "macro" && <SkinMacro mode="story" t0={it.from - lead / FPS} dur={(dur + TR) / FPS} />}
              {it.kind === "balm" && <SkinMacro mode="balm" t0={it.from - lead / FPS} dur={(dur + TR) / FPS} />}
              {it.kind === "oil" && <OilCard t0={it.from - lead / FPS} />}
            </Transitioned>
          </Sequence>
        );
      })}

      <Captions lift={lift} hidden={hidden} />
      <Sequence from={f(39.0)}><EndCard /></Sequence>

      <Audio src={staticFile("fatcow/vo/vo_clean.wav")} />
      <Audio src={staticFile("fatcow/music/mk-1038.mp3")} volume={musicVol} />
      {SFX.map(([file, t, vol], i) => (
        <Sequence key={i} from={f(t)} durationInFrames={f(2)}><Audio src={staticFile(file)} volume={vol} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const FatCow2Composition: React.FC = () => (
  <Composition id="FatCow2" component={FatCow2} durationInFrames={f(END)} fps={FPS} width={1080} height={1920} />
);
