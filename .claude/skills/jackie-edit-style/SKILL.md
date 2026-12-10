---
name: jackie-edit-style
description: The user's signature "Jackie" editing style for stand-up comedy clips, taken from the Jackie Kashian "mother-in-law safe" edit. Use whenever the user says "Jackie style", "Jackie editing style", "edit it like Jackie", "our signature style", or asks for a vertical comedy/stand-up clip with captions and story graphics.
---

# Jackie editing style

The reference is a 70 s vertical stand-up clip of Jackie Kashian (the "mother-in-law's safe" bit).
Source on Google Drive (AVE Studio Showcase folder): file id `1XEKnqG1UIZsoweBMuMqLnF9qk2mf-LIf`
(`comedy_jackie_safe`). Download it with:
`curl -sL -o jackie.mp4 "https://drive.usercontent.google.com/download?id=1XEKnqG1UIZsoweBMuMqLnF9qk2mf-LIf&export=download&confirm=t"`

Look at `reference/key-moments.jpg` and the two `reference/timeline-*.jpg` sheets (one frame
per second, timestamps burned in) before editing. Match them.

In one line: **clean, punchy captions that read the joke for you, one accent colour (a new one each clip) on the words that
matter, and small "story graphics" that illustrate the bit. No flashy transitions.**

## Format

- 1080x1920 vertical, 23.976 or 30 fps, H.264, about 60–75 s (one complete bit, setup to final laugh).
- Loudness -14 LUFS integrated. Keep the room: laughter and room tone stay in, no music bed
  under the talking, no silence gaps.

## Framing: three shot sizes, hard cuts only

| Section | Shot | Reference |
|---|---|---|
| Hook / setup | **Wide**: full body, curtain and stage visible | 0–9 s |
| The story | **Medium close-up**: chest up, a punch-in on the same camera | 9–48 s |
| Big punchline laugh | **Back to wide**: give the laugh room, hold about 5 s | 48–53 s |
| Final act / tag | **Close-up**: tighter than the MCU | 53 s to end |

- Cut on a laugh or right after a punchline, never mid-sentence. Plain cuts: no zoom
  transitions, whip pans, shakes or flashes.
- Keep the speaker's face in the top third; captions sit over the chest.

## Captions (the core of the style)

- **ALL CAPS**, condensed bold sans (Bebas Neue / Oswald SemiBold / Anton look), white,
  soft dark drop shadow, no box.
- Centred horizontally, block centred at about **62–70 % of frame height** (y ≈ 1190–1370 px).
- 1–2 lines, 3–7 words per caption, phrase by phrase in time with speech. Keep punctuation,
  commas, ellipses and quote marks for dialogue: `AND CHRIS GOES, "OH MY GOSH,"`.
- **Accent colour** (the reference used lime `#C8F82C`, ≈ rgb 200, 248, 44) on the one key word: names, places, numbers,
  the punchline word (`DELAWARE,`, `SAFE`, `$3,000`). Never more than one accent per caption.
- **Jackie's rule: mix the accent colour.** Every new clip gets a different accent from the clip
  delivered before it, especially clips from the same set (same stage and outfit look alike).
  Lime is one option, not the default for everything. Pick a colour that fits the joke
  (orange `#FF8A2B` for the brick house, cyan `#3FD7FF`, yellow `#FFD60A`), and avoid colours
  that blend into her outfit (pink/red on the 2003 floral shirt). The accent replaces lime
  everywhere in the clip (hook, tag, stamps, story graphics). In JackieBit2 pass `accent`.
- Numbers and punchlines go **bigger**: the key word is 2–3x the caption size on its own line
  (`THEY ALSO HAD` / big lime `$3,000` / `IN $2 BILLS.`).
- Stage directions and asides are **dim grey** at reduced opacity: `THEN THERE WAS A PAUSE.`
- Captions cut in with a short fade (about 3 frames). No bouncing word-by-word karaoke.

## Story graphics (one every 5–10 s, always thin line art in the clip's accent; "lime" below = the reference clip's accent)

