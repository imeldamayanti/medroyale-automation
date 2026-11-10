# Style spec: Blue and Black

Measured 2026-11-09 from Imelda's reference reels (720×1280, 30 fps):

- **Blue** = [instagram.com/reel/DVV3D81DHUB](https://www.instagram.com/reel/DVV3D81DHUB/) (16-Doctor Tournament, Dr Franceska vs Dr Sajid, 90.6 s)
- **Black** = [instagram.com/reel/DV1bJFyjDOt](https://www.instagram.com/reel/DV1bJFyjDOt/) (Round of 16 Match 5, Dr Sandy vs Dr Ben, 143 s)

Code: `apps/web/src/features/preview/styles.ts` (`STYLE_TOKENS`). How to read the numbers:

- `top` is % of frame height.
- `x`, `size` and `stroke` are % of frame width (CSS `cqw`).
- Measurements use the cap-top of the text.

To compare in the app, copy the reels to `apps/web/public/samples/ref-blue.mp4` and `ref-black.mp4` (gitignored). The Styles page then draws our overlay on top of them.

## Instagram safe zone (spec from Imelda, 2026-11-10)

| Edge | 1080×1920 | % of frame |
| --- | --- | --- |
| Top (Reels header) | 250 px | 13.0% of height |
| Bottom (username, caption) | 420 px | 21.9% of height |
| Left | 70 px | 6.5% of width |
| Right, top part (y 250–1110 px) | 55 px | 5.1% of width |
| Right, lower part (y ≥ 1110 px, like/comment buttons) | 193 px | 17.9% of width |

Every element sits inside this zone. `safeZone.test.ts` checks each element's largest box in both styles. Because of the safe zone, these elements moved away from the reference positions:

- The hook box moved from 8% to 13.6% from the top.
- The names are centred at 28/72% (Blue) and 29/71% (Black), max 40% wide.
- The question sits at 58.2%, inset 7.5% left and 19% right.
- The speech sits at 71.4% (Blue) or 69.5% (Black), centred at x 28% / 61% with a 38% width. The right-hand caption stays left of the buttons.

The editor's "Instagram safe zone" toggle shades the covered areas.

## Shared by both styles

| Element | Rule |
| --- | --- |
| Text | White, Montserrat, outline drawn outside the letters (CapCut "stroke") |
| Speech | Spoken lines, including wrong or unjudged answers, sit on the speaker's side: Blue x 25% / 77%, top 74.5%; Black x 28% / 72%, top 72.5% |
| Correct answer | Green `#00F820`, same outline as the style, **centred** ("Atropine", "JAK2", "Clozapine") |
| Wrong answer | Red `#FF453A` on the speaker's side. Imelda's rule; the references show no red |
| Question | Numbered ("1. …"), centred, lower third |
| Score | Under each player's name, counts up on a correct answer |
| Long names | Font shrinks to fit (`fitSize`) instead of leaving the frame |
| Hook box | Trial-reel format, top 8%, 0–3.5 s, palette of 4 |
| End card | MedRoyale "16-Doctor 1v1 Tournament" bracket (both reels), not built yet (T06/T07) |

## Blue

| Element | Measured | Token |
| --- | --- | --- |
| Outline colour | navy | `#1F2F86` |
| Player names | one line "Dr Franceska F1", cap-top 38.8%, centres x 26% / 77%, ~4.7 cqw, weight 800 | `names` |
| Scores | big digits, top 43.0–46.6%, ~8.3 cqw | `score` |
| Question | white bold text on per-line indigo boxes `#4048DC`, rounded, block 70.9–84.4% | `question.treatment = 'box'` |
| Prize badge | navy `#0C3088` box "£100 amazon Gift Card Prize", top ~30% | not built yet |
| Logo | white "MedRoyale" wordmark, top-left ~24% | not built yet |
| Intro | "16-Doctor TOURNAMENT" title card + "Dr A Vs Dr B" at 0 s | not built yet |

## Black

| Element | Measured | Token |
| --- | --- | --- |
| Outline colour | black | `#000000` |
| Player names | two lines (name / role "F3 (LED)"), 31.0–38.8%, centres x 29% / 70%, ~5.6 cqw, weight 700 | `names.layout = 'stacked'` |
| Scores | small digits, 41.1–43.6%, ~4.6 cqw | `score` |
| Question | white regular-weight outlined text, no box, 68.7–78.8% | `question.treatment = 'outline'` |
| Correct answer | green, ~5.5 cqw, near the speaker or centred | `answer` |
| Tagline | "Powered by MedRoyale / The 1v1 game for medicine", top-left 14–20%, typewriter, from ~60 s | not built yet |

## Seen in the references, not in the rules yet (for Imelda)

1. **Where speech sits: decided 2026-11-09 (Imelda: "ikut referensi").** Speech goes on the speaker's side and a correct answer is centred in green, as in both reels. This replaces the earlier rule, where captions sat centred and only a correct answer moved to the speaker.
2. **Emphasis.** Big, sometimes rotated speech ("Not Lithium????", "carbamazepine???", "Three?") and reaction meme inserts (Mr Bean, SpongeBob). These are v2 material.
3. **Names before the score.** The Blue intro tags the players ("@franceska.x", "F1") before the names appear.
