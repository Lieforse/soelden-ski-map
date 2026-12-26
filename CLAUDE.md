# Sölden ski map: project notes

Holds several ski areas since 26 Dec 2026: Sölden, Gurgl (Obergurgl-Hochgurgl), the Stubai Glacier, the Pitztal Glacier with Rifflsee, Hochoetz and Kühtai. The owner also chose Nauders. See “More than one ski area”.

Offline PWA ski map of Sölden, Hochsölden and both glaciers, for the owner's own use on the mountain. Built in a claude.ai chat on 25 Dec 2026 and moved here with everything it produced.

## What the owner asked for
- **Precision comes first.** Never invent runs, connections, heights or colours. If the data has a gap, say so in the app.
- Works offline on a phone, from GitHub Pages, with GPS.
- Best-route finding over runs and lifts.
- Run descriptions (good for carving, newbie friendly and so on) and filters on them.
- Modern, simple, smooth UI. Controls must not jump, resize or reset scroll when tapped.

## Status
Live at https://lieforse.github.io/soelden-ski-map/ since 25 Dec 2026. Working and tested in simulated phone Chrome. **Not yet done:** a test on a real phone (iPhone Safari only in the simulator). The zoom buttons are hidden on touch screens; the owner may want them back if pinching with gloves is awkward.

## Git and GitHub
- Everything goes through the **`lieforse`** account: repo, commits and pushes. `gh` may have other accounts signed in, so check `gh api user -q .login` first. `gh` knows it as `Lieforse`, and `--user` is case sensitive.
- First upload: `bash scripts/publish.sh` creates the public repo `lieforse/soelden-ski-map`, sets the commit author for this repo only, pushes, and turns on Pages from `/docs`. It stops if the account is wrong or the repo exists.
- For later pushes with another account active: `GH_TOKEN=$(gh auth token --user Lieforse) git -c credential.helper= -c credential.helper='!gh auth git-credential' push`

## Layout
- `docs/`: the site, served by GitHub Pages from `/docs`. Static, no build, no dependencies, relative paths.
  - `resorts.js` picks the ski area and loads `<resort>/data.js` and `<resort>/resort.js`. `soelden/` and `gurgl/` hold everything true for one area only.
  - `<resort>/data.js` generated, do not edit by hand. `router.js`, `guide.js`, `status.js`, `weather.js`, `times.js` and `tour.js` have no DOM and run in Node. `app.js` is the canvas map, panels, search, filters, planner and GPS. `sw.js` is the offline cache.
- `data-src/<resort>/`: source of its `data.js` and terrain images.
- `scripts/`: `resorts.mjs` (what the data scripts know about each area), `build-data.mjs`, `fetch-data.mjs`, `fetch-relief.mjs`, `fill-relief.py`, `style-terrain.py`, `build-artifact.py`, `print-guide.cjs`, `fetch-prices.mjs`.
- `tests/`

## Rules when changing things
- **Run `node scripts/stamp-sw.mjs` after any change in `docs/`**, or phones keep the old copy. It writes the version and each file's fingerprint into `docs/sw.js`; the tests fail if it was forgotten. New files need a line in `FILES` there first. The fingerprints exist because GitHub Pages can serve old files for 10 minutes after a push (it ignores `?version` in the address), and a phone once saved a new page with an old script.
- The scripts are plain globals loaded in order: resorts (which adds data and resort), i18n, router, guide, status, times, tour, weather, app. No modules or bundler.
- UI buttons are dark and neutral. Blue, red, black, orange and purple are for runs and lifts only (the GPS dot is the one exception).
- Build button rows once and only change `aria-pressed`. Rebuilding them caused the scroll jumps.
- One bottom panel at a time (`sheet()` in `app.js`).
- The page holds only the content of a panel or menu. The loop above `sheet()` gives each one the same frame: a fixed title and close button (`data-title`) and a `.body` that scrolls. Do not write a header by hand. The owner asked for this. `tests/test_scroll.py` checks it with real touches.
- A panel moves with a drag anywhere only at its smallest size. At any other size its content scrolls, also when half open.

