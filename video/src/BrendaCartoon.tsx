// Brenda cartoon sample: "I dated a magician" (audio only, from her 20-min Texas set), 9:16.
// Cartoon Brenda (made by the user in Gemini, flat explainer style like their reference video) stands full-body
// on a comedy-club stage; audience heads in the foreground; graphic cards above her (reference-style: white paper,
// tape, hanging "N OF 5" tag); her stack captions over her waist; FOLLOW end card.
// Talking: per-frame mouth shapes, blinks and expressions from src/brenda/cartoon/magician_face.json
// (built by src/brenda/build_face.py); face patches in public/brenda/cartoon/face (out/brenda/_work/cartoon/make_patches.py).
// Plan: clients/brenda/cartoon-magician-plan.md.
import React from "react";
import { AbsoluteFill, Composition, Html5Audio, Img, interpolate, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import { Captions, EndCardFollow, EndCardSfx, Hook, Sfx, ANTON, INTER, MARKER, LIME, OFF, INK, FPS, clamp, f, type Cap } from "./brenda/holiday/kit";
import caps from "./brenda/cartoon/magician_captions.json";
import face from "./brenda/cartoon/magician_face.json";
import LEGS_JSON from "./brenda/cartoon/legs.json";
import { Presenter } from "./brenda/cartoon/Presenter";

const END = 59.6; // "poor people" ends ~58.3; the laugh plays under the end card
const AUDIO_OUT = 63.6;
const DUR = END + 4.4;
const OUTL = "#4A2A1A"; // warm brown outline, like the reference art
const PAPER = "#FBF7F0";

// ---------- Brenda: full-body cut-out; the open-mouth face patch shows while she talks.
const S = 1.05;
const BY = 1650 - 1168 * S;
// Nov 24: measured from the audio (loud stretches with no speech); the old list had laughs where the room was quiet.
// [start, end, strength]: 14.4 is a small chuckle, the rest are real laughs, the ending is the big laugh + applause.
const LAUGHS: [number, number, number][] = [[14.4, 15.0, 0.4], [33.8, 35.4, 1], [44.6, 45.8, 1], [47.3, 47.9, 0.8], [58.5, 64, 1]];
const inLaugh = (s: number) => LAUGHS.some(([a, b]) => s >= a && s < b);
// 0..1, eased in and out over 0.25 s so the crowd doesn't snap into laughing
const laughAmt = (s: number) => LAUGHS.reduce((m, [a, b, k]) => Math.max(m, k * Math.max(0, Math.min(1, (s - a) / 0.25, (b - s) / 0.25))), 0);
// Poses (Gemini art, one per beat) + where she stands; a closed-mouth twin of each pose makes her talk in every pose.
// Poses: the 6 first Gemini poses + the reusable movement kit (out/brenda/_work/cartoon/prep_kit.py). The timeline
// [from (s), pose, stage x] is built with the face track in src/brenda/build_face.py.
type PoseName = "mic" | "palm" | "point" | "hip" | "magic" | "secret" | "shrug" | "chest" | "self" | "count" | "thumbs" | "wave"
  | "wait" | "scratch" | "across" | "fist" | "micdown" | "twohands" | "halfraise" | "stepL" | "stepR"
  | "pointmid" | "upmid" | "inmid" | "hipmid" | "beatpalm" | "beatflick"
  | "palm2" | "shrug2" | "point2" | "wait2" | "self2" | "chest2" | "hip2" | "count2" | "magic2" | "across2" | "mic2"
  | "lift1" | "liftout" | "lift2" | "liftmid" | "inlow" | "secret2" | "cheekmid" | "uphalf" | "micmid" | "micdown2";
// second drawing of a gesture (the same gesture a moment later) -> its base gesture
const BASE_OF = (p: PoseName): PoseName => (p.endsWith("2") ? (p.slice(0, -1) as PoseName) : p);
// (micdown2 -> micdown, secret2 -> secret, ...)
const POSES = face.poses as [number, PoseName, number][];
// free arm low or high: switching between the two shows the half-raised arm for 3 frames, so the arm travels
export const ARM_UP = new Set<PoseName>(["palm", "point", "magic", "shrug", "count", "wave", "wait", "scratch", "fist", "halfraise"]);
// Nov 24: each gesture is reached through a short run of in-between drawings (arm leaving her side, swinging out,
// rising...), two frames each like hand-drawn animation, and leaves the same way back when she returns to the mic pose.
// From another raised gesture only the last step is used (the arm is already up).
const UP = ["lift1", "liftout", "halfraise", "upmid"] as PoseName[];
const OUT = ["lift1", "liftout", "halfraise"] as PoseName[];
const IN = ["liftmid", "inlow", "inmid"] as PoseName[];
const SEQ: Partial<Record<PoseName, PoseName[]>> = {
  wave: UP, count: UP, magic: UP, fist: UP, wait: UP, scratch: UP,
  palm: OUT, shrug: OUT, point: OUT, beatpalm: ["liftout", "halfraise"],
  self: ["liftmid", "inlow", "pointmid"], chest: IN, thumbs: IN, across: IN, twohands: IN, secret: ["liftmid", "inlow", "cheekmid"],
  hip: ["lift1", "hipmid"], beatflick: ["inlow"],
  micdown: ["micmid"], // the mic goes down to her hip through a halfway drawing (Flow, Nov 24)
};
const ARM_DOWN = new Set<PoseName>(["mic", "mic2", "micdown", "micdown2", "lift1", "liftmid"]);
const MIC_LOW = new Set<PoseName>(["micdown", "micdown2"]);
const HOLD = 2; // frames per in-between drawing
// lower-body layers (out/brenda/_work/cartoon/cut_legs.py): hips at y 640, legs from 620, feet at 1168
const LEGS = LEGS_JSON as Record<PoseName, { gap: number; hipL: number; hipR: number }>;
const HIP = 640, LEG_TOP = 620, FOOT = 1168;
const TAPS_L = [4.0, 11.2, 22.4, 29.0, 39.0, 45.0, 55.4];
const TAPS_R = [1.0, 7.8, 14.4, 19.0, 25.6, 32.0, 42.2, 48.2, 53.0, 58.6];
// stance changes: [time, foot, new sideways offset (px, minus = to her left)]; lift = false for the reset as she walks off
const STANCE: [number, "L" | "R", number, boolean][] = [
  [2.2, "L", -18, true], [5.8, "R", 18, true], [9.4, "L", 0, true], [12.6, "R", 0, true],
  [15.2, "L", 0, false], [15.2, "R", 0, false], [17.2, "R", 20, true], [20.4, "L", -16, true], [23.8, "R", 0, true],
  [27.2, "L", -22, true], [30.4, "R", 16, true], [33.2, "L", 0, true], [35.2, "L", 0, false], [35.2, "R", 0, false],
  [37.2, "L", -18, true], [40.6, "R", 18, true], [43.4, "L", 0, true], [46.4, "R", 0, true],
  [49.5, "L", 0, false], [49.5, "R", 0, false], [51.6, "L", -20, true], [54.4, "R", 16, true], [57.2, "L", 0, true],
];
const STANCE_DUR = 0.42;
const stance = (t: number, side: "L" | "R") => {
  let off = 0, lift = 0;
  for (const [ta, sd, to, up] of STANCE) {
    if (sd !== side || t < ta) continue;
    const k = Math.min(1, (t - ta) / STANCE_DUR);
    off = off + (to - off) * Easing.inOut(Easing.quad)(k);
    if (up && k < 1) lift = Math.sin(k * Math.PI);
  }
  return { off, lift };
};
const poseAt = (s: number) => [...POSES].reverse().find(([a]) => s >= a) ?? POSES[0];
const prevX = (s: number) => {
  const i = POSES.findIndex((p) => p === poseAt(s));
  return i > 0 ? POSES[i - 1][2] : POSES[0][2];
};
// which drawing shows on a given frame (key pose, or one of its in-betweens when the gesture changes)
const pickPose = (frame: number): PoseName => {
  const t = frame / FPS;
  const [from, keyPose] = poseAt(t);
  const pi = POSES.findIndex((p) => p[0] === from);
  const prevPose = pi > 0 ? POSES[pi - 1][1] : keyPose;
  const nextFrom = pi + 1 < POSES.length ? POSES[pi + 1][0] : 1e9;
  const nextPose = pi + 1 < POSES.length ? POSES[pi + 1][1] : keyPose;
  const kb = BASE_OF(keyPose);
  const seq = SEQ[kb];
  if (!seq) return keyPose;
  const span = f(nextFrom) - f(from); // frames this gesture is held
  const maxSteps = Math.max(1, Math.floor((span * 0.4) / HOLD)); // in-betweens never take over 40% of a short hold
  if (kb !== BASE_OF(prevPose)) {
    let steps = ARM_DOWN.has(BASE_OF(prevPose)) ? seq.slice(-maxSteps) : seq.slice(-1);
    // coming from the mic held low: the mic comes back up through the halfway drawing first
    if (MIC_LOW.has(prevPose) && kb !== "micdown") steps = ["micmid" as PoseName, ...steps].slice(0, Math.max(1, Math.floor(span * 0.5 / HOLD)));
    const k = Math.floor((frame - f(from)) / HOLD);
    if (k >= 0 && k < steps.length) return steps[k];
  }
  if (ARM_DOWN.has(BASE_OF(nextPose)) && BASE_OF(nextPose) !== kb) {
    // the gesture may be split into short holds (palm, palm2, palm): measure from where the whole gesture began
    let ri = pi;
    while (ri > 0 && BASE_OF(POSES[ri - 1][1]) === kb) ri--;
    const run = f(nextFrom) - f(POSES[ri][0]);
    const n = Math.min(seq.length, Math.max(1, Math.floor((run * 0.4) / HOLD)), Math.max(1, Math.floor(span / HOLD)));
    const steps = [...seq.slice(-n)].reverse(); // the way back down
    if (MIC_LOW.has(nextPose) && kb !== "micdown" && !steps.includes("micmid")) steps.push("micmid"); // then the mic goes down
    const k = Math.floor((f(nextFrom) - 1 - frame) / HOLD); // 0 = the last frames before the mic pose
    if (k >= 0 && k < steps.length) return steps[steps.length - 1 - k];
  }
  return keyPose;
};
const Brenda: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [from, keyPose, x] = poseAt(t);
  const pi = POSES.findIndex((p) => p[0] === from);
  const prevPose = pi > 0 ? POSES[pi - 1][1] : keyPose;
  const fi = Math.min(face.mouth.length - 1, Math.round(t * 30));
  const live = t < END + 4;
  const mouth = live ? face.mouth[fi] : "";
  const eyes = live ? face.eyes[fi] : "";
  const lid0 = live ? (face.blink[fi] ?? 0) : 0; // 0 open, 0.5 half, 1 shut
  const lid = lid0;
  void eyes;
  // voice level, smoothed over ~5 frames: little nods and lifts on her stressed words
  const en = [-2, -1, 0, 1, 2].reduce((acc, d) => acc + (face.energy[Math.max(0, Math.min(face.energy.length - 1, fi + d))] ?? 0), 0) / 5;
  // walk to the new spot over 0.9 s with little steps; pop into each new pose
  const w = Math.min(1, (t - from) / 0.9);
  const px = prevX(t);
  const walking = px !== x && w < 1;
  const xNow = px + (x - px) * Easing.inOut(Easing.cubic)(w);
  const dir = Math.sign(x - px);
  const phase = walking ? Math.sin(w * Math.PI * 4) : 0; // 4 steps per walk
  // which drawing: real stepping frames on walks to the right (the kit's steps face that way), the half-raised arm
  // for the first 3 frames when the free arm goes from low to high or back, otherwise the key pose
  const stepping = walking && dir > 0;
  const nextFrom = pi + 1 < POSES.length ? POSES[pi + 1][0] : 1e9;
  const nextPose = pi + 1 < POSES.length ? POSES[pi + 1][1] : keyPose;
  const kb = BASE_OF(keyPose);
  // in-between only when the gesture really changes (not when switching to the gesture's second drawing)
  const tween = false;
  void prevPose; void nextFrom; void nextPose; void kb;
  const pose: PoseName = stepping ? (phase >= 0 ? "stepL" : "stepR") : pickPose(frame);
  void tween;
  
  const step = walking ? Math.abs(phase) * 4 : 0;
  const pop = spring({ frame: frame - f(from) - (tween ? 0 : 0), fps: FPS, config: { damping: 10, stiffness: 260 } });
  const squash = 1; // no pop/bounce (user: remove the bouncing)
  void pop;
  const breathe = 1 + 0.006 * Math.sin(t * 2.1);
  const laughing = inLaugh(t);
  void laughing;
  // lower body: hips shift her weight side to side (feet stay planted), knees bounce on stressed words,
  // feet lift for steps, taps and stance changes
  // a gentle, slow weight shift: hips sway a few pixels, feet stay planted (no steps, taps or lifts)
  const dx = Math.sin(t * 0.55) * 5 + Math.sin(t * 1.3) * 1.5;
  const tapAt = (lst: number[]) => lst.reduce((m, ta) => Math.max(m, t > ta && t < ta + 0.36 ? Math.sin(((t - ta) / 0.36) * Math.PI) : 0), 0);
  const tapL = walking ? 0 : tapAt(TAPS_L);
  const tapR = walking ? 0 : tapAt(TAPS_R);
  const stL = stance(t, "L"), stR = stance(t, "R");
  const legsStill = stepping; // the stepping drawings have their own legs
  const liftL = 0 * (legsStill ? 0 : Math.max(0, phase)) * 0.09 + tapL * 0.06 + stL.lift * 0.07 + Math.max(0, -dx / 16) * 0.02; // the leg without the weight relaxes
  const liftR = 0 * (legsStill ? 0 : Math.max(0, -phase)) * 0.09 + tapR * 0.06 + stR.lift * 0.07 + Math.max(0, dx / 16) * 0.02;
  const bend = 0; // no knee bounce
  const drop = bend * (FOOT - HIP);
  const tilt = Math.sin(t * 0.9) * 0.6 + (walking ? dir * 1.5 : 0); // calm upper-body sway, no jiggle
  const hop = 0; // no hops
  void step;
  const talkScale = 1;
  // face patches: laugh = whole face; talking = mouth shape + the expression's eyes; quiet = the expression's full face
  const EYES_OF: Record<string, string> = { side: "side", brows: "brows", smileEyes: "smileEyes", smile: "smileEyes", lookL: "lookL", lookR: "lookR", deadpan: "deadpanEyes", annoyed: "annoyedEyes" };
  const QUIET_OF: Record<string, string[]> = { side: ["smirk", "side"], brows: ["brows"], smileEyes: ["smile"], smile: ["smile"], lookL: ["lookL"], lookR: ["lookR"], deadpan: ["deadpan"], annoyed: ["annoyed"] };
  // one face only (user: the expression faces looked like different people): mouth shapes + blinks, nothing else
  // one simple expression: on the audience laughs (when she's quiet) a big toothy smile with half-squinted eyes
  // Nov 24: three simple expressions drawn from the same face: a laugh (audience laughs, while she's quiet), and
  // raised brows / a side-eye on a few punchlines. Each fades in and out over ~7 frames.
  const EXPR_OF: Record<string, "side" | "brows"> = { side: "side", deadpan: "side", brows: "brows", annoyed: "brows" };
  const share = (test: (e: string, k: number) => boolean, r: number) => {
    let n = 0;
    for (let d = -r; d <= r; d++) {
      const k = Math.max(0, Math.min(face.eyes.length - 1, fi + d));
      if (test(face.eyes[k], k)) n++;
    }
    return live ? n / (2 * r + 1) : 0;
  };
  // the laugh cuts in and out (a fade showed two pairs of eyes); brows / side-eye change only the eyes: 5-frame fade
  const laughOp = !mouth && live && eyes === "laugh" ? 1 : 0;
  const sideOp = live && EXPR_OF[eyes] === "side" ? 1 : 0; // eye darts are cuts (a fade showed two sets of pupils)
  const browsOp = live && EXPR_OF[eyes] === "brows" ? 1 : 0;
  void share;
  const laughFace = laughOp > 0.5;
  const patches: string[] = mouth ? [mouth] : [];
  void EYES_OF; void QUIET_OF;
  // head: slow drift, leans toward where she looks, tips with each expression (eased over ~0.4 s), shakes when she
  // laughs, and dips (a nod) when her voice rises
  const HEAD_TILT: Record<string, number> = { lookL: -3, lookR: 3, side: 3.5, brows: -2, deadpan: 2, annoyed: -2.5, smileEyes: 1.5, smile: 1.5, laugh: -2 };
  const near = (d: number) => face.eyes[Math.max(0, Math.min(face.eyes.length - 1, fi + d))];
  const exprTilt = live ? Array.from({ length: 13 }, (_, k) => HEAD_TILT[near(k - 6)] ?? 0).reduce((a, b) => a + b, 0) / 13 : 0;
  const enBefore = face.energy[Math.max(0, fi - 8)] ?? 0;
  const nod = 0 * Math.max(0, Math.min(1, (en - enBefore) * 3)); // no nod dips (no bouncing)
  const headTilt = Math.sin(t * 0.75) * 1.5 + Math.sin(t * 1.7) * 0.5; // a slow, calm head drift only
  void exprTilt;
  const faceBox = { position: "absolute" as const, left: 362 * S, top: 170 * S, width: 160 * S, height: 180 * S };
  const skew = (Math.atan(-dx / (FOOT - LEG_TOP)) * 180) / Math.PI;
  const box = { position: "absolute" as const, left: 0, top: 0, width: 896 * S, height: 1200 * S };
  void leg; void liftL; void liftR; void stL; void stR;
  function leg(side: "L" | "R", lift: number, off: number) {
    const hx = LEGS[pose][side === "L" ? "hipL" : "hipR"] * S;
    const footSkew = (Math.atan(off / (FOOT - HIP)) * 180) / Math.PI;
    return (
      // hips follow the weight shift (feet planted) and drop on knee bends; the foot slides to its stance and lifts
      <div style={{ ...box, transform: `skewX(${skew}deg) scaleY(${1 - bend})`, transformOrigin: `${hx}px ${FOOT * S}px` }}>
        <Img src={staticFile(`brenda/cartoon/layers/${pose}_leg${side}.png`)} style={{ ...box, transform: `skewX(${footSkew}deg) scaleY(${1 - lift})`, transformOrigin: `${hx}px ${HIP * S}px` }} />
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: xNow - 450 * S, top: BY - hop, width: 896 * S, height: 1200 * S, transform: `scale(${1 / squash}, ${squash})`, transformOrigin: `${450 * S}px ${FOOT * S}px` }}>
      {/* both legs as one layer: they lean together with the hip sway (feet planted), so they never split apart */}
      <div style={{ ...box, transform: `skewX(${skew}deg) scaleY(${1 - bend})`, transformOrigin: `${450 * S}px ${FOOT * S}px` }}>
        <Img src={staticFile(`brenda/cartoon/layers/${pose}_legs.png`)} style={box} />
      </div>
      <div style={{ ...box, transform: `translate(${dx * S}px, ${drop * S}px) rotate(${tilt}deg) scaleY(${breathe * talkScale})`, transformOrigin: `${450 * S}px ${HIP * S}px` }}>
        <Img src={staticFile(`brenda/cartoon/layers/${pose}_torso.png`)} style={box} />
        {/* Nov 24: no ghost of the previous drawing (it read as blur); the in-between runs carry the motion */}
        <div style={{ ...box, transform: `translateY(${nod * 5 * S}px) rotate(${headTilt}deg) scaleY(${1 - nod * 0.012})`, transformOrigin: `${445 * S}px ${330 * S}px` }}>
          <Img src={staticFile(`brenda/cartoon/layers/${pose}_head.png`)} style={box} />
          {patches.map((pt) => (
            <Img key={pt} src={staticFile(`brenda/cartoon/face/${pose}_${pt}.png`)} style={faceBox} />
          ))}
          {sideOp > 0 ? <Img src={staticFile(`brenda/cartoon/face/${pose}_side.png`)} style={{ ...faceBox, opacity: sideOp }} /> : null}
          {browsOp > 0 ? <Img src={staticFile(`brenda/cartoon/face/${pose}_brows.png`)} style={{ ...faceBox, opacity: browsOp }} /> : null}
          {laughOp > 0 ? <Img src={staticFile(`brenda/cartoon/face/${pose}_laugh.png`)} style={{ ...faceBox, opacity: laughOp }} /> : null}
          {lid > 0 && !laughFace && !sideOp && !browsOp ? <Img src={staticFile(`brenda/cartoon/face/${pose}_blink.png`)} style={{ ...faceBox, opacity: lid }} /> : null}
        </div>
      </div>
    </div>
  );
};

