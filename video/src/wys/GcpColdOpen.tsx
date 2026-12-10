// Group Chat Ep 1001 REV2: our v7 editing style (text blocks, gold SPV, captions, whip/zoom transitions) kept;
// only the B-roll changed, per Josh: open on the hosts, and B-roll = clear news clips used like their GCP 1025 intro
// (full-screen clips + split shots: clip left, blue bar, talking host right). No more photos / torn paper.
// Lines and cameras in cold.json (built from word timings). Style: v6 gold titles (left side, never on faces) +
// small white phrase captions at the bottom.
import React from "react";
import { AbsoluteFill, Audio, Composition, Easing, Img, OffthreadVideo, Sequence, interpolate, random, registerRoot, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadIT } from "@remotion/google-fonts/InterTight";
import DATA from "./cold.json";
import { Big, Basic, Card, POP, BUTTER, BROWN } from "./RefStyle";

const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: IT } = loadIT("normal", { weights: ["700"], subsets: ["latin"] });
export const FPS = 24000 / 1001;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const INTRO_USED = 10.75; // their animated intro without the black at its end (audio faded)
const D = DATA as { segs: { file: string; a: number; b: number; cam: string; o: number }[]; words: { w: string; s: number; e: number }[]; total: number };
export const COLD_FRAMES = Math.round((D.total + INTRO_USED) * FPS);
const fr = (t: number) => Math.round(t * FPS);

// gold titles: [start output s, end output s, top, bottom]
const seg = (i: number) => D.segs[i];
const at = (i: number, local: number) => seg(i).o + local - seg(i).a;
const TITLES: [number, number, string, string?][] = [
  [at(0, 2.85), at(0, 4.05), "$100K", "A VIDEO"],
  [at(2, 10.82), at(2, 12.16), "7X", "TODAY"],
  [at(4, 1.30), at(4, 2.95), "$100", "BILLION"],
  [at(5, 5.30), at(5, 7.55), "SPV", "OF AN SPV OF AN SPV"],
  [at(6, 5.50), at(6, 7.15), "COSTCO", ""],
];

// reference-style big words (output seconds); lead = thin white words on the top-left
const word = (i: number, txt: string) => { const w = D.words.find((x) => x.s >= D.segs[i].o - 0.01 && x.w.toLowerCase().replace(/[^a-z0-9$]/g, "").startsWith(txt)); return w ? w.s : D.segs[i].o; };
const BIGS = [
  { text: "$100k", entry: "outline" as const, count: { to: 100 }, at: word(0, "100"), out: 2.6, lead: [{ t: word(0, "paying"), text: "they're paying" }] },
  { text: "7x", entry: "whip" as const, at: word(2, "seven"), out: D.segs[2].o + D.segs[2].b - D.segs[2].a, lead: [{ t: word(2, "it"), text: "it's" }] },
  { text: "$100b", entry: "outline" as const, count: { to: 100 }, at: word(4, "hundred"), out: D.segs[4].o + D.segs[4].b - D.segs[4].a, lead: [{ t: word(4, "went"), text: "went up" }] },
  { text: "spv", entry: "punch" as const, at: word(5, "spv") + 1.0, out: D.segs[5].o + D.segs[5].b - D.segs[5].a, lead: [{ t: word(5, "spv") + 0.6, text: "an spv of an" }] },
  { text: "costco", entry: "whip" as const, at: word(6, "costco"), out: D.segs[6].o + D.segs[6].b - D.segs[6].a + 0.3, lead: [{ t: word(6, "selling"), text: "selling in" }] },
].map((g) => ({ ...g, from: Math.min(g.at, ...g.lead.map((l) => l.t)) }));
const goldWord = (sz: number): React.CSSProperties => ({
  display: "block", fontFamily: ANTON, fontSize: sz, lineHeight: 0.98, letterSpacing: "0.01em", textTransform: "uppercase", whiteSpace: "nowrap",
  backgroundImage: "linear-gradient(180deg, #FFF3B0 0%, #FFD640 45%, #F0A90A 100%)", WebkitBackgroundClip: "text", color: "transparent",
  filter: `drop-shadow(0 ${sz * 0.035}px 0 #5A3600) drop-shadow(0 ${sz * 0.06}px 0 rgba(40,22,0,.85)) drop-shadow(0 0 ${sz * 0.12}px rgba(255,196,40,.55)) drop-shadow(0 0 ${sz * 0.35}px rgba(255,170,0,.30))`,
});
const PIX = [[-260, -120, 38, .9], [-220, -40, 24, .6], [-290, 40, 30, .7], [-170, 100, 20, .5], [240, -140, 32, .8], [280, -50, 22, .55], [220, 30, 40, .75], [290, 90, 24, .6], [-100, -170, 20, .5], [130, -180, 26, .6]];
const Title: React.FC<{ a: number; b: number; top: string; bottom?: string }> = ({ a, b, top, bottom }) => {
  const f = useCurrentFrame();
  const local = f - fr(a), end = fr(b) - fr(a);
  if (local < 0 || local > end) return null;
  const p = spring({ frame: local, fps: FPS, config: { damping: 12, stiffness: 200, mass: 0.6 } });
  const out = interpolate(local, [end - 4, end], [1, 0], clamp);
  const size = 230;
  const bs = Math.min(size * 0.45, 760 / Math.max(1, (bottom ?? "").length * 0.48));
  return (
    <div style={{ position: "absolute", left: 120, width: 820, top: 330, display: "flex", justifyContent: "center", opacity: Math.min(1, p * 2) * out }}>
      <div style={{ position: "relative", textAlign: "center", transform: `scale(${interpolate(p, [0, 1], [1.3, 1])})`, filter: local < 5 ? `blur(${(5 - local) * 1.6}px)` : undefined }}>
        {PIX.map(([x, y, w, o], i) => {
          const q = interpolate(local, [i * 0.6, i * 0.6 + 4], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
          return <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: w, height: w, marginLeft: x, marginTop: y, background: "#FFCF3A", opacity: o * 0.85 * q * (0.75 + 0.25 * Math.sin((f + i * 7) * 0.9)), transform: `scale(${q})`, boxShadow: "0 0 16px rgba(255,190,40,.8)" }} />;
        })}
        <span style={goldWord(size)}>{top}</span>
        {bottom ? <span style={goldWord(bs)}>{bottom}</span> : null}
      </div>
    </div>
  );
};

