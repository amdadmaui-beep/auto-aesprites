---
name: ave-qa
description: AVE Studio's mandatory dialogue-integrity rule and pre-export QA checklist. Use for EVERY video edit, cut, clip, render or export (stand-up, podcast, reels, any client), before calling a video finished or sending it to anyone.
---

# AVE Studio QA: never cut off dialogue or captions

This rule applies to every current and future AVE Studio video. A video is **not finished** while any
audio, caption or animation is cut off. Dialogue integrity beats any target duration.

Priority order: dialogue integrity → comedic timing → colour quality → caption accuracy → visual emphasis → purposeful sound design.

## While editing

1. Work from word-level timings (Whisper `word_timestamps=True`; `medium.en` for final captions).
2. Every cut point sits in a gap between words, never inside one. Check the audio level
   around each cut: the 40 ms either side must be quiet relative to speech
   (`video/tools/qa_check.py --cuts` does this on the source audio).
3. Leave at least 0.25 s after the last word before a cut, and keep laughs that land a joke
   (shorten a long laugh, never remove the reaction).
4. If an ending interrupts dialogue, extend to a natural stop; if impossible, end on an earlier
   complete punchline. Never trade a cut-off word for duration.
5. Leave breathing room after the final punchline (about 0.8–1.5 s) before any outro.
   If the outro weakens the payoff, shorten or drop it.
6. Captions: each one stays up until its last word has finished being spoken
   (`t1 >= last word end + 0.12 s`), at most about 6 words or 2 lines, no premature transitions.
   A caption line must never appear before its first word is said (a two-line caption shows
   its second line, usually the punchline, only when that line starts being spoken).
   Every caption line must fit inside the frame: run `video/tools/caption_fit_check.py
   <captions.json>` before rendering (it measures each line with the real Bebas font); the
   Jackie templates (JackieBit2, JackieDad) shrink a long line to fit, never let it run off.
7. Spelled-out words, typed text and every animation must complete on screen and stay
   readable (at least about 1 s after completing) before they leave.
8. Fade the last 0.1–0.2 s of audio so the file never ends with a click.

## Before delivering (on the exported file, not the timeline)

Run `video/tools/qa_check.py <export.mp4> <captions.json>`. It re-transcribes the
exported audio and reports:
- the first and last spoken words, and the time from the last word to the end of the file,
- any spoken word not covered by a caption, or covered by one that ends before the word does,
- caption text that doesn't match the speech,
- integrated loudness (target -14 LUFS) and true peak.

Then check by eye: a contact sheet (1 frame/s) plus the first and last 3 s frame by frame.

| Area | Must be true |
|---|---|
| Audio | No cut-off words or syllables, no interrupted punchline, no abrupt end, speakers balanced |
| Captions | Accurate, intentional spellings kept, never early to disappear, no half-finished animation, inside the safe area, off faces |
| Visuals | Each camera colour-corrected on its own, natural skin, consistent typography, no pointless zooms or B-roll |
| Sound design | Purposeful SFX only, always under the dialogue |
| Ending | Final phrase, caption and animation all complete; outro complete |

## Reporting honestly

The automated checks (transcript of the export, timing, loudness, frames) are real
verification. Listening by ear is not something these tools can do: always say so,
and name the moments a person should listen to (cut points, the ending, any uncertain
word). Never report a check as done if it wasn't run.
