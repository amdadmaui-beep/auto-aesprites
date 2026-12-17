# Jackie Kashian

Stand-up comic and podcaster (The Dork Forest, The Jackie and Laurie Show), handle @JACKIEKASHIAN.
AVE Studio's first paying client. Sends work every week or two. Updated 2026-11-16.

**Status Dec 16:** In November Jeff pitched new episode clips; she said not now, low on cash flow. Dec 16: check-in drafted (a couple of clips from newest episodes at $25, or January). If no reply, next check-in mid-January 2027.

## Money

- **$25 per finished clip**, finding the best moments included. No volume discount; add value instead
  (free cover, post caption, rollover). A monthly package was discussed in October: size it at or
  above what she already buys (~16 clips/month), never below ~$22/clip.
- She is trusted: we edit first and she pays after delivery (the payment-first rule is for new clients).

## Open order (2026-11-15): 5 clips from old sets

**Done: all 5 finished and delivered and PAID (Jeff confirmed 2026-11-26).** Storyboard was (`video/out/jackie/storyboards/Horcrux + JFL 2013 - caption styles.jpg`); 

| Clip | Set | Code id | Composition |
|---|---|---|---|
| "Single man" (~29:15) | Horcrux 2014 | `single` in `hx2014.ts` (hero clip) | `HX-single-v2` |
| "Point taken" (~31:20) | Horcrux 2014 | `point` | `HX-point-v2` |
| "Great Uncle Haji" (~33:20) | Horcrux 2014 | `haji` | `HX-haji-v2` |
| "Dad's Daisy Dukes" (~35:30) | Horcrux 2014 | `dukes` | `HX-dukes-v2` |
| "New cat" (~2:59-5:50) | JFL 2013 | `cat` in `jfl2013.ts` | `J13-cat-v2` |

## Off-limits material

- Spoon tattoos (Conan set) and the Horcrux Iraq bit: she posted them herself.
- "I Am Not the Hero of This Story" (2017): audio only; her own animator does the genocide bit.
- Comedy Central Presents 2003: DRM-locked; she's looking for her own copy. (We used the JFL 2003 set instead.)

## Rules

- Every clip looks different from the last one: its own accent colour AND caption style; one hero
  text-behind clip per batch. Storyboard first, render after approval.
- No pink/red/orange accents on a red curtain or her floral 2003 shirt.
- No colour grade on podcast footage; just sharp and clean.
- Steady 9:16 crop, locked per shot (never chase the face).

## Style

Skill: [`.claude/skills/jackie-edit-style/SKILL.md`](../../.claude/skills/jackie-edit-style/SKILL.md)
(reference stills in `reference/`).

## Code (`video/src/`)

| What | Where |
|---|---|
| Current stand-up template (v3 styles, hero, doodles) | [JackieBit2.tsx](../../video/src/JackieBit2.tsx), bits in `jackie/hx2014.ts`, `jfl2013.ts`, `jfl2003.ts` |
| Older stand-up template (Alter-Kashian, Stay-Kashian) | [JackieBit.tsx](../../video/src/JackieBit.tsx), bits in `jackie/alter.ts`, `stay.ts` |
| Dork Forest podcast clips | [DorkClip.tsx](../../video/src/DorkClip.tsx), `jackie/dork.ts` |
| Jackie and Laurie Show clips (ep 564, 565) | [PodcastClip.tsx](../../video/src/PodcastClip.tsx), `jackie/ep564.ts`, `ep565.ts` |
| "Dad" clip | [JackieDad.tsx](../../video/src/JackieDad.tsx) |
| Cover stills | [JackieCover.tsx](../../video/src/JackieCover.tsx) |
| Caption text + word timings | `video/src/jackie/*.json` (`*.spec.json` = hand-written caption text) |

## Source footage (`video/public/jackie/`)

| Folder / file | Set |
|---|---|
| `horcrux/` | Horcrux 2014 (YouTube wJWVCf9axHU), cut clips `v_*.mp4` |
| `jfl2013/` | JFL 2013 (YouTube 10rDVtPJ7kw) |
| `cc2003/` | **JFL Montreal 2003** (YouTube X3mA9qn4apk), despite the folder name. Don't rename: code points at it |
| `alter/`, `alter_*.mp4` | Alter-Kashian special |
| `stay/`, `stay_*.mp4/png` | Stay-Kashian |
| `dork894/`, `dork896/`, `dorkbrand/` | Dork Forest podcast |
| `ep564/`, `ep565/` | The Jackie and Laurie Show |
| `dad-88_*.mp4` | Dad clip |
| `matte_*.webm` | Person cutouts for hero text-behind shots |

Sets we haven't used yet (Live From Here, Conan, Don't Tell, Looking Back...): [sources.md](sources.md).

## Finished clips (`video/out/jackie/`, git-ignored, this computer only)

All named `Jackie - <set or show> - <title>.mp4`.

- `final/`: the delivered versions.
  - JFL 2003: Brick House (orange), Not Nine Years in a Row (cyan), We'd Get You a Stick (yellow).
  - Alter-Kashian: Its a Movie, Living Speed 2.
  - Stay-Kashian: Liar's Wrap.
  - Dork Forest 894: Shakespeare Is Mostly Dick Jokes.
  - Jackie and Laurie 564: Gen Z vs A Check, Its Rummi Kub (each also with a cold open).
  - Jackie and Laurie 565: My Wife Is Sick, Rattling Ice, We Miss the Money Laundering.
  - Dad: My Dad Is 88 (+ Instagram revision).
- `older-versions/`: the first lime JFL 2003 cuts and the 565 drafts.
- `covers/`: cover images (Its a Movie, Living Speed 2, Pact with Liz, Goat, Liar's Wrap).
- `storyboards/`: storyboards and colour tests, named by set (JFL 2003, Horcrux + JFL 2013, Dork Forest).
- `_work/`: stills, caption checks and render logs (safe to delete).

## Related

Memory: `project-jackie-pricing`, `project-jackie-old-albums`, `feedback-jackie-mix-colours`,
`feedback-no-color-grade`, `feedback-steady-reframe`.
