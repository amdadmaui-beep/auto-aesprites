// Jackie edit style (see .claude/skills/jackie-edit-style) for any stand-up bit, driven by data
// (src/jackie/alter.ts): hook title, the Dad clip's captions (lime accents, big lines, ring,
// boxed punchline), a lime counter tag, light SFX and the end card on a blurred freeze.
import React from "react";
import {
  AbsoluteFill,
  Composition,
  Freeze,
  Html5Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { Caption, LIME, SHADOW } from "./JackieDad";
import { BITS, Bit } from "./jackie/alter";
import { STAY_BITS } from "./jackie/stay";
import { JFL_BITS } from "./jackie/jfl2003";

// Composition id -> bit: Alter-<id>, Stay-<id> and JFL-<id>.
export const ALL: Record<string, Bit> = {
  ...Object.fromEntries(Object.entries(BITS).map(([k, b]) => [`Alter-${k}`, b])),
  ...Object.fromEntries(Object.entries(STAY_BITS).map(([k, b]) => [`Stay-${k}`, b])),
  ...Object.fromEntries(Object.entries(JFL_BITS).map(([k, b]) => [`JFL-${k}`, b])),
};

const { fontFamily: BEBAS } = loadBebas();
const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "800"], subsets: ["latin"] });

const FPS = 24000 / 1001;
const END_CARD = 1.8; // seconds of end card after the last laugh
const COVER_FRAMES = 4; // cover image over the opening (~0.17 s); the audio plays on underneath
const CAP_TOP = 1180;
export const f = (s: number) => Math.round(s * FPS);

// Hook title over the opening, left-aligned, typed on with a lime cursor.
export const Hook: React.FC<{ bit: Bit }> = ({ bit }) => {
  const frame = useCurrentFrame();
  const end = f(bit.hookEnd);
  if (frame >= end) return null;
  const lines = [{ text: bit.kicker, kind: "kicker" }, ...bit.hook];
  const total = lines.reduce((n, h) => n + h.text.length, 0);
  const typed = Math.floor(interpolate(frame, [3, 32], [0, total], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const opacity = interpolate(frame, [end - 4, end], [1, 0], { extrapolateLeft: "clamp" });
  let used = 0;
  return (
    <div style={{ position: "absolute", left: 64, top: 690, opacity }}>
      {lines.map((h, i) => {
        const shown = h.text.slice(0, Math.max(0, typed - used));
        const typing = typed > used && typed < used + h.text.length;
        used += h.text.length;
        const isLast = i === lines.length - 1 && typed >= total;
        const cursorOn = Math.floor(frame / 6) % 2 === 0;
        const lime = h.kind === "lime";
        return (
          <div
            key={i}
            style={
              h.kind === "kicker"
                ? { fontFamily: INTER, fontWeight: 800, fontSize: 26, letterSpacing: 9, color: "#fff", marginBottom: 10, textShadow: SHADOW, height: 32 }
                : { fontFamily: BEBAS, fontSize: lime ? 150 : 104, lineHeight: lime ? "136px" : "98px", color: lime ? LIME : "#fff", textShadow: SHADOW, height: lime ? 136 : 98 }
            }
          >
            {shown}
            {(typing || (isLast && cursorOn)) && <span style={{ display: "inline-block", width: h.kind === "kicker" ? 10 : 18, height: "0.72em", background: LIME, marginLeft: 6, verticalAlign: "baseline" }} />}
          </div>
        );
      })}
    </div>
  );
};

// Small lime outlined tag above the captions ("DAY 2" style); pops when the label changes.
const Tag: React.FC<{ bit: Bit }> = ({ bit }) => {
  const frame = useCurrentFrame();
  const i = bit.tags.findIndex((a) => frame >= f(a.t0) && frame < f(a.t1));
  if (i < 0) return null;
  const cur = bit.tags[i];
  const local = frame - f(cur.t0);
  const pop = interpolate(local, [0, 2, 5], [1.12, 1.12, 1], { extrapolateRight: "clamp" });
  const first = i === 0 || f(cur.t0) !== f(bit.tags[i - 1].t1);
  const last = i === bit.tags.length - 1 || f(cur.t1) !== f(bit.tags[i + 1].t0);
  const opacity = Math.min(
    first ? interpolate(local, [0, 3], [0, 1], { extrapolateRight: "clamp" }) : 1,
    last ? interpolate(frame, [f(cur.t1) - 3, f(cur.t1)], [1, 0], { extrapolateLeft: "clamp" }) : 1,
  );
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 92, width: "100%", display: "flex", justifyContent: "center", opacity }}>
      <div style={{ fontFamily: BEBAS, fontSize: 46, lineHeight: "50px", letterSpacing: 5, color: LIME, border: `3px solid ${LIME}`, padding: "2px 18px 0 22px", transform: `scale(${pop})`, background: "rgba(0,0,0,0.18)", textShadow: SHADOW }}>
        {cur.label}
      </div>
    </div>
  );
};

