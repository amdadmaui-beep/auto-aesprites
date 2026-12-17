---
name: spec-ad-style
description: The AVE "spec ad" editing style for 16:9 tech / AI product ads made fully in code, taken from the Gemini "One Question" spec ad (Dec 2026). Use whenever the user says "spec ad style", "Gemini style", "edit it like the Gemini ad", "make a spec ad for <product>", or asks for a premium product-launch film with a 3D logo mark, a chat/prompt UI, camera moves, motion blur and a music-cut sound design. Also use when cloning a reference ad frame by frame (with the reanimate skill).
---

# Spec ad style ("Gemini style")

The reference build is the Gemini spec ad, scheduled on Instagram (@avestudio.production) for Dec 18, 2026:
- Code: `video/src/GeminiAsk.tsx` (composition `GeminiAsk`, 1920x1080, **60 fps**, 666 frames, 11.1 s).
- Export: `video/out/gemini/final/Gemini - spec ad - One Question v3 60fps.mp4`.
- Motion spec, timing tables per scene: `references/gemini-motion-spec.md`.
- Soundtrack mixer: `tools/mix_example.py`. QA tools: `tools/motion_check.py` and `tools/pair_sheet.py`.

Start from `GeminiAsk.tsx`, not from scratch: swap the copy, the brand mark, the colours and the UI, and keep
the motion engine (keyframe curves, ghost blur, camera, directional blur).

In one line: **a brand mark that is a living 3D object, flying through four beats (hook line, product UI,
answer, logo lockup). Camera pushes and whip pans with real motion blur, every move eased, nothing at a
constant speed. Cut to a 105-125 BPM track with a hit on each scene change.**

## Format

- 1920x1080 (16:9), **60 fps**, about 11 s. H.264 and AAC 256k. Loudness -14 LUFS, true peak under -1.5 dBTP.
- For Reels/TikTok reach, also make a 9:16 version: reframe each scene, don't letterbox it.
  A 16:9 Reel shows as a thin strip.
- Last line on screen, small and faint: "Spec concept by AVE Studio, not affiliated with <Brand>".
  Spec ads use a real brand's name and logo, so that line always stays.
- **No colour grade.** Keep the colours flat: deep navy/black backgrounds (#010206), soft blue glows,
  white Google-Sans-style type.

## The four beats (Gemini timings, scale them to the new piece)

| Beat | Gemini time | What happens |
|---|---|---|
| 1. Hook line | 0-2.37 s | A headline types in word by word, with a gradient on the key word ("Everything"). A small 3D mark and a 3D paper-plane cursor fly around it. A coloured beam glows in the background. The words erase right to left, then a **one-frame white flash** cuts to beat 2. |
| 2. Product UI | 2.37-5.7 s | Outline arcs fly past the frame edges. The chat UI ("Hi Jeff, Ready when you are.", prompt bar, model picker, mic, send) sits under a camera that **pushes in and whip-pans** right, then left. The prompt types, the mark flips and flies off. The send button travels to centre, then the whole UI **drops with a vertical blur and goes to black**. |
| 3. Answer | 5.6-9.0 s | Black, then a top glow builds slowly. A dot gets a rainbow ring and springs into the 2D sparkle. The answer types in rainbow letters that fade to white. Image cards orbit in 3D and land in a row with a stagger, while the camera slowly pulls back. Everything fades. |
| 4. Logo lockup | 8.7-11.1 s | A big 3D mark falls in from the top right with motion blur, wobbles, **squashes and stretches into a rainbow ribbon**, and the ribbon sweeps out the wordmark (letters revealed right to left). The ribbon shrinks into the small sparkle above the wordmark. The disclaimer fades in. |

## Motion rules (what makes it feel smooth, not stiff)

These come from the round where Jeff said parts "look so stiff". Each rule fixed a measured problem.

- **Keyframe tables + Hermite curves** (`herm(t, [[t, v], ...])`) for every property. Take the keys from the
  reference at 10 fps first, then check them at 30 fps around fast moves.
- **No constant-speed spins.** A spin like `rz = t * 1.6` looks robotic. Keyframe it so it speeds up through
  moves and settles at rest.
- **Flatten on the axis that reads right.** The Euler order matters. With 'ZYX', a flatten on rx followed by a
  large rz shows up as a vertical sliver. Settle rz first (e.g. at 90°), then flatten on the other axis so the
  shape goes wide.
- **Squash and stretch stays chunky.** Stretch about 1.75x and squash to about 0.7x. A needle-thin squash looks
  cheap. A small "puff" (+6-8 %) right before the squash gives it weight.
- **Motion blur ramps with speed.** Use 7 ghost copies at 0.42 alpha. The shutter grows smoothly with speed
  (`0.6 * clamp((speed - 4) / 26)`), so it never switches from 1 copy to 7 in one frame. Measure speed per
  1/30 s (`DT`), so the blur looks the same at 60 fps.
- **Camera whips use directional blur**: an SVG `feGaussianBlur stdDeviation="X 0"` on the UI layer, driven by
  camera speed. Keep the background glows on a separate layer with no filter, or they band.
- **Scene exits hold, then go black.** The UI drops with a growing vertical blur and fades out over the last
  2-3 frames to **black**. The next scene's glow then builds over about 0.6 s (44 % after 0.13 s, 60 % after
  0.33 s, 84 % after 0.63 s). Never cross-cut to the next scene at full brightness.
