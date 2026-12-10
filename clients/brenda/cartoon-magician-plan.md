# Brenda cartoon: "I dated a magician" (plan, 2026-11-19)

Pitch piece in the style of the user's reference video (Downloads/SnapInsta...mp4, a "8 GitHub repos" explainer).
Not ordered by Brenda; this is the "cartoon from audio" idea, used as a sample/pitch.

## Source
- Audio only from her 20-min Texas set (YouTube 9EJSO2lbf1o, "Brenda 20 min set in Texas w Andy H"),
  source 8:24.45-9:32.20 -> `video/public/brenda/cartoon/magician.wav` (67.75 s). The video is not used.
- Words (large-v3, fillers kept): `video/public/brenda/cartoon/words_magician.json`.
- Check by ear: "money" heard twice at ~0:26-0:28; "starving artist" (medium heard "starting").

## Look (copy the reference)
- Cream paper background (#F3EEE6-ish) with a faint dot grid. No stage, no video.
- Brenda as a small illustrated presenter in the bottom-right corner, chest-up, in the reference's art style
  (soft rounded semi-realistic cartoon, thick clean outline, warm shading). She talks (mouth open/closed with
  her voice), points up at the graphics, and does an open-palm gesture on punchlines.
- Art: 3 Fish images (nano-banana-2-1, 450 credits each, approved): pointing up + mouth open, open palm,
  mouth closed. Fish free plan = 3 images/day; the first try (full-body comic style, `_work/cartoon/gen1.jpg`)
  was the wrong style for this format.
- Graphics like the reference: hanging price-tag counter ("1 OF 6"), a row of beat icons along the top,
  a big app-icon-style card, bold black title with a red underline, cards with tape strips, stamps.
- Captions: Brenda rules (every word, S*X style censoring) unless the user drops them for this format.

## Beats (clip seconds)
1. 0.0-4.6  tag "TRUE STORY" + top-hat icon card + title "I DATED A MAGICIAN"
2. 4.6-15   profile card "MAGICIAN": experience: magician / also: magician; stamp "STARVING ARTIST" (12.5)
3. 15-28    restaurant card + loud speech bubble "YOU GAVE UP YOUR DREAM... FOR MONEY!" ($ icons)
4. 28-35    checklist card: health insurance (31.1), indoor plumbing (32.0)
5. 35.5-46  the dinner check card; on "disappear" (41.1) it vanishes in a poof; "nothing up my sleeves" ->
            sleeves card with cash flying out (43.4); title "THE REAL MAGIC TRICK"
6. 47-58    "MY ISSUE WITH MEN": funny (53.7), creative (54.0), rebellious (54.6) get ticks; "poor" (57.7)
            gets a red X stamp (punch; no SFX on the word)
7. 58-67.75 laugh, then the FOLLOW end card (her headshot in the circle)

Storyboard first, then render.

## Face animation v3 (Nov 20)
- 12 face shapes made in Gemini from the mic pose (AH EE OH OO MBP FV L, blink, laugh, raised brows, side-eye + smirk),
  originals in `Downloads/Brenda Cartoon/gemini/`.
- `out/brenda/_work/cartoon/make_patches.py` cuts them into colour-matched patches for all 6 poses
  (`public/brenda/cartoon/face/<pose>_<shape>.png`); faces sit at the same pixels in every pose.
- `src/brenda/build_face.py` builds `src/brenda/cartoon/magician_face.json`: a mouth shape per frame from the word
  letters + her voice level, blinks every 2.4-4.6 s, side-eye / raised brows on set lines, laughing face on the
  audience laughs when she isn't talking.
- Body now nods and lifts slightly with her voice level.

## State Nov 23 + plan for next session (after the Gemini limit resets)
Done: face2 (closer to Brenda, from her photo) on all 38 drawings with identical head colours (no per-pose tint),
12 mouth shapes timed per phoneme on her voice peaks, in-betweens + second drawings (91 moves), 1-frame blends,
gentle sway with one legs layer (no split), 2x layers + clean outlines, close-ups at 1.18x (feet in frame).
Final v7 in Downloads/Brenda Cartoon "(new)". Pipeline order after any art change:
apply_face2.py -> cut_legs.py -> make_patches.py -> upscale_2x.py (patches) -> finalize_layers.py (layers).

Next (user asked: smoother, more frames):
1. Gemini chat with face2 (`gemini.google.com/app/312da0a04fb7dd78`, the account with the face2 images):
   expressions from the SAME face - laugh, raised brows, side-eye (mouth + eyes patches).
2. Other account chat (`/u/1/app/633a00b32f1bbd7b`, avatar attached): more in-between arm drawings -
   2-3 steps per gesture change (e.g. arm 1/3 and 2/3 of the way), a forward point to replace point2.
   Run align_kit.py on them (that account shifts a few px), then the pipeline above.
3. Use the extra steps in MID (BrendaCartoon.tsx) as a sequence instead of one in-between.

## Nov 24 (v8): smoother arms + simple expressions
- New in-between drawings (other Gemini account, aligned with align_kit.py): lift1 (arm leaves her side), liftout
  (arm swung out), lift2 (forearm out at waist, ~= halfraise, unused), liftmid + inlow (hand moving in to the stomach).
  point2 replaced by a forward point at the audience (old self-point kept as pose_backup/pose_point2_selfpoint_old.jpg).
- BrendaCartoon.tsx: SEQ map - each gesture is reached through 2-4 drawings, 2 frames each ("on twos"), and goes back
  the same way before the mic pose. From another raised gesture only the last step. In-betweens take at most 40% of a hold.
- Expressions from the same face2 (chat 312da0a04fb7dd78): face2_laugh / face2_brows / face2_sideeye -> patches
  laugh, brows, side. Patch box is now 160x180 (the laugh jaw is lower). Laugh on audience laughs while quiet,
  side-eye / raised brows on 6 punchlines. All are cuts (fades showed double eyes); no blinks during an expression.

## Nov 24 (v9)
- Cheek-hand pose redrawn in the face2 chat (face2_cheek, face2_cheek2, face2_cheekmid): used as-is (FACE2_SRC in
  apply_face2.py), so the hand is drawn over her real face. Best source for new drawings: the face2 chat (aligned, same face).
- make_patches.py: patches avoid any hand in front of the face automatically (diff vs face2_base, filled).
- Ghost blend of the previous drawing removed (read as blur). Laughs moved to the real ones measured in the audio
  (14.4 chuckle, 33.8, 44.6, 47.3, 58.5+). face2_uphalf ~= upmid, unused.

## Nov 24 (v10): Google Flow for drawings
- Flow (flow.google.com, account /u/1, project 076cd54c...) makes images for 0 credits (Nano Banana, shown in the
  settings menu). Set 3:4. References are attached in the prompt box by the user (I can't upload files there).
  Best: open a drawing and use its edit box ("What do you want to change?") for variants; output is 896x1200.
  Save the full image: in the edit view, fetch the "Read-only image view" img and download it (lands as .tmp).
- Flow draws ~15 levels darker: apply_face2.py histogram-matches flow_* drawings to face2_base and pastes the exact
  face2 head (not over the mic). New: micmid (mic halfway down), micdown2 (variant for laugh holds).

## Nov 23 (late): Rick's Clips-style version (new, from scratch; old Gemini Brenda kept untouched)
- Reference: Rick's Clips shorts measured frame by frame (`clients/brenda/rickclips-style-numbers.md`).
- New Brenda drawn in code, Rick character design: `video/src/brenda/rickBrenda.ts` (brush ink outlines heavy on the
  shadow side, lumpy egg head + shine, bold brush eyes/brows, teeth grin laugh, stick limbs, little black feet; her
  strawberry hair with centre part framing the face to the shoulders, gold drop earrings, black jacket over red plaid).
- 3D comedy club in code (three.js): `video/src/BrendaClub.tsx` (comp BrendaClubShot, prop shot 1-21; RickBrendaSheet).
  Stills: `node out/brenda/_work/club_stills.mjs 1,2,...`; sheet: `python out/brenda/_work/club_storyboard.py`.
- User: likes the club/background; camera stays on Brenda (no audience shots). Storyboard v3 in Downloads.
- Next: animate (camera moves per storyboard, lip sync from words_magician.json, expressions as cuts), then optional
  upgrade of the club with free 3D models (Kenney/Quaternius/Poly Pizza) + real outline/DOF post.
- Nov 23: Rick-style FILM delivered: comp `BrendaClubFilm` (src/BrendaClub.tsx: FS shot timeline, ARM_TL, SIDE/BROWS/LAUGHS,
  lip sync from magician_face.json). Render `node out/brenda/_work/club_film.mjs <out.mp4> [from-to] [scale] [conc]`
  (full res ~5 min), master with master.py -> out/brenda/final/"Brenda - Texas - I Dated a Magician (Rick style).mp4"
  (+ phone). QA: -14.5 LUFS, 7 known filler flags only. Copied to Downloads/Brenda Cartoon.
- Nov 23 (v2 Rick style): feet planted (FOOT_GAP) + contact shadow, Brenda always faces camera, near-frontal angles only,
  no laugh face (crowd laughs; she smirks + nods), 11 stage walks with a step cycle (WALKS), head tilt/nods/breathing,
  3D front row on bar stools (own layer in front of her) + full seated audience. Delivered "(Rick style v2)".
  Renders leave 21 GB temp bundles if killed: clean %TEMP%\remotion-webpack-bundle-* when no render runs.
- Nov 23 (v4 Rick style, the one to send): 2 walks only, gags (top hat + rabbit on "magician", check poof on "disappear",
  cash from sleeves on "cash"), spotlight swing opening, end card FOLLOW @BRENDAPONTIFF. In Downloads. Not sent yet:
  user sends both versions (Gemini "(new)" + Rick v4) as two free experiments; ask her budget before any price.
