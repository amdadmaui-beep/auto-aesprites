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
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { CLIPS, PodClip, Speaker } from "./jackie/ep564";

const { fontFamily: POPPINS } = loadPoppins("normal", { weights: ["500", "600", "700", "800"], subsets: ["latin"] });

const FPS = 24;
const LIME = "#C8F82C"; // Jackie / AVE brand colour: divider, hook, end card and caption emphasis
const SHADOW = "0 2px 4px rgba(0,0,0,0.45), 0 4px 16px rgba(0,0,0,0.45)";
const PANEL_H = 960;
const OUTRO_AFTER = 0.2; // the cut already ends ~1 s after the last laugh; the outro follows
const END_HOLD = 2.4;
const f = (s: number) => Math.round(s * FPS);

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
  const file = `jackie/ep564/${clip.id}_${who === "J" ? "top" : "bot"}.mp4`;
  return (
    <div style={{ position: "absolute", top, width: 1080, height: PANEL_H, overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(file)} muted style={{ width: "100%", height: "100%", transform: `scale(${scale})`, transformOrigin: "50% 40%" }} />
      <div
        style={{
          position: "absolute",
          left: 36,
          [who === "J" ? "top" : "bottom"]: 36,
          fontFamily: POPPINS,
          fontWeight: 600,
          fontSize: 24,
          letterSpacing: 3,
          padding: "6px 14px 6px 12px",
          color: "#fff",
          background: "rgba(0,0,0,0.38)",
          borderLeft: `4px solid ${LIME}`,
          borderRadius: 4,
        }}
      >
        {who === "J" ? "JACKIE" : "LAURIE"}
      </div>
    </div>
  );
};

// One caption at a time on the divider, on a soft dark backing so it reads over any face.
const Captions: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cap = clip.captions.find((c) => t >= c.t0 && t < c.t1);
  // While a word is being spelled the tiles sit in the caption's place.
  const spelling = clip.spells.some((s) => frame >= f(s.t0) - 6 && frame < f(s.t1));
  if (!cap || spelling) return null;
  const from = f(cap.t0);
  const opacity = fade(frame, from, f(cap.t1));
  const y = interpolate(frame, [from, from + 4], [6, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: PANEL_H, left: 0, width: "100%", display: "flex", justifyContent: "center", transform: `translateY(-50%) translateY(${y}px)`, opacity }}>
      <div
        style={{
          maxWidth: 900,
          padding: "10px 28px 12px",
          borderRadius: 18,
          background: "rgba(8,10,12,0.55)",
          fontFamily: POPPINS,
          fontWeight: 700,
          fontSize: 58,
          lineHeight: "68px",
          color: "#fff",
          textAlign: "center",
          textShadow: SHADOW,
        }}
      >
        {cap.text.split(/(\*[^*]+\*)/).map((tok, i) =>
          tok.startsWith("*") ? (
            <span key={i} style={{ color: LIME }}>
              {tok.slice(1, -1)}
            </span>
          ) : (
            <span key={i}>{tok}</span>
          ),
        )}
      </div>
    </div>
  );
};

const Divider: React.FC = () => <div style={{ position: "absolute", top: PANEL_H - 3, width: "100%", height: 6, background: LIME }} />;