const EndCard: React.FC<{ at: number; line: string }> = ({ at, line: text }) => {
  const frame = useCurrentFrame();
  const s = f(at);
  if (frame < s) return null;
  const t = frame - s;
  const o = interpolate(t, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const line = interpolate(t, [4, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${interpolate(t, [0, 6], [12, 0], { extrapolateRight: "clamp" })}px)` }}>
        <div style={{ fontFamily: BEBAS, fontSize: 112, lineHeight: "110px", color: "#fff", letterSpacing: 2, textShadow: SHADOW }}>@JACKIEKASHIAN</div>
        <div style={{ height: 5, width: 560 * line, background: LIME, marginTop: 4 }} />
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 7, color: LIME, marginTop: 22, textShadow: SHADOW }}>{text}</div>
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(2)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

export const JackieBit: React.FC<{ id: string }> = ({ id }) => {
  const bit = ALL[id];
  const frame = useCurrentFrame();
  const end = f(bit.length);
  const endBlur = interpolate(frame, [end, end + 6], [0, 22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endDim = interpolate(frame, [end, end + 6], [1, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const src = staticFile(bit.video ?? `jackie/alter_${id.replace("Alter-", "")}.mp4`);
  const from = f(bit.start ?? 0);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <Sequence durationInFrames={end} layout="none">
        {/* A clip that starts mid-video fades its audio in over 3 frames (no click on the cut);
            one that ends inside a laugh fades it out over `fadeOut` seconds. */}
        <OffthreadVideo
          src={src}
          startFrom={from}
          volume={(fr) => Math.min(from ? Math.min(1, fr / 3) : 1, bit.fadeOut ? Math.min(1, (end - fr) / f(bit.fadeOut)) : 1)}
        />
      </Sequence>
      {/* End card after the last laugh: the final frame, frozen and blurred. */}
      <Sequence from={end} layout="none">
        <AbsoluteFill style={{ filter: `blur(${endBlur}px) brightness(${endDim})`, transform: "scale(1.04)" }}>
          <Freeze frame={end - 1}>
            <OffthreadVideo src={src} startFrom={from} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      <Hook bit={bit} />
      <Tag bit={bit} />
      {bit.captions.map((c, i) => (
        <Caption key={i} cap={c} idx={i} rev={bit.censor} />
      ))}
      <EndCard at={bit.length} line={bit.endLine ?? "ALTER-KASHIAN · FULL SPECIAL ON YOUTUBE"} />
      {/* Light SFX on graphics only, under the voice and off the laughs. */}
      <Sfx at={0.12} file="saas-ui-sfx/01-phone-typing.wav" volume={0.12} />
      {bit.tags.map((a) => (
        <Sfx key={a.label} at={a.t0} file="saas-ui-sfx/03-click-07.wav" volume={0.22} />
      ))}
      {bit.captions.filter((c) => c.box && bit.boxSfx !== false).map((c) => (
        <Sfx key={c.t0} at={c.boxAt ?? c.t0} file="saas-ui-sfx/02-button.wav" volume={0.2} />
      ))}
      <Sfx at={bit.length} file="trending-sfx/06-deep-whoosh.wav" volume={0.16} />
      {bit.cover ? (
        <Sequence durationInFrames={COVER_FRAMES} layout="none">
          <AbsoluteFill>
            <Img src={staticFile(bit.cover)} />
          </AbsoluteFill>
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};

export const JackieBitCompositions: React.FC = () => (
  <>
    {Object.keys(ALL).map((id) => (
      <Composition key={id} id={id} component={JackieBit} durationInFrames={f(ALL[id].length + END_CARD)} fps={FPS} width={1080} height={1920} defaultProps={{ id }} />
    ))}
  </>
);
