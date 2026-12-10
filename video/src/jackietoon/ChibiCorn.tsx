// Chibi Jackie 2D test: "corn that bugs won't eat" (Video Games, audio-only album track).
// Layers from tools/chibi_prep.py: body poses + talking heads on top, lip sync from the audio level.
import React from "react";
import { AbsoluteFill, Audio, Composition, Img, interpolate, staticFile, useCurrentFrame, Easing } from "remotion";
import rigJson from "../../public/jackie/toon/chibi/layers/rig.json";
import mouthJson from "../../public/jackie/toon/audio/corn_mouth.json";

type Part = { w: number; h: number; reg: { top: number; cx: number; w?: number; headW?: number }; face?: { k: number; x: number; y: number } };
const RIG = rigJson as unknown as Record<string, Part>;
const MOUTH = (mouthJson as { mouth: number[] }).mouth;
const FPS = 30;
const DUR = 600;
const L = (n: string) => staticFile(`jackie/toon/chibi/layers/${n}.png`);

// pose changes on the joke beats (seconds)
const POSES: [number, number][] = [
  [0, 1], [2.9, 2], [4.4, 3], [6.3, 1], [8.0, 4], [10.8, 5], [11.9, 2], [15.2, 3], [17.0, 4],
];
const SURPRISE: [number, number] = [10.86, 11.8];
const SMUG_FROM = 16.95;
// stressed words (s): she dips into these
const STRESS = [1.24, 2.2, 5.88, 7.36, 9.28, 9.86, 10.36, 11.54, 12.14, 13.34, 14.52, 15.96, 16.46, 16.78];

// camera: scale around her face
const CAM: [number, number][] = [
  [0, 1.0], [10.75, 1.05], [10.95, 1.14], [11.8, 1.1], [15.2, 1.1], [15.4, 1.26], [17.6, 1.26], [19.4, 1.16], [20, 1.16],
];
const FOCUS = { x: 340, y: 860 };

const CAPS: [number, number, string, string?][] = [
  [0.2, 1.0, "BUT THERE, I MEAN,"],
  [1.0, 2.08, "I HATE IT WHEN THEY TRY"],
  [2.08, 3.24, "TO SCARE YOU INTO", "DOING STUFF"],
  [3.24, 4.42, "LIKE THERE'S, UM..."],
  [4.42, 5.26, "FIRST OF ALL,"],
  [5.26, 6.14, "I SAW ON THE NEWS"],
  [6.14, 8.06, "THAT THEY HAVE", "BIOENGINEERED CORN."],
  [8.06, 9.6, "THEY HAVE", "BIOENGINEERED CORN"],
  [9.6, 10.86, "THAT BUGS", "WILL NOT EAT."],
  [10.86, 11.88, "", "GUESS WHAT?"],
  [11.88, 13.34, "I DON'T WANT"],
  [13.34, 15.28, "CORN THAT", "BUGS WON'T EAT."],
  [15.28, 16.12, "", "WHAT THE F*CK"],
  [16.12, 18.6, "DO THE BUGS", "KNOW?"],
];

const poseAt = (t: number) => {
  let idx = 0;
  for (let i = 0; i < POSES.length; i++) if (t >= POSES[i][0]) idx = i;
  return idx;
};

const headFor = (frame: number) => {
  const t = frame / FPS;
  if (t >= SURPRISE[0] && t < SURPRISE[1]) return "head8";
  const f2 = Math.min(MOUTH.length - 1, Math.floor(frame / 2) * 2); // mouth on twos
  const m = MOUTH[f2] ?? 0;
  if (t >= SMUG_FROM && m < 0.12) return "head7";
  if (m < 0.12) {
    const blink = (t % 3.3) < 0.1 && t > 1;
    return blink ? "head6" : "head1";
  }
  if (m < 0.4) return "head2";
  if (m < 0.72) return "head5";
  return "head3";
};

