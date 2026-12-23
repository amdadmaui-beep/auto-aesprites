---
name: smooth-motion
description: Jeff's smoothness standard for any motion piece - the easing curves, overlaps and continuity rules measured from the ChatGPT "Unleash your Creativity" spec film he called perfect (Dec 2026). Use for every promo, spec ad, intro, logo reveal, UI animation, transition, kinetic type or motion graphic, whenever the user says "smooth", "easing", "ease in / ease out", "less stiff", "make it flow", or "like the ChatGPT one", and when checking motion that feels stiff.
---

# Smooth motion

Measured frame by frame from the ChatGPT spec film. In the `auto-aesprites` repo the code is
`video/src/ChatGptAsk.tsx`, with its keyframes in `video/src/chatgpt/tracks.json`.
Jeff approved it with "perfect ... i like this smoothness and easing and easing out and in and the principle behind it".

**In one line: everything starts softly, gets fast early, then takes a long time to settle, and the next thing
starts before the last one has finished.**

## 1. The curve: soft start, early peak, long settle

For most moves, top speed comes 20-40 % of the way through (not in the middle), at 2.5-4x the average speed, and
90 % of the distance is done by about 60 % of the time. The rest is a slow settle.
A symmetric ease-in-out looks mechanical. Linear looks broken.

| Move | Length | `Easing.bezier(...)` | Peak speed at |
|---|---|---|---|
| Camera pan to the next thing | 1.4 s | `0.40, 0.15, 0.00, 0.92` | 22 % |
| Logo or title slides into place | 1.3 s | `0.54, 0.10, 0.00, 0.96` | 31 % |
| Object spin that comes to rest | 1.1 s | `0.67, 0.00, 0.30, 1.00` | 48 % |
| Shape becomes another shape | 0.6-0.7 s | `0.55, 0.12, 0.22, 1.00` | 36-40 % |
| Window opens to full screen | 0.6 s | `0.73, 0.04, 0.44, 0.93` | 58 % |
| Something rises in from off screen | 1.1 s | `0.02, 0.00, 0.00, 1.00` | right away |
| Small settle after landing (104 % to 100 %) | 0.9 s | `0.06, 0.02, 0.24, 0.86` | right away |

- **Already on screen and starts moving:** ease in and out.
- **Comes from off screen:** ease out only, because it is already moving.
- **Leaving:** drift slowly, then speed up until the transition takes over (the photo lifts 2, 4, 6, 9, 13, 18, 24 px
  into the wipe). Never stop before a transition.
- No bounce or overshoot unless the piece is playful.

## 2. Overlap: never wait for a move to finish

- Start the next move while the current one is still settling.
- Give one object several overlapping changes (spin, shrink, slide), each with its own start and length.
- No frame is fully still before the final logo hold. During a "hold", something keeps drifting or settling.

## 3. Continuity: things become other things

- No hard cuts and no fade-to-next. The disc flattens into the prompt bar, the send button grows into the photo, one
  glowing disc carries the last scene out and the end card in.
- **One camera.** Items that belong together move as one rigid group (bar, logo and icons share one zoom and
  position). Animate the camera, not each item.
- **Reveal, don't resize.** Open a growing window over the photo instead of scaling the photo up.
- One travelling element (a light running round the edge) leads the eye to where the next thing happens.

## 4. Type

- Letters fade in left to right, 17-30 ms apart, each one coming out of a blur over about 0.3 s.
- Grey first, full white about 0.7 s later, so the word seems to light up.
- Typed text runs at about 22 characters a second while the camera drifts along with it.

## 5. Building it

- 60 fps. Run keyframe tables through one smooth spline (monotone cubic or Hermite), not a chain of separate eases:
  separate eases stop dead at every key.
- When keys come from measuring a reference, smooth them, or the 1 px reading error jitters at 60 fps.
- Clamp anything that can't go negative (corner radius, blur, opacity). A spline can dip below zero for one frame and
  the shape flashes.

## 6. Check it before showing it

1. Compare each frame with the next one. A single frame that jumps more than 2x its neighbours is a glitch or a hidden
   cut: look at those frames at full size.
2. With a reference, in the `auto-aesprites` repo:
   `python .claude/skills/spec-ad-style/tools/motion_check.py ref.mp4 ours.mp4`
3. Check the holds too. If the reference still drifts and ours is frozen, it reads as stiff.

## Where it does not apply

Client clip styles win. Stand-up and podcast clips keep small, calm cards and their own house style: use the curves from
section 1 there, not the camera moves or morphs.