// phrase captions: groups of up to 4 words, broken at punctuation; hidden while a title shows
type W = { w: string; s: number; e: number };
const GROUPS: W[][] = [];
{
  let g: W[] = [];
  D.words.forEach((w, i) => {
    g.push(w);
    const next = D.words[i + 1];
    if (g.length >= 4 || /[.,?!]$/.test(w.w) || !next || next.s - w.e > 0.35) { GROUPS.push(g); g = []; }
  });
}
const Caption: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  if (TITLES.some(([a, b]) => t >= a && t < b)) return null;
  const g = GROUPS.find((x) => t >= x[0].s - 0.03 && t < x[x.length - 1].e + 0.15);
  if (!g) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", fontFamily: IT, fontWeight: 700, fontSize: 54, color: "#fff", letterSpacing: "-0.01em", textShadow: "0 2px 4px rgba(0,0,0,.6), 0 6px 22px rgba(0,0,0,.5)" }}>
      {g.map((w, i) => {
        const p = interpolate(f, [fr(g[0].s) - 1, fr(g[0].s) + 3], [0, 1], clamp); // whole phrase appears together, centred
        return <span key={i} style={{ display: "inline-block", margin: "0 9px", opacity: p, transform: `translateY(${(1 - p) * 12}px)` }}>{w.w.replace(/[.,]$/, "")}</span>;
      })}
    </div>
  );
};

// B-roll (Rev 1d): copied from the reference reel (grabfy DgYYnWAuCz1, 0:16-0:30, studied at 30 fps):
//  1. into B-roll: the host shot zooms in fast with zoom blur (4 frames), cut, the B-roll lands zooming OUT from big
//     with zoom blur (5 frames)
//  2. the B-roll is a strip of photos joined by torn-paper edges; the next photo always peeks in on the right.
//     The camera drifts slowly along the strip, then whip-pans to the next photo (7 frames, sideways motion blur)
//  3. text is a stacked block sitting on the photo, built word by word as it is said (each word fades in from a blur
//     and rises a touch); it moves with the photo and blurs with the whip
//  4. out of B-roll: zoom-blur in, cut, the host lands zooming out
// Text design is ours (RefStyle): thin white lead words, white bold normal words, emphasized words in the heavy
// butter word with the brown tone sweep + glint.
type Ln = { k: "lead" | "norm" | "emph"; w: [string, number][] }; // words with the time they appear
// Shot list (Rev 1f, Jeff): photos hold until their whole line is said; transitions sit in the pause after the line and
// alternate between the reference's side whip and a smooth zoom. a = transition centre (s).
// tin: how a shot arrives. side / zoom = our whip and zoom-blur (into B-roll); cut = clean cut with a soft blur-in
// (their GCP 1025 style, used coming back to the host).
type Shot = { kind: "host" | "clip" | "split"; a: number; tin: "none" | "side" | "zoom" | "cut"; clip?: string; bx?: number; by?: number;
  shade?: "dim" | "bottom"; textSide?: "host"; fadeLow?: boolean; lines?: Ln[] };