- **One-frame flash** at the beat-1 to beat-2 cut. Time it by seconds, not frame numbers, so it survives a
  change of fps.
- **Staggered landings** (35 ms per item), with eased in-out, for cards and rows.
- **Typing**: per-letter timings with a quick start and an even finish. Each new letter appears in a rainbow
  colour, then fades to white.
- Gotchas: `background-clip:text` renders as a solid box in Remotion's Chromium, so colour each letter instead.
  Draw icon glyphs like ⌄ as SVG (the font renders "⌄" as ","). Use an unlit `meshBasicMaterial` with
  vertex colours for the mark so the colours stay saturated.

## 3D mark

- Gemini: a pillow-shaped 4-point star (superellipse rim exponent 2.45, 7 rings, thickness 0.2). Vertex
  colours by angle (blue right, red top, yellow left, green bottom), blended with smoothstep, centre #4a86f2.
- The 2D sparkle uses the same outline (exponent 2.6): a blue fill plus red, yellow and green radial gradients.
- `ThreeCanvas` with an orthographic camera in pixel units: `px(x, y) = [x*W - W/2, H/2 - y*H, 0]`.
- For another brand, build its mark the same way: a soft extruded shape with vertex colours, unlit.

## Sound (music-cut, effects on every beat)

- Music: a 105-125 BPM electronic track (Gemini: Mixkit mk-1168, 105 BPM, the same tempo as the reference).
  Line up a **downbeat and a section change on the flash cut**: music offset = downbeat time - flash time.
  Pick the track with `earshot rank` and the beats with `earshot timeline --json`.
- Music envelope: fade in over 0.35 s, sit about 5 dB lower before the flash and dip 7 dB right before it.
  Full level from the flash on. Dip 11 dB just before the logo hit, come back on the hit, fade out over the
  last 1.2 s.
- Effects from `video/public/sfx` (onset or peak placed on the picture moment):

  | Moment | Effect |
  |---|---|
  | Cursor / mark flies in | `trending-sfx/06-deep-whoosh` (peak) |
  | Flash cut | `premium-sfx/06-bass-hit` (peak) and a deep-whoosh |
  | Prompt / answer typing | `saas-ui-sfx/01-phone-typing`, quiet |
  | Send pressed | `premium-sfx/05-mac-click` |
  | UI drop | `typography-sfx/04-blur-up` (a shutter click) |
  | Sparkle appears | `trending-sfx/05-sparkle` |
  | Cards appear / land | `typography-sfx/02-pop`, `saas-ui-sfx/08-click-digital-3` |
  | Big mark enters | deep-whoosh |
  | Logo | bass-hit (peak on the squash), sparkle on the small sparkle landing |

- Mix with `tools/mix_example.py` (numpy, deterministic). Then raise the gain to -14 LUFS and run
  `alimiter` (limit 0.80), and mux the result onto the silent render with ffmpeg.
- Check it with `earshot timeline <film> --cues cues.json` (Gemini: 12/12 cues within 100 ms) and
  `earshot sheet`. A person still has to listen before it ships: say that plainly.
- Voiceover: optional. The Gemini piece has none. If one is wanted, quote Fish TTS with `dry_run` first.

## Workflow

1. **Reference first.** If there's a reference ad, use the `reanimate` skill. Make 10 fps sheets of the whole
   ad and 30 fps sheets of every transition, and write the per-scene keyframe tables into a spec. Never
   eyeball it: Jeff rejected v1 ("not even close") until it was rebuilt frame by frame.
2. Build in Remotion. Bundle once with a small public folder (fonts and needed files only). `video/public` is
   24 GB and fills C: if Remotion copies it:
   `npx remotion bundle --public-dir=<small dir> --out-dir=<bundle>`, then
   `python tools/track.py --label "..." -- npx.cmd remotion render <bundle> <Id> <out> [--scale=0.5]`.
   In Git Bash, `track.py` needs `npx.cmd`.
3. Do test renders at `--scale=0.5`. Compare with the reference every round:
   - `python .claude/skills/spec-ad-style/tools/motion_check.py ref.mp4 ours.mp4` flags moments that jump
     harder than the reference and shows brightness curves (that's how the early cut, the bright fade-in and
     the dim exit were found).
   - `python .claude/skills/spec-ad-style/tools/pair_sheet.py ref.mp4 ours.mp4 out.jpg 0.5,1.5,...` gives
     ref | ours frames.
   - A side-by-side video: `ffmpeg -i ref -i ours -filter_complex "[0:v]scale=960:540[a];[1:v]scale=960:540[b];[a][b]hstack"`.
4. Deliver: the ad, the side-by-side video and two frame-by-frame sheets, in `video/out/<client>/final/`.
   Move older versions to `older-versions/`. Clean Remotion Temp bundles older than 1 hour.
5. Posting, if asked: schedule with Metricool (brand `avestudio.production`, Instagram only). Pick the time
   with `getBestTimeToPostByNetwork` (Gemini: Fri 10:00 Manila). Upload to Drive and set **that one file** to
   anyone-with-link (Metricool can't read private Drive files). Confirm the caption, time and account with
   Jeff before scheduling.

## Known gaps in the Gemini build (fix these next time)

- The big logo mark should be puffier and rounder, with softer edges (the reference looks inflated).
- Around 8.0 s, the image cards land about 0.1 s later than the reference.
- Small jumps left at 8.83 s and 9.53 s on `motion_check`. The 2.43 s flag is the white flash in both,
  so it isn't a real problem.
