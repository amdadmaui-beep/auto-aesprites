// Jackie edit style (see .claude/skills/jackie-edit-style): "My Dad is 88" bit, 9:16.
// Clean ALL-CAPS captions, one lime accent per caption, thin lime story graphics, hard cuts only.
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
import { AGE_TAG, BEATS, CAPTIONS, Cap } from "./jackie/captions";
import { fitSize } from "./jackie/bebasWidths";

const { fontFamily: BEBAS } = loadBebas();
const { fontFamily: INTER } = loadInter("normal", { weights: ["600", "800"], subsets: ["latin"] });

const FPS = 24000 / 1001;
const DURATION = 2118; // 88.34 s
export const LIME = "#C8F82C";
export const SHADOW = "0 3px 6px rgba(0,0,0,0.45), 0 6px 22px rgba(0,0,0,0.55)";
const CAP_TOP = 1180; // caption block grows down from here (62-70 % of frame height)
const f = (s: number) => Math.round(s * FPS);

// Fade in over 3 frames with a small rise; out over 2.
const useEnter = (from: number, to: number) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [from, from + 3, to - 2, to], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [from, from + 4], [10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return { opacity, transform: `translateY(${y}px)` };
};

// Hand-drawn box that "boils" (redraws with new wobble every 3 frames) and draws on.
export const DrawnBox: React.FC<{ start: number; seed: string }> = ({ start, seed }) => {
  const frame = useCurrentFrame();
  const step = Math.floor(frame / 3);
  const j = (k: number) => (random(`${seed}-${step}-${k}`) - 0.5) * 3;
  const d = `M ${2 + j(1)} ${4 + j(2)} L ${98 + j(3)} ${2 + j(4)} L ${97 + j(5)} ${97 + j(6)} L ${3 + j(7)} ${96 + j(8)} Z`;
  const draw = interpolate(frame, [start, start + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: "-8px -4px", width: "calc(100% + 8px)", height: "calc(100% + 16px)", overflow: "visible" }}>
      <path d={d} pathLength={1} fill="none" stroke={LIME} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeDasharray="1" strokeDashoffset={draw} strokeLinejoin="round" />
    </svg>
  );
};

// Instagram revision (Jackie's request): visual-only censoring in captions; the audio is untouched.
// Applied after *accent* parsing so the asterisks don't clash with the markup.
export const censor = (s: string) => s.replace(/KILL/g, "K*LL").replace(/\bDIE\b/g, "D*E").replace(/DYING/g, "DY*NG");

