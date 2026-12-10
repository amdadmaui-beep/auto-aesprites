// Podcast clip (The Jackie and Laurie Show): stacked video-call panels.
// Faces and reactions carry it: clean Poppins captions with restrained lime emphasis,
// a typed hook, punch-ins only on certain reactions, and graphics only where the dialogue
// calls for them (Rummikub tiles placed as each letter is spoken, the $2,000 check).
// Follows .claude/skills/ave-qa: nothing leaves the screen before it has been said.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Freeze,
  Html5Audio,
  OffthreadVideo,
  Sequence,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { CLIPS as EP564, PodClip, Speaker } from "./jackie/ep564";
import { EP565 } from "./jackie/ep565";
import { DORK } from "./jackie/dork";

// The brand look (as in the first cut): Bebas Neue ALL CAPS, white, soft shadow, lime accents.
const { fontFamily: BEBAS } = loadBebas();
const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "800"], subsets: ["latin"] });

const FPS = 24;
const LIME = "#C8F82C"; // Jackie / AVE brand colour: divider, hook, end card and caption emphasis
const SHADOW = "0 3px 6px rgba(0,0,0,0.5), 0 6px 22px rgba(0,0,0,0.6)";
const PANEL_H = 960;
const OUTRO_AFTER = 0.2; // the cut already ends ~1 s after the last laugh; the outro follows
const END_HOLD = 2.4;
const f = (s: number) => Math.round(s * FPS);
const CLIPS: Record<string, PodClip> = { ...EP564, ...EP565, ...DORK };
const dir = (clip: PodClip) => clip.show?.dir ?? `jackie/ep${clip.ep ?? 564}`;

