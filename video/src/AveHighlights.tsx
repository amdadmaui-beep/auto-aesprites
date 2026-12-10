// AVE Studio Instagram highlights (Nov 28, 2026): RESULTS (before vs after views) and LOVE (client words).
// 1080x1920 story frames, AVE brand (ave-brand skill). Client faces, other people's avatars/handles,
// email addresses and links are blurred in business/marketing/highlights/blur.py before they land here.
// Key content stays inside the story safe area (y 250-1670).
import React from "react";
import { AbsoluteFill, Img, Still, staticFile } from "remotion";
import { AVE } from "./ave/brand";

const W = 1080, H = 1920;
const img = (n: string) => staticFile(`ave/highlights/${n}.png`);

const Frame: React.FC<{ label: string; idx?: string; children: React.ReactNode }> = ({ label, idx, children }) => (
  <AbsoluteFill style={{ background: AVE.black, color: AVE.white, fontFamily: AVE.fontSans }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(200,255,46,.10), rgba(0,0,0,0) 55%)" }} />
    <div style={{ position: "absolute", top: 230, left: 80, right: 80, display: "flex", justifyContent: "space-between", fontFamily: AVE.fontMono, fontSize: 26, letterSpacing: 3, color: AVE.white, opacity: 0.75 }}>
      <span><span style={{ color: AVE.lime }}>●</span> AVE STUDIO · {label}</span><span>{idx}</span>
    </div>
    {children}
    <div style={{ position: "absolute", bottom: 250, left: 0, right: 0, textAlign: "center", fontFamily: AVE.fontMono, fontSize: 26, letterSpacing: 2, opacity: 0.7 }}>@avestudio.production</div>
  </AbsoluteFill>
);
const Pill: React.FC<{ children: React.ReactNode; on?: boolean }> = ({ children, on }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontFamily: AVE.fontSans, fontWeight: 700, fontSize: 30, padding: "6px 22px", borderRadius: 8, background: on ? AVE.lime : "rgba(242,240,236,.14)", color: on ? AVE.black : AVE.white }}>
    <span style={{ width: 14, height: 14, borderRadius: 99, border: `3px solid ${on ? AVE.black : AVE.white}` }} />{children}
  </span>
);
const Shot: React.FC<{ n: string; w: number; crop?: [number, number, number, number]; srcW: number; srcH: number; dim?: boolean }> = ({ n, w, crop, srcW, srcH, dim }) => {
  const [cx, cy, cw, ch] = crop ?? [0, 0, srcW, srcH];
  const s = w / cw;
  return (
    <div style={{ width: w, height: ch * s, overflow: "hidden", borderRadius: 18, position: "relative", boxShadow: "0 20px 50px rgba(0,0,0,.6)", border: "2px solid rgba(242,240,236,.12)" }}>
      <Img src={img(n)} style={{ position: "absolute", left: -cx * s, top: -cy * s, width: srcW * s, height: srcH * s, filter: dim ? "grayscale(1) brightness(.75)" : undefined }} />
    </div>
  );
};
const Big: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 118 }) => (
  <div style={{ fontWeight: 900, fontSize: size, lineHeight: 0.98, letterSpacing: -3 }}>{children}</div>
);
const L: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: AVE.lime }}>{children}</span>;

