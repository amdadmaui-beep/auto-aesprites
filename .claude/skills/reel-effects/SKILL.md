---
name: reel-effects
description: Library of 16 named on-screen effects for vertical talking-head reels built in Remotion (headline wall, zoom-through cut, vertigo, green screen, phone mockup, digital zoom, paper cut, ui world, orbit, frame break, doodle boil, sticky text, before + after, pull-back reveal, depth scatter, comment bubble), plus the reel's overlay look and its trial-reel workflow. Use when the user names any of these effects, says "reel effects", "the 16 effects", "the effects video", or asks to make a talking-head reel look edited and animated.
---

# reel-effects

Our own recipes for the 16 effects shown in a reference reel ("16 video effects claude can create",
`Downloads/20sl76.mp4`, 35 s, 720x1280). The creator's original skill was gated behind a DM, so these are
rebuilt from the frames. Build everything in Remotion in `video/` (see `remotion-best-practices`).

Always also follow `ave-qa` (never cut dialogue, QA the exported file) and `caption-accuracy` for any words on screen.

## Look of the reference reel

- 9:16, one locked talking-head shot (no face chasing; see the steady-crop rule in memory).
- Title at top: two lines, white bold sans, tight tracking, the number in yellow (`#F5E663`-ish).
- Captions: lowercase, white bold sans, centred around chest height; the key word of a line is bigger and yellow.
- Effect list as a HUD: two dark translucent rounded panels under the title, `01..08` left and `09..16` right,
  small grey numbers, the active item turns yellow and bold while its effect plays.
- Every effect lasts ~1-2 s and lands on the word that names it. Pace: one effect per spoken beat.
- Pop-in UI cards: rounded, soft shadow, spring in (`spring({damping: 14})`), out in 6-8 frames.

## Person cutout (needed by paper cut, doodle boil, depth scatter, frame break, sticky text)

Several effects put graphics *behind* the speaker or outline them. Make a per-frame alpha matte once:
`rembg` or MediaPipe selfie segmentation over the clip -> PNG sequence or a ProRes 4444 / WebM-alpha video in
`video/public/<project>/matte/`. Layer order: background plate -> behind-graphics -> cutout -> front graphics.
Run it through `video/tools/track.py` (long job). If no matte exists, say which effects are skipped.

## The 16 effects

| # | Name | What it is | How to build |
|---|---|---|---|
| 01 | headline wall | Torn-paper newspaper clippings ("claude can now edit your videos") fly in and stack around the speaker, one big main headline with a yellow highlighter swipe | Serif headline on off-white paper with a torn-edge SVG mask; enter with motion blur from off-screen + slight rotation; highlighter = yellow rect scaling X 0->1 behind the words |
| 02 | zoom-through cut | Punch through the frame into the next shot | Scale 1->2.5 with heavy blur on the last 6 frames, next shot starts at 2.5->1 with blur fading out |
| 03 | vertigo | Dolly-zoom feel: speaker stays, background stretches | Cutout stays fixed; background plate scales 1->1.25 while cutout scales 1.25->1 (or reverse) over ~1 s |
| 04 | green screen | Speaker composited into another clip behind them | Cutout over a new background plate. Only use footage we have rights to (the reference used a famous music video: not OK for client work) |
| 05 | phone mockup | A phone with a fake app/landing page pops up beside the speaker | Rounded phone frame component holding a screenshot or a mini Remotion scene; spring in from the side, slight tilt |
| 06 | digital zoom | Camera-viewfinder look: zoom on face with REC dot, timecode and corner brackets | Scale 2x toward the face, add red REC dot + running timecode + 4 corner brackets, short blur on the zoom |
| 07 | paper cut | Speaker cut out with a thick white sticker border over a torn-paper / graph-paper collage, ransom-note letters | Dilate the matte ~10 px for the white border, collage background, cut-out letter tiles (mixed fonts, black/yellow/white) |
| 08 | ui world | Editor UI floats over the shot: prompt box ("edit my reel"), progress %, timeline strip, preview card | Glassy dark panels, typing animation in the prompt, progress counting up, timeline thumbnails sliding |
| 09 | orbit | Thumbnail cards orbit around the speaker in 3D | Cards on a circle, `rotateY` per card + perspective, cards behind the speaker go behind the cutout |
| 10 | frame break | The video shrinks into a card (IG post / phone frame) on a blurred dark copy of itself | Main video scales to ~70% with rounded corners and a shadow; background = same video, blurred and darkened; can add IG UI (name, follow, likes) |
| 11 | doodle boil | Hand-drawn scribble outlines and sparkles trace the speaker, jittering | Outline paths from the matte contour, 2-3 colours (white, yellow, pink), redraw with small random offsets every 3 frames ("boil"), stroke-dashoffset draw-on |
| 12 | sticky text | A label (`12 sticky text`) sticks to the speaker's fingertip and follows the hand | Track the fingertip (MediaPipe hands) to keyframes, yellow pill label on those positions, slight rotation follows the motion |
| 13 | before + after | A glowing vertical wipe line splits raw vs edited, with "before"/"after" tags | Two layers, clip-path inset moving left->right, white glow line on the edge, small pill tags at the bottom |
| 14 | pull-back reveal | Camera pulls back to show the shot inside an editor (timeline, checklist "cut pauses / add effects / export", effect list) | Scale the video into a mock editor UI; checklist ticks one by one; playhead moves on the coloured effect-clip timeline |
| 15 | depth scatter | Giant 3D word ("depth") behind the speaker, then a word ("scatter") bursts into particles | Big extruded text between plate and cutout; second word splits into letters/particles flying out with blur |
| 16 | comment bubble | Comment-to-DM bubble: viewer comments a keyword, reply "Sent it to you" with a heart | Two chat bubbles with avatars and a connector line, spring in one after the other, heart pops on the first |

## Workflow from the reference (optional)

The reel's pitch: one talking-head video -> ~10 "trial reels" with different hooks/effects -> posted automatically,
plus carousels. If the user wants that: make variants as separate compositions sharing one source clip (different
hook text, first effect, caption style), render each, then schedule with the `postiz` or `socialrobot-post-scheduling`
skill only after the user approves the posts.

## Before delivering

- Each effect's label/caption matches the spoken word (`caption-accuracy`).
- No effect covers the mouth on a punchline, and no effect starts mid-word unless it lands on that word.
- QA the rendered file (`ave-qa`), and say which effects were skipped (for example no matte, no hand tracking).
