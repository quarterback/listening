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

## Follow-up: speed, 2026 favorites, radio section, header name (Dec. 4, 2026)
**Instructions:** "It loads bit slow on mobile"; "Can it pick some 2026 faves at the end? Like until i have the song I want?"; "this thing doesn't ibcluding my mixcloud episodes of my radio show and i'd love to figure out how to tease that out somewhere in a section"; "Maybe the name should be Ron Bronson's video music cube and remove the retrospective thing ... this thing should be using custom fonts not stock ones, keep vmc logo the same"; plus Ron's own copy for the radio section.

**Speed**
- The video screen no longer waits for viz_data.json or D3. Its reel and fact bubbles are baked into index.html (`#vmc-reel`, built by scripts/build_reel.py), so it needs one iTunes lookup to start.
- The title card and the video's artwork show as soon as a clip is picked; the video fades in when it actually plays. Clip timers start on play, so slow connections no longer cut clips short.
- Only the clip on screen loads. The next clip starts loading 10 seconds into the current one.
- Fixed a bug that popped fact bubbles and an empty title card before the first video played (seen in Ron's phone screenshot).
- All scripts are deferred. Fonts are subset to Latin and served as woff2: 728 KB down to 340 KB, including the two new Formula faces. Dropped the unused Neue Montreal Book and Book Italic.
- Throttled phone test (1.6 Mbps, 150 ms latency): title card at 1.4 seconds, down from 5.0 seconds before the change.

**Reel**
- 2021: Dry Cleaning, "Scratchcard Lanyard." 2023: Cécile McLorin Salvant, "D'un feu secret."
- 2026 closes the reel with five favorites until Ron picks one song: Water From Your Eyes, French Police, Westside Cowboy, Katie Tupper ("Disappear," his most-played 2026 song) and Ulrika Spacek ("Picto," his No. 1 2026 artist). To change them, edit `videos` in docs/viz_data.json and run scripts/build_reel.py.
- 26 clips total; every year from 2005 to 2026 now has one.

**Radio**
- New section, The Sound Bulletin, after the shelf, with Ron's copy as written (typos fixed: "doing," "Bloomington," "TV," "Mixcloud").
- The latest six episodes come live from Mixcloud's public API once the section is near the screen, with a baked fallback. Episode dates are shown in AP style. The Mixcloud player loads only after a click. "Radio" added to the nav.

**Header**
- Name is now "Ron Bronson's Video Music Cube" in PP Formula Extended (Medium over Bold), with the byline removed. The cube logo is unchanged. The page title, meta description and hero heading are unchanged.
- The section nav hides below 1,100 pixels so the wider lockup fits.

Rechecked all seven screen sizes: nothing runs past the screen edge.

## Follow-up: page title, description and social card (Dec. 4, 2026)
**Instruction:** "Update the meta and open card ti day ronbronson video music cube, a retrospective on my journey to music and what i've heard along the way"

- Page title, Open Graph title and X title: "Ron Bronson's Video Music Cube."
- Description everywhere: "A retrospective on my journey to music and what I've heard along the way." (Ron's wording, capitalized.)
- New 1200x630 social card (docs/og-image.png) replaces the old "Ron's Listening Journey" card, which still showed 468,910 scrobbles. It uses the unchanged cube on the video screen's black, his name and the title in PP Formula Extended and the description in Author. Source: scripts/og-card.html. The image link carries `?v=vmc` so sites that cached the old card fetch the new one.
- manifest.json name and description updated to match; it still said "468,910 Scrobbles."
- The hero heading on the page ("Ron's musical retrospective") is unchanged.

## Follow-up: bubbles over the title card, broken quote marks (Dec. 4, 2026)
**Instruction:** Ron sent a phone screenshot of the video screen, with no message.

- The screenshot showed a fact bubble sitting on top of the title card. Bubbles now measure the title card and the corner logo when they appear and move up or left to stay clear of both. Tested at 375x812, 390x844, 844x390 and 1440x900 across 16 seconds of bubbles: no overlaps.
- The screenshot also showed song titles opening with a single tick and a gap. Author's curly double quote glyphs draw a single mark; the original font file has the same problem, so the font trimming did not cause it. A small "Author Quotes" face now supplies those two characters from PP Neue Montreal everywhere Author is used: the title card, the standfirst and the chapter ledes.
- Rechecked all seven screen sizes: nothing runs past the screen edge.

## Follow-up: favicon (Dec. 5, 2026)
**Instruction:** "use the vmc logo as the favicon for this site"

- The cube is now the site icon: favicon.ico (16, 32 and 48 pixels), a 32 pixel PNG, a 180 pixel Apple touch icon on the video screen's black, and 192 and 512 pixel icons in manifest.json. All use the Crate colors with the letters set in PP Neue Montreal Black. Source: scripts/favicon.html.
- Checked the icons side by side at full size and at 16 pixels.

## Follow-up: shows chapter (Dec. 5, 2026)
**Instruction:** "dredging up concert pics and videos to share out ... a concert retrospective somewhere after the beginning or maybe before the intro ... i'd share a bunch of photos and write my own content about it," followed by 20 photos.

- New chapter, "Shows I've seen," right after the intro and before Records, with "Shows" first in the nav. It sits on the video screen's black so it reads as part of the opening and holds its own between the intro and the data chapters.
- 18 photos from 2006, 2007, 2009, 2012, 2014 and 2016, grouped by year, in date order from Ron's file names. Each year is a sideways strip that snaps photo by photo and scrolls by keyboard. No captions; each photo has alt text naming the artist and date where the file name gave them.
- Photos copied into docs/shows/ with their metadata stripped (796 KB in all) and lazy loaded.
- Each year has an empty spot for Ron's writing (an HTML comment marks it), hidden until it holds a paragraph. The section intro spot works the same way.
- Left out: the college tennis photo, and one undated photo with no name in its file name.
- The section nav now hides below 1,280 pixels, since adding Shows made it run past the swatches between 1,100 and 1,279 pixels.
- Rendered at 1440, 1280, 1120, 390 and 320 wide, light and dark: no console errors, no horizontal page scroll.

## Follow-up: concert section copy, one reel, first video (Dec. 5, 2026)
**Instructions:** Ron's copy for the section ("My life in concert form" and two paragraphs), "design a treatment f hte pics/ivodes laid out in a coherent way," "none of your slop words n there," Fiona Apple's date, a confirmation that the Mos Def marquee was right, five more photos and one video.

- Heading and both paragraphs are Ron's, as written. Two changes only: "going to show alone" became "going to shows alone," and his "--" became em dashes to match his intro. "Shows I've seen" and the year-by-year writing slots are gone.
- The photos now run as one reel in date order. Years appear inside the reel as tall Formula numerals turned on their side, and photos alternate high and low. One sideways scroll covers everything, so videos can sit in the same line.
- Dates fixed: Fiona Apple at the Boulder Theater is Oct. 24, 2006. Mos Def and Jay Electronica are Saturday, Aug. 22, 2009, per the marquee. Files renamed to match.
- First video: Jan. 21, 2025, Portland, 20 seconds. Compressed from 53 MB to 3.9 MB (720 by 960, H.264, AAC) with its GPS location and other metadata removed. It sits in the reel as a poster frame with a Play label, and the video file loads only on click (shows.js). Playing it pauses the song previews and the radio player.
- Held back: five new photos (two at Mississippi Studios, two in the room with the striped ceiling, one at what looks like Hill Auditorium). Their files carry no capture dates, so they wait for dates before going into the reel.
- Rendered at 1440, 390 and 320 wide: no console errors, no horizontal page scroll, video plays on click.

## Follow-up: spring 2026 photos (Dec. 5, 2026)
**Instruction:** "those are all Spring 2026 photos"

- The five held photos now close the reel under a 2026 marker, after the 2025 video: two in the room with the striped ceiling, two at Mississippi Studios and the orchestra. Alt text dates them spring 2026.
- Each was resized to 1,280 pixels on its long side (100 to 230 KB) with metadata removed. One phone photo stored its rotation as a tag; it's saved upright.
- The reel's label for screen readers now reads 2006 to 2026. Rendered at 1440 and 390 wide: no console errors, no horizontal page scroll.

## Follow-up: fall 2021 shows, more videos (Dec. 5, 2026)
**Instruction:** Ron sent 11 photos and 12 videos, with no message.

- Dates come from the files. Videos all carried capture dates. One 2021 photo carried its own date; the others were dated by matching them to videos from the same room and by the phone's file numbers, which run in shooting order.
- Added a 2021 run of 15 items (eight photos, seven videos, Oct. 5 to Nov. 22, 2021), a 2023 run (three videos), a 2024 video and an Oct. 10, 2026, video after the spring 2026 photos. Named only what's written on stage: Quicksand's banner and the Beach Fossils and Wild Nothing tour banner.
- 12 videos compressed from 1.1 GB of phone files to 33 MB in all (960 pixels on the long side, H.264, AAC), with GPS and other metadata removed. Each loads only when someone presses Play. Starting one now pauses any other clip that's playing.
- Held back: three photos with no date and no near neighbor in file order (IMG_4215, IMG_0168, IMG_0962).
- Rendered at 1440 and 390 wide; all 13 videos load and play; no console errors, broken images or horizontal page scroll.

## Mockup: Record Club favorites (Dec. 28, 2026)

- Record Club offers no embed code, widget, oEmbed or public API, so a list on this page has to be built from the list's data.
- Added an unlinked mockup at docs/mockups/record-club.html (marked noindex) with two layouts for the 25 albums on the "Favorite albums of 2026" Record Club list: one ranked strip of sleeves, and a top five with the rest as a numbered index. Covers load from Record Club's image server in the browser, and each album links to its Record Club page.
- Nothing on the main page changed. The mockup comes out once a layout is picked.

## Record Club favorites strip (Dec. 28, 2026)

- New section, "Favorite albums of 2026," directly under the hero and ahead of the intro, so the latest picks come before the retrospective. It's the ranked strip from the mockup: 25 sleeves in one sideways scroll, each with its rank in PP Formula, linking to its Record Club page, with a link to the full list.
- Built from scripts/record_club_2026.json by scripts/build_record_club.py, which writes the section between record-club markers in index.html. To refresh: edit the JSON and rerun the script.
- Covers load from Record Club's image server. If one fails, an empty square of the same size takes its place, so the row keeps its shape.
- Mockup page removed.
- Rendered at 1440 and 390 wide, light and dark: no console errors, no horizontal page scroll.

## Record Club favorites refresh (Dec. 29, 2026)

- The "Favorite albums of 2026" strip now matches the Record Club list as updated Dec. 29: 32 albums, up from 25.
- Seven albums are new to the strip: Ulrika Spacek, "EXPO" (3); Yaya Bey, "Fidelity" (6); Nsqk, "mosca" (21); Cinder Well, "A Blooming Body" (22); Dahi, "Black Boy (Alternative)" (25); Rosa Faenskap, "Ingenting Forblir" (27); Space Afrika, "Quiet Storm" (28). None were removed. The other 25 were renumbered to the list's new order.
- Order, slugs and cover ids were read from the list page in a browser. Record Club blocks plain fetches, so a refresh needs a real browser session: read each list item's album link and cover image address, then edit scripts/record_club_2026.json and rerun scripts/build_record_club.py.
