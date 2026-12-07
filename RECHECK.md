# Design 3 - Independent Re-Check of the Two Panel-Check Fixes

Re-checker did not build Design 3 and did not take the fix round's word for anything. The FIX REPORT section of REPORT.md was treated as a claim; every number below was measured fresh by the re-checker on the current files in this folder.

## Method

- Local static server over `~/workspace/nj-rework-jacket/variants/design-3/`, pages loaded rendered in the Playwright-cache `chrome-headless-shell` (chromium_headless_shell-1255) over CDP, the same fallback the panel check used.
- Item 1: at each width (360, 375, 390, 768) all 4 slides were cycled via the slider dots; for the active slide the bounding boxes of the headline (h1/h2 inside `.slide.active`) and of both arrows (`#heroPrev`, `#heroNext`) were read from the live DOM with `getBoundingClientRect()`, and the box intersection area was computed. Overlap of 0 means the boxes do not touch at all.
- Item 2: shop.html loaded fresh at 375, 390 and 1440; default view read from the live DOM (which container is displayed, toggle `aria-pressed` states, visible `.p-card` count grouped by row top, visible `.trade-row` count). The List/Grid toggle was then clicked both ways at 375 and 390 and the state re-measured after each click.
- One 375 hero screenshot was captured and inspected visually by the re-checker.

## Item 1 - Hero slider arrows vs headline: PASS

Overlap (intersection area, px²) of each arrow box with the active slide's headline box: **0 on both arrows, on all 4 slides, at all 4 widths (16 of 16 slide/width combinations, 32 of 32 arrow measurements).**

Vertical clearance between the arrow bottom edge and the headline top edge, per slide:

| Width | Slide 1 | Slide 2 | Slide 3 | Slide 4 |
|---|---|---|---|---|
| 360 | 65.4px | 103.9px | 80.0px | 80.0px |
| 375 | 95.7px | 103.9px | 103.9px | 103.9px |
| 390 | 95.7px | 103.9px | 103.9px | 103.9px |
| 768 | 76.1px | 117.9px | 93.9px | 93.9px |

Sample boxes at 375, slide 1 ("Workwear Built for the Job"): prev arrow left 267, right 311, top 164, bottom 208 (44x44); next arrow the same row at the right edge; headline left 16, right 359, top 303.7, bottom 334. The arrows sit together in the top-right corner of the slide, in the picture area, exactly as the fix describes.

Visual check (375 capture, slide 1): the two small round arrow buttons sit on the dark photo at the top right, well above and clear of the headline, the caption line and the CTA, nothing overlaps or touches the text. Confirmed by eye, not only by numbers.

The fix report's claimed clearance ranges match these independent measurements (it claimed 65 to 104px at phone widths and 76 to 118px at 768; measured 65.4 to 103.9px and 76.1 to 117.9px).

## Item 2 - Shop default view below 768px: PASS

| Check | 375 | 390 | 1440 |
|---|---|---|---|
| Default view on load | Grid (grid container displayed, list hidden) | Grid | List (rows), as before the fix |
| Toggle state on load | Grid pressed, List not pressed | Grid pressed, List not pressed | List pressed |
| First row on load | 2 product cards, 165.5px wide each | 2 product cards, 173px wide each | n/a (list view) |
| Products shown on load | 24 cards | 24 cards | 24 trade rows |
| Click List | List view: 24 trade rows shown, grid hidden, List pressed | Same | n/a |
| Click Grid again | Back to grid: 24 cards, first row 2 per row at 165.5px, Grid pressed | Back to grid: 24 cards, first row 2 per row at 173px, Grid pressed | n/a |

So below 768px Shop now opens in Grid at 2 products per row, the toggle round-trips cleanly in both directions with the pressed states following the view, and the desktop default is unchanged (quick-order List at 1440).

## Verdicts

- **Item 1 (hero arrows clear of the headline, all slides, 360/375/390/768): PASS**
- **Item 2 (Shop opens in Grid, 2 per row, below 768px; toggle round-trips; desktop default unchanged): PASS**

Both panel-check failures on Design 3 are fixed as claimed. The earlier panel verdict item for Design 3 can be cleared on these two items.
