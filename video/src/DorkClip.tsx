// The Dork Forest clip style: Jackie's own episode-card branding (green bands, navy logo, orange
// stripe and titles, white panel), not the Laurie podcast or stand-up look.
// Opens on an animated copy of her Instagram episode card (it is also the reel's cover), which
// splits open onto the live layout: green logo band, Jackie and the guest in two panels split by
// the orange stripe, captions in a cream band, THEDORKFOREST.COM band. Cameras keep their own colours.
// Media and captions come from the clip's PodClip entry (src/jackie/dork.ts).
import React from "react";
import { AbsoluteFill, Composition, Easing, Freeze, Html5Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { DORK } from "./jackie/dork";
import type { PodClip } from "./jackie/ep564";

const { fontFamily: BEBAS } = loadBebas();
// 60 fps output (the 24 fps footage repeats frames) so every animation moves in fine steps.
const FPS = 60;
const f = (s: number) => Math.round(s * FPS);
const OUT = { easing: Easing.out(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const BACK = { easing: Easing.out(Easing.back(1.6)), extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
// Sampled from her episode posts and the logo file.
const GREEN = "#296F4C";
const NAVY = "#060877";
const ORANGE = "#FF9926";
const CREAM = "#FFFDF7";
const OUTLINE = (c: string, w = 3) => `${w}px ${w}px 0 ${c}, -${w}px ${w}px 0 ${c}, ${w}px -${w}px 0 ${c}, -${w}px -${w}px 0 ${c}, 0 ${w + 3}px 0 ${c}`;

// Live layout rows (px): logo band, Jackie, captions, guest, site band. The captions sit in the
// middle, between the two faces and clear of Instagram's bottom overlay (username, caption, buttons).
// Caption styles: "bottom" (the first version: cream band under both panels), and in the centre
// "band" (220 px cream band), "slim" (140 px cream band), "float" (no band: outlined words on the
// seam), "pill" (no band: a cream pill sized to the words, on the seam).
export type CapStyle = "bottom" | "band" | "slim" | "float" | "pill";
const TOP = 230;
const SITE_H = 200;
const layout = (style: CapStyle) => {
  if (style === "bottom") return { panel: 660, capY: TOP + 1320, capH: 250, gTop: TOP + 660, siteY: 1800, siteH: 120, style };
  const capH = style === "band" ? 220 : style === "slim" ? 160 : 0;
  const panel = (1920 - TOP - SITE_H - capH) / 2;
  const capY = TOP + panel;
  return { panel, capY, capH, gTop: capY + capH, siteY: 1920 - SITE_H, siteH: SITE_H, style };
};
type Layout = ReturnType<typeof layout>;
const CARD_END = 2.5; // the card holds (alive: the guest talks, slow push-ins), then splits open
const OPEN_END = 3.1;
const SPLIT = 1012; // where the card splits: the top half slides up, the bottom half down
const END_HOLD = 2.6;

export type DorkExtra = {
  guestFull: string; // "SELENA PRICE"
  topic: string; // "SHAKESPEARE"
  topicImage: string; // public/ path, the topic picture on the card
  guestPhoto: string; // public/ path, the guest's formal headshot (from their own site) on the card
  guestPhotoPos: string; // object-position of the landscape headshot in the card's photo window
  // Shown in the caption band after the card opens.
  hook: { text: string; orange?: boolean }[];
  hookEnd: number;
  pos: { J: string; G: string }; // object-position of each 1080x960 panel inside the 660 row
};

const Logo: React.FC<{ h: number; style?: React.CSSProperties }> = ({ h, style }) => (
  <Img src={staticFile("jackie/dorkbrand/logo.png")} style={{ height: h, ...style }} />
);

// Navy logo on the green bands sits on a cream badge so it stays readable.
const Badge: React.FC<{ h: number }> = ({ h }) => (
  <div style={{ background: CREAM, borderRadius: h * 0.14, padding: `${h * 0.06}px ${h * 0.12}px`, boxShadow: "0 3px 10px rgba(0,0,0,0.3)" }}>
    <Logo h={h} />
  </div>
);

const Band: React.FC<{ top: number; h: number; children?: React.ReactNode }> = ({ top, h, children }) => (
  <div style={{ position: "absolute", top, left: 0, width: 1080, height: h, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
    {children}
  </div>
);

const Panel: React.FC<{ clip: PodClip; x: DorkExtra; who: "J" | "G"; top: number; h: number; tagTop?: number }> = ({ clip, x, who, top, h, tagTop = 24 }) => (
  <div style={{ position: "absolute", top, left: 0, width: 1080, height: h, overflow: "hidden" }}>
    <OffthreadVideo
      src={staticFile(`${clip.show!.dir}/${clip.id}_${who === "J" ? "top" : "bot"}.mp4`)}
      muted
      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: x.pos[who] }}
    />
    <div style={{ position: "absolute", left: 28, top: tagTop, fontFamily: BEBAS, fontSize: 40, letterSpacing: 3, padding: "4px 16px 0", color: "#fff", background: NAVY, borderLeft: `6px solid ${ORANGE}` }}>
      {who === "J" ? "JACKIE KASHIAN" : x.guestFull}
    </div>
  </div>
);

// The orange stripe between the panels, on the same slant as her cards.
const Stripe: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: "absolute", top: y - 9, left: -40, width: 1160, height: 18, background: ORANGE, transform: "rotate(-1.6deg)", boxShadow: "0 2px 6px rgba(0,0,0,0.35)" }} />
);

const SiteBand: React.FC<{ top: number; h: number; size: number }> = ({ top, h, size }) => (
  <Band top={top} h={h}>
    <div style={{ fontFamily: BEBAS, fontSize: size, letterSpacing: 4, color: "#fff", textShadow: OUTLINE("#123", 3) }}>THEDORKFOREST.COM</div>
  </Band>
);

// Her episode card, rebuilt at full resolution: green logo band with the guest, the guest (a still
// headshot, as on her posts), orange stripe, white panel (logo, episode, topic picture, title), site
// band. Frame 0 is the complete card, so it works as the Instagram cover.
// `open` (0-1) splits it: the top half slides up, the bottom half down.
const Card: React.FC<{ clip: PodClip; x: DorkExtra; open: number }> = ({ clip, x, open }) => {
  const frame = useCurrentFrame();
  const push = interpolate(frame, [0, f(OPEN_END)], [1, 1.07]);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: SPLIT + 30, overflow: "hidden", transform: `translateY(${-open * (SPLIT + 40)}px)` }}>
        <div style={{ position: "absolute", top: 330, left: 0, width: 1080, height: 700, overflow: "hidden" }}>
          <Img src={staticFile(x.guestPhoto)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: x.guestPhotoPos }} />
        </div>
        <Band top={0} h={330}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <Badge h={170} />
            <div style={{ fontFamily: BEBAS, fontSize: 64, letterSpacing: 4, color: "#fff", textShadow: OUTLINE("#123", 3), marginTop: 10 }}>GUEST: {x.guestFull}</div>
          </div>
        </Band>
        {/* The hook on a slim navy banner resting on the stripe, below the guest's chin (also on the cover). */}
        <div style={{ position: "absolute", top: 878, left: 0, width: 1080, height: 140, background: NAVY, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, letterSpacing: 2, paddingBottom: 14 }}>
          {x.hook.map((h) => (
            <div key={h.text} style={{ fontSize: h.orange ? 78 : 46, lineHeight: h.orange ? "80px" : "48px", color: h.orange ? ORANGE : "#fff" }}>{h.text}</div>
          ))}
        </div>
        <div style={{ position: "absolute", top: 1000, left: -40, width: 1160, height: 22, background: ORANGE, transform: "rotate(-2.2deg)" }} />
      </div>
      <div style={{ position: "absolute", top: SPLIT, left: 0, width: 1080, height: 1920 - SPLIT, overflow: "hidden", background: "#fff", transform: `translateY(${open * (1920 - SPLIT + 40)}px)` }}>
        <div style={{ position: "absolute", left: 40, top: 58, width: 420, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Logo h={300} />
          <div style={{ fontFamily: BEBAS, fontSize: 46, color: NAVY, letterSpacing: 2, marginTop: 6 }}>
            WITH <span style={{ color: ORANGE }}>JACKIE KASHIAN</span>
          </div>
          <div style={{ fontFamily: BEBAS, fontSize: 60, color: NAVY, letterSpacing: 2 }}>EPISODE {clip.ep}</div>
        </div>
        <div style={{ position: "absolute", right: 0, top: 18, width: 560, height: 300, overflow: "hidden" }}>
          <Img src={staticFile(x.topicImage)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 22%", transform: `scale(${push})` }} />
        </div>
        <div style={{ position: "absolute", right: 0, top: 338, width: 560, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: BEBAS, letterSpacing: 2 }}>
          <div style={{ fontSize: 92, lineHeight: "96px", color: ORANGE, textShadow: OUTLINE("#8a4a00", 2) }}>{x.guestFull}</div>
          <div style={{ fontSize: 58, lineHeight: "64px", color: NAVY }}>DORKS OUT ABOUT</div>
          <div style={{ fontSize: 92, lineHeight: "96px", color: ORANGE, textShadow: OUTLINE("#8a4a00", 2) }}>{x.topic}</div>
        </div>
        <SiteBand top={1700 - SPLIT} h={220} size={104} />
      </div>
    </AbsoluteFill>
  );
};

// Captions: navy Bebas on the cream band, words appear as they are said; *keyword* in orange with a
// navy outline (pops in a little bigger), the clip's punchline (clip.boxed) on an orange pill.
const Captions: React.FC<{ clip: PodClip; x: DorkExtra; L: Layout }> = ({ clip, x, L }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const onBand = L.style === "band" || L.style === "slim" || L.style === "bottom";
  const slim = L.style === "slim" || L.style === "pill";
  // Text colour: navy on a cream band or pill; white with a navy outline when floating on video.
  const ink = L.style === "float" ? "#fff" : NAVY;
  // Floating words get a thick navy outline plus a soft shadow so they read over any background.
  const FLOAT_SHADOW = "0 10px 22px rgba(0,0,0,0.55)";
  const inkShadow = L.style === "float" ? `${OUTLINE(NAVY, 5)}, ${FLOAT_SHADOW}` : undefined;
  const keyShadow = L.style === "float" ? `${OUTLINE(NAVY, 5)}, ${FLOAT_SHADOW}` : OUTLINE(NAVY, 3);
  const boxH = onBand ? L.capH : 240;
  const style: React.CSSProperties = { position: "absolute", top: onBand ? L.capY : L.capY - boxH / 2, left: 40, width: 1000, height: boxH, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", columnGap: slim ? 16 : 22, fontFamily: BEBAS, letterSpacing: 2 };
  const pill: React.CSSProperties = L.style === "pill" ? { background: CREAM, borderRadius: 22, padding: "8px 26px 0", boxShadow: "0 6px 18px rgba(0,0,0,0.35)", border: `4px solid ${ORANGE}` } : {};
  if (t < x.hookEnd) {
    const o = interpolate(frame, [f(OPEN_END - 0.15), f(OPEN_END + 0.3)], [0, 1], OUT);
    const out = interpolate(frame, [f(x.hookEnd - 0.12), f(x.hookEnd)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (
      <div style={{ ...style, flexDirection: "column", alignItems: "center", opacity: o * out, transform: `translateY(${(1 - o) * 40}px)` }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", ...pill }}>
          {x.hook.map((h) => (
            <div key={h.text} style={{ fontSize: (h.orange ? 116 : 76) * (slim ? 0.8 : 1), lineHeight: slim ? (h.orange ? "92px" : "62px") : h.orange ? "112px" : "80px", color: h.orange ? ORANGE : ink, textShadow: h.orange ? keyShadow : inkShadow }}>{h.text}</div>
          ))}
        </div>
      </div>
    );
  }
  const cap = clip.captions.find((c) => t >= c.t0 && t < c.t1);
  if (!cap) return null;
  const toks = cap.text.split(/(\*[^*]+\*)/).filter((s) => s.trim());
  const words: { w: string; key: boolean; tail?: string }[] = [];
  for (const tok of toks) {
    const key = tok.startsWith("*");
    for (const w of (key ? tok.slice(1, -1) : tok).trim().split(" ")) {
      // Punctuation after a keyword ("*LAUGHING*.") hangs on that word, in navy.
      if (/^[.,?!"']+$/.test(w) && words.length) words[words.length - 1]!.tail = w;
      else words.push({ w, key });
    }
  }
  const long = cap.text.replace(/\*/g, "").length > 26;
  // The whole line glides in and out, so changes between lines never jump.
  const lineIn = interpolate(frame, [f(cap.t0), f(cap.t0 + 0.14)], [0, 1], OUT);
  const lineOut = interpolate(frame, [f(cap.t1 - 0.1), f(cap.t1)], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ ...style, opacity: Math.min(1, lineIn + 0.35) * lineOut, transform: `translateY(${(1 - lineIn) * 10}px)` }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", columnGap: slim ? 16 : 22, maxWidth: 1000, ...pill }}>
      {words.map((wd, i) => {
        const at = f(cap.ws?.[i] ?? cap.t0);
        const pop = interpolate(frame, [at - f(0.03), at + f(0.22)], [0, 1], OUT);
        const grow = interpolate(frame, [at - f(0.03), at + f(0.3)], [0, 1], BACK);
        const boxed = wd.key && clip.boxed.includes(wd.w.replace(/[.,?!"']/g, ""));
        return (
          <span
            key={i}
            style={{
              fontSize: (wd.key ? (long ? 92 : 110) : long ? 76 : 92) * (slim ? 0.86 : 1),
              lineHeight: slim ? "88px" : "100px",
              color: boxed ? "#fff" : wd.key ? ORANGE : ink,
              textShadow: wd.key && !boxed ? keyShadow : boxed ? undefined : inkShadow,
              boxShadow: boxed && L.style === "float" ? FLOAT_SHADOW : undefined,
              background: boxed ? ORANGE : undefined,
              padding: boxed ? "0 16px" : 0,
              borderRadius: boxed ? 14 : 0,
              opacity: pop,
              transform: wd.key ? `scale(${0.7 + 0.3 * grow})` : `translateY(${(1 - pop) * 16}px)`,
              display: "inline-block",
            }}
          >
            {wd.w}
            {wd.tail && <span style={{ color: ink, textShadow: inkShadow ?? "none", background: L.style === "float" ? undefined : CREAM, marginLeft: boxed ? 16 : 0, marginRight: boxed ? -16 : 0 }}>{wd.tail}</span>}
          </span>
        );
      })}
      </div>
    </div>
  );
};

const EndCard: React.FC<{ clip: PodClip; start: number }> = ({ clip, start }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < start) return null;
  const t = frame - start;
  const o = interpolate(t, [0, f(0.3)], [0, 1], OUT);
  const logo = spring({ frame: t, fps, config: { damping: 18, stiffness: 120 } });
  const rise = (d: number) => interpolate(t, [f(d), f(d + 0.4)], [0, 1], OUT);
  const up = (d: number): React.CSSProperties => ({ opacity: rise(d), transform: `translateY(${(1 - rise(d)) * 30}px)` });
  const line = interpolate(t, [f(0.4), f(0.95)], [0, 1], OUT);
  return (
    <AbsoluteFill style={{ background: GREEN, opacity: o, justifyContent: "center", alignItems: "center", flexDirection: "column", fontFamily: BEBAS }}>
      <div style={{ background: CREAM, borderRadius: 40, padding: "40px 60px", transform: `scale(${0.6 + 0.4 * logo})`, boxShadow: "0 12px 36px rgba(0,0,0,0.35)" }}>
        <Logo h={420} />
      </div>
      <div style={{ fontSize: 60, letterSpacing: 6, color: ORANGE, marginTop: 50, textShadow: OUTLINE("#123", 2), ...up(0.2) }}>WITH JACKIE KASHIAN · EP. {clip.ep}</div>
      <div style={{ fontSize: 120, color: "#fff", letterSpacing: 3, textShadow: OUTLINE("#123", 4), ...up(0.33) }}>@JACKIEKASHIAN</div>
      <div style={{ height: 8, width: 560 * line, background: ORANGE, margin: "10px 0 24px" }} />
      <div style={{ fontSize: 56, color: "#fff", letterSpacing: 5, textShadow: OUTLINE("#123", 3), ...up(0.55) }}>FULL EPISODE: THEDORKFOREST.COM</div>
    </AbsoluteFill>
  );
};

// Sound effects sit under the voices and only mark something on screen. `peak` is the file's
// measured main hit (s), so the hit lands on the moment.
const Sfx: React.FC<{ at: number; file: string; peak: number; volume: number }> = ({ at, file, peak, volume }) => (
  <Sequence from={Math.max(0, f(at - peak))} durationInFrames={f(2)} layout="none">
    <Html5Audio src={staticFile(`sfx/${file}`)} volume={volume} />
  </Sequence>
);

// Typography pack (this show's own sound, not the podcast clips'): a pop as each caption's first
// orange keyword pops in, a bouncy hit on the boxed punchline.
const keywordHits = (clip: PodClip) =>
  clip.captions.flatMap((c) => {
    const words = c.text.split(/(\*[^*]+\*)/).filter((t) => t.trim()).flatMap((t) => t.replace(/\*/g, "").trim().split(" ").map((w) => ({ w, key: t.startsWith("*") })));
    const i = words.findIndex((w) => w.key);
    if (i < 0 || !c.ws?.[i]) return [];
    const boxed = clip.boxed.includes(words[i]!.w.replace(/[.,?!"']/g, ""));
    return [{ t: c.ws[i]!, boxed }];
  });

export const DorkClip: React.FC<{ clipId: string; capStyle?: CapStyle }> = ({ clipId, capStyle = "float" }) => {
  const clip = DORK[clipId]!;
  const x = DORK_EXTRA[clipId]!;
  const L = layout(capStyle);
  const frame = useCurrentFrame();
  // The card splits open (eased) onto the live layout, with a slide-up under the voice.
  const open = interpolate(frame, [f(CARD_END), f(OPEN_END)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ease = open < 0.5 ? 4 * open ** 3 : 1 - (-2 * open + 2) ** 3 / 2;
  const endStart = f(clip.length + 0.3);
  const last = f(clip.length) - 1;
  const live = (
    <>
      <Panel clip={clip} x={x} who="J" top={TOP} h={L.panel} />
      <Panel clip={clip} x={x} who="G" top={L.gTop} h={L.panel} tagTop={L.capH === 0 ? 150 : 24} />
    </>
  );
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      {frame <= last ? live : <Freeze frame={last}>{live}</Freeze>}
      <Band top={0} h={TOP}>
        <Badge h={150} />
        <div style={{ fontFamily: BEBAS, color: "#fff", textShadow: OUTLINE("#123", 3), lineHeight: "58px" }}>
          <div style={{ fontSize: 40, letterSpacing: 4, color: ORANGE }}>EPISODE {clip.ep} · GUEST</div>
          <div style={{ fontSize: 64, letterSpacing: 3 }}>{x.guestFull}</div>
        </div>
      </Band>
      {L.capH > 0 && <div style={{ position: "absolute", top: L.capY, left: 0, width: 1080, height: L.capH, background: CREAM }} />}
      {L.style === "bottom" ? <Stripe y={L.gTop} /> : <Stripe y={L.capY} />}
      {L.capH > 0 && <Stripe y={L.style === "bottom" ? L.capY : L.gTop} />}
      <Captions clip={clip} x={x} L={L} />
      <SiteBand top={L.siteY} h={L.siteH} size={L.siteH > 150 ? 72 : 64} />
      {open < 1 && <Card clip={clip} x={x} open={ease} />}
      <Html5Audio src={staticFile(`${clip.show!.dir}/${clip.id}.wav`)} />
      <Sfx at={(CARD_END + OPEN_END) / 2} file="typography-sfx/01-slide-up.wav" peak={0.62} volume={0.22} />
      <Sfx at={OPEN_END + 0.05} file="typography-sfx/04-blur-up.wav" peak={0.05} volume={0.18} />
      {keywordHits(clip)
        .filter((k) => k.t > x.hookEnd)
        .map((k) =>
          k.boxed ? (
            <Sfx key={k.t} at={k.t + 0.1} file="typography-sfx/03-bouncy.wav" peak={0.03} volume={0.2} />
          ) : (
            <Sfx key={k.t} at={k.t + 0.05} file="typography-sfx/02-pop.wav" peak={0.16} volume={0.12} />
          ),
        )}
      <Sfx at={clip.length + 0.3} file="typography-sfx/05-opacity-flicker.wav" peak={0.55} volume={0.24} />
      <EndCard clip={clip} start={endStart} />
    </AbsoluteFill>
  );
};

const DORK_EXTRA: Record<string, DorkExtra> = {
  shake: {
    guestFull: "SELENA PRICE",
    topic: "SHAKESPEARE",
    topicImage: "jackie/dorkbrand/shakespeare.jpg",
    guestPhoto: "jackie/dorkbrand/selena.jpg", // selenaprice.com headshot
    guestPhotoPos: "50% 20%",
    hook: [{ text: "SHAKESPEARE IS" }, { text: "MOSTLY D!CK JOKES", orange: true }],
    hookEnd: 3.9,
    pos: { J: "50% 40%", G: "50% 28%" },
  },
  zomb: {
    guestFull: "MONIQUE SANCHEZ",
    topic: "THE PARANORMAL",
    topicImage: "jackie/dorkbrand/ouija.jpg", // Kennard Novelty Co. Ouija board, 1890 (public domain, Wikimedia Commons)
    guestPhoto: "jackie/dorkbrand/monique.jpg", // anotherfuckinghorrorpodcast.com
    guestPhotoPos: "50% 25%",
    hook: [{ text: "MY PRIEST SAID" }, { text: "ZOMBIES ARE REAL", orange: true }],
    hookEnd: 3.9,
    pos: { J: "50% 40%", G: "50% 28%" },
  },
  chic: {
    guestFull: "MONIQUE SANCHEZ",
    topic: "VICTORIAN BEAUTY",
    topicImage: "jackie/dorkbrand/duplessis.jpg", // Marie Duplessis, the real Lady of the Camellias (public domain)
    guestPhoto: "jackie/dorkbrand/monique.jpg",
    guestPhotoPos: "50% 25%",
    hook: [{ text: "THE VICTORIANS HAD" }, { text: "CONSUMPTIVE CHIC", orange: true }],
    hookEnd: 3.9,
    pos: { J: "50% 40%", G: "50% 28%" },
  },
};

export const DorkClipCompositions: React.FC = () => (
  <>
    {Object.values(DORK).map((c) => (
      <Composition key={c.id} id={`Dork${c.ep}-${c.id}`} component={DorkClip} durationInFrames={f(c.length + 0.3 + END_HOLD)} fps={FPS} width={1080} height={1920} defaultProps={{ clipId: c.id }} />
    ))}
  </>
);