// Typed hook over the top panel's empty side.
const Hook: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const end = f(clip.hookEnd);
  if (frame >= end) return null;
  const total = clip.hook.reduce((n, l) => n + l.text.length, 0);
  const typed = Math.floor(interpolate(frame, [2, 24], [0, total], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const opacity = interpolate(frame, [end - 4, end], [1, 0], { extrapolateLeft: "clamp" });
  let used = 0;
  return (
    <div style={{ position: "absolute", left: 52, top: 120, opacity }}>
      <div style={{ fontFamily: POPPINS, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: "#fff", textShadow: SHADOW, marginBottom: 10 }}>THE JACKIE AND LAURIE SHOW</div>
      {clip.hook.map((l) => {
        const shown = l.text.slice(0, Math.max(0, typed - used));
        const typing = typed > used && typed < used + l.text.length;
        used += l.text.length;
        const big = l.lime;
        return (
          <div key={l.text} style={{ fontFamily: POPPINS, fontWeight: 800, fontSize: big ? 104 : 72, lineHeight: big ? "112px" : "84px", height: big ? 112 : 84, color: big ? LIME : "#fff", textShadow: SHADOW, letterSpacing: -1 }}>
            {shown}
            {typing && <span style={{ display: "inline-block", width: 12, height: "0.7em", background: LIME, marginLeft: 6 }} />}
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
      <div style={{ fontFamily: POPPINS, fontWeight: 800, fontSize: small ? 34 : 60, lineHeight: 1, color: TILE_COLORS[idx % 4] }}>{ch}</div>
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
    <div style={{ position: "absolute", top: 790, width: "100%", display: "flex", justifyContent: "center", opacity: fade(frame, f(r.t0), f(r.t1)) }}>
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
        <div style={{ fontFamily: POPPINS, fontWeight: 600, fontSize: 16, letterSpacing: 4, color: "rgba(255,255,255,0.8)" }}>{c.kicker}</div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 6 }}>
          <div style={{ flex: 1, height: 2, background: "rgba(255,255,255,0.5)", marginRight: 22, marginBottom: 16 }} />
          <div style={{ fontFamily: POPPINS, fontWeight: 800, fontSize: 52, lineHeight: "58px", color: "#fff", textShadow: SHADOW }}>{c.amount}</div>
        </div>
        <svg width="220" height="32" viewBox="0 0 220 32" style={{ display: "block", marginTop: 4 }}>
          <path d="M4 22 C 30 4, 44 32, 70 16 S 110 6, 128 20 S 170 28, 214 10" fill="none" stroke={LIME} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - sign} />
        </svg>
      </div>
    </div>
  );
};

const EndCard: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const t = frame - start;
  const o = interpolate(t, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const line = interpolate(t, [4, 14], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o, background: "rgba(0,0,0,0.35)" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: POPPINS, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: LIME, textShadow: SHADOW, marginBottom: 14 }}>THE JACKIE AND LAURIE SHOW · EP. 564</div>
        <div style={{ fontFamily: POPPINS, fontWeight: 800, fontSize: 76, lineHeight: "90px", color: "#fff", textShadow: SHADOW }}>@jackiekashian</div>
        <div style={{ fontFamily: POPPINS, fontWeight: 800, fontSize: 76, lineHeight: "90px", color: "#fff", textShadow: SHADOW }}>@anylaurie16</div>
        <div style={{ height: 5, width: 520 * line, background: LIME, marginTop: 12, borderRadius: 3 }} />
        <div style={{ fontFamily: POPPINS, fontWeight: 600, fontSize: 22, letterSpacing: 5, color: "#fff", marginTop: 22, textShadow: SHADOW }}>FULL EPISODE · MAXIMUM FUN</div>
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={at} durationInFrames={f(2)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

export const PodcastClip: React.FC<{ clipId: string }> = ({ clipId }) => {
  const clip = CLIPS[clipId]!;
  const frame = useCurrentFrame();
  const endStart = f(clip.length + OUTRO_AFTER);
  const blur = interpolate(frame, [endStart, endStart + 6], [0, 18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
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
      <Html5Audio src={staticFile(`jackie/ep564/${clip.id}.wav`)} />
      <Hook clip={clip} />
      <Rack clip={clip} />
      <Spelling clip={clip} />
      <CheckCard clip={clip} />
      {frame < endStart && <Captions clip={clip} />}
      <EndCard start={endStart} />
      {/* Sound design: only on visual events, always under the dialogue. */}
      <Sfx at={2} file="saas-ui-sfx/01-phone-typing.wav" volume={0.08} />
      {clip.spells.flatMap((s, si) =>
        s.letters.map((l, i) => <Sfx key={`${si}-${i}`} at={f(l.t)} file="saas-ui-sfx/03-click-07.wav" volume={0.16} />),
      )}
      {clip.rack && <Sfx at={f(clip.rack.t0)} file="saas-ui-sfx/05-click-09-10.wav" volume={0.12} />}
      {clip.sfx.map((s, i) => (
        <Sfx key={`ctx-${i}`} at={f(s.t)} file={s.file} volume={s.volume} />
      ))}
      <Sfx at={endStart} file="trending-sfx/06-deep-whoosh.wav" volume={0.1} />
    </AbsoluteFill>
  );
};

export const PodcastClipCompositions: React.FC = () => (
  <>
    {Object.values(CLIPS).map((c) => (
      <Composition
        key={c.id}
        id={`JL564-${c.id}`}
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
