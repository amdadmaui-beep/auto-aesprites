# Brenda Pontiff

Stand-up comic (working comic since the '90s), IG @brendapontiff. Came to us through Debi Bradshaw.
Has comic friends she offered to refer to us. Updated 2026-11-16.

## Money

- First job: the $50 custom animated "My Joke, My Choice" clip + a free bonus (the colonoscopist closer). She loved both.
- Paid via PayPal (Marie's account) on 2026-11-04; Wise was too much paperwork for her.
- **Price now: a flat $30 per clip, animated or captions-only, finding the best moments included** (set 2026-11-15).
  This is an exception to the usual "animated work is $35-75" rule, so her budget never runs out.

## Open orders

Order received by email 2026-11-17 ("2 Duck Foot, and Santa and question re audio clips"): **3 clips x $30 = $90**.
She picked the bits herself.

1. **Duck Foot: "divisiveness"** from https://www.youtube.com/watch?v=67grLSbdAF4,
   "I don't like the divisiveness..." to "...this country needs to come together" (no timestamp given, so find it).
2. **Duck Foot: dairy farm**, same video, about 5:02 to "there is some technique to it" (about 6:47).
3. **Santa Claus** from https://www.youtube.com/watch?v=Pksb7KUuEUs, about 0:13 "Yes, yes..." to 0:51
   "he does not give to the poor". She posted it before with text on the white wall beside her, so do something new.
   She posts it after Thanksgiving (2026-11-26).

**New end card for all three:** start on the black end card (she loves it), swoop in a visual of her,
then a second later swoosh in the word FOLLOW at the bottom.

**Clip 4 to pitch (2026-11-17, from YouTube auto-captions; laughs not checked by ear):**
- Best: **Santa part 2, "Baby Jesus"** (Santa video, about 0:51 to 1:38): baby Jesus is Jewish, "a very frustrated
  Democrat", 33 years with his frankincense and myrrh, "great gift for a baby". It follows straight on from her Santa pick, so it makes a two-post holiday series.
- Backup: **Duck Foot "Hitler and polio again"** (about 3:34 to 4:55): running for president, quit comedy for "health
  insurance and indoor plumbing", young comics asking about 1989, "worried about Hitler AND POLIO AGAIN. FULL CIRCLE."
- Also strong but sensitive: **morphine button password** plus her mom's "broken heart" (Duck Foot about 6:50 to 8:14).
  It's about her mom's death, so don't pitch it while her family emergency is going on.
- Already used (Asheville): the niece/abortion bit and the colonoscopist closer, which appear in both sets.

**Future idea (not ordered yet):** she sends an audio clip and we make a cartoon of her at the mic with text and
animation. Quote it separately; it's more work than a clip.

## Rules

- She has a family emergency (early November): keep follow-ups gentle.
- Her wording wins in captions: every "abortion" is captioned "ABSORPTION" (audio unchanged).
- Censor with a lime asterisk in one vowel (`B*TTHOLE`).
- No AVE watermark or credit on her clips. No colour grade.

## Style

Skill: [`.claude/skills/brenda-edit-style/SKILL.md`](../../.claude/skills/brenda-edit-style/SKILL.md)
(full animated look, plus the captions-only "Bonus" variant).

## Files

| What | Where |
|---|---|
| Animated clip code (composition `BrendaJoke`) | [video/src/BrendaJoke.tsx](../../video/src/BrendaJoke.tsx) |
| Captions-only bonus (composition `BrendaBonus`) | [video/src/BrendaBonus.tsx](../../video/src/BrendaBonus.tsx) |
| Caption blocks + builder | [video/src/brenda/](../../video/src/brenda/) (`blocks.txt`, `bonus_blocks.txt`, `build_blocks.py`, `captions.json`, `bonus_captions.json`) |
| Source footage + audio + Whisper words | [video/public/brenda/](../../video/public/brenda/) (`bit_src.mov`, `bonus_src.mov`, `raw_128.mov`, `words_*.json`, `full_tx.txt`) |
| Caption check results | `video/public/brenda/verify.txt`, `bonus_verify.txt` |
| Nov 17 order: Duck Foot clips (compositions `BrendaDivisive`, `BrendaDairy`) | [video/src/BrendaDuck.tsx](../../video/src/BrendaDuck.tsx) |
| Nov 17 order: holiday two-parter (compositions `BrendaSanta`, `BrendaJesus`) | [video/src/BrendaSanta.tsx](../../video/src/BrendaSanta.tsx) |
| Shared hook, cards and the new FOLLOW end card | [video/src/brenda/holiday/kit.tsx](../../video/src/brenda/holiday/kit.tsx) |
| Nov 17 caption blocks, captions, checks | [video/src/brenda/holiday/](../../video/src/brenda/holiday/) (`<clip>_blocks.txt`, `<clip>_captions.json`, `<clip>_verify.txt`) |
| Nov 17 sources (pre-cut clips, Whisper words, end-card cut-outs) | `video/public/brenda/duck/`, `video/public/brenda/santa/`, `video/public/brenda/holiday/` |

## Finished clips (`video/out/brenda/`)

- `final/Brenda - Asheville - My Joke My Choice.mp4` (+ phone version): the paid $50 animated clip.
- `final/Brenda - Asheville - Colonoscopist (bonus).mp4` (+ phone version): the free bonus.
- `older-versions/`: bonus v1. `_work/`: render logs.

**Nov 17 order (made 2026-11-17, not sent yet; the user sends them).** Each has a `(phone)` copy. All four share
the new end card: the dark name card, then her headshot swoops in as a round profile picture (with a "+" badge),
then a lime FOLLOW button wipes in. The headshot is her chin-on-hand pro photo from brendapontiff.com
(`video/public/brenda/holiday/brenda_headshot.png`). The white-collar headshot on her flyers was only found in low-res
flyer crops; if she sends that file, swap it in and re-render.
1. `final/Brenda - Duck Foot - Divisiveness.mp4` (79 s): Duck Foot source 2:11.5-3:28. Animated: an "old days" card
   (donkey + elephant date, marry, a baby porcupine "libertarian" pops out on the laugh), and the two hugging it out
   at the bottom on the "come together" laugh.
2. `final/Brenda - Duck Foot - Dairy Farm.mp4` (116 s): source 4:58.4-6:52.1. Animated: a "3 A.M. on the farm" card
   (sleepy rooster wakes, oil lantern swings in) and a flirty cow on "milked?" / the moos. "cock" is captioned C*CK.
3. `final/Brenda - Holiday Pt 1 - Santa Claus.mp4` (44 s): Santa source 0:11.6-0:52.6. Full-screen like the others
   (the framed "holiday special" layout was dropped: she never asked for a frame), light snow, captions over her waist.
   Animated: a toy-drive box card, and a smug Santa who padlocks his sack on the last laugh. Post after Thanksgiving.
   Christmas style "Candy Cane" (on text and graphics only, never on the video): red key lines with a candy-cane
   stripe, snowflakes, red speaker badge with a Santa hat, present-wrapped cards, "HO HO NO!", Santa hat on the
   end-card circle. Part 2 uses "Starlight" (gold lines, star underline, gold sparkles, gift-tag punchline).
   Storyboard: `video/out/brenda/storyboards/Brenda - Holiday - Storyboard v3.jpg`.
4. `final/Brenda - Holiday Pt 2 - Baby Jesus.mp4` (41 s, OUR PITCH): source 0:52.5-1:38.7, same look, title
   "THE GIFTS FOR BABY JESUS". Brenda said the "very frustrated Democrat" line doesn't work right now (blue wave), so
   it's cut out ("So what party is he in?" through "But don't worry,"; one hard cut in a pause after "And I said, yes.").
   The v1 with that line is in `older-versions/`. Animated: the wise men's gift list (frankincense ?? myrrh ??) and a
   "MYRRH (n.)" dictionary card.

Rules added 2026-11-17 (user): caption EVERY word she says (um, uh, you know); censor vulgar words with a lime
asterisk (S*X, P*SSED, C*CK); when she does someone's voice, a lime speaker badge (NEPHEW, MOM, GRAMMY...) + quotes;
never let her leave the frame (Jackie-style calm-operator tracking, per-frame `<clip>_track.json`); no layouts/frames she didn't ask for.
Ordered: 3 clips ($90). Baby Jesus is our extra pitch (+$30 only if she wants it).

Open caption words (need a listen before sending): see `video/src/brenda/holiday/OPEN_WORDS.md`.

`video/out/` is git-ignored, so these only exist on this computer.

## Related

Memory: `project-brenda-client`, `project-debi-free-clips` (Debi gets a free thank-you clip for sending her).

## Cartoon sample - "I Dated a Magician" (Nov 22)
- Final: `video/out/brenda/final/Brenda - Texas - I Dated a Magician (cartoon).mp4` (+ phone copy), 64 s, from the
  Texas set audio (8:24-9:32). Code: `video/src/BrendaCartoon.tsx`; kit: `clients/brenda/cartoon-kit.md`.
- v3 look: face made closer to Brenda from her photo (Gemini), one face (talks + blinks only), feet planted, no bouncing.
- Captions: ghost second "MONEY." (Whisper, over the laugh) removed; "I AM NOT A MAGICIAN" (she says "I am").