## More than one ski area
- The owner asked for other resorts and left the choice to us: **one app, one separate map per area**. Run numbers repeat between areas, no lift connects them, and each file stays small. Do not merge them into one map.
- Switching is in Search (above “Go to”) and in About this map, or by typing the other area's name. It keeps the choice and reloads the page, like the language. Nothing was added on top of the map.
- The GPS never switches by itself: standing in the other area shows a message to tap. A shared position opens the right map. `#gurgl` at the end of the address opens Gurgl; Share this app adds it there.
- `SHARED` in `app.js` lists what counts for the whole app (guide seen, level, board, hidden). All else is kept per area: home, marks, status, weather, tour.
- All areas are saved for offline use, about 0.75 MB each, so nobody finds a map missing on the mountain. An update takes unchanged files from the copy on the phone (`keep` in `sw.js`).
- Texts in `index.html` are the same for all areas: `{name}`, `{site}`, `{gaps}` and so on are filled in by `i18n.js` where there is `data-fill`. What is true for one area, with its Ukrainian text (`RESORT.uk`), stands in its `resort.js`. `data-only` is left for the Sölden tour and run 13. Empty `STOPS` or `PASS_PLACES` hide the tour and the ski passes.
- To add one: `scripts/resorts.mjs`; then `fetch-data`, `fetch-relief`, `fetch-stays`, `fetch-areas`, `build-data` (all `.mjs`) and `style-terrain.py`, each with its name; then `docs/<name>/resort.js`, a line in `resorts.js`, `sw.js`, and an entry in `tests/tracks.test.cjs`, `areas.test.cjs`, `test_areas.py` and `test_cards.py`. Heights of runs come from Tirol only, and the relief from Tirol and South Tyrol, so an area elsewhere needs another source.

### Cross-border areas (owner's request)
- National borders are drawn on every map that has one (`border: true` in `scripts/resorts.mjs`, then `fetch-areas.mjs`), with the country names (`countries` in `resort.js`).
- When an area is added where one can ski across a border, the map must show **where that is possible** (the runs and lifts that cross) and **which ski pass each side needs**, from the resorts' own pages. Say so on the ski pass card and in the legend.
- In Gurgl nothing crosses: `tests/gurgl.test.cjs` checks it, and the legend says it. The legend text is for that case only.

### Stubai Glacier
- Status feed `stubaier_gletscher`, no numbers for lifts, run numbers only in the title. On 26 Dec 2026 all 36 runs matched the map in number and colour. Its run lengths are about twice the drawn ones and even its lift lengths do not always fit the stations, so they are not used to judge the map. Its heights are good.
- `until` in `scripts/resorts.mjs` ends the drag lift Daunferner I where run 7 starts: OpenStreetMap still draws the old, higher top, the resort gives the lower one, and run 7 has a point of the lift there.
- `label` there corrects numbers that are wrong or missing in OpenStreetMap. The drag lift Windachferner is not in OpenStreetMap.
- Lift times: the resort gives one time for the whole area. It names two sales points at the valley stations without hours. Its `robots.txt` asks for 10 seconds between pages.
- Prices are read every day into the branch `prices-stubai`; two seasons, read by `readStubai`.
- Avalanche region AT-07-22, checked for every point. Weather stations Eissee and Stubaier Wildspitze.

