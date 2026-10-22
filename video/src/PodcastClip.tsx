// Podcast clip (The Jackie and Laurie Show): stacked video-call panels, Jackie-style captions.
// Faces and reactions carry it; graphics stay minimal: a typed hook, speaker tags, punch-ins
// on reactions, at most one small lime graphic, and the show's end card.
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
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { CLIPS, PodClip, Speaker } from "./jackie/ep564";

const { fontFamily: BEBAS } = loadBebas();
const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "800"], subsets: ["latin"] });

const FPS = 24;
const LIME = "#C8F82C";
const SHADOW = "0 3px 6px rgba(0,0,0,0.5), 0 6px 22px rgba(0,0,0,0.6)";
const PANEL_H = 960;
const END_HOLD = 2.2; // seconds the end card holds after the last word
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
    const zin = spring({ frame: frame - s, fps, config: { damping: 18, stiffness: 140 } });
    const zout = interpolate(frame, [e, e + 12], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    scale = 1 + 0.07 * zin * zout;
  }
  return scale;
};

// Name tags stay steady: on a video call, automatic who-is-talking guesses are too unreliable to light up.
const Panel: React.FC<{ clip: PodClip; who: Speaker; top: number }> = ({ clip, who, top }) => {
  const scale = usePunch(clip, who);
  const name = who === "J" ? "JACKIE" : "LAURIE";
  const file = `jackie/ep564/${clip.id}_${who === "J" ? "top" : "bot"}.mp4`;
  return (
    <div style={{ position: "absolute", top, width: 1080, height: PANEL_H, overflow: "hidden" }}>
      <OffthreadVideo src={staticFile(file)} muted style={{ width: "100%", height: "100%", transform: `scale(${scale})`, transformOrigin: "50% 40%" }} />
      <div
        style={{
          position: "absolute",
          left: 40,
          [who === "J" ? "top" : "bottom"]: 40,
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
        {name}
      </div>
    </div>
  );
};

// One caption at a time on the divider: ALL CAPS, white, *one lime word*.
const Captions: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const cap = clip.captions.find((c) => t >= c.t0 && t < c.t1);
  if (!cap) return null;
  const from = f(cap.t0);
  const opacity = fade(frame, from, f(cap.t1));
  const y = interpolate(frame, [from, from + 4], [8, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: PANEL_H, left: 0, width: "100%", transform: `translateY(-50%) translateY(${y}px)`, opacity, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: BEBAS, fontSize: 86, lineHeight: "88px", color: "#fff", letterSpacing: 1, textShadow: SHADOW, maxWidth: 980 }}>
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

const Divider: React.FC = () => <div style={{ position: "absolute", top: PANEL_H - 4, width: "100%", height: 8, background: LIME }} />;

// Typed hook over the top panel's empty side.
const Hook: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const end = f(clip.hookEnd);
  if (frame >= end) return null;
  const total = clip.hook.reduce((n, l) => n + l.text.length, 0);
  const typed = Math.floor(interpolate(frame, [2, 26], [0, total], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const opacity = interpolate(frame, [end - 4, end], [1, 0], { extrapolateLeft: "clamp" });
  let used = 0;
  return (
    <div style={{ position: "absolute", left: 56, top: 120, opacity }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: 8, color: "#fff", textShadow: SHADOW, marginBottom: 12 }}>THE JACKIE AND LAURIE SHOW</div>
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

// Rummikub-style tiles for a spelled-out word: each letter pops in as it is said.
const Tiles: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const g = clip.tiles.find((x) => frame >= f(x.t0) && frame < f(x.t1));
  if (!g) return null;
  const s = f(g.t0);
  const opacity = fade(frame, s, f(g.t1));
  return (
    <div style={{ position: "absolute", top: 1660, width: "100%", display: "flex", justifyContent: "center", gap: 12, opacity }}>
      {g.letters.split("").map((ch, i) => {
        const pop = spring({ frame: frame - s - Math.round(i * g.step * fps), fps, config: { damping: 14, stiffness: 220 } });
        return (
          <div key={i} style={{ width: 92, height: 120, borderRadius: 12, background: "#F4F1E8", border: `3px solid ${LIME}`, boxShadow: "0 6px 18px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 84, color: "#111", transform: `scale(${pop})`, opacity: pop }}>
            {ch}
          </div>
        );
      })}
    </div>
  );
};

// The check she had to help write: a slim lime-outlined slip under the caption.
const CheckCard: React.FC<{ clip: PodClip }> = ({ clip }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = clip.card;
  if (!c || frame < f(c.t0) || frame >= f(c.t1)) return null;
  const s = f(c.t0);
  const pop = spring({ frame: frame - s, fps, config: { damping: 15, stiffness: 180 } });
  const sign = interpolate(frame, [s + 6, s + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 1590, width: "100%", display: "flex", justifyContent: "center", opacity: fade(frame, s, f(c.t1)) }}>
      <div style={{ width: 640, padding: "18px 26px", border: `3px solid ${LIME}`, borderRadius: 10, background: "rgba(10,12,8,0.62)", transform: `scale(${0.9 + 0.1 * pop})`, boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 18, letterSpacing: 5, color: LIME }}>{c.kicker}</div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginTop: 8 }}>
          <div style={{ flex: 1, height: 3, background: "rgba(255,255,255,0.5)", marginRight: 22, marginBottom: 14 }} />
          <div style={{ fontFamily: BEBAS, fontSize: 76, lineHeight: "76px", color: "#fff", textShadow: SHADOW }}>{c.amount}</div>
        </div>
        <svg width="220" height="34" viewBox="0 0 220 34" style={{ display: "block", marginTop: 6 }}>
          <path d="M4 24 C 30 4, 44 34, 70 18 S 110 6, 128 22 S 170 30, 214 12" fill="none" stroke={LIME} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - sign} />
        </svg>
      </div>
    </div>
  );
};

const EndCard: React.FC<{ clip: PodClip; start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  if (frame < start) return null;
  const t = frame - start;
  const o = interpolate(t, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const line = interpolate(t, [4, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o, background: "rgba(0,0,0,0.35)" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 24, letterSpacing: 8, color: LIME, textShadow: SHADOW, marginBottom: 14 }}>THE JACKIE AND LAURIE SHOW · EP. 564</div>
        <div style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: "104px", color: "#fff", letterSpacing: 2, textShadow: SHADOW }}>@JACKIEKASHIAN</div>
        <div style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: "104px", color: "#fff", letterSpacing: 2, textShadow: SHADOW }}>@ANYLAURIE16</div>
        <div style={{ height: 5, width: 560 * line, background: LIME, marginTop: 10 }} />
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 7, color: "#fff", marginTop: 22, textShadow: SHADOW }}>FULL EPISODE · MAXIMUM FUN</div>
      </div>
    </AbsoluteFill>
  );
};

