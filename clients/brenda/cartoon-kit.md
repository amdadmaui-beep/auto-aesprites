# Brenda cartoon kit (reusable)

Everything needed to animate cartoon Brenda for any new bit. Made Nov 19-21 2026 in the user's Gemini (account 2, Pro)
from `Downloads/Brenda Cartoon/Avatar image - full body mic.jpg`. Her face sits at the same pixels in every drawing,
so mouths, blinks and expressions work on all poses.

## Poses (21) - `video/public/brenda/cartoon/pose_<name>_closed.png` (keyed, neutral face)

| Group | Poses |
|---|---|
| Talking | mic, twohands, micdown (mic lowered, for laughs) |
| Free-arm gestures | palm, point, hip, magic, secret, shrug, chest, self (points at herself), count (hand up), thumbs, wave, wait (palm out), scratch (head scratch), across (arm across waist), fist |
| In-between | halfraise (shown for 3 frames when the arm goes low to high or back) |
| Walking | stepL, stepR (walking to her left of frame = screen right; walks the other way use leg lifts) |

Gemini originals: `Downloads/Brenda Cartoon/gemini/kit_*.jpg` and `pose_*` in `video/public/brenda/cartoon/`.

## Face (applied as patches in `video/public/brenda/cartoon/face/<pose>_<shape>.png`)

- Mouth shapes for lip sync: AH, EE, OH, OO, MBP, FV, L, open (+ the closed neutral mouth in the pose).
- Eyes: blink (half and full), lookL, lookR.
- Expressions (full face when quiet, eyes only while talking): smile, side-eye + smirk, raised brows, deadpan,
  annoyed, laugh.

## Layers (`video/public/brenda/cartoon/layers/<pose>_{torso,head,legL,legR}.png`)

Head pivots at the neck (445,330) for tilts and nods; legs pivot at the hips (y 640) for weight shift, knee bends,
foot taps and stance changes.

## Rebuild / add a pose

1. Generate in the same Gemini chat: "From the original image I attached: change only her ... Keep her face, head,
   hair, legs, feet, clothes, background, lighting, size and framing exactly identical and in the same position."
2. Save it as `Downloads/Brenda Cartoon/gemini/kit_<name>.jpg`, add the name to `KIT` in
   `video/out/brenda/_work/cartoon/prep_kit.py` and to the pose lists in `cut_legs.py` and `make_patches.py`.
3. Run `python -I prep_kit.py`, `python -I cut_legs.py`, `python -I make_patches.py` (in `video/out/brenda/_work/cartoon`).
4. Add the name to `PoseName` in `video/src/BrendaCartoon.tsx` (and to `ARM_UP` if the free arm is raised).

## New bit with the kit

1. Cut the audio, transcribe with Whisper large-v3 (word times).
2. Copy `video/src/brenda/build_face.py`: set the expression lines, laughs and the `POSES` choreography
   (`[time, pose, stage x]`, using `when("phrase")` to hit words).
3. Run it, then storyboard and preview before the full render.
