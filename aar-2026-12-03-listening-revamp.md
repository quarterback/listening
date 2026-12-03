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

## Follow-up: music video cold open (same day)
**Instruction:** "is there any kind of cool JS/HTML5/CSS thing i can do at the top of the page that makes more of a vh1 STYLE entry into this or can use video at all anywhere in here including music videos or something?"

- Found that Apple's iTunes Search API returns 30-second music video previews (640x480 .m4v) with no key. Confirmed one plays muted and inline from listening.ronbronson.com in Ron's Chrome.
- Added a full-bleed cold open above the hero (docs/tv.js): one video per year from 2005 on, preferring a video of that year's most-played songs and falling back to a top-15 artist. A lower third shows year, artist, song and plays. Fact bubbles pop over each clip with that year's numbers. Muted autoplay with Sound on, Pause, Next year and Skip to the story controls; it pauses offscreen, waits for a click under reduced motion and hides itself if the lookup fails.
- The reel lives in viz_data.json as `videos` (track IDs only). The page makes one iTunes Lookup request per visit to get the current preview links.
- Added a Watch button to each song in Most-played songs by year. It searches for that exact song's video and plays it in a `<dialog>` with sound.
- Tested the layout at 1440 and 390 with a stand-in clip: no console errors.

**Gaps:** 2021, 2023 and 2026 have no clip yet. Apple's search started refusing requests from Ron's connection partway through (HTTP 403 rate limit), so Dry Cleaning "Scratchcard Lanyard" (2021) and Ulrika Spacek "Picto" (2026), both confirmed to exist earlier in the session, still need their track IDs added.

## Follow-up: clip length and responsive pass (same day)
**Instruction:** "make sure it's responsive yeah, the videos should run longer than 9 seconds, 15-20"

- Clips now run 18 seconds. The three fact bubbles are spread across the clip (at 1.5, 6.7 and 11.9 seconds, each up for 4.2 seconds).
- Bubbles now move themselves back inside the screen when a narrow or short display would cut them off.
- TV height: full screen under the bar on phones held sideways, 82% of the screen on phones held upright, 70% on tablets held upright, and up to the full window on desktop. Phones held sideways get a compact lower third.
- The section nav now hides below 940 pixels, so the bar stays on one line. The page name no longer wraps.
- Below 480 pixels, song rows put plays and Watch on a second line, and genre pairs stack the year above the names.
- Checked at 320x568, 390x844, 844x390, 768x1024, 1024x768, 1440x900 and 1920x1080: nothing runs past the screen edge.

## Follow-up: Video Music Cube (same day)
**Instruction:** "can you put a logo on it and call it video music cube (vmc)" and "it's still listening.ronbronson.com and the meta description would stay the ame it's just what i want for the theme of the page"

- Drew the VMC mark as inline SVG: an isometric cube with V, M and C on its three faces, colored from the page's lead and deep tokens so it changes with each colorway, beside a stacked VIDEO / MUSIC / CUBE wordmark on a black plate.
- The mark replaces the "RB listening" corner bug on the music video screen (wordmark hidden below 480 pixels) and the "Ron's listening" name in the top bar, which now links to the video screen.
- Title, meta description, social tags, domain and the hero heading are unchanged.
- Rechecked all seven screen sizes: nothing runs past the screen edge.

## Follow-up: byline in the header (same day)
**Instruction:** "it should make sure that it has my name next to it (A musicial retrospective from Ron Bronson) n the header next to the logo"

- The top bar now reads "Video Music Cube" with "A musical retrospective from Ron Bronson" under it, beside the cube. Spelling of "musical" corrected from the instruction.
- On the smallest phones the byline wraps to a second line. Rechecked all seven screen sizes: nothing runs past the screen edge.
