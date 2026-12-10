// AVE Studio brand tokens. Rules: .claude/skills/ave-brand/SKILL.md
// Use for AVE's own videos (promos, intros, reels about AVE), not client clips.
import {continueRender, delayRender, staticFile} from 'remotion';
import {loadFont as loadGeistMono} from '@remotion/google-fonts/GeistMono';

// Geist Mono (OFL) from Google Fonts: timecodes, labels, metadata.
const {fontFamily: GEIST_MONO} = loadGeistMono('normal', {weights: ['400', '500'], subsets: ['latin']});

// Satoshi (ITF Free Font License, video/commercial use OK) self-hosted in public/fonts/satoshi.
const SATOSHI_WEIGHTS: [string, number][] = [
  ['Regular', 400],
  ['Medium', 500],
  ['Bold', 700],
  ['Black', 900],
];
if (typeof window !== 'undefined' && 'FontFace' in window) {
  const handle = delayRender('Loading Satoshi');
  Promise.all(
    SATOSHI_WEIGHTS.map(([name, weight]) => {
      const face = new FontFace('Satoshi', `url(${staticFile(`fonts/satoshi/Satoshi-${name}.woff2`)}) format("woff2")`, {weight: String(weight)});
      return face.load().then((f) => document.fonts.add(f));
    }),
  )
    .then(() => continueRender(handle))
    .catch((e) => {
      console.error('Satoshi failed to load', e);
      continueRender(handle);
    });
}

export const AVE = {
  black: '#0B0B0A', // Near Black, ~55%
  white: '#F2F0EC', // Warm Off-White, ~40%
  lime: '#C8FF2E', // Acid Lime, ~5%: accents only
  fontSans: 'Satoshi, Inter, sans-serif', // Black 900 headlines, Medium 500 subheads, Regular 400 body
  fontMono: `${GEIST_MONO}, monospace`, // timecodes, categories, labels
  weight: {black: 900, bold: 700, medium: 500, regular: 400},
  taglines: ['Every frame, on purpose.', 'Make every second count.', 'Short-form content that works.'],
} as const;

// 00:00:21:14 style timecode from a frame number.
export const timecode = (frame: number, fps = 30) => {
  const pad = (n: number) => String(Math.floor(n)).padStart(2, '0');
  const s = frame / fps;
  return `${pad(s / 3600)}:${pad((s / 60) % 60)}:${pad(s % 60)}:${pad(frame % fps)}`;
};