Small, flat, thin-stroke lime graphics that illustrate the exact thing being said, placed
near the caption and never covering the face:

- **Hook title** (first 3 s), left-aligned over the wide shot: tiny letter-spaced kicker
  (`POSITIVE MOTHER-IN-LAW JOKES`), then a 3-line title with the topic word in lime and larger
  (`WHEN MY` / `MOTHER-IN-LAW` / `MOVED IN...`), typed on with a cursor.
- **Counter tag**: small lime outlined box above the caption that ticks (`DAY 2` -> `DAY 4`)
  when time passes in the story.
- **Circle highlight**: dashed lime ring around a key word (`SAFE`).
- **Data grid**: e.g. 50 small circles with state codes, one dashed empty slot, plus a lime
  `MISSING` tag, for "they're missing Delaware".
- **Count-up number**: `$2,934` rolling up to `$3,000`, with a tiny footnote line
  (`(1,500 BILLS ≈ 6.5 IN.)`) and a thin vertical stack graphic beside it.
- **Boxed punchline**: the punch word in a hand-drawn, slightly jittering lime box (`LAND.`),
  held over the wide laugh shot.
- **Dial / echo**: a combination-lock dial ring with tick numbers behind the word, and the word
  stacking 1 -> 3 times (`SAFE` / `SAFE` / `SAFE`) as the speaker repeats it.

## Variation per clip (v3, approved 2026-11-15 for the Horcrux + JFL 2013 batch)

Jackie wants every clip to look different from the last one (especially clips from the same set).
So each clip in a batch gets its OWN caption look and accent, on the same Jackie base (Bebas caps,
white + one accent, the solid stamp on punchlines, whole lines that appear only when their first
word is said). Built into `video/src/JackieBit2.tsx`, set per bit in `src/jackie/*.ts`:

- `capStyle` (one per clip, never the same two in a row):
  - `classic`: the original look; the coloured key word is 30% bigger than its line (size contrast).
  - `bar`: each line on a frosted-glass bar with a thick accent edge, wiping in from the left
    (a dark bar vanishes on dark stage footage; keep it frosted).
  - `serif`: key words in accent serif italic (Playfair Display, title case) with a thin accent rule
    above the caption: vintage or editorial stories (history, old family tales).
  - `sticker`: each line pops in on a tilted white sticker (dark text), key words merged into one
    accent block; big lines on a dark sticker: fun or fashion stories.
  - `stack`: lead-in words small (Montserrat 800), key word huge (Anton): loud, punchy stories.
- `hero` (only ONE clip per batch, its signature): a giant accent word BEHIND her on the biggest
  punchline. It blurs in, drifts through the laugh (about 2.2 s), then fades, and her cutout from
  `tools/person_matte.py` goes back on top. Only on a wide or medium shot: in a close-up her face hides it.
- Doodles (`fx` on a caption): thin line art in the accent, drawn large and centred above the tag,
  that illustrates the exact words (TV dinner, scoreboard JACKIE 1 - DAD 0, banknote, turban, cut-offs,
  polaroid, cat +1, row of cats, dog). Never decorative. Never on the hero's beat.
- `who` name tag (DAD, PET OWNERS) before a quote that starts the caption; numbers that matter
  count up as said; lines blur in; the key word gives a small bounce.
- Accent colours must not blend into the set or outfit (no red/orange/pink on a red curtain or a
  floral shirt) and must differ clearly between clips (lavender and cyan looked alike).

Always show a storyboard sheet of stills (one row per clip) and get approval BEFORE rendering videos.

Pipeline used for this style (Horcrux batch, `src/jackie/hx2014.ts` is the worked example):
1. Whisper medium.en word times of the stretch; cut by phrase with `tools/phrase_cut.py`.
2. `tools/shot_faces.py` finds camera cuts and faces per shot (multi-cam specials whose angles look
   alike); `tools/smooth_crop.py` makes the steady 9:16 crop. Check a contact sheet: in wide shots the
   finder can lock onto an audience member, so pin that shot (empty its faces, set its left edge).