### Pitztal Glacier and Rifflsee
- Status feed `pitztaler_gletscher`. On 26 Dec 2026 every numbered run on the resort's list but 8 was on the map. Run 23 is blue on the resort's status page and in OpenStreetMap, red in its feed: blue here.
- Left out on purpose (`skip` in `scripts/resorts.mjs`): the emergency run from the glacier to the valley, which is not on the resort's list and is known for avalanches, and freeride descents. The planner must not send anyone there.
- The two parts are joined by run 1 to the Gletscherexpress and by a ski track back to Mandarfen (the resort's FAQ says so). The track starts 183 m on foot from the station: `walks` in `resort.js`.
- Lift times are per lift, from the resort's status page. The desk at the Rifflseebahn has other hours in the week.
- Prices: one PDF for the whole winter, linked on the price page. The owner wants them read once per season. The same daily job looks at the link, reads the PDF (`pdfLines`, no extra tools) and so takes the next winter's list by itself.
- Avalanche region AT-07-20, checked for every point.

### Hochoetz and Kühtai
- Two maps: no lift joins them, they are 6 km apart, their run numbers repeat and their avalanche regions differ (AT-07-14-02 and AT-07-09, checked for every point). Passes from 2 days are good for both; a one-day pass only for its own area.
- One status feed for both, `kuehtai_hochoetz`. `RESORT.own` in each `resort.js` picks out what belongs there (used by `readStatus`). Ungroomed routes have the numbers 1 to 6 and 1 to 2 again, so the status goes by number and colour.
- Numbers and colours follow the resort's own map (winter.intermaps.com/kuehtai_hochoetz, looked at on 26 Dec 2026), because OpenStreetMap often has another colour for a piece of a run: `colours`, `label` and `route` in `scripts/resorts.mjs`.
- Kühtai's run 16 is in the feed twice, once open and once closed on 26 Dec 2026. Its status is unknown while the two differ.
- Prices: the same on both pages but for one youth price (50 cents). Hochoetz's page had a wrong start of the last season (13.04. instead of 03.04.); the reader takes the day after the season before and fails if the seasons leave a gap.
- Hochoetz has no weather station of its own: the nearest one, in Kühtai, is named with its distance.

### Gurgl
- The relief east of the border is made by `python3 scripts/fill-relief.py gurgl`, after `fetch-relief.mjs`: Land Tirol has nothing there. Heights are from South Tyrol's 2.5 m terrain model (Autonomous Province of Bolzano, CC0, read in its catalogue on 26 Dec 2026). The shading is learnt from the strip that both have (correlation 0.977). Read the position from the file itself: the server moves and turns the picture slightly.
- Lifts have no numbers in OpenStreetMap or on the resort's list, so names stand for them (`l.label` falls back to the name). Zoomed out they are small plain text after the run numbers.
- Status: `https://winter.intermaps.com/obergurgl_hochgurgl/data?lang=en`, same kind of feed as Sölden's, same rules. `tests/feed-gurgl.json` is a saved copy. It has no Plattachbahn II. All numbers and colours on the resort's list matched the map on 26 Dec 2026.
- There are two runs 35 (black and blue), so the status is matched by number and colour. Run 12 has a valley part with its own status, so it is its own run, “12 Talabfahrt”.
- Lift times and ride minutes are from the status page on gurgl.com, read by hand on 26 Dec 2026: 9:00 to 16:00 for every lift.
- Avalanche region AT-07-21, checked for every point. Weather stations Festkogl and Roßkar.
- Ski passes, from gurgl.com on 26 Dec 2026. Passes up to 2 days have only a “from” price there (it rises with demand), so the table calls them the lowest prices (`PASS_FROM`) and the price reader fails if that changes. From 3 days the prices are the same as in Sölden. The page does not say which stations of Große Karbahn and Kirchenkarbahn have the desk: the markers stand at the lower ones. The machines are described only for collecting tickets bought online.
- Not collected yet: notes on runs, a must-see tour. The tour gap is named under Known gaps.

## Main screen
- The owner found it cluttered and chose this layout: one search bar on top (search, filters, about) and one bar at the bottom (status and weather, Route). Only the position button floats. The tour is opened from the Route panel, filters only from their button. Do not add more on top of the map.
- The status shows two lines. The second is the most pressing: time to go home, then a status older than 15 minutes, then the weather.
- Below zoom 13.4 closed runs and lifts have no label, and the 007 and BIG3 markers are hidden.
- Safari on iPhone keeps a bar over the lower edge. The map and the menus reach behind it (`--under` and `--more` in `style.css`), so they are `absolute`: Safari cuts `fixed` parts off at the bar. The page is then taller than the screen and is held at the top in `app.js`. Buttons and the last lines stay above it. Checked in the iPhone simulator (iOS 26.2), in Safari and from the home screen.
- Safari collapses `flex:1` inside a menu that is as high as its content (`.short`), Chrome does not. The tests run in Chrome only, so look at new menus in the iPhone simulator.
- The installed app and the browser have different spacing: `--full`, `--under`, `--low` and `--end` at the top of `style.css`, switched by `display-mode: standalone`. The installed app uses its real height (100%) and sits close to the home line. Check both when changing the layout.
- Do not set `apple-mobile-web-app-status-bar-style` to `black-translucent`: WebKit calls it deprecated (bug 317153) and it leaves a dead strip at the bottom on some iOS 26 versions (bug 313800). It is also read only when the icon is added.
- The first view zooms in just enough for the relief to fill the screen.
- Home has a dark house marker on the map at every zoom (the owner asked for it). A tap on it plans the way home.
- On a route or tour a lift is a thin cable with beads and station rings, a run is a thick outlined line with arrows. They looked alike before and the owner could not tell them apart.
- The app calls ski routes “ungroomed routes” (“Ungroomed” on buttons), because the owner did not know the term. The explanations say that the signs call them ski routes; keep that.
- Ski routes are always orange dashes, also when they cannot be reached (the owner was confused by solid ones). Grey dashes mean closed.
- The owner asked for a map that turns: two fingers, or a drag with the right mouse button. Turning starts only after a clear twist (`twistNeeded`): 17° or more, more when the fingers are close, 40° once they zoom. The owner asked for that break point: a pinch must never turn the map. The compass (`#north`) shows only while the map is turned, above the position button; under 8° it goes back to north by itself. `view.r` is the angle. Anything that moves the map by screen pixels goes through `pan` or `unturn`. Labels stay upright. The app always starts with north up.
- Start guide (owner’s request: interactive, compact, can be skipped): a small welcome with the language, then a walk of six stops over the real screen (`walkStops` in `app.js`). One part is lit (`#spot`), a bubble names it, and a tap on it or Next goes on. **Keep it at six stops or fewer.** At the second stop the run's card is open, not at its small size (owner's request); its height leaves room for the bubble. The bubble has an arrow to the lit part, and dots for progress. The strip that hides text under sticky buttons (`dialog .foot` in `style.css`) is for menus only: on the bubble it once showed as a white block, and the owner saw it live. `tests/test_guide.py` now checks the picture for that. It opens by itself until skipped or finished once (`guided` in `localStorage`); a shared position opens first instead. It leaves a planned route alone and puts the view back.
- “All features” (`#features`, from About this map) is the full list. **Add new features there**, the owner wants it complete.
- “Put it on your home screen” (`#install`) comes after the walk on phones, and from About this map; not in the installed app. Its reason is from webkit.org/tracking-prevention: Safari deletes a site’s saved data after 7 days without a visit, home screen apps are exempt. Menu names are from the Apple and Chrome help pages in both languages, read 26 Dec 2026. The map credit waits until the guide is over.
- The legend at the top of About this map (`legend` in `app.js`) is drawn with the same colours and line styles as `draw()` and `pill()`. The owner asked for it. Change them together.

