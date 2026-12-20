---
name: ave-kinetic-style
description: AVE Studio's approved kinetic-caption editing style (signed off Dec 2026 on the talking-head v4 edit). Use for ANY talking-head, reel, short or kinetic-typography edit for AVE Studio or its clients, whenever captions, animated text or motion graphics go on footage, and whenever the user says "our style", "the usual style", "like the last edit", "smooth", or asks for an edit without naming another style.
---

# AVE kinetic style (approved v4)

The user signed this off with: "this is what I'm looking for — the principle of smoothness and animation, ease in and
ease out and everything, remember that." Treat it as the house style. Don't regress any rule below without being asked.

Engine: `kinetic-reel/` (HTML + GSAP, rendered frame by frame). The approved numbers are the `M` constants in
`kinetic-reel/index.html` as of commit `8216ca5` (marked "APPROVED HOUSE STYLE" in the file). Reuse them; don't re-tune from scratch.

## The principles

1. **Every word is its own animation.** Words enter one at a time, when they are spoken (+50 ms), at least 2 frames
   (67 ms) apart in reading order. Never animate a line or a block as one piece. (`WORD_GAP` in make_timeline.py.)
2. **Ease out on the way in, ease in on the way out.** Entries decelerate into place and overshoot slightly before they
   settle (`back.out(1.5)`, ~0.32 s horizontal, ~0.43 s vertical). Exits accelerate away (`power3.in`, 0.12 s).
   No linear starts or stops anywhere except the slow float.
3. **Motion blur in the direction of travel, glyphs keep their shape.** Never stretch or squash a word on the way in.
   Blur only along the axis it moves (x for slides, y for drops), fading out over the entry.
4. **Direction grammar:** same-row words slide in from the left (~0.33 W). In a multi-line opening block, lines down to the
   big word drop in from above and lines after it rise from below. Groups alternate between the two styles.
5. **Big word punches.** The hero word lands at 1.22× and snaps back with a small elastic bounce (0.4 s) as he says it.
   Numbers count up as they land. A soft shimmer sweeps across the hero gradient ~0.85 s later.
6. **Nothing ever sits still.** Groups float continuously (x +3.5 % W, y +2 % H, scale +7 % over their life, linear),
   and neighbouring lines drift apart in opposite directions (±1.4 % W): slow parallax.
7. **Exits peel off word by word** in reading order (30 ms apart, max 0.2 s spread). Each word streaks right
   (x +0.6 W, scaleX 2.8, scaleY 0.45, blur 44). The next group's first word follows right behind it.
8. **Transitions hit everything.** Whips, zoom punches, chroma defocus, flashes and desat act on footage and text together.
9. **Never cover the face.** Captions sit below the chin in the zone for each framing (wide .60, punch .64, side .75 of H),
   and move under the transition when a cut changes the framing. Lines that drop in from above start below the chin.
   Behind-the-head words (depth) are used 2–3 times per minute at most, at crown height only (y ≈ .08 on a wide shot).
10. **Graphics follow the content, not the reference.** Keep the thin-line / round-node / glass-chip language, but draw
    what this speaker is saying (flows, trackers, strikes, rings, shakes). Never copy another video's graphics.

Type: Poppins. Small words Light 42 px tucked into the hero's corners, medium SemiBold 64, large Bold 80,
hero Bold 150 with a vertical two-stop gradient. Soft double drop shadow. Auto-fit any group wider than 86 % of W.

## Workflow

1. Transcribe: faster-whisper `small.en`, word timestamps, so `words.json`.
2. `prep_footage.py` writes framings plus a `shots.json` with wide/punch/side shots, and `make_masks.py` writes the
   person mattes (needed for the face check and depth).
3. Write the plan (`plan_*.txt`, syntax in `plan_ave_demo.txt`). Leave `y=` off groups so placement is automatic.
4. `python make_timeline.py PLAN words.json TL.json --duration D --footage foot --masks mask --shots shots.json`
5. `NODE_PATH=$(npm root -g) node render.mjs TL.json out.mp4 --rects rects.json`, then mux the audio at −14 LUFS.

## Quality gates (all must pass before sending)

- `python face_check.py rects.json shots.json` must report **0** word-frames over the face.
- Check contact sheets at 2 fps and 30 fps frame strips of at least one group build and one exit: words arrive
  separately, nothing runs off the frame edges, and nothing overlaps.
- When there is a reference, send a side-by-side (reference left, ours right, our audio).
- Say plainly in the reply whether it was watched with sound or only checked from stills.
