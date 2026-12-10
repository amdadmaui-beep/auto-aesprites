---
name: ave-brand
description: AVE Studio's own brand identity (colours, fonts, logo, layout and graphic rules). Use for anything that represents AVE Studio itself - promos, ads, intros, reels about AVE, the website, social posts, thumbnails, portfolio/case-study cards, pitch decks, one-pagers, invoices, email signatures, outreach visuals. NOT for client clips (Jackie, Brenda and other client edits keep their own house styles).
---

# AVE Studio brand identity

Position: a modern, premium creative production studio, not "another video-editing agency".
Feel: editorial design + creative production + precision. Bold type, generous negative space,
strong contrast, subtle editing-inspired details. Reference board: `video/public/ave/brand/brand-board.webp`.

Taglines: **"Every frame, on purpose."** · **"Make every second count."** · "Short-form content that works."
Descriptor: SHORT-FORM VIDEO EDITING / CONTENT PRODUCTION STUDIO · EDITING · PRODUCTION · CONTENT SYSTEMS

## 1. Colours (the only three)

| Name | Hex | Use |
|---|---|---|
| Near Black | `#0B0B0A` | Main background, logo on off-white |
| Warm Off-White | `#F2F0EC` | Light background, text on black, logo on black |
| Acid Lime | `#C8FF2E` | Accent only: buttons, timeline markers/playhead, highlighted words, active states, small underlines |

Mix: **55% black · 40% off-white · 5% lime.** Black and off-white always dominate; lime is never a background
for a whole section (only small chips/buttons). No other accent colours, no gradients, no pure #000/#FFF.

## 2. Fonts

- **Satoshi** (primary, Fontshare, free for commercial use): Black = headlines, Medium = subheadings, Regular = body.
- **Geist Mono** (secondary, Vercel/Google Fonts, OFL): Medium for timecodes, categories, nav labels,
  production metadata, e.g. `01 / HOOK — 00:21 — EXPORT READY`. Often uppercase and letter-spaced.
- Installed in `video/`: Satoshi self-hosted in `video/public/fonts/satoshi/` (Regular/Medium/Bold/Black, licence FFL.txt),
  Geist Mono via `@remotion/google-fonts`. Importing `video/src/ave/brand.ts` loads both. Check card: `AveBrandCard`.
  Never use Bebas or script fonts for AVE's own brand.

## 3. Logo

- Keep the current rounded AVE symbol. White (off-white) version on black, black version on off-white.
- Full logo: AVE with **S T U D I O** widely letter-spaced underneath.
- Never recolour it lime, never add effects, shadows or outlines, leave clear space around it.

## 4. Layout and graphics

- Headlines: large, bold, tightly spaced (negative tracking), **one strong idea per design**.
- Generous spacing, clean grid alignment, minimal decoration.
- Editing-inspired details only: crop marks (corner brackets), timelines, waveforms, timecodes
  (`00:00:21:14`), play/pause indicators, playhead, small production labels (HOOK / PUNCH / TAG).
- Lime underline swoosh or lime highlight on the one key word.
- Social: repeatable templates for portfolio clips, case studies, service explainers and calls to action.
  The HOOK / PUNCH / TAG card trio (dark photo, big white word, lime timecode chip) is the house template.

## 5. Voice

Confident, short, human (Jeff, founder). See `.claude/product-marketing.md` and the outreach-voice memory.

## In code

Remotion tokens: `video/src/ave/brand.ts` (`AVE.black`, `AVE.white`, `AVE.lime`, font names, timecode helper).
Web/CSS: `--ave-black:#0B0B0A; --ave-white:#F2F0EC; --ave-lime:#C8FF2E;`.