const fade = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, from + 3, to - 2, to], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// Gentle push-in on a face for a reaction, back out over half a second.
const usePunch = (clip: PodClip, who: Speaker) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  let scale = 1;
  for (const p of clip.punches.filter((x) => x.who === who)) {
    const s = f(p.t0);
    const e = f(p.t1);
    if (frame < s || frame > e + 12) continue;
    const zin = spring({ frame: frame - s, fps, config: { damping: 20, stiffness: 120 } });
    const zout = interpolate(frame, [e, e + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    scale = 1 + 0.06 * zin * zout;
  }
  return scale;
};

// Name tags stay steady: automatic who-is-talking guesses on a video call are too unreliable to light up.
const Panel: React.FC<{ clip: PodClip; who: Speaker; top: number }> = ({ clip, who, top }) => {
  const scale = usePunch(clip, who);
  const file = `${dir(clip)}/${clip.id}_${who === "J" ? "top" : "bot"}.mp4`;
  return (
    <div style={{ position: "absolute", top, width: 1080, height: PANEL_H, overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(file)} muted style={{ width: "100%", height: "100%", transform: `scale(${scale})`, transformOrigin: "50% 40%" }} />
      <div
        style={{
          position: "absolute",
          left: 36,
          [who === "J" ? "top" : "bottom"]: 36,
          fontFamily: BEBAS,
          fontSize: 36,
          letterSpacing: 4,
          lineHeight: "42px",
          padding: "2px 14px 0 16px",
          color: "#fff",
          background: "rgba(0,0,0,0.38)",
          borderLeft: `5px solid ${LIME}`,
          textShadow: SHADOW,
        }}
      >
        {who === "J" ? "JACKIE" : clip.show?.guest ?? "LAURIE"}
      </div>
    </div>
  );
};

// Hand-drawn lime box that "boils" (redraws with new wobble every 3 frames) and draws on,
// as in the Jackie stand-up edit.
const DrawnBox: React.FC<{ start: number; seed: string }> = ({ start, seed }) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 3);
  const j = (n: number) => (random(`${seed}-${step}-${n}`) - 0.5) * 3;
  const d = `M ${2 + j(1)} ${4 + j(2)} L ${98 + j(3)} ${2 + j(4)} L ${97 + j(5)} ${97 + j(6)} L ${3 + j(7)} ${96 + j(8)} Z`;
  const draw = interpolate(frame, [start, start + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", left: -2, top: -4, width: "calc(100% + 4px)", height: "calc(100% + 4px)", overflow: "visible" }}>
      <path d={d} pathLength={1} fill="none" stroke={LIME} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeDasharray="1" strokeDashoffset={draw} strokeLinejoin="round" />
    </svg>
  );
};

// One caption at a time on the divider, in the brand caption style.
const Captions: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cap = clip.captions.find((c) => t >= c.t0 && t < c.t1);
  // While a word is being spelled the tiles sit in the caption's place.
  const spelling = clip.spells.some((s) => frame >= f(s.t0) - 6 && frame < f(s.t1));
  if (!cap || spelling) return null;
  const from = f(cap.t0);
  const opacity = fade(frame, from, f(cap.t1));
  // Light typography in the Jackie style: white words ease in one after another; a caption's
  // lime keyword gets its own bigger line (gentle pop), and the clip's top punchline is boxed.
  const toks = cap.text.split(/(\*[^*]+\*)/).filter((t) => t.trim());
  const lines: { text: string; lime: boolean }[] = [];
  for (const t of toks) {
    const lime = t.startsWith("*");
    const text = (lime ? t.slice(1, -1) : t).trim();
    if (!lime && lines.length && !lines[lines.length - 1]!.lime) lines[lines.length - 1]!.text += " " + text;
    else lines.push({ text, lime });
  }
  // Trailing punctuation after a keyword ("THROUPLE." ) joins the keyword line.
  for (let i = 1; i < lines.length; i++) {
    if (lines[i - 1]!.lime && !lines[i]!.lime && /^[.,?!"']+$/.test(lines[i]!.text)) {
      lines[i - 1]!.text += lines[i]!.text;
      lines.splice(i, 1);
    }
  }
  let k = 0; // running word index for the stagger
  return (
    <div style={{ position: "absolute", top: PANEL_H, left: 0, width: "100%", transform: "translateY(-50%)", opacity, display: "flex", flexDirection: "column", alignItems: "center" }}>
      {lines.map((line, li) => {
        const words = line.text.split(" ");
        const bigSize = Math.min(132, Math.floor(900 / (0.42 * Math.max(4, line.text.length))));
        // A word appears when it is said (cap.ws), or else one frame after the previous one.
        const at = (i: number) => (cap.ws?.[i] !== undefined ? f(cap.ws[i]!) : from + i);
        const s0 = at(k);
        const pop = spring({ frame: frame - s0, fps: FPS, config: { damping: 12, stiffness: 200 } });
        const boxed = line.lime && clip.boxed.includes(line.text.replace(/[.,?!"']/g, ""));
        const el = (
          <div
            key={li}
            style={{
              position: "relative",
              fontFamily: BEBAS,
              fontSize: line.lime ? bigSize : 86,
              lineHeight: line.lime ? `${Math.round(bigSize * 0.98)}px` : "88px",
              color: line.lime ? LIME : "#fff",
              letterSpacing: line.lime ? 2 : 1,
              textShadow: SHADOW,
              maxWidth: 980,
              textAlign: "center",
              padding: boxed ? "0 14px" : 0,
              transform: line.lime ? `scale(${0.86 + 0.14 * pop})` : undefined,
              opacity: line.lime ? Math.min(1, pop * 1.4) : 1,
            }}
          >
            {line.lime
              ? line.text
              : words.map((w, wi) => {
                  const s = at(k + wi);
                  const o = interpolate(frame, [s, s + 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                  const y = interpolate(frame, [s, s + 4], [10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                  return (
                    <span key={wi} style={{ display: "inline-block", opacity: o, transform: `translateY(${y}px)`, marginRight: wi < words.length - 1 ? "0.22em" : 0 }}>
                      {w}
                    </span>
                  );
                })}
            {boxed && <DrawnBox start={s0 + 3} seed={`${clip.id}-${li}`} />}
          </div>
        );
        k += words.length;
        return el;
      })}
    </div>
  );
};

const Divider: React.FC = () => <div style={{ position: "absolute", top: PANEL_H - 3, width: "100%", height: 6, background: LIME }} />;

// Typed hook over the top panel's empty side.
const Hook: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const end = f(clip.hookEnd);
  const start = f(clip.coldOpen ?? 0); // after a cold open, the hook opens the clip proper
  if (frame < start || frame >= end) return null;
  const total = clip.hook.reduce((n, l) => n + l.text.length, 0);
  const typed = Math.floor(interpolate(frame, [start + 2, start + 24], [0, total], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const opacity = interpolate(frame, [end - 4, end], [1, 0], { extrapolateLeft: "clamp" });
  let used = 0;
  return (
    <div style={{ position: "absolute", left: 56, top: 120, opacity }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: 8, color: "#fff", textShadow: SHADOW, marginBottom: 12 }}>{clip.show?.name ?? "THE JACKIE AND LAURIE SHOW"}</div>
      {clip.hook.map((l) => {
        const shown = l.text.slice(0, Math.max(0, typed - used));
        const typing = typed > used && typed < used + l.text.length;
        used += l.text.length;
        const big = l.lime;
        return (
          <div key={l.text} style={{ fontFamily: BEBAS, fontSize: big ? 148 : 100, lineHeight: big ? "134px" : "96px", height: big ? 134 : 96, color: big ? LIME : "#fff", textShadow: SHADOW }}>
            {shown}
            {typing && <span style={{ display: "inline-block", width: 16, height: "0.7em", background: LIME, marginLeft: 6 }} />}
          </div>
        );
      })}
    </div>
  );
};

// Rummikub-style tiles: each letter is placed the moment it is spoken, then the whole
// word stays readable. Number colours follow the real game's four colours.
const TILE_COLORS = ["#1F4FBF", "#D62F2F", "#E08A00", "#111111"];
const Tile: React.FC<{ ch: string; at: number; idx: number; small?: boolean }> = ({ ch, at, idx, small }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 260 } });
  if (frame < at) return <div style={{ width: small ? 54 : 88, height: small ? 72 : 116 }} />;
  return (
    <div
      style={{
        width: small ? 54 : 88,
        height: small ? 72 : 116,
        borderRadius: small ? 7 : 11,
        background: "linear-gradient(180deg, #FFFDF6 0%, #EDE7D6 100%)",
        boxShadow: "0 2px 0 #CFC6AE, 0 8px 18px rgba(0,0,0,0.45)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transform: `translateY(${(1 - drop) * -26}px) scale(${0.85 + 0.15 * drop})`,
        opacity: Math.min(1, drop * 1.5),
      }}
    >
      <div style={{ fontFamily: BEBAS, fontSize: small ? 40 : 72, lineHeight: 1, color: TILE_COLORS[idx % 4] }}>{ch}</div>
      <div style={{ width: small ? 8 : 12, height: small ? 8 : 12, borderRadius: "50%", background: TILE_COLORS[idx % 4], opacity: 0.85, marginTop: small ? 4 : 8 }} />
    </div>
  );
};

const Spelling: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const sp = clip.spells.find((s) => frame >= f(s.t0) - 6 && frame < f(s.t1));
  if (!sp) return null;
  const opacity = fade(frame, f(sp.t0) - 6, f(sp.t1));
  return (
    // On the divider, in the caption's place: both of them lean into their cameras here,
    // so anywhere else would cover a mouth.
    <div style={{ position: "absolute", top: PANEL_H - 58, width: "100%", display: "flex", justifyContent: "center", gap: 10, opacity }}>
      {sp.letters.map((l, i) => (
        <Tile key={i} ch={l.ch} at={f(l.t)} idx={i} />
      ))}
    </div>
  );
};

// A small tile rack where the game is first named: numbers only, so it never shows a
// spelling before Laurie gives it.
const Rack: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const r = clip.rack;
  if (!r || frame < f(r.t0) || frame >= f(r.t1)) return null;
  const nums = ["7", "8", "9", "10", "11"];
  return (
    <div style={{ position: "absolute", top: 640, width: "100%", display: "flex", justifyContent: "center", opacity: fade(frame, f(r.t0), f(r.t1)) }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 6, paddingBottom: 6 }}>
          {nums.map((n, i) => (
            <Tile key={n} ch={n} at={f(r.t0) + i * 2} idx={i} small />
          ))}
        </div>
        <div style={{ width: 330, height: 16, borderRadius: 4, background: "linear-gradient(180deg,#3A3F46,#24282d)", boxShadow: "0 6px 14px rgba(0,0,0,0.5)" }} />
      </div>
    </div>
  );
};

// The check she had to help write: a slim slip on Laurie's panel, below her face.
const CheckCard: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = clip.card;
  if (!c || frame < f(c.t0) || frame >= f(c.t1)) return null;
  const s = f(c.t0);
  const pop = spring({ frame: frame - s, fps, config: { damping: 15, stiffness: 180 } });
  const sign = interpolate(frame, [s + 6, s + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    // Laurie's empty lower-left corner, clear of her face.
    <div style={{ position: "absolute", top: 1655, left: 36, opacity: fade(frame, s, f(c.t1)) }}>
      <div style={{ width: 470, padding: "14px 22px", border: `2px solid rgba(255,255,255,0.75)`, borderRadius: 12, background: "rgba(10,12,14,0.62)", transform: `scale(${0.92 + 0.08 * pop})`, boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 16, letterSpacing: 4, color: "rgba(255,255,255,0.8)" }}>{c.kicker}</div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
          <div style={{ flex: 1, height: 2, background: "rgba(255,255,255,0.5)", marginRight: 22, marginBottom: 16 }} />
          <div style={{ fontFamily: BEBAS, fontSize: 64, lineHeight: "64px", color: "#fff", textShadow: SHADOW }}>{c.amount}</div>
        </div>
        <svg width="220" height="32" viewBox="0 0 220 32" style={{ display: "block", marginTop: 4 }}>
          <path d="M4 22 C 30 4, 44 32, 70 16 S 110 6, 128 20 S 170 28, 214 10" fill="none" stroke={LIME} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - sign} />
        </svg>
      </div>
    </div>
  );
};

const EndCard: React.FC<{ start: number; clip: PodClip }> = ({ start, clip }) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const t = frame - start;
  const o = interpolate(t, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const line = interpolate(t, [4, 14], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o, background: "rgba(0,0,0,0.35)" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: 8, color: LIME, textShadow: SHADOW, marginBottom: 14 }}>{clip.show?.name ?? "THE JACKIE AND LAURIE SHOW"} · EP. {clip.ep ?? 564}</div>
        {(clip.show?.handles ?? ["@JACKIEKASHIAN", "@ANYLAURIE16"]).map((h) => (
          <div key={h} style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: "104px", color: "#fff", letterSpacing: 2, textShadow: SHADOW }}>{h}</div>
        ))}
        <div style={{ height: 5, width: 560 * line, background: LIME, marginTop: 10 }} />
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 7, color: "#fff", marginTop: 22, textShadow: SHADOW }}>{clip.show?.full ?? "FULL EPISODE · MAXIMUM FUN"}</div>
        {clip.link && <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: LIME, marginTop: 14, textShadow: SHADOW }}>{clip.link}</div>}
      </div>
    </AbsoluteFill>
  );
};

