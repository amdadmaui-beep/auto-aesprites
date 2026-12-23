# Skills

Project skills that Claude Code loads automatically in any session on this repo (local or cloud).
This repo is private; keep it that way, since several of these come from third-party plugins.
Each skill must stay directly in `.claude/skills/<name>/` (no sub-folders), or it won't load. This
list groups them by job instead. 58 in total.

## 1. AVE Studio's own (our styles and rules)

| Skill | What it's for |
|---|---|
| `jackie-edit-style` | "Jackie style": the signature captioned stand-up clip style ([clients/jackie](../../clients/jackie/README.md)) |
| `brenda-edit-style` | "Brenda style": animated stand-up clips with cartoon characters and motion cards ([clients/brenda](../../clients/brenda/README.md)) |
| `spec-ad-style` | "Spec ad style" / "Gemini style": 16:9 tech product spec ads in code (3D mark, UI, camera blur, music-cut sound) |
| `smooth-motion` | Jeff's smoothness standard: easing curves, overlap and continuity rules measured from the approved ChatGPT spec film. Same file in `~/.claude/skills` on Jeff's PC: update both |
| `hook-question-payoff` | The proven hook format: hook = question, buildup, payoff = answer, chained loops; clip start/end rules and the clipping-engine score |
| `ave-brand` | AVE Studio's own look (colours, Satoshi + Geist Mono, logo). Tokens in `video/src/ave/brand.ts`, board in `video/public/ave/brand/brand-board.webp` |
| `ave-qa` | Mandatory checks before any edit is delivered |
| `caption-accuracy` | Mandatory caption word check |
| `reel-effects` | The 16 named talking-head reel effects, rebuilt from a reference reel |

## 2. Video making (Remotion and motion)

| Skill | Source / licence |
|---|---|
| `remotion-*` (12) | Remotion plugin v4.0.528, https://github.com/remotion-dev/claude-code-plugin, MIT |
| `motion-studio-rules` | account skill |
| `svg-character-animation`, `character-animation-qa` | smooth code-drawn character animation (parts moved every frame, like the "Spark" 10-styles reel). OpenMontage, https://github.com/openmontageinc/openmontage, skills MIT (repo AGPL-3.0) |
| `2d-character-rig-animation` | planning a character's parts, joints, poses and mouth shapes. https://github.com/calesthio/generative-media-skills, MIT |

## 3. Sound

| Skill | Source / licence |
|---|---|
| `earshot`, `real-sound` | earshot by Leon Lin, https://github.com/Leonxlnx/earshot, MIT (`LICENSE.earshot`) |
| `real-sfx` | Clipwing skills, https://github.com/daliyeu-clipwing/skills, scripts MIT, bundled uisfx sounds CC0. `config.json` points at `video/public/sfx` with an absolute Windows path: on another machine run `setup.py add-library ave-sfx <path> --index` |

## 4. Sales and clients

| Skill | Source / licence |
|---|---|
| `cold-email`, `offers`, `prospecting`, `referrals`, `sales-enablement`, `pricing`, `social`, `content-strategy` | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills), MIT. Text only. They read `.claude/product-marketing.md` |
| `agent-reach` | account skill (web and social research) |

## 5b. Growing our own channels (Reels, Shorts, FB), added 2026-11-28

Text only, read before install (no scripts). They mention sibling skills we don't have
(brand-profile, hook-writer, WoopSocial publishing): skip those steps and post through Metricool or Postiz.

| Skill | Job | Source / licence |
|---|---|---|
| `niche-research` | this week's top stories in a niche | [charlie947/social-media-skills](https://github.com/charlie947/social-media-skills), no licence file |
| `youtube-thumbnail` | thumbnail prompt from a title (Gemini prompt; we can use Fish or canvas-design) | same |
| `short-form-video-script` | Reel/Short scripts (WATCH framework) | [social-media-skills/skills](https://github.com/social-media-skills/skills), no licence file |
| `youtube-shorts` | Shorts growth and algorithm rules | same |
| `content-calendar` | repeatable weekly posting rhythm | same |
| `viral-video-hooks-retention` | hooks, first seconds, watch time | [josiahsiegel/claude-plugin-marketplace](https://github.com/josiahsiegel/claude-plugin-marketplace), MIT |
| `content-repurposer-sms` | one video into posts for every platform | [blacktwist/social-media-skills](https://github.com/blacktwist/social-media-skills), no licence file |

## 5. Social posting

| Skill | Source / licence |
|---|---|
| `postiz` | Postiz plugin, https://github.com/gitroomhq/postiz-agent, AGPL-3.0 |
| `socialrobot-post-scheduling` | SocialRobot plugin, https://github.com/socialrobot-io/socialrobot-mcp, MIT |

## 6. Design (graphics, websites, decks)

| Skill | Source / licence |
|---|---|
| `canvas-design` | anthropics/skills, posters and static graphics, bundled OFL fonts in `canvas-fonts/`, Apache 2.0 |
| `impeccable` | website and app design review (source not recorded) |
| `consistent-ui` | Consistent UI plugin, https://github.com/thevrus/consistent-ui, MIT |
| `accessibility-review`, `design-critique`, `design-handoff`, `design-system`, `research-synthesis`, `user-research`, `ux-copy` | Anthropic Design plugin |

## 7. Claude helpers (memory, skills, project map)

| Skill | Source / licence |
|---|---|
| `graphify` | Graphify Labs, https://github.com/Graphify-Labs/graphify, Apache 2.0 / MIT. Needs `uv tool install graphifyy --with watchdog`. Snyk rated it medium risk, Socket 1 alert (2026-11-16) |
| `find-skills` | Vercel skills CLI, https://github.com/vercel-labs/skills, MIT (`LICENSE.vercel`) |
| `hindsight-local`, `hindsight-architect` | account skills (memory) |
| `build-user-profile`, `skill-review` | Adaptive Agent plugin, https://github.com/truenorth-lj/adaptive-agent-skill, see `LICENSE.plugin` |

Skills that call an outside service (Postiz, SocialRobot, design connectors) still need that
plugin or connector installed and signed in on the account; see `MIGRATION.md`.
