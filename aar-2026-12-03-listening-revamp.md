# After action record: listening page refresh and redesign

**Date:** Dec. 3, 2026
**Accountable human:** Ron Bronson
**Instruction:** "this page sould be updated to my current last.fm number and details and it'd need to be revamped using perhaps otehr html5/css features and using my chromatic editorial style, custom fonts and run against an ap style skill, a ui-skill to ensure the slop features are gone"

## What changed

**Data (docs/viz_data.json, via scripts/update_2026_12.py)**
- Pulled from the Last.fm API through Ron's Chrome on Dec. 3, 2026: 485,555 plays, 47,609 artists, 180,266 tracks, 2,369 loved tracks, account opened Oct. 18, 2005.
- New `profile`, `yearTotals` (calendar-year play counts, 2005 to 2026) and `allTime` (top 15 artists, top 5 tracks and albums).
- 2026 top 15 artists and top 10 tracks replaced with year-to-date charts. `multiYear`, `obscureGems` and the deep devotion fact recomputed from all years.
- The 2026 Khachaturian "Gayane" recording scrobbles under a long credit string that Last.fm counts as a separate artist with nine listeners. It stays in the 2026 top 15 and the classical outlier fact, and stays out of Deep Cuts, which now skips listener counts under 100.
- Bar Italia's "Tracey Denim" added to the shelf list, since the band is in the 2025 and 2026 top 15.
- Discogs now requires sign-in for the collection, so the shelf count stays at 144.

**Design (docs/index.html, style.css, app.js)**
- Chromatic Editorial System with two colorways from different pigment families: Crate (light: cool ground, indigo ink, tangerine lead, cobalt deep) and Late Shift (dark: green-black ground, lime lead, pink deep). Two-swatch switcher, saved per browser. Contrast measured for every role pair.
- Fonts copied from bonus-time: PP Neue Montreal (display and text), Author (standfirst and ledes), PP Pangram Sans (UI and figures).
- CSS: `light-dark()` tokens, `color-scheme`, `color-mix()`, `text-wrap: balance/pretty`, scroll snap for the record row, safe-area insets, tabular figures. HTML: tooltip in the top layer through the Popover API, `<details>` data tables, `<dl>` tallies.
- New chapters: plays per year (bar chart in the deep band) and an all-time leaderboard.
- Genre stream folded from 13 families into eight hues plus gray, ordered so adjacent bands pass the colorblind and normal-vision separation checks in both modes. Direct labels on the stream, a legend and a table view.
- Card grids replaced with plain rows. Foundation eras show one at a time. Songs by year now use a year picker. No gradients, glows, arrow glyphs, eyebrows or rule dividers; no animation added.
- Copy: new first person story ledes for the data chapters, AP style for dates, numbers and composition titles. Ron's own intro, Foundation and era text are unchanged.

## Checks run
- Rendered in Chromium at 1440 and 390 wide, light and dark: no console errors, no horizontal page scroll.
- dataviz palette validator on both grounds: pass, with the light mode contrast warning covered by direct labels and table views.
- Prosekeep mechanical check: zero findings. Couplets and contrast frames checked by hand.

## Open items for Ron
- His own paragraphs keep their five em dashes, left as written.
- The data refresh is a dated snapshot. A scheduled refresh needs a GitHub Action with the Last.fm key as a secret.

## Follow-up: headings (same day)
**Instruction:** "you'd ned to use ap style to redo the headers and humanizer skill to fix them https://github.com/blader/humanizer as it reads still too close to slop in the navigational headers"

- Every heading, nav label and fact label moved to AP headline style: sentence case, numerals, no title case.
- Applied humanizer §20 (a heading names what the section holds, never written for effect) and §24 (no lede that restates its heading). Headings written for effect ("A photo finish at the top", "Same year, different universe", "Over the years", "The lifers") now name their content.
- Two ledes rewritten so they add facts instead of repeating the new headings. Ron's own ledes stay as written.
- Re-rendered light, dark and mobile: no console errors, no horizontal scroll.