## Languages
- English and Ukrainian, in `i18n.js`. The first visit follows the phone's language, then the choice (About this map) is kept in `localStorage`. Changing it reloads the page.
- Every text goes through T: `` T`${n} m` `` or `T('text')`, with the English text as the key in `UK`. Long texts in `index.html` use `data-t`. Run and lift names stay as on the signs. `tests/test_ukrainian.py` fails if a text has no translation or does not fit its button.

## Tests
All of them side by side, under a minute: `PYTHON=python3 bash tests/run_all.sh` (logs in `build/logs/`). One at a time:

    node tests/tracks.test.cjs           # every run and lift in both areas, see below
    python3 tests/test_cards.py          # opens the card of every run and lift, in both languages
    node tests/route.test.cjs            # about 3,700 routes: difficulty limit, gaps, uphill, long walks
    pip install playwright               # uses installed Chrome
    python3 tests/test_controls.py       # slow, about 2 min: taps every control at 3 sizes, fails if one moves
    python3 tests/test_offline_gps.py    # server killed, offline reload, route following
    python3 tests/test_gestures.py ; python3 tests/test_closed_and_panels.py ; python3 tests/test_reach.py ; python3 tests/test_scroll.py ; python3 tests/test_ukrainian.py

`tests/tracks.test.cjs` (owner's request) checks every run and lift one by one: place, height, direction, colour and number against the resort's list, status, times, ride speed, the numbers on the card, that a lift leads to it, that it leads on, that the planner uses it and stops using it when it is closed. Known exceptions stand at its top with the reason; it also fails when one is no longer needed. A new area needs an entry there.

Look at the screenshots in `build/shots/` too. A passing run once missed a button pushed off screen.

## Data
- Runs, lifts, places: OpenStreetMap through Overpass, ODbL, 25 Dec 2026. The owner wants no credit on the map: it shows for five seconds on the first visit, then stays in About this map. That is the least OpenStreetMap's attribution guidelines (1.5.2) allow, so do not remove either.
- Heights and relief: Land Tirol, data.tirol.gv.at. 5 m terrain model through its WCS server, sampled every 10 m. Check the licence wording there before changing the credit.
- Colours: compared with the status page on soelden.com. Official ski routes are coded `s` even where OSM shows them as red or black.
- OpenStreetMap gives a piece that two runs share only one number. When that run closed, the other broke in two (the owner saw it on run 24 in Gurgl). `sharedPieces` in `fetch-data.mjs` adds such pieces, up to 120 m, to the run too. They come last in `rows.txt`, because lifts are known by their row number (`L41`), also in the marks kept on phones; the map draws them first, under the other run. `tests/tracks.test.cjs` fails if it happens again. The same is done for runs that start together, up to 60 m (run 4 in Kühtai was drawn out of reach because run 5 beside it was closed).
- Format is explained at the top of `docs/soelden/data.js`. Runs are drawn downhill; checked against the terrain.
- Two run notes come from reviews, with the source shown in `guide.js`. Run 13 is tagged newbie friendly on a review, not on the measured limits, and the app says so.
- Refresh: `node scripts/fetch-data.mjs soelden` writes `data-src/soelden/new/`. Relief: Land Tirol's map service, layer `Image_Schummerung_multi_DGM`, with `Hoehenschichtlinien_20m` for the contour lines. On 26 Dec 2026 it gave the same 235 runs and lifts for Sölden. Still diff its output first. Then copy files over, run `build-data.mjs soelden` and `stamp-sw.mjs`, test.

## Open and closed
- `status.js` reads `https://winter.intermaps.com/soelden/data?lang=en`, the feed behind the resort's interactive map. The phone calls it directly (it allows any site), on opening and every 5 minutes while on screen. On 25 Dec 2026 all 89 lifts and runs in it matched soelden.com.
- It is undocumented and sometimes answers with nothing. A failed read keeps the last status from today.
- Do not move this to a GitHub job: the feed's `robots.txt` asks automated clients to stay out of that path, and soelden.com itself sends no cross-site permission, so phones cannot read that page.
- The owner chose: routes avoid closed lifts and runs by themselves, and the user's own mark wins for the day. Never show a guessed status; unlisted means unknown.
- Closed is drawn thin, dotted and grey with a struck-through hollow label, under everything open. The owner asked for a difference that needs no second look: keep closed things free of run and lift colours. A label with `?` is not on the resort's list.
- The feed lists runs as open whose lifts are all closed (runs 2, 3, 11 and 15 on 25 Dec 2026), which the owner found confusing. So `cutOff` in `app.js` draws open but unreachable parts thin and pale with a white label. Starts are the valley stations, Hochsölden and the glacier car parks. A run's card lists the lifts to its top (`waysUp`).
- What `lastUpdate` in the feed means is not known, so the app shows it next to the time of its own check.
- Tests use `tests/feed.json`, a saved copy, and block the real feed.

## Weather and avalanche level
- `weather.js` reads three open sources from the phone, at most every 10 minutes: Tirol's stations and the avalanche bulletin (static.avalanche.report), and the Open-Meteo forecast (free for non-commercial use only, CC BY 4.0, credit must stay visible). Each may fail alone; readings over 3 hours old and expired bulletins are not shown.
- Every run and lift lies in bulletin region AT-07-20, checked against the official borders.
- Station field `HSD24` is the change in snow depth, not new snow. Do not call it new snow. Station wind is not used: its unit is not documented there, and Schwarze Schneid read exactly 0 in a storm.
- The licence of the live station file is not stated. The same site's station archive is CC BY 4.0.

## Snowboard filter
- Tag `board` in `guide.js`: groomed blue, red or black, 600 m or longer, no flat over 100 m (under 8%), under 15% of its length below 10%. The 8% comes from a ski area slope guide (Summit Daily: 0 to 8% is too flat for skiing); the 100 m is our own choice. Map points are about 50 m apart, so flats are good to about 50 m.

- The planner rides a gondola down only if that saves 10 minutes (our own limit), or for the last lifts home.
- The route switch uses `flatZones` in `router.js`: each metre of a long flat counts as 1.5 s more. Over 1,800 test routes the longest flat got shorter on 630 and never longer.

## Ski passes
- Prices are kept current, as the owner asked: soelden.com sends no cross-site permission, so `.github/workflows/prices.yml` reads its winter price page every day (`scripts/fetch-prices.mjs <resort>`) and force-pushes `prices.json` to the branch `prices`, and Gurgl's to `prices-gurgl`. The phone reads that at most once an hour and keeps it for offline. `goodPasses` in `times.js` checks it on both sides; if the page changes its layout the job fails and the last good prices stay. The site's `robots.txt` had no rule against this on 26 Dec 2026.
- `PASSES` in each `<resort>/resort.js` is the app's own copy, used until a newer one arrives. Outside the dates on the page the app shows no price.
- GitHub turns off scheduled jobs in public repositories after 60 days without activity. The card shows the date of the prices, so old ones can be noticed; start the job again under Actions.
- `PASS_PLACES` in `soelden/resort.js` (places and hours) is still read by hand, on 26 Dec 2026. Positions are from OpenStreetMap.
- `SNOW_CARD` in `times.js`: the season pass for all of Tirol, shown on the ski pass card of every area on its list (the owner asked for it on each Tirol map). Prices read by hand on snowcard.tirol.at on 26 Dec 2026. Sölden and Obergurgl-Hochgurgl are both on the list; check it for each new Tirol area. Hidden after its last day. Renew it every autumn.
- About 70 partner shops in the valley also sell passes, but no list of them was found, so they are not shown. A ticket shop OSM has at the Gaislachkogl summit is not on the resort's list, so it is left out.

## Hiding things
- “Hide from the map” in Filters (`HIDE` in `app.js`) is kept in `localStorage` and counted on the filter button, so it is not forgotten. It changes only the map: routes, search and an opened item stay. Clear brings everything back.

## Way home
- `soelden/resort.js` holds lift times read by hand from soelden.com on 25 Dec 2026, since phones cannot read that page. **They change during the season: read them again and update `TIMES_READ` too.** A lift without a time counts as not running.
- Home is set with its own button in the Route panel (the owner could not find it when it was only in the destination list), or from the tour. It is a point the owner picks (hotel or lift), kept only in `localStorage`. The app takes off 10 minutes because route times are estimates.
- Only lifts have closing times here. When runs close is not known.

## Must-see tour
- `STOPS` in `soelden/resort.js`: film places, BIG3 platforms and must-do runs, each with its source. soelden.com calls run 31 the World Cup slope and says the car chase is seen from run 30. Positions are from OpenStreetMap; the glacier tunnel marker is its Tiefenbach end.
- The first step of a run stop names the lift top or run start to get to (“get to the top” was not clear to the owner). Run 30 is in many pieces in the data, so its stop starts at the top of D53, not at its longest piece.
- Back (`tourPrev`) returns to the step before and takes its stop off the done list. The steps passed are kept in `trip.past`, because the rest is planned again after each stop.
- The start is the user's choice (`tourStart` in `localStorage`): a lift, hotel, map point, home or GPS. Without one it is GPS, then home, then the Giggijochbahn. A tour under way goes on from GPS or the last stop.
- `planTour` tries every order: most stops first, then the earliest finish. It counts opening and closing times, last entry at 007 Elements, visits, and is down by 16:30 (`DAY_END`, our own limit). Only the 007 Elements visit (1.5 h) and the Schwarze Schneid walk are from the resort; other visit times are guesses and the app says so.
- "Longest run" ways are 12.2, 9.3 and 5.3 km on our map. The resort gives about 15 and 10 km for the first two.
- A plan for later than today ignores today's closures.
- Areas on the map are real outlines from OpenStreetMap (`data-src/soelden/areas.txt`, refresh with `node scripts/fetch-areas.mjs soelden`): glacier ice and built-up village land. The owner wants them subtle. Giggijoch and Gaislachkogl have no outline there, so they are not drawn as areas.

## Hotels
- `data-src/soelden/stays.txt`: 340 hotels, guest houses and apartments from OpenStreetMap, 25 Dec 2026. Refresh with `node scripts/fetch-stays.mjs soelden`, then `build-data.mjs`. They show in search only, never as dots on the map or in the Food list.
- A hotel too far from any run or lift is routed to the nearest lift, and the name says so.

## Huts
- `HUTS` in `soelden/resort.js` matches 23 places to the feed by name and the resort's coordinates. Hotel Silbertal, Philipp, Salomon Station, Snow Beach, Gletschertisch and the Giggijoch self-service had no clear match and are left out. Hut status is for that moment, so it is always shown with the time.

## Decided against
- Sync with the Slopes app: Slopes has no public connection for other apps, only files. The owner did not want a file exchange.
- A day log: browsers give no GPS to a page that is not on screen, so it could not record from a pocket. The owner chose to skip it.

## Desktop
- From 900 px wide and 600 px high, panels are a column on the left. The query is in both `style.css` and `app.js` (`WIDE`): change them together.

## Known gaps
- Official run 5a and ski routes 60 and 63 are not in the data under those numbers.
- The run down to the Seiterjöchl lift (E64) is about 560 m short in OSM, so routes cannot use that lift. Do not guess the line. Mapping it in OSM is the real fix.
- Pitztal glacier (west of 10.905 E) is left out on purpose: its run numbers clash with Sölden's.
- Run width, queues and ice are not known. Runs 35 and 7b, the Mini slope, the Funslope and unnumbered links are not in the status feed, so their status is unknown.
- Route times are estimates: speeds are at the top of `router.js`.
- Two short links let routes start with a walk of about 300 m near Hochsölden.

## Artifact copy
A hosted copy without GPS or offline is at https://claude.ai/artifact/H1rDmCujJyQf1iyje7ZW2G (private to the owner). `python3 scripts/build-artifact.py` makes its files in `build/artifact/`.