// Dashed lime ring with a small marker around a big word; turns slowly unless `still`.
export const Ring: React.FC<{ start: number; size: number; still?: boolean }> = ({ start, size, still }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - start, fps, config: { damping: 14, stiffness: 160 } });
  const turn = still ? 0 : (frame - start) * 0.6;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * s}) rotate(${turn}deg)`, opacity: s, overflow: "visible" }}>
      <circle cx={50} cy={50} r={48} fill="none" stroke={LIME} strokeWidth={1.2} strokeDasharray="4 3" />
      <path d="M 50 -3 L 47 -8 L 53 -8 Z" fill={LIME} />
    </svg>
  );
};

const renderInline = (text: string, cap: Cap, key: string, base: string, rev: boolean) => {
  const show = (s: string) => (rev ? censor(s) : s);
  // Split off the boxed word first, then *accent* runs.
  const parts = cap.box && text.includes(cap.box) ? text.split(cap.box) : [text];
  const out: React.ReactNode[] = [];
  parts.forEach((part, i) => {
    part.split(/(\*[^*]+\*)/).forEach((tok, k) => {
      if (!tok) return;
      const accent = tok.startsWith("*");
      out.push(
        <span key={`${key}-${i}-${k}`} style={{ color: accent ? LIME : base }}>
          {show(accent ? tok.slice(1, -1) : tok)}
        </span>,
      );
    });
    if (i < parts.length - 1) {
      out.push(
        <span key={`${key}-box-${i}`} style={{ position: "relative", display: "inline-block", padding: "0 10px", color: LIME }}>
          {show(cap.box ?? "")}
          <DrawnBox start={f(cap.boxAt ?? cap.t0)} seed={key} />
        </span>,
      );
    }
  });
  return out;
};

export const Caption: React.FC<{ cap: Cap; idx: number; rev: boolean }> = ({ cap, idx, rev }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const from = f(cap.t0);
  const to = f(cap.t1);
  const style = useEnter(from, to);
  if (frame < from || frame >= to) return null;
  const big = spring({ frame: frame - from - 1, fps, config: { damping: 13, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", top: CAP_TOP, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", ...style }}>
      {cap.text.split("/").map((line, li) => {
        const isBig = line.startsWith("!");
        // Bebas glyphs are about 0.42 em wide: keep big lines inside ~860 px, clear of the years meter.
        const bigSize = Math.min(188, Math.floor(860 / (0.42 * (line.length - 1))));
        // Every line is fitted inside the frame (980 px) with the real Bebas widths, so a long line
        // shrinks instead of running off screen.
        const plain = (isBig ? line.slice(1) : line).replace(/\*/g, "");
        const lineSize = fitSize(plain, isBig ? bigSize : 88, 980 - (cap.box && plain.includes(cap.box) ? 20 : 0), isBig ? 2 : 1);
        return (
          <div
            key={li}
            style={{
              position: "relative",
              fontFamily: BEBAS,
              fontSize: lineSize,
              lineHeight: isBig ? `${Math.round(lineSize * 0.94)}px` : `${Math.round(lineSize * 1.02)}px`,
              color: isBig ? LIME : "#fff",
              letterSpacing: isBig ? 2 : 1,
              textShadow: SHADOW,
              whiteSpace: "nowrap",
              transform: isBig ? `scale(${0.86 + 0.14 * big})` : undefined,
              margin: isBig ? "6px 0 2px" : 0,
            }}
          >
            {isBig && cap.ring ? <Ring start={from + 2} size={300} still={rev} /> : null}
            {renderInline(isBig ? line.slice(1) : line, cap, `c${idx}-${li}`, isBig ? LIME : "#fff", rev)}
          </div>
        );
      })}
    </div>
  );
};

// Small lime outlined tag above the captions ("DAY 2" style), ticks between labels.
const AgeTag: React.FC = () => {
  const frame = useCurrentFrame();
  const cur = AGE_TAG.find((a) => frame >= f(a.t0) && frame < f(a.t1));
  if (!cur) return null;
  const local = frame - f(cur.t0);
  const pop = interpolate(local, [0, 2, 5], [1.12, 1.12, 1], { extrapolateRight: "clamp" });
  const first = cur === AGE_TAG[0] || f(cur.t0) !== f(AGE_TAG[AGE_TAG.indexOf(cur) - 1].t1);
  const opacity = first ? interpolate(local, [0, 3], [0, 1], { extrapolateRight: "clamp" }) : 1;
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 92, width: "100%", display: "flex", justifyContent: "center", opacity }}>
      <div style={{ fontFamily: BEBAS, fontSize: 46, lineHeight: "50px", letterSpacing: 5, color: LIME, border: `3px solid ${LIME}`, padding: "2px 18px 0 22px", transform: `scale(${pop})`, background: "rgba(0,0,0,0.18)", textShadow: SHADOW }}>
        {cur.label}
      </div>
    </div>
  );
};

// Hook title, left-aligned, typed on with a lime cursor.
const HOOK = [
  { text: "DAD ADVICE", kind: "kicker" },
  { text: "MY DAD'S", kind: "white" },
  { text: "PEP TALK", kind: "lime" },
  { text: "AT EVERY AGE...", kind: "white" },
] as const;
const HOOK_CHARS = HOOK.reduce((n, h) => n + h.text.length, 0);
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const end = f(BEATS.hookEnd);
  if (frame >= end) return null;
  const typed = Math.floor(interpolate(frame, [3, 32], [0, HOOK_CHARS], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const opacity = interpolate(frame, [end - 4, end], [1, 0], { extrapolateLeft: "clamp" });
  let used = 0;
  return (
    <div style={{ position: "absolute", left: 64, top: 690, opacity }}>
      {HOOK.map((h, i) => {
        const shown = h.text.slice(0, Math.max(0, typed - used));
        const typing = typed > used && typed < used + h.text.length;
        used += h.text.length;
        const cursorOn = Math.floor(frame / 6) % 2 === 0;
        const isLast = i === HOOK.length - 1 && typed >= HOOK_CHARS;
        return (
          <div
            key={h.text}
            style={
              h.kind === "kicker"
                ? { fontFamily: INTER, fontWeight: 800, fontSize: 26, letterSpacing: 9, color: "#fff", marginBottom: 10, textShadow: SHADOW, height: 32 }
                : { fontFamily: BEBAS, fontSize: h.kind === "lime" ? 150 : 104, lineHeight: h.kind === "lime" ? "136px" : "98px", color: h.kind === "lime" ? LIME : "#fff", textShadow: SHADOW, height: h.kind === "lime" ? 136 : 98 }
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

// "Years left" meter beside the big 15 / SEVEN OR EIGHT.
const YearsMeter: React.FC = () => {
  const frame = useCurrentFrame();
  const a = f(BEATS.yearsLeft15);
  const b = f(BEATS.yearsLeft8);
  const end = f(BEATS.yearsEnd);
  if (frame < a || frame >= end) return null;
  const opacity = interpolate(frame, [end - 3, end], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div style={{ position: "absolute", right: 26, top: CAP_TOP + 20, width: 60, opacity }}>
      {Array.from({ length: 15 }, (_, i) => {
        const n = 14 - i; // build from the bottom
        const on = frame >= a + n * 1.2;
        const gone = n >= 8 && frame >= b + (14 - n) * 1.2;
        return <div key={i} style={{ height: 10, marginBottom: 7, border: `2px solid ${LIME}`, background: gone ? "transparent" : LIME, opacity: on ? (gone ? 0.35 : 1) : 0, borderStyle: gone ? "dashed" : "solid" }} />;
      })}
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 13, letterSpacing: 2, lineHeight: "16px", color: LIME, marginTop: 6, textShadow: SHADOW }}>YEARS<br />LEFT</div>
    </div>
  );
};

// Dad's calendar: 12 months, August is the danger month.
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const Calendar: React.FC<{ from: number; to: number; mode: "a" | "b" }> = ({ from, to, mode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = f(from);
  const e = f(to);
  if (frame < s || frame >= e) return null;
  const opacity = interpolate(frame, [s, s + 4, e - 3, e], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  const aug = f(mode === "a" ? BEATS.august : BEATS.aug1);
  const sep = f(BEATS.sept2);
  const eleven = f(BEATS.elevenMonths);
  let label = mode === "a" ? "DAD'S CALENDAR" : "DAD'S CALENDAR";
  if (mode === "a" && frame >= aug) label = "AUGUST: DANGER MONTH";
  if (mode === "a" && frame >= sep) label = "SEPT 2: ALL CLEAR";
  if (mode === "b" && frame >= eleven + 14) label = "11 / 12 MONTHS WORRY-FREE";
  if (mode === "b" && frame >= aug) label = "AUG 1: ON ALERT";
  const pulse = frame >= aug ? 1 + 0.08 * Math.max(0, Math.sin(((frame - aug) / fps) * Math.PI * 2.2)) : 1;
  return (
    <div style={{ position: "absolute", top: 880, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 20, letterSpacing: 6, color: LIME, marginBottom: 14, textShadow: SHADOW, height: 26 }}>{label}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 92px)", gap: "14px 16px" }}>
        {MONTHS.map((m, i) => {
          const isAug = i === 7;
          const pop = spring({ frame: frame - s - i * 1.5, fps, config: { damping: 15, stiffness: 200 } });
          const filled = (mode === "a" && i === 8 && frame >= sep) || (mode === "b" && !isAug && frame >= eleven + (i < 7 ? i : i - 1) * 1.2);
          const ring = isAug && frame >= aug;
          return (
            <div key={m} style={{ position: "relative", width: 92, height: 92, transform: `scale(${pop * (isAug ? pulse : 1)})` }}>
              <div style={{ position: "absolute", inset: 8, borderRadius: "50%", border: `2.5px ${isAug && ring ? "dashed" : "solid"} ${LIME}`, background: filled ? LIME : "rgba(0,0,0,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 32, letterSpacing: 1, color: filled ? "#111" : isAug && ring ? LIME : "#fff" }}>
                {m}
              </div>
              {ring && <Ring start={aug} size={98} />}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Green banana line art, struck through for August.
const Banana: React.FC = () => {
  const frame = useCurrentFrame();
  const s = f(BEATS.banana[0]);
  const e = f(BEATS.banana[1]);
  if (frame < s || frame >= e) return null;
  const draw = interpolate(frame, [s, s + 10], [1, 0], { extrapolateRight: "clamp" });
  const strikeAt = f(BEATS.noAugust);
  const strike = interpolate(frame, [strikeAt, strikeAt + 5], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const opacity = interpolate(frame, [e - 3, e], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div style={{ position: "absolute", top: 860, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", opacity }}>
      <svg width={300} height={200} viewBox="0 0 300 200" style={{ overflow: "visible", filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.5))" }}>
        <g fill="none" stroke={LIME} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
          <path pathLength={1} strokeDasharray="1" strokeDashoffset={draw} d="M 38 52 C 52 150 182 196 262 120 C 270 112 266 102 256 106 C 186 146 92 124 62 46 Z" />
          <path pathLength={1} strokeDasharray="1" strokeDashoffset={draw} d="M 62 46 L 48 22 L 36 26 L 38 52" />
          <path pathLength={1} strokeDasharray="1" strokeDashoffset={draw} d="M 70 92 C 108 140 170 152 226 132" opacity={0.6} />
        </g>
        <line x1={20} y1={180} x2={280} y2={20} stroke={LIME} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={strike} />
      </svg>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 20, letterSpacing: 6, color: LIME, marginTop: 6, textShadow: SHADOW, opacity: frame >= strikeAt ? 1 : 0 }}>NOT IN AUGUST</div>
    </div>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const s = f(BEATS.endCard);
  if (frame < s) return null;
  const t = frame - s;
  const o = interpolate(t, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const line = interpolate(t, [4, 12], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", opacity: o }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${interpolate(t, [0, 6], [12, 0], { extrapolateRight: "clamp" })}px)` }}>
        <div style={{ fontFamily: BEBAS, fontSize: 112, lineHeight: "110px", color: "#fff", letterSpacing: 2, textShadow: SHADOW }}>@JACKIEKASHIAN</div>
        <div style={{ height: 5, width: 560 * line, background: LIME, marginTop: 4 }} />
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 7, color: LIME, marginTop: 22, textShadow: SHADOW }}>ALTER-KASHIAN · FULL SPECIAL ON YOUTUBE</div>
      </div>
    </AbsoluteFill>
  );
};

