# Snapgram reference: Gemini spec film (11.1 s) - round 2 spec, read at 10 fps + 30 fps on transitions

- **Target**: whole `ref/ref.mp4` (1276x718, 30 fps). Positions below are fractions of width (x) / height (y).
- **Destination**: Remotion, `video/src/GeminiAsk.tsx` (2D SVG star with fake 3D tumble, ghost-sample motion blur, SVG blur filters).
- **Fidelity**: motion-faithful + layout-faithful (positions, sizes, timing, colours). Copy: Jeff's name and a Tokyo prompt instead of Stepanvfx/ocean.

## Scene 1 - headline (0.00-2.37)
| t | element | state |
|---|---|---|
| BG | bright blue beam top-left (#2e83ff), green pool lower-left (#1fb36b), diagonal edge from (0.62,0) to (0,1), black lower right, faint navy (0.85,0.75). Beam recedes to the top-left corner by 2.0; green gone by 1.7 |
| 0.00-0.20 | "Everything" | blur->sharp, rises from y 0.56 to 0.50; gradient cyan-blue, drifts to purple by 1.7 |
| 0.30/0.40 | "starts", "with" | fade in grey->white |
| 1.30-1.40 | "one" | written left->right by the star |
| 1.50-1.70 | "question" | written by the star dragging right (smear) |
| line left edge | 0.40 (0.0), 0.27 (0.4), 0.24 (1.0), 0.19 (1.4), 0.14 (1.5), 0.08 (1.6), 0.044 (1.8), 0.03 (2.0-2.2); y 0.50; font ~52 px |
| star | tiny at (0.56,0.30) 0.3 -> tumbles down to (0.53,0.36) 0.8, big 0.08W over text 1.0, (0.58,0.66) 1.2, back up to write "one" 1.3, drags right 1.5-1.7, sits at line end (0.62,0.5) size 0.025W |
| cursor | 3D paper-plane arrow, white/light-blue. (0.95,0.17) 0.3 pointing left -> (0.71,0.78) 0.8 -> (0.47,0.78) 1.2 tip up -> (0.63,0.83) 1.6 -> exits left (0.15,0.78) 2.32 growing |
| comet arcs | 2-3 blue arcs orbit the star from 1.55, tighten to r~0.04W around it by 2.2 |
| 2.12-2.33 | erase | words vanish right->left into the star (question, one, with, starts) |
| 2.35 | flash | one white frame, text smeared left |

## Scene 2 - chat (2.38-5.62)
| t | element | state |
|---|---|---|
| 2.38-2.65 | astroid outline | 4 glowing blue concave arcs, expanding past the corners and fading (zoom through the star) |
| 2.38-2.55 | star | tall vertical sliver at centre, shrinks and flies up-left to (0.39,0.20) |
| 2.40-2.90 | greeting | "Hi Jeff, / Ready when you are." centre x 0.5, y 0.33/0.385, blur in left->right |
| 2.40 | bar | pill 0.6W x 58 px at y 0.50, "+", "Carbon v", mic, blue send button |
| 2.6-3.2 | star | small at (0.37,0.16), slow turn |
| 3.3-3.6 | star | turns edge-on, dives straight down through the bar to (0.40,0.66) |
| 3.55-3.65 | prompt | types/blur-in inside bar |
| 3.3-3.8 | camera | zoom 1 -> 1.35, UI centre x 0.5 -> 0.705, greeting y 0.36 -> 0.29 |
| 3.8-4.4 | star | under the bar at (0.40,0.76), flattening (spins on x) |
| 4.4-4.7 | star | streaks off left with motion blur |
| 4.45-4.95 | whip | UI slides left to centre x 0.27 with heavy horizontal blur + double image |
| 4.95-5.5 | drift | UI drifts down-left (y +0.13), slight zoom |
| 5.5-5.62 | out | vertical blur, fade |

## Scene 3 - answer (5.65-8.70)
| t | element | state |
|---|---|---|
| BG | black, navy glow band across the top |
| 5.65-5.78 | dot | blue/purple dot r~0.012W at (0.5,0.52) rising to 0.505 |
| 5.80-5.95 | star | dot pops into rainbow sparkle 0.018W |
| 5.95-6.55 | answer | 2 lines typed, newest letters rainbow + blurred then white; block re-centres as it grows; star sits left of line 1; ~34 px |
| 6.3-7.95 | cards | 4 square photo cards orbit in 3D: blurred top (0.43,0.18) -> fan top-right (0.56-0.8,0.24) -> diagonal (0.72-0.92) -> vertical stack right (0.8-0.95,0.3-0.7) -> bottom-right |
| 7.95-8.05 | cards | swing into a row under the text (x 0.36-0.69, y 0.59) |
| 6.5-8.6 | camera | slow zoom out to 0.82 |

## Scene 4 - logo (8.65-11.1)
| t | element | state |
|---|---|---|
| 8.65-8.95 | out | scene 3 dims and blurs; big blurred star sweeps in from top-right near camera |
| BG | black with diagonal navy floor band lower-left -> right, fine dot texture |
| 9.0-9.45 | star | 0.15W rainbow star (red top, yellow left, blue right, green bottom) drifts (0.75,0.30) -> (0.64,0.47) with wobble |
| 9.45-9.55 | squash | star squashes wide, moves to centre, "i" appears to its right |
| 9.55-9.70 | ribbon | star becomes a rainbow ribbon sweeping left, revealing "Gemini" right->left, curls up over the G |
| 9.70-9.90 | ribbon | arc shrinks to a streak travelling right above the word, lands as small sparkle over the first i |
| 9.9-11.1 | hold | "Gemini" ~160 px, centre (0.5,0.5), sparkle 0.02W at (0.506,0.38) |