export const PodcastClip: React.FC<{ clipId: string }> = ({ clipId }) => {
  const clip = CLIPS[clipId]!;
  const frame = useCurrentFrame();
  const endStart = f(clip.length);
  const blur = interpolate(frame, [endStart, endStart + 6], [0, 18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const panels = (
    <>
      <Panel clip={clip} who="J" top={0} />
      <Panel clip={clip} who="L" top={PANEL_H} />
    </>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ filter: blur ? `blur(${blur}px)` : undefined }}>
        {frame < endStart ? panels : <Freeze frame={endStart - 1}>{panels}</Freeze>}
        <Divider />
      </AbsoluteFill>
      <Html5Audio src={staticFile(`jackie/ep564/${clip.id}.wav`)} />
      <Hook clip={clip} />
      <Tiles clip={clip} />
      <CheckCard clip={clip} />
      {frame < endStart && <Captions clip={clip} />}
      <EndCard clip={clip} start={endStart} />
      <Sequence from={2} durationInFrames={f(1.2)} layout="none">
        <Html5Audio src={staticFile("sfx/saas-ui-sfx/01-phone-typing.wav")} volume={0.1} />
      </Sequence>
      <Sequence from={endStart} durationInFrames={f(1.5)} layout="none">
        <Html5Audio src={staticFile("sfx/trending-sfx/06-deep-whoosh.wav")} volume={0.14} />
      </Sequence>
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
        durationInFrames={f(c.length + END_HOLD)}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{ clipId: c.id }}
      />
    ))}
  </>
);