// Seconds from a file's start to its main hit, measured on the waveform: a sound is started
// this much early so its hit lands on the frame it is placed at.
const SFX_PEAK: Record<string, number> = {
  "premium-sfx/02-game-counter.wav": 1.09,
  "premium-sfx/06-bass-hit.wav": 0.24,
  "trending-sfx/05-sparkle.wav": 0.53,
  "meme-sfx/04-bamboo-hit.wav": 0.06,
  "saas-ui-sfx/03-click-07.wav": 0.03,
  "saas-ui-sfx/05-click-09-10.wav": 0.03,
  "trending-sfx/06-deep-whoosh.wav": 0.16,
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={Math.max(0, at - f(SFX_PEAK[file] ?? 0))} durationInFrames={f(2)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

export const PodcastClip: React.FC<{ clipId: string }> = ({ clipId }) => {
  const clip = CLIPS[clipId]!;
  const frame = useCurrentFrame();
  const endStart = f(clip.length + OUTRO_AFTER);
  const cold = f(clip.coldOpen ?? 0);
  // A quick blur dip marks the jump from the cold open back to the start (no sound).
  const dip = cold ? interpolate(frame, [cold - 3, cold, cold + 5], [0, 10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const blur = Math.max(dip, interpolate(frame, [endStart, endStart + 6], [0, 18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const last = f(clip.length) - 1;
  const panels = (
    <>
      <Panel clip={clip} who="J" top={0} />
      <Panel clip={clip} who="L" top={PANEL_H} />
    </>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: blur ? `blur(${blur}px)` : undefined }}>
        {frame <= last ? panels : <Freeze frame={last}>{panels}</Freeze>}
        <Divider />
      </AbsoluteFill>
      <Html5Audio src={staticFile(`${dir(clip)}/${clip.id}.wav`)} />
      <Hook clip={clip} />
      <Rack clip={clip} />
      <Spelling clip={clip} />
      <CheckCard clip={clip} />
      {frame < endStart && <Captions clip={clip} />}
      <EndCard start={endStart} clip={clip} />
      {/* Sound design: only on visual events, always under the dialogue. */}
      <Sfx at={cold + 2} file="saas-ui-sfx/01-phone-typing.wav" volume={0.08} />
      {clip.spells.flatMap((s, si) =>
        s.letters.map((l, i) => <Sfx key={`${si}-${i}`} at={f(l.t)} file="saas-ui-sfx/03-click-07.wav" volume={0.16} />),
      )}
      {clip.rack && <Sfx at={f(clip.rack.t0)} file="saas-ui-sfx/05-click-09-10.wav" volume={0.12} />}
      {clip.sfx.map((s, i) => (
        <Sfx key={`ctx-${i}`} at={f(s.t)} file={s.file} volume={s.volume} />
      ))}
    </AbsoluteFill>
  );
};

export const PodcastClipCompositions: React.FC = () => (
  <>
    {Object.values(CLIPS).map((c) => (
      <Composition
        key={c.id}
        id={`${c.show?.prefix ?? "JL"}${c.ep ?? 564}-${c.id.replace(/_/g, "-")}`}
        component={PodcastClip}
        durationInFrames={f(c.length + OUTRO_AFTER + END_HOLD)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ clipId: c.id }}
      />
    ))}
  </>
);