const Sfx: React.FC<{ at: number; file: string; volume: number }> = ({ at, file, volume }) => (
  <Sequence from={f(at)} durationInFrames={f(2)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

// revision = Instagram revision for Jackie: censored captions, still ring, and no years meter or
// calendars (they pulled focus from her face and leaned on the death theme), plus their SFX.
export const JackieDad: React.FC<{ revision: boolean }> = ({ revision }) => {
  const frame = useCurrentFrame();
  const endBlur = interpolate(frame, [f(BEATS.endCard), f(BEATS.endCard) + 6], [0, 22], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const endDim = interpolate(frame, [f(BEATS.endCard), f(BEATS.endCard) + 6], [1, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo src={staticFile("jackie/dad-88_9x16.mp4")} />
      {/* End card: freeze Jackie's last close frame (the source cuts to the dark crowd at 87.2 s), blur it. */}
      <Sequence from={f(BEATS.endCard)} layout="none">
        <AbsoluteFill style={{ filter: `blur(${endBlur}px) brightness(${endDim})`, transform: "scale(1.04)" }}>
          <Freeze frame={f(BEATS.endCard)}>
            <OffthreadVideo src={staticFile("jackie/dad-88_9x16.mp4")} muted />
          </Freeze>
        </AbsoluteFill>
      </Sequence>
      <Hook />
      <AgeTag />
      {!revision && <YearsMeter />}
      {!revision && <Calendar from={BEATS.calA[0]} to={BEATS.calA[1]} mode="a" />}
      {!revision && <Calendar from={BEATS.calB[0]} to={BEATS.calB[1]} mode="b" />}
      <Banana />
      {CAPTIONS.map((c, i) => (
        <Caption key={i} cap={c} idx={i} rev={revision} />
      ))}
      <EndCard />
      {/* Light SFX on graphics only, kept under the voice and off the laughs. */}
      <Sfx at={0.12} file="saas-ui-sfx/01-phone-typing.wav" volume={0.12} />
      {AGE_TAG.map((a) => (
        <Sfx key={a.label} at={a.t0} file="saas-ui-sfx/03-click-07.wav" volume={0.22} />
      ))}
      {!revision && <Sfx at={BEATS.august} file="saas-ui-sfx/04-click-08.wav" volume={0.2} />}
      {!revision && <Sfx at={BEATS.sept2} file="trending-sfx/05-sparkle.wav" volume={0.12} />}
      <Sfx at={BEATS.noAugust} file="saas-ui-sfx/02-button.wav" volume={0.2} />
      <Sfx at={BEATS.endCard} file="trending-sfx/06-deep-whoosh.wav" volume={0.16} />
    </AbsoluteFill>
  );
};

export const JackieDadComposition: React.FC = () => (
  <>
    <Composition id="JackieDad" component={JackieDad} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ revision: false }} />
    <Composition id="JackieDadIG" component={JackieDad} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} defaultProps={{ revision: true }} />
  </>
);