// ---------- The club, drawn flat in the same cartoon style.
const Club: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const flick = 0.92 + 0.08 * Math.sin(t * 13) * Math.sin(t * 7.3);
  return (
    <AbsoluteFill>
      {/* brick wall */}
      <AbsoluteFill style={{ background: "#5A2E24" }} />
      <svg width={1080} height={1600} style={{ position: "absolute", left: 0, top: 0 }}>
        {Array.from({ length: 34 }, (_, r) => Array.from({ length: 10 }, (_, c) => (
          <rect key={`${r}-${c}`} x={(c * 120 + (r % 2) * 60) - 60} y={r * 46} width={112} height={40} rx={4} fill={(r * 7 + c * 3) % 5 === 0 ? "#6B372B" : (r + c) % 3 === 0 ? "#64342A" : "#5F3127"} stroke="#3E1F17" strokeWidth={3} />
        )))}
      </svg>
      {/* spotlight from above */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1700, background: "radial-gradient(ellipse 36% 55% at 50% 52%, rgba(255,226,170,0.55), rgba(255,226,170,0.12) 60%, rgba(0,0,0,0) 75%)", opacity: flick }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1700, background: "radial-gradient(ellipse 120% 70% at 50% 40%, rgba(0,0,0,0) 40%, rgba(15,6,4,0.65) 100%)" }} />
      {/* neon sign, upper right */}
      <svg width={200} height={94} viewBox="0 0 300 140" style={{ position: "absolute", left: 200, top: 820, overflow: "visible" }}>
        <rect x={6} y={6} width={288} height={128} rx={30} fill="rgba(20,10,30,0.55)" stroke="#2a1530" strokeWidth={4} />
        <text x={150} y={62} textAnchor="middle" fontFamily={MARKER} fontSize={44} fill="#FFE1F2" style={{ filter: `drop-shadow(0 0 6px #FF4FB0) drop-shadow(0 0 14px #FF4FB0)` }} opacity={flick}>Comedy</text>
        <text x={150} y={112} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={28} letterSpacing={8} fill="#EFFFD0" style={{ filter: `drop-shadow(0 0 6px ${LIME}) drop-shadow(0 0 12px ${LIME})` }}>NIGHT</text>
      </svg>
      {/* curtains */}
      {[-1, 1].map((s) => (
        <svg key={s} width={180} height={1700} viewBox="0 0 180 1700" style={{ position: "absolute", left: s < 0 ? 0 : 900, top: 0, transform: s > 0 ? "scaleX(-1)" : undefined }}>
          <path d="M 0 0 L 180 0 C 150 300 120 800 140 1700 L 0 1700 Z" fill="#9E1F2A" stroke={OUTL} strokeWidth={5} />
          {[30, 70, 110].map((x, i) => <path key={i} d={`M ${x} 0 C ${x - 10 + i * 4} 400 ${x - 24} 900 ${x - 6} 1700`} stroke="#6E1219" strokeWidth={10} fill="none" opacity={0.8} />)}
          {[50, 92].map((x, i) => <path key={i} d={`M ${x} 0 C ${x - 4} 400 ${x - 18} 900 ${x} 1700`} stroke="#C8404A" strokeWidth={6} fill="none" opacity={0.6} />)}
        </svg>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 70, background: "#7E1822", borderBottom: `5px solid ${OUTL}` }} />
      {/* stage floor */}
      <svg width={1080} height={420} viewBox="0 0 1080 420" style={{ position: "absolute", left: 0, top: 1520 }}>
        <path d="M 0 40 L 1080 40 L 1080 420 L 0 420 Z" fill="#7A4A2A" />
        {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${i * 135 - 40} 40 L ${i * 150 - 140} 420`} stroke="#5C341B" strokeWidth={4} />)}
        <path d="M 0 40 L 1080 40" stroke={OUTL} strokeWidth={6} />
        <ellipse cx={540} cy={130} rx={300} ry={40} fill="rgba(255,226,170,0.35)" />
      </svg>
    </AbsoluteFill>
  );
};

// ---------- Audience: two rows of heads from behind; they bob, and bounce on the laughs.
const PEOPLE = [
  { x: 60, r: 0, hair: "#2B1B12", skin: "#C98B5E", shirt: "#3B5BA5" }, { x: 210, r: 0, hair: "#E0B04A", skin: "#F2C9A6", shirt: "#7A3E8E" },
  { x: 360, r: 0, hair: "#1A1A1A", skin: "#8A5A3C", shirt: "#2E7D4F" }, { x: 520, r: 0, hair: "#9A9A9A", skin: "#F0C2A0", shirt: "#B5522E" },
  { x: 680, r: 0, hair: "#6B3A1E", skin: "#E8B38E", shirt: "#3B3B5A" }, { x: 840, r: 0, hair: "#2B1B12", skin: "#6E4329", shirt: "#C99A2E" },
  { x: 990, r: 0, hair: "#C26B2E", skin: "#F4CDB0", shirt: "#4A6B7A" },
  { x: 0, r: 1, hair: "#1A1A1A", skin: "#C98B5E", shirt: "#5A2E6B" }, { x: 190, r: 1, hair: "#7A4A22", skin: "#F2C9A6", shirt: "#2E5A7D" },
  { x: 400, r: 1, hair: "#D9A441", skin: "#E8B38E", shirt: "#8E2E3E" }, { x: 620, r: 1, hair: "#2B1B12", skin: "#8A5A3C", shirt: "#3E7D3E" },
  { x: 840, r: 1, hair: "#4A4A4A", skin: "#F0C2A0", shirt: "#6B5A2E" }, { x: 1060, r: 1, hair: "#9E5A2A", skin: "#C98B5E", shirt: "#2E2E4A" },
];
export const Audience: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1560, height: 360, background: "linear-gradient(rgba(10,4,2,0), rgba(10,4,2,0.85))" }} />
      {PEOPLE.map((p, i) => {
        const big = p.r === 1;
        const sc = big ? 1.35 : 1;
        const L = laughAmt(t);
        const bounce = L * Math.abs(Math.sin(t * 10 + i * 1.3)) * (big ? 16 : 10) + (1 - L) * Math.sin(t * 1.4 + i) * 2;
        const tilt = L * Math.sin(t * 8 + i) * 6 + (1 - L) * Math.sin(t * 0.8 + i) * 1.5;
        return (
          <svg key={i} width={200 * sc} height={260 * sc} viewBox="-100 -120 200 260" style={{ position: "absolute", left: p.x - 100 * sc, top: (big ? 1700 : 1600) - bounce, transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%", overflow: "visible" }}>
            <path d="M -96 140 C -96 60 -60 34 0 32 C 60 34 96 60 96 140 Z" fill={p.shirt} stroke={OUTL} strokeWidth={5} />
            <rect x={-18} y={10} width={36} height={30} fill={p.skin} stroke={OUTL} strokeWidth={4} />
            <ellipse cx={-52} cy={-30} rx={9} ry={14} fill={p.skin} stroke={OUTL} strokeWidth={4} />
            <ellipse cx={52} cy={-30} rx={9} ry={14} fill={p.skin} stroke={OUTL} strokeWidth={4} />
            <ellipse cx={0} cy={-36} rx={54} ry={62} fill={p.hair} stroke={OUTL} strokeWidth={5} />
            <path d="M -30 -80 C -10 -92 14 -92 32 -80" stroke="#ffffff" strokeOpacity={0.18} strokeWidth={8} fill="none" strokeLinecap="round" />
          </svg>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------- Camera: wide (whole stage + audience) and a medium push-in, hard cuts in her pauses.
const SHOTS: [number, number][] = [[0, 1], [4.55, 1.18], [15.2, 1], [28.4, 1.18], [35.2, 1], [46.7, 1.18], [57.95, 1]]; // close-ups keep her feet in frame
export const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const [from, z] = [...SHOTS].reverse().find(([a]) => t >= a) ?? SHOTS[0];
  const drift = 1 + 0.012 * Math.min(1, (t - from) / 6);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${z * drift})`, transformOrigin: z > 1 ? "540px 650px" : "540px 1100px" }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- Reference-style graphic cards (white paper, tape, hanging counter tag), in the band above her.
const CardShell: React.FC<{ a: number; b: number; n: number; title: string; children: React.ReactNode }> = ({ a, b, n, title, children }) => {
  const frame = useCurrentFrame();
  if (frame < f(a) || frame >= f(b)) return null;
  const k = spring({ frame: frame - f(a), fps: FPS, config: { damping: 13, stiffness: 160 } });
  const out = interpolate(frame, [f(b) - 8, f(b)], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const t = frame / FPS;
  return (
    <div style={{ position: "absolute", left: 140, top: 150 + (1 - k) * 60 + Math.sin(t * 2) * 3 - out * 40, width: 800, opacity: Math.min(1, k * 1.5) * (1 - out), transform: `rotate(${-1.5 + (1 - k) * -6}deg) scale(${0.85 + 0.15 * k})` }}>
      {/* hanging tag */}
      <div style={{ position: "absolute", left: -90, top: -10, transform: `rotate(${-8 + Math.sin(t * 3) * 3}deg)`, transformOrigin: "50% 0%" }}>
        <svg width={110} height={150} viewBox="0 0 110 150" style={{ overflow: "visible" }}>
          <path d="M 55 0 L 55 30" stroke={INK} strokeWidth={3} />
          <path d="M 20 40 L 55 26 L 90 40 L 90 140 L 20 140 Z" fill="#7E1E2C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={55} cy={46} r={6} fill={PAPER} stroke={INK} strokeWidth={3} />
          <text x={55} y={102} textAnchor="middle" fontFamily={ANTON} fontSize={46} fill={OFF}>{n}</text>
          <text x={55} y={126} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={13} letterSpacing={2} fill={OFF}>OF 5</text>
        </svg>
      </div>
      <div style={{ position: "relative", background: PAPER, border: `5px solid ${INK}`, borderRadius: 14, boxShadow: "8px 10px 0 rgba(0,0,0,0.35)", padding: "24px 30px 26px" }}>
        <div style={{ position: "absolute", left: 24, top: -16, width: 110, height: 32, background: "rgba(240,180,190,0.85)", transform: "rotate(-6deg)" }} />
        <div style={{ position: "absolute", right: 24, top: -16, width: 110, height: 32, background: "rgba(240,180,190,0.85)", transform: "rotate(5deg)" }} />
        <div style={{ fontFamily: ANTON, fontSize: 58, lineHeight: "64px", color: INK, letterSpacing: 1 }}>{title}</div>
        <div style={{ height: 6, width: 180, background: "#C4313A", borderRadius: 3, margin: "4px 0 16px" }} />
        {children}
      </div>
    </div>
  );
};
const Row: React.FC<{ at: number; text: string; mark?: "tick" | "x" }> = ({ at, text, mark }) => {
  const frame = useCurrentFrame();
  if (frame < f(at)) return <div style={{ height: 52 }} />;
  const k = spring({ frame: frame - f(at), fps: FPS, config: { damping: 12, stiffness: 220 } });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, height: 52, opacity: Math.min(1, k * 1.6), transform: `translateX(${(1 - k) * 30}px)` }}>
      <div style={{ width: 42, height: 42, borderRadius: 10, border: `4px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center", background: mark === "x" ? "#FFD9DC" : "#E8F7D4" }}>
        {mark === "x" ? <svg width={26} height={26} viewBox="0 0 26 26"><path d="M 4 4 L 22 22 M 22 4 L 4 22" stroke="#C4313A" strokeWidth={6} strokeLinecap="round" /></svg> : <svg width={28} height={28} viewBox="0 0 28 28"><path d="M 4 15 L 11 22 L 24 6" stroke="#3E8E2E" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      </div>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 34, color: INK, textDecoration: mark === "x" ? "line-through" : undefined, textDecorationColor: "#C4313A", textDecorationThickness: 5 }}>{text}</div>
    </div>
  );
};
const Stamp: React.FC<{ at: number; text: string; color?: string; right?: number; top?: number }> = ({ at, text, color = "#C4313A", right = 30, top = 20 }) => {
  const frame = useCurrentFrame();
  if (frame < f(at)) return null;
  const k = spring({ frame: frame - f(at), fps: FPS, config: { damping: 11, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", right, top, transform: `rotate(-12deg) scale(${2.2 - 1.2 * k})`, opacity: Math.min(1, k * 1.4), border: `6px solid ${color}`, borderRadius: 10, padding: "2px 16px 0", fontFamily: ANTON, fontSize: 42, lineHeight: "50px", color, background: "rgba(251,247,240,0.7)" }}>{text}</div>
  );
};
const TopHat: React.FC = () => (
  <svg width={150} height={130} viewBox="-75 -70 150 130">
    <ellipse cx={0} cy={40} rx={70} ry={16} fill="#1E1E24" stroke={INK} strokeWidth={4} />
    <path d="M -42 40 L -36 -50 C -20 -60 20 -60 36 -50 L 42 40 Z" fill="#26262E" stroke={INK} strokeWidth={4} />
    <path d="M -40 14 L 40 14 L 41 28 L -41 28 Z" fill="#C4313A" stroke={INK} strokeWidth={3} />
    <path d="M 52 -40 L 96 -64" stroke={INK} strokeWidth={8} strokeLinecap="round" /><path d="M 88 -60 L 98 -66" stroke={OFF} strokeWidth={8} strokeLinecap="round" />
  </svg>
);
const Cards: React.FC = () => {
  const frame = useCurrentFrame();
  const poof = spring({ frame: frame - f(41.3), fps: FPS, config: { damping: 14, stiffness: 120 } });
  const gone = frame >= f(41.3);
  return (
    <>
      <CardShell a={4.6} b={15.0} n={1} title="THE MAGICIAN">
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <TopHat />
          <div>
            <Row at={6.6} text="JOB: MAGICIAN" />
            <Row at={8.1} text="BEFORE THAT: MAGICIAN" />
            <Row at={9.3} text="FRIENDS: IMPRESSED" />
          </div>
        </div>
        <Stamp at={14.0} text="STARVING ARTIST" top={40} />
      </CardShell>
      <CardShell a={15.4} b={28.6} n={2} title="DINNER DATES">
        <div style={{ display: "flex", gap: 22, alignItems: "center" }}>
          <svg width={150} height={120} viewBox="-75 -60 150 120"><ellipse cx={0} cy={10} rx={62} ry={40} fill={OFF} stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={6} rx={40} ry={24} fill="#F2E6D0" stroke={INK} strokeWidth={3} /><path d="M -78 -40 L -78 40 M 78 -40 L 78 40 M 70 -40 L 70 -10 M 86 -40 L 86 -10" stroke={INK} strokeWidth={4} strokeLinecap="round" /></svg>
          {frame >= f(22.1) && (
            <div style={{ position: "relative", background: "#FFF3C4", border: `5px solid ${INK}`, borderRadius: 26, padding: "10px 20px 6px", fontFamily: ANTON, fontSize: 40, lineHeight: "46px", color: INK, transform: `scale(${spring({ frame: frame - f(22.1), fps: FPS, config: { damping: 9, stiffness: 240 } })}) rotate(-3deg) translateX(${Math.sin(frame) * 1.5}px)` }}>
              YOU GAVE UP YOUR DREAM!
              {frame >= f(26.5) && <div style={{ fontSize: 46, color: "#3E8E2E" }}>...FOR $ MONEY $</div>}
            </div>
          )}
        </div>
      </CardShell>
      <CardShell a={29.0} b={35.2} n={3} title="THINGS I LIKE">
        <Row at={31.1} text="HEALTH INSURANCE" mark="tick" />
        <Row at={32.0} text="INDOOR PLUMBING" mark="tick" />
      </CardShell>
      <CardShell a={35.5} b={46.6} n={4} title="THE REAL MAGIC TRICK">
        <div style={{ position: "relative", height: 200, display: "flex", gap: 30, alignItems: "center" }}>
          {frame >= f(39.2) && (
            <div style={{ position: "relative", width: 260, height: 190, opacity: gone ? 1 - poof : 1, transform: `scale(${gone ? 1 + 0.6 * poof : 1}) rotate(${gone ? poof * 20 : -4}deg)`, filter: gone ? `blur(${poof * 8}px)` : undefined }}>
              <div style={{ position: "absolute", inset: 0, background: OFF, border: `4px solid ${INK}`, padding: "10px 16px", fontFamily: INTER, fontWeight: 800, fontSize: 22, color: INK, lineHeight: "32px" }}>
                <div style={{ fontFamily: ANTON, fontSize: 30 }}>THE CHECK</div>
                <div>DINNER .......... $$$</div>
                <div>WINE ............ $$</div>
                <div style={{ borderTop: `3px solid ${INK}`, marginTop: 6, fontFamily: ANTON, fontSize: 30 }}>TOTAL: A LOT</div>
              </div>
            </div>
          )}
          {gone && (
            <svg width={300} height={200} viewBox="-150 -100 300 200" style={{ position: "absolute", left: -20, top: 0, overflow: "visible", opacity: 1 - interpolate(frame, [f(42.3), f(43.0)], [0, 1], clamp) }}>
              {Array.from({ length: 10 }, (_, i) => <circle key={i} cx={Math.cos(i * 0.63) * 110 * poof} cy={Math.sin(i * 0.63) * 70 * poof} r={20 * (1 - poof * 0.5)} fill="#E8E2D6" stroke={INK} strokeWidth={3} />)}
              <text x={0} y={14} textAnchor="middle" fontFamily={ANTON} fontSize={54} fill="#7E1E2C">POOF!</text>
            </svg>
          )}
          {frame >= f(43.4) && (
            <div style={{ marginLeft: "auto", textAlign: "center", transform: `scale(${spring({ frame: frame - f(43.4), fps: FPS, config: { damping: 10, stiffness: 200 } })})` }}>
              <svg width={220} height={150} viewBox="-110 -75 220 150">
                <path d="M -100 -30 L 30 -50 L 40 30 L -90 50 Z" fill="#26262E" stroke={INK} strokeWidth={4} />
                <ellipse cx={36} cy={-10} rx={16} ry={40} fill="#3A3A44" stroke={INK} strokeWidth={4} />
                {[[60, -40], [84, -6], [64, 30]].map(([x, y], i) => <g key={i} transform={`translate(${x + Math.sin(frame / 4 + i) * 4} ${y}) rotate(${-20 + i * 18})`}><rect x={-26} y={-14} width={52} height={28} rx={3} fill="#9FD08A" stroke={INK} strokeWidth={3} /><text x={0} y={8} textAnchor="middle" fontFamily={ANTON} fontSize={20} fill="#2E5A1E">$</text></g>)}
              </svg>
              <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: INK }}>NOTHING UP MY SLEEVES</div>
            </div>
          )}
        </div>
      </CardShell>
      <CardShell a={49.4} b={END} n={5} title="MY TYPE">
        <Row at={53.7} text="FUNNY" mark="tick" />
        <Row at={54.0} text="CREATIVE" mark="tick" />
        <Row at={54.6} text="REBELLIOUS" mark="tick" />
        <Row at={58.4} text="POOR" mark="x" />
      </CardShell>
    </>
  );
};

export const BrendaCartoon: React.FC = () => {
  const frame = useCurrentFrame();
  const vol = interpolate(frame, [f(AUDIO_OUT) - 24, f(AUDIO_OUT)], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a0d08" }}>
      <Html5Audio src={staticFile("brenda/cartoon/magician.wav")} volume={vol} />
      {frame < f(END) && (
        <Camera>
          <Club />
          <Brenda />
          <Audience />
        </Camera>
      )}
      {frame < f(END) && <Cards />}
      <Hook k1="BRENDA PONTIFF" k2="LIVE IN TEXAS · A TRUE STORY" a="I DATED A" b="MAGICIAN" size={120} top={160} until={4.4} />
      <Captions caps={caps.captions as Cap[]} top={1080} until={END} />
      {frame >= f(END) && <AbsoluteFill style={{ background: "#120806" }} />}
      <EndCardFollow at={END} tagline="Nothing Up My Sleeves" live={<>LIVE IN <span style={{ color: LIME }}>TEXAS</span></>} cutout="brenda/cartoon/cartoon_headshot.png" cutoutW={540} />
      {[4.6, 15.4, 29.0, 35.5, 49.4].map((a, i) => <Sfx key={i} at={a} file="typography-sfx/04-blur-up.wav" volume={0.05} />)}
      <Sfx at={14.05} file="premium-sfx/06-bass-hit.wav" volume={0.08} />
      <Sfx at={41.9} file="trending-sfx/05-sparkle.wav" volume={0.07} />
      <EndCardSfx at={END} />
    </AbsoluteFill>
  );
};

// Kept for the look check of the code-drawn version (not used in the final).
export const BrendaCartoonTest: React.FC = () => (
  <AbsoluteFill style={{ background: PAPER }}>
    <div style={{ position: "absolute", right: -40, bottom: -40 }}><Presenter point={1} palm={0} mouth={0.6} blink={0} tilt={-3} t={0} scale={0.95} /></div>
  </AbsoluteFill>
);

// Brenda alone on green (same camera moves), for the comic-art pass (out/brenda/_work/comic/comic_pass.py)
const BrendaOnly: React.FC = () => (
  <AbsoluteFill style={{ background: "#00FF00" }}>
    <Camera>
      <Brenda />
    </Camera>
  </AbsoluteFill>
);

export const BrendaCartoonCompositions: React.FC = () => (
  <>
    <Composition id="BrendaCartoonOnly" component={BrendaOnly} durationInFrames={f(DUR)} fps={FPS} width={1080} height={1920} />
    <Composition id="BrendaCartoon" component={BrendaCartoon} durationInFrames={f(DUR)} fps={FPS} width={1080} height={1920} />
    <Composition id="BrendaCartoonTest" component={BrendaCartoonTest} durationInFrames={30} fps={FPS} width={1080} height={1920} />
  </>
);