const Character: React.FC<{ pose: number; head: string; frame: number; since: number }> = ({ pose, head, frame, since }) => {
  const P = RIG[`pose${pose}`];
  const H = RIG[head];
  const s = 985 / 1100; // pose layers -> screen
  // exact face transform from template matching (head1 -> this pose); other heads registered to head1
  const F = P.face as { k: number; x: number; y: number };
  const k = F.k;
  const H1 = RIG.head1;
  const headX = F.x + (H1.reg.cx - H.reg.cx) * k;
  const headY = F.y + (H1.reg.top - H.reg.top) * k;
  const left = 300 - P.reg.cx * s;
  const top = 1640 - P.h * s;
  // pop on pose change: quick squash then settle (overshoot)
  const pop = interpolate(frame - since, [0, 2, 5, 9], [0.95, 1.035, 0.99, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.quad) });
  const t = frame / FPS;
  const breathe = 1 + 0.009 * Math.sin(t * Math.PI * 2 / 2.4);
  // syllable bounce: body rises a little with the voice
  const mo = (MOUTH[frame] ?? 0) * 0.6 + (MOUTH[Math.max(0, frame - 1)] ?? 0) * 0.4;
  const bounce = 1 + 0.018 * mo;
  // nods on stressed words: quick dip forward with a spring back
  let nod = 0;
  for (const e of STRESS) {
    const d = t - e;
    if (d >= -0.05 && d < 0.6) nod += 3.2 * Math.exp(-d * 7) * Math.cos(d * 14) * (d < 0 ? 0 : 1);
  }
  const lean = pose === 3 ? 2.2 : pose === 4 ? -1.2 : 0;
  const sway = 0.8 * Math.sin(t * 1.3) + lean + nod;
  return (
    <div style={{
      position: "absolute", left, top, width: P.w * s, height: P.h * s,
      transform: `translateY(${-10 * mo}px) rotate(${sway}deg) scale(${2 - pop}, ${pop * breathe * bounce})`, transformOrigin: "50% 100%",
    }}>
      <Img src={L(`pose${pose}`)} style={{ position: "absolute", left: 0, top: 0, width: P.w * s, height: P.h * s }} />
      <Img src={L(`${head}_face`)} style={{
        position: "absolute", left: headX * s, top: headY * s, width: H.w * k * s, height: H.h * k * s,
      }} />
    </div>
  );
};

const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPS.find(([a, b]) => t >= a && t < b);
  if (!c) return null;
  const [a, , l1, l2] = c;
  const pop = interpolate(t - a, [0, 0.08, 0.16], [0.85, 1.06, 1], { extrapolateRight: "clamp" });
  const style: React.CSSProperties = {
    fontFamily: "Bebas", fontSize: 120, lineHeight: 0.95, letterSpacing: 2, textAlign: "center",
    WebkitTextStroke: "12px #1a0e0a", paintOrder: "stroke fill",
  };
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: 1640, transform: `scale(${pop})`, transformOrigin: "50% 50%" }}>
      {l1 ? <div style={{ ...style, color: "#ffffff" }}>{l1}</div> : null}
      {l2 ? <div style={{ ...style, color: "#ffd23f", fontSize: 138 }}>{l2}</div> : null}
    </div>
  );
};

const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const pi = poseAt(t);
  const pose = POSES[pi][1];
  const since = Math.round(POSES[pi][0] * FPS);
  const z = interpolate(t, CAM.map((c) => c[0]), CAM.map((c) => c[1]), {
    extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic),
  });
  return (
    <AbsoluteFill style={{ background: "#1a0e0a", overflow: "hidden" }}>
      <style>{`@font-face{font-family:Bebas;src:url(${staticFile("fonts/Bebas.ttf")});}`}</style>
      <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${FOCUS.x}px ${FOCUS.y}px` }}>
        <Img src={L("bg")} style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
        <Character pose={pose} head={headFor(frame)} frame={frame} since={since} />
      </AbsoluteFill>
      <Caption t={t} />
      <Audio src={staticFile("jackie/toon/audio/corn.wav")} />
    </AbsoluteFill>
  );
};

export const ChibiCornComposition: React.FC = () => (
  <Composition id="ChibiCornTest" component={Scene} durationInFrames={DUR} fps={FPS} width={1080} height={1920} />
);