const SHOTS: Shot[] = [
  { kind: "host", a: 0, tin: "none" },                                                   // I heard the rumor is that
  { kind: "split", a: 1.25, tin: "zoom", clip: "tmz_sign", textSide: "host", fadeLow: true, bx: 60, by: 600, lines: [   // Dee stays on screen
    { k: "lead", w: [["they're paying", 1.28]] }, { k: "emph", w: [["$100K", 1.58]] }, { k: "norm", w: [["a video", 2.2], ["right now", 2.58]] }] },
  { kind: "host", a: 3.33, tin: "cut" },                                                 // But this stupid company
  { kind: "clip", a: 4.6, tin: "zoom", clip: "allbirds", bx: 200, by: 600, shade: "bottom", lines: [
    { k: "lead", w: [["with the stock symbol", 4.9]] }, { k: "emph", w: [["BIRD", 6.58]] }] },
  { kind: "clip", a: 7.4, tin: "side", clip: "chart", bx: 900, by: 300, shade: "dim", lines: [
    { k: "lead", w: [["it's", 7.43]] }, { k: "emph", w: [["7X", 7.93]] }, { k: "norm", w: [["today", 8.35]] }] },
  { kind: "split", a: 9.25, tin: "zoom", clip: "zuck", bx: 60, by: 600, lines: [
    { k: "emph", w: [["Zuck", 8.83]] }, { k: "lead", w: [["moved his desk", 9.15]] }, { k: "lead", w: [["to the", 11.07]] }, { k: "emph", w: [["AI lab", 11.55]] }] },
  { kind: "clip", a: 12.25, tin: "side", clip: "meta_rt", bx: 100, by: 50, lines: [   // Reuters: Meta sign + "META +23.28%" tag (moving footage)
    { k: "lead", w: [["the stock", 12.29], ["probably went up", 12.59]] }, { k: "emph", w: [["$100B", 13.39]] }, { k: "norm", w: [["dollars", 13.93]] }] },
  { kind: "host", a: 14.5, tin: "cut" },                                                 // you know how we talk about so many people in LA
  { kind: "clip", a: 16.2, tin: "zoom", clip: "spacex", bx: 200, by: 120, lines: [
    { k: "norm", w: [["oh I own", 16.28]] }, { k: "emph", w: [["SpaceX", 16.68]] }, { k: "norm", w: [["you don't", 17.3]] }] },
  { kind: "host", a: 18.15, tin: "cut" },                                                // You're an SPV ... (gold SPV)
  { kind: "split", a: 21.42, tin: "zoom", clip: "gucci", bx: 60, by: 640, lines: [
    { k: "lead", w: [["Gucci's", 21.49], ["best bet", 21.95]] }, { k: "norm", w: [["go all in on", 22.91]] }, { k: "emph", w: [["boomers", 23.61]] }] },
  { kind: "clip", a: 24.9, tin: "side", clip: "costco", bx: 200, by: 560, shade: "bottom", lines: [
    { k: "lead", w: [["go and go and just", 25.01]] }, { k: "lead", w: [["start selling in", 26.39]] }, { k: "emph", w: [["Costco", 27.41]] }] },
];
const SB = (i: number) => (i + 1 < SHOTS.length ? SHOTS[i + 1].a : D.total);
const T = 18; // transition frames (~0.75 s)
const SMOOTH = Easing.bezier(0.65, 0, 0.35, 1);
const inPhoto = (t: number) => SHOTS.some((sh, i) => sh.kind !== "host" && t >= sh.a && t < SB(i));
const TORN = (seed: string, step = 13, amp = 30) => {
  const pts: [number, number][] = [];
  for (let y = -30, k = 0; y <= 1110; y += step, k++) pts.push([random(seed + k) * amp, y]);
  return pts;
};
// where a shot is at global frame f: side offset, scale, opacity, sideways blur, zoom blur
const shotState = (i: number, f: number) => {
  const A = fr(SHOTS[i].a), B = fr(SB(i));
  let x = 0, sc = 1, op = 1, hb = 0, zb = 0, bl = 0;
  const tin = SHOTS[i].tin;
  if (tin === "cut") { const k = f - A; bl = interpolate(k, [0, 6], [14, 0], clamp); sc *= interpolate(k, [0, 6], [1.035, 1], clamp); }
  else if (tin !== "none") {
    const p = interpolate(f, [A - T / 2, A + T / 2], [0, 1], { ...clamp, easing: SMOOTH });
    if (tin === "side") { x += 1920 * (1 - p); hb += Math.sin(Math.PI * p) * 34; }
    else { sc *= 1.3 - 0.3 * p; op *= interpolate(p, [0, 0.6], [0, 1], clamp); zb = Math.max(zb, Math.sin(Math.PI * p) * (1 - p * 0.5)); }
  }
  const last = i === SHOTS.length - 1;
  const tout = last ? "zoomcut" : SHOTS[i + 1].tin;
  if (tout === "zoomcut") { const q = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }); sc *= 1 + 0.3 * q; zb = Math.max(zb, q); }
  else if (tout === "cut") { /* hard cut: nothing */ }
  else {
    const q = interpolate(f, [B - T / 2, B + T / 2], [0, 1], { ...clamp, easing: SMOOTH });
    if (tout === "side") { x -= 1920 * q; hb += Math.sin(Math.PI * q) * 34; }
    else { sc *= 1 + 0.5 * q; zb = Math.max(zb, Math.sin(Math.PI * q) + q * 0.3); }
  }
  const vis = f >= (tin === "none" ? -1 : tin === "cut" ? A : A - T / 2) && f < (last || tout === "cut" ? B : B + T / 2);
  return { x, sc, op, hb, bl, zb: Math.min(1, zb), vis, A, B };
};
const ZoomBlur: React.FC<{ amt: number; children: React.ReactNode }> = ({ amt, children }) => {
  if (amt < 0.03) return <AbsoluteFill>{children}</AbsoluteFill>;
  const n = 5;
  return (
    <AbsoluteFill>
      <AbsoluteFill>{children}</AbsoluteFill>
      {Array.from({ length: n }, (_, k) => (
        <AbsoluteFill key={k} style={{ transform: `scale(${1 + amt * 0.04 * (k + 1)})`, opacity: 0.38 * (1 - k / n) * amt, filter: `blur(${amt * (2 + k * 1.5)}px)` }}>{children}</AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};
// a word: floats up out of a blur and settles (reference); emph keeps our tone sweep + glint
const WordIn: React.FC<{ text: string; t: number; k: Ln["k"] }> = ({ text, t, k }) => {
  const f = useCurrentFrame();
  const st = fr(t);
  const q = interpolate(f, [st - 2, st + 9], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const base: React.CSSProperties = { display: "inline-block", marginRight: "0.24em", opacity: q, filter: q > 0.01 && q < 0.98 ? `blur(${(1 - q) * 12}px)` : undefined, transform: `translateY(${(1 - q) * 22}px)` };
  if (k !== "emph") return <span style={base}>{text}</span>;
  const w = interpolate(f, [st + 3, st + 60], [0, 1], clamp);
  const edge = 72 - 50 * w;
  const mask = `linear-gradient(90deg, #000 ${edge - 4}%, transparent ${edge + 4}%)`;
  const g = interpolate(f, [st + 5, st + 20], [-15, 115], clamp);
  const glint = `linear-gradient(100deg, transparent ${g - 9}%, #000 ${g}%, transparent ${g + 9}%)`;
  return (
    <span style={{ ...base, position: "relative" }}>
      <span style={{ color: BUTTER }}>{text}</span>
      <span style={{ position: "absolute", left: 0, top: 0, color: BROWN, WebkitMaskImage: mask, maskImage: mask }}>{text}</span>
      <span style={{ position: "absolute", left: 0, top: 0, color: "#fff", WebkitMaskImage: glint, maskImage: glint }}>{text}</span>
    </span>
  );
};
const SIZE = { lead: 50, norm: 78, emph: 150 } as const;
// text block: sits on the photo and keeps zooming in slowly while it is up (reference)
const Block: React.FC<{ sh: Shot; A: number; B: number }> = ({ sh, A, B }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [A, B], [1, 1.12], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return (
    <div style={{ position: "absolute", left: sh.bx, top: sh.by, fontFamily: POP, lineHeight: 1.02, whiteSpace: "nowrap", transform: `scale(${z}) translateY(${(1 - z) * 60}px)`, transformOrigin: "0% 50%" }}>
      {(sh.lines ?? []).map((ln, i) => (
        <div key={i} style={{ fontSize: SIZE[ln.k], fontWeight: ln.k === "lead" ? 400 : ln.k === "norm" ? 700 : 800, letterSpacing: ln.k === "emph" ? "-0.045em" : "-0.02em", color: "#fff",
          marginLeft: ln.k === "lead" ? 8 : 0, marginTop: ln.k === "emph" ? -6 : 0,
          filter: ln.k === "emph" ? "drop-shadow(0 3px 2px rgba(40,30,10,.55)) drop-shadow(0 8px 26px rgba(0,0,0,.5))" : undefined,
          textShadow: ln.k === "emph" ? undefined : "0 2px 4px rgba(0,0,0,.7), 0 5px 22px rgba(0,0,0,.55)" }}>
          {ln.w.map(([txt, t], j) => <WordIn key={j} text={txt} t={t} k={ln.k} />)}
        </div>
      ))}
    </div>
  );
};
// host camera as edited in the segments
const HostVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {D.segs.map((s, i) => (
      <Sequence key={i} from={fr(s.o)} durationInFrames={fr(s.o + s.b - s.a) - fr(s.o) + (i < D.segs.length - 1 ? 1 : 0)}>
        <OffthreadVideo src={staticFile(`wys/cold/${s.file}_${s.cam}.mp4`)} startFrom={fr(s.a)} muted style={{ width: 1920, height: 1080 }} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
const FACE: Record<string, [number, number]> = { tmz: [1440, 200], bird: [1470, 205], desk1: [1365, 300], desk2: [1480, 200], spv: [1320, 270], gucci: [1470, 220] };
const CLIPX: Record<string, number> = { zuck: -280, gucci: -100, tmz_sign: -550, meta_stock: -60 }; // where the 950-wide left panel looks into the clip
const segAt = (t: number) => { let k = 0; D.segs.forEach((s, i) => { if (t >= s.o - 1e-3) k = i; }); return k; };
// a soft dark pool behind the text block so it reads on any clip
const Shade: React.FC<{ sh: Shot }> = ({ sh }) => (
  <div style={{ position: "absolute", inset: 0, background: sh.shade === "dim" ? "rgba(10,12,16,.42)" : sh.shade === "bottom" ? "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)" : `radial-gradient(ellipse 760px 430px at ${(sh.bx ?? 0) + 300}px ${(sh.by ?? 0) + 150}px, rgba(0,0,0,.42) 0%, rgba(0,0,0,0) 70%)` }} />
);
const ClipBody: React.FC<{ sh: Shot; A: number; B: number }> = ({ sh, A, B }) => {
  const f = useCurrentFrame();
  const video = (
    <Sequence from={A - T / 2} durationInFrames={B - A + T + 2}>
      <OffthreadVideo src={staticFile(`wys/cold/broll3/${sh.clip}.mp4`)} muted style={{ width: 1920, height: 1080 }} />
    </Sequence>
  );
  if (sh.kind === "clip") return <AbsoluteFill style={{ background: "#000" }}>{video}<Shade sh={sh} /><Block sh={sh} A={A} B={B} /></AbsoluteFill>;
  // split, like their reference: clip left, blue bar, the talking host right
  const [fx, fy] = FACE[D.segs[segAt(f / FPS)].file] ?? [1440, 200];
  const s = 1.3, PW = 958, LX = 962;
  const tx = Math.min(0, Math.max(PW - 1920 * s, PW / 2 - fx * s)), ty = Math.min(0, Math.max(1080 - 1080 * s, 330 - fy * s));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <div style={{ position: "absolute", left: LX, top: 0, width: PW, height: 1080, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: "0 0" }}><HostVideo /></div>
        {sh.textSide === "host" ? <><Shade sh={sh} /><Block sh={sh} A={A} B={B} /></> : null}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 950, height: 1080, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: CLIPX[sh.clip!] ?? -485, top: 0, width: 1920, height: 1080 }}>{video}</div>
        {sh.fadeLow ? <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(0,0,0,0) 70%, rgba(6,4,4,.97) 80%, #060404 100%)" }} /> : null}
        {sh.textSide === "host" ? null : <><Shade sh={sh} /><Block sh={sh} A={A} B={B} /></>}
      </div>
      <div style={{ position: "absolute", left: 950, top: 0, width: 12, height: 1080, background: "#2F9BEA", boxShadow: "0 0 18px rgba(47,155,234,.7)" }} />
    </AbsoluteFill>
  );
};
const BIGS_F = BIGS.filter((g) => !inPhoto(g.at));
const HostBody: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    <HostVideo />
    {BIGS_F.map((g, i) => <Big key={i} text={g.text} entry={g.entry} count={(g as { count?: { to: number } }).count} at={g.at} out={g.out} lead={g.lead} y={560} x={360} width={920} />)}
    <Basic words={D.words.map((w) => ({ ...w, w: w.w.replace(/[.,!?]+$/g, "") }))} y={790} x={360} width={920} size={72} hidden={(t) => inPhoto(t) || BIGS_F.some((g) => t >= g.from && t < g.out)} />
  </AbsoluteFill>
);
const ShotLayer: React.FC<{ i: number }> = ({ i }) => {
  const f = useCurrentFrame();
  const st = shotState(i, f);
  if (!st.vis) return null;
  const sh = SHOTS[i];
  const id = `hb${i}`;
  return (
    <AbsoluteFill style={{ opacity: st.op, filter: st.bl > 0.05 ? `blur(${st.bl.toFixed(2)}px)` : undefined }}>
      <svg width="0" height="0" style={{ position: "absolute" }}><filter id={id} x="-5%" y="0" width="110%" height="100%"><feGaussianBlur stdDeviation={`${st.hb.toFixed(2)} 0`} /></filter></svg>
      <AbsoluteFill style={{ transform: `translateX(${st.x}px) scale(${st.sc})`, filter: `url(#${id})` }}>
        <ZoomBlur amt={st.zb}>{sh.kind !== "host" ? <ClipBody sh={sh} A={st.A} B={st.B} /> : <HostBody />}</ZoomBlur>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Cold: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {SHOTS.map((_, i) => <ShotLayer key={i} i={i} />)}
    {D.segs.map((s, i) => (
      <Sequence key={"a" + i} from={fr(s.o)} durationInFrames={fr(s.o + s.b - s.a) - fr(s.o) + (i < D.segs.length - 1 ? 1 : 0)}>
        <Audio src={staticFile(`wys/cold/${s.file}.wav`)} startFrom={fr(s.a)} endAt={fr(s.b)} volume={(x) => interpolate(x, [0, 2, (s.b - s.a) * FPS - 2, (s.b - s.a) * FPS], [0, 1, 1, 0], clamp)} />
      </Sequence>
    ))}
    {BIGS_F.map((g, i) => (
      <Sequence key={"x" + i} from={Math.max(0, fr(g.at - 0.05))}><Audio src={staticFile("sfx/premium-sfx/03-depth-whoosh-hit.wav")} volume={0.14} /></Sequence>
    ))}
    {/* whoosh on every transition */}
    {SHOTS.slice(1).filter((sh) => sh.tin !== "cut").map((sh, i) => (
      <Sequence key={"w" + i} from={fr(sh.a) - T / 2}><Audio src={staticFile("sfx/premium-sfx/03-depth-whoosh-hit.wav")} volume={0.1} /></Sequence>
    ))}
    <Audio src={staticFile("battles/music/timeless.mp3")} startFrom={fr(24.54)} endAt={fr(24.54 + D.total + 0.4)}
      volume={(x) => interpolate(x / FPS, [0, 0.3, D.total - 1.2, D.total - 0.2, D.total + 0.3], [0, 0.045, 0.075, 0.09, 0], clamp)} />
    <Sequence from={fr(D.total)} durationInFrames={fr(INTRO_USED)}>
      <OffthreadVideo src={staticFile("wys/cold/animated_intro.mp4")} style={{ width: 1920, height: 1080 }} volume={(x) => interpolate(x / FPS, [INTRO_USED - 0.35, INTRO_USED], [1, 0], clamp)} />
    </Sequence>
  </AbsoluteFill>
);

const Root: React.FC = () => <Composition id="GcpColdOpen" component={Cold} width={1920} height={1080} fps={FPS} durationInFrames={COLD_FRAMES} />;
registerRoot(Root);