// ---------- highlight covers ----------
const Cover: React.FC<{ word: string; glyph: string }> = ({ word, glyph }) => (
  <AbsoluteFill style={{ background: AVE.black, alignItems: "center", justifyContent: "center", fontFamily: AVE.fontSans }}>
    <div style={{ width: 520, height: 520, borderRadius: 999, background: AVE.lime, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", color: AVE.black }}>
      <div style={{ fontWeight: 900, fontSize: 230, lineHeight: 0.9 }}>{glyph}</div>
      <div style={{ fontWeight: 900, fontSize: 62, letterSpacing: 2, marginTop: 10 }}>{word}</div>
    </div>
  </AbsoluteFill>
);

// ---------- RESULTS ----------
const R1: React.FC = () => (
  <Frame label="RESULTS" idx="01 / 04">
    <div style={{ position: "absolute", top: 320, left: 80, right: 80 }}>
      <Big>Same comedian.<br />Up to <L>15x</L> the views.</Big>
      <div style={{ fontWeight: 500, fontSize: 40, marginTop: 26, opacity: 0.8 }}>Brenda Pontiff, stand-up comedian</div>
    </div>
    <div style={{ position: "absolute", top: 680, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 26 }}>
      <div><Pill>Before</Pill><div style={{ height: 16 }} /><Shot n="8" w={470} srcW={721} srcH={546} dim /></div>
      <div><Pill on>After AVE</Pill><div style={{ height: 16 }} /><Shot n="7" w={740} srcW={1056} srcH={521} /></div>
    </div>
  </Frame>
);
const Pair: React.FC<{ idx: string; head: React.ReactNode; who: string; a: string; aw: number; ah: number; b: string; bw: number; bh: number }> = ({ idx, head, who, a, aw, ah, b, bw, bh }) => (
  <Frame label="RESULTS" idx={idx}>
    <div style={{ position: "absolute", top: 320, left: 80, right: 80 }}>
      <Big>{head}</Big>
      <div style={{ fontWeight: 500, fontSize: 40, marginTop: 26, opacity: 0.8 }}>{who}</div>
    </div>
    <div style={{ position: "absolute", top: 690, left: 80, right: 80, display: "flex", gap: 40, alignItems: "flex-start" }}>
      <div style={{ flex: 1 }}><Pill>Before</Pill><div style={{ height: 16 }} /><Shot n={a} w={440} srcW={aw} srcH={ah} dim /></div>
      <div style={{ flex: 1 }}><Pill on>After AVE</Pill><div style={{ height: 16 }} /><Shot n={b} w={440} srcW={bw} srcH={bh} /></div>
    </div>
  </Frame>
);
const R2: React.FC = () => <Pair idx="02 / 04" head={<>8K → <L>63.5K</L><br />views.</>} who="Jackie Kashian, stand-up comedian" a="9" aw={361} ah={551} b="10" bw={380} bh={579} />;
const R3: React.FC = () => <Pair idx="03 / 04" head={<>894 → <L>3,558</L><br />views.</>} who="The Dork Forest podcast" a="11" aw={389} ah={565} b="12" bw={357} bh={543} />;
const R4: React.FC = () => (
  <Frame label="RESULTS" idx="04 / 04">
    <div style={{ position: "absolute", top: 520, left: 80, right: 80 }}>
      <Big size={130}>We don't just<br />edit clips.</Big>
      <div style={{ height: 40 }} />
      <Big size={130}><L>We grow the<br />account.</L></Big>
      <div style={{ fontWeight: 500, fontSize: 44, marginTop: 50, lineHeight: 1.35, opacity: 0.85 }}>Best moments found, edited in your own look, posted at the right time, and a plan to reach new viewers every month.</div>
      <div style={{ marginTop: 70 }}><Pill on>DM us to grow yours</Pill></div>
    </div>
  </Frame>
);

// ---------- LOVE (testimonials) ----------
const Quote: React.FC<{ idx: string; quote: React.ReactNode; who: string; shots: { n: string; w: number; srcW: number; srcH: number; crop?: [number, number, number, number] }[] }> = ({ idx, quote, who, shots }) => (
  <Frame label="CLIENT LOVE" idx={idx}>
    <div style={{ position: "absolute", top: 320, left: 80, right: 80 }}>
      <div style={{ fontWeight: 900, fontSize: 200, lineHeight: 0.6, color: AVE.lime }}>“</div>
      <Big size={92}>{quote}</Big>
      <div style={{ fontFamily: AVE.fontMono, fontSize: 30, marginTop: 30, letterSpacing: 2, color: AVE.lime }}>— {who}</div>
    </div>
    <div style={{ position: "absolute", top: 860, left: 80, right: 80, display: "flex", flexDirection: "column", gap: 28, alignItems: "center" }}>
      {shots.map((s, i) => <Shot key={i} n={s.n} w={s.w} srcW={s.srcW} srcH={s.srcH} crop={s.crop} />)}
    </div>
  </Frame>
);
const T1: React.FC = () => <Quote idx="01 / 03" quote={<>I watched both clips and they are <L>great!!!</L></>} who="BRENDA PONTIFF, COMEDIAN" shots={[
  { n: "17", w: 920, srcW: 1572, srcH: 171, crop: [30, 8, 560, 160] },
  { n: "13", w: 920, srcW: 650, srcH: 833, crop: [20, 10, 625, 205] },
]} />;
const T2: React.FC = () => <Quote idx="02 / 03" quote={<>These look <L>outstanding.</L> Really well done!</>} who="DEBI BRADSHAW, COMEDIAN" shots={[
  { n: "16", w: 920, srcW: 1596, srcH: 139, crop: [20, 0, 640, 139] },
  { n: "14", w: 920, srcW: 1130, srcH: 825, crop: [480, 10, 640, 185] },
]} />;
const T3: React.FC = () => <Quote idx="03 / 03" quote={<>This is <L>good.</L> Thank you</>} who="THE DAVIDSYN CO." shots={[
  { n: "18", w: 920, srcW: 1675, srcH: 580, crop: [50, 465, 520, 110] },
]} />;

export const AveHighlightStills: React.FC = () => (
  <>
    <Still id="HL-Results-Cover" component={() => <Cover word="RESULTS" glyph="↗" />} width={W} height={H} />
    <Still id="HL-Love-Cover" component={() => <Cover word="LOVE" glyph="“" />} width={W} height={H} />
    <Still id="HL-Results-1" component={R1} width={W} height={H} />
    <Still id="HL-Results-2" component={R2} width={W} height={H} />
    <Still id="HL-Results-3" component={R3} width={W} height={H} />
    <Still id="HL-Results-4" component={R4} width={W} height={H} />
    <Still id="HL-Love-1" component={T1} width={W} height={H} />
    <Still id="HL-Love-2" component={T2} width={W} height={H} />
    <Still id="HL-Love-3" component={T3} width={W} height={H} />
  </>
);