3. Write the caption TEXT in `src/jackie/<id>.spec.json` (`/` line breaks, `!` big line, `*key word*`,
   `box`, `fx`, `fxWord`, `ring`, `who`, tags as phrases); `tools/caps_align.py` lines it up with the
   word times. Then `tools/caption_fit_check.py`, `tools/caption_verify.py`, `tools/qa_check.py`.
4. Hero clip only: `tools/person_matte.py` on a ~2.9 s window from 0.3 s before the hero word.
5. Delete leftover `remotion-webpack-bundle-*` folders in %TEMP% after renders (they fill the disk).

## Dork Forest podcast clips (Jackie's own podcast; EP 894 sample, 2026-10-30)

A separate look for The Dork Forest, built on her own Instagram episode cards. Template:
`video/src/DorkClip.tsx`, clips in `src/jackie/dork.ts`, footage cut with
`tools/podcast_cut.py --look dork<ep>` (720p Zoom, two feeds stacked: Jackie top, guest bottom).
- No colour grade (the user found it ugly): keep the cameras' colours, clean sharp upscale only.
- Opens on an intro card copied from her IG episode card: orange stripe, white panel with the
  Dork Forest logo, episode number, topic picture and title, plus the guest's formal LANDSCAPE
  headshot from the guest's own website (not a Zoom frame).
- The hook sits on a slim navy banner below the guest's chin (also on the cover).
- Captions: centre, no band (`capStyle: "float"`, style 4): white words with a navy outline,
  key words boxed; a bottom-captions version can go along as an option.
- Sound: the `typography-sfx` pack only (slide-up on the card, blur-up, pops and bouncy on key
  words, flicker on the end), all quiet under the voices.
- 60 fps, smooth calm reframe, D!CK-style stars on vulgar words (text only, audio untouched).
- Pick 1-2 moments that work on their own (a full exchange with a laugh), not a fixed length.
- Each new episode: new guest headshot and topic picture on the card, own hook, own accent moments.

## End card (last ~1.5 s)

Freeze or blur the last frame, then centre the handle `@JACKIEKASHIAN` (white, condensed,
thin accent underline) with a tiny accent line under it (`ALTER-KASHIAN · STREAMING NOW`).
Swap in the comedian's own handle and current special.

## Sound

- Optional light SFX only on graphics (a soft click on a counter tick, a whoosh or pop on the
  boxed punchline). Use `video/public/sfx/` (`saas-ui-sfx` clicks, `trending-sfx` pops).
  Keep them quiet, under the voice, never on top of a laugh.

## Picking the bit: viral bit test (do this before any editing)

The bit sets how far a clip can go; the edit only keeps people watching. Jackie's plain letterboxed
reposts hit ~70K likes ("$500 truck, $27,000 snowmobile", Bread 2003; "8th grade situation",
Horcrux) because of the material, not the look. Score every candidate 0-2 on each line:

| Test | 2 points when... |
|---|---|
| Relatable | Anyone has lived it (school, money, family, weather, jobs, getting old), not niche talk |
| Quotable | One specific line or number people will repeat in the comments |
| Comment bait | It makes people answer with their own story or argue about it |
| Hook in 2 s | The premise is clear in the first sentence; no warm-up needed |
| Proven | Polished album/special material, or a moment that got a big laugh in the room |

Pitch the top scorers first (7+ of 10). Podcast moments usually score lower on "Relatable"; pick
the ones that pass the rest. When pitching, give Jackie the score in one line per clip.
Edit rule that follows: keep graphics and photo moments out of the first 2 seconds; the joke
starts cold, captions only.

## Workflow

0. Run the viral bit test above on the candidates and pick the bit.
1. Get the transcript with word timings; mark the setup, each punchline and the big laugh.
2. Pick the cut points (the shot table above), then the 4–6 words that get the accent and the
   4–6 graphics.
3. Build it in Remotion (`video/`): one composition at 1080x1920 with a caption track and
   a graphics track; or for simple jobs, ffmpeg cuts plus burned-in ASS captions.
4. Render, make a 1 fps contact sheet, and compare it side by side with
   `reference/timeline-*.jpg` before showing the user.
