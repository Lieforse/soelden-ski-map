'use strict';
// Everything in the app that is true for Sölden only. gurgl/resort.js has the same names.
const RESORT = {
  site: 'soelden.com', centre: [46.955, 10.96], grid: [46.905, 10.875],   // grid: where the points in data.js count from
  relief: [1208316.5, 5941297],                          // west and north edge of the relief in web mercator metres
  start: 'soelden', go: {soelden: [46.9555, 10.9900, 13.1], hoch: [46.9730, 10.9800, 15], glacier: [46.9270, 10.9330, 13.8]},
  from: [['Giggijoch valley station (C30)', 'C30'], ['Gaislachkogl valley station (A10)', 'A10'], ['Hochsölden (C38)', 'C38'], ['Rettenbach glacier (E61)', 'E61'], ['Tiefenbach glacier (E66)', 'E66']],
  areas: [['Sölden', 46.9675, 11.0095], ['Hochsölden', 46.9786, 10.9845], ['Rettenbach glacier', 46.9321, 10.93145], ['Tiefenbach glacier', 46.91842, 10.92709]],
  roots: ['C30', 'A10', 'B20', 'Innerwald I', 'Innerwald II', 'C38', 'E61', 'E66'],   // where a day can start: the valley stations, Hochsölden and the glacier car parks, which have roads
  guide: ['30', '8', '1', '6', '13'],                    // runs with space around them, for the start guide
  dated: '25 Dec 2026', live: 'https://www.soelden.com/en/live-information/status?card=slopes',
  gaps: 'Official run 5a and ski routes 60 and 63 are not drawn under those numbers. The last stretch down to the Seiterjöchl lift (E64) is missing, so routes can’t use that lift.',
  credit: '',
  uk: {
    'Official run 5a and ski routes 60 and 63 are not drawn under those numbers. The last stretch down to the Seiterjöchl lift (E64) is missing, so routes can’t use that lift.': 'Офіційної траси 5a та лижних маршрутів 60 і 63 під цими номерами на карті немає. Бракує останньої ділянки до підйомника Seiterjöchl (E64), тож маршрути ним не користуються.'
  },
  jump: [['soelden', 'Sölden'], ['hoch', 'Hochsölden'], ['glacier', 'Glaciers']],
  ice: true, forecast: 'Forecast for Giggijoch', high: 'On the glacier at {0}: {1}. Strong wind can stop lifts.'
};
// Open or closed: the feed behind the resort's own interactive map
const FEED = 'https://winter.intermaps.com/soelden/data?lang=en';
// Lifts without a number -> title in the feed
const LIFT_TITLES = {'Innerwald I': 'SL Innerwald I', 'Innerwald II': 'SL Innerwald II'};
// Two runs are titled 19, and only the number tells 19 from 19a. For 22a it is the title that is right.
const runId = o => { const name = o.popup.title.replace(/^(Piste|Skiroute) Nr\. |^Skirouten /, ''); return o.number?.startsWith(name) ? o.number : name; };
// Our places -> names in the feed. Matched by name and by the resort's own coordinates; places without a clear match are left out.
const HUTS = {
  'Alpengasthof Sonneck': ['Alpine guesthouse Sonneck'], 'Bergzauber': ['Bergzauber'], 'Bubis Schi & Almhütte': ['Bubis Schi- & Almhütte'], "Eugen's Obstlerhütte": ["Eugen's Obstlerhütte"],
  'Falcon': ['Falcon Marktrestaurant', 'Falcon A-la-Carte Restaurant'], 'Gaislachalm': ['Alpine guesthouse Gaislach Alm'], 'Gampe': ['Gampe Alm'], 'Gampe Thaya': ['Gampe Thaya'], 'Heide Alm': ['Heidealm'], 'Hühnersteign': ['Hühnersteign'],
  'Ice Q': ['ice Q Gourmetrestaurant at 3048 m'], 'Löple Alm': ['Löple Alm'], 'Panoramaalm': ['Panorama Alm'], 'Restaurant Rettenbach': ['Rettenbach Market Restaurant'], 'Restaurant Schwarzkogel': ['Restaurant Schwarzkogl'], 'Rotkogelhütte': ['Rotkogelhütte'],
  "s'Finale": ["s'Finale"], "'s Pfandl": ["s'Pfandl"], 'Sonnblick': ['Sonnblick'], 'Stabele Alm': ['Stabele Alm'], 'Stabele Schirmbar': ['s`Stabele Bar'], 'Tiefenbachgletscher SB Restaurant': ['Tiefenbach Gletscher Restaurant'], 'Wirtshaus Giggijoch': ['Wirtshaus Giggijoch']
};
// Weather: stations of Tirol [id, number, name], g is the one in the bar at the bottom. Forecast for two points. Every run and lift lies in this avalanche region.
const STATIONS = [['e', 'd23dbf74-1f6b-5c37-337e-0875ba456823', 'Rettenbach glacier'], ['g', '5769e2d4-77f2-4a97-c521-f7929db270ae', 'Giggijoch'], ['v', '80b5d623-5fb3-4abe-ed2e-ad5cfe789785', 'Sölden village']];
const FORECAST_AT = 'latitude=46.973,46.922&longitude=10.967,10.925&elevation=2532,3250', REGION = 'AT-07-20';
// Lift times from the status page on soelden.com, read on TIMES_READ: first ride, last ride up, last ride down where the page gives one.
// They change during the season. Read them again and change the date with them.
const TIMES_READ = '25 Dec 2026';
const TIMES = {
  "A10": ["08:00", "16:00", "16:30"],
  "A11": ["08:15", "15:30", "16:00"],
  "A12": ["09:00", "16:00"],
  "A13": ["09:00", "16:00"],
  "A14": ["09:00", "16:00"],
  "A16": ["09:00", "16:00"],
  "A17": ["09:00", "16:00"],
  "B20": ["08:30", "22:00", "22:00"],
  "Innerwald I": ["09:00", "16:00"],
  "Innerwald II": ["09:00", "16:00"],
  "C30": ["08:00", "16:00", "16:30"],
  "C31": ["08:15", "16:00"],
  "C33": ["08:45", "16:00"],
  "C34": ["08:45", "16:00"],
  "C35": ["08:15", "16:00"],
  "C36": ["08:45", "16:00"],
  "C37": ["08:45", "16:00"],
  "C38": ["08:45", "16:00", "16:00"],
  "D50": ["09:00", "16:00"],
  "D51": ["08:30", "15:45"],
  "D52": ["09:15", "15:45"],
  "D53": ["08:45", "16:00", "16:00"],
  "E60": ["09:00", "16:00"],
  "E61": ["09:00", "15:45", "15:45"],
  "E62": ["09:00", "15:45", "15:45"],
  "E63": ["09:00", "15:45"],
  "E64": ["09:00", "16:00"],
  "E65": ["09:00", "16:00"],
  "E66": ["09:00", "15:45"],
  "E67": ["09:00", "15:45"],
  "E69": ["09:00", "16:00"],
};
// Where ski passes are sold, from soelden.com (points of sale), read on PASS_READ. Positions: OpenStreetMap.
// desk and machine: hours, every day. only: when the desk is open at all.
const PASS_READ = '2026-12-26';
const PASS_PLACES = [
  {name: 'Ski passes, Gaislachkoglbahn valley station', pos: [46.959759, 11.009165], desk: ['08:00', '16:30'], machine: ['07:00', '22:00']},
  {name: 'Ski passes, Giggijochbahn valley station', pos: [46.972394, 11.008999], desk: ['08:00', '16:30'], machine: ['00:00', '24:00'], only: 'The desk opens only when the Giggijochbahn runs.'},
  {name: 'Ski passes, tourist office Sölden', pos: [46.969244, 11.009169], machine: ['00:00', '24:00']},
  {name: 'Ski passes, Hochsölden-Rotkogl middle station', pos: [46.976292, 10.982679], desk: ['09:00', '16:00'], only: 'The desk opens only when the Hochsölden lift runs.'},
  {name: 'Ski passes, glacier road toll station', pos: [46.963447, 10.979358], desk: ['07:30', '16:30'], only: 'The desk opens only when the glacier road is open.'}
];
// Cash desk prices in euros, as read on that day from PASS_LIST (the resort's PDF of 5 Feb 2026 says the same). The app uses this copy
// until it has a newer one from PASS_LIVE, which a daily job on GitHub writes with scripts/fetch-prices.mjs.
// seasons: first day, last day, place in PASS_SEASON_NAMES. prices: name: [adult, youth, child] for each season. born: years
const PASS_LIST = 'https://www.soelden.com/en/activities/winter/skiing-snowboarding/skipasses-prices/winter';
const PASS_LIVE = 'https://raw.githubusercontent.com/Lieforse/soelden-ski-map/prices/prices.json';
const PASS_SEASON_NAMES = ['Pre-season', 'Main season', 'Peak season'];
// Passes with only a lowest price, and what the card says below the prices
const PASS_FROM = [], PASS_NOTES = [
  'Prices at the desk. Online it is cheaper if you buy at least 5 days ahead. The card costs 3 euros more, which you get back when you return it.',
  'Up to 2 days: Sölden only. From 3 days: every ski area in the Ötztal. From 6 days: 007 Elements is included.'];
// Headings in the price table, above the pass they start with; and who pays less
const PASS_GROUPS = {}, PASS_AGES = 'Youth: born {0}. Child: born {1}. Bring a photo ID for these. Born {2}: 2 euros a day. From 75 years: child price.';
const PASSES = {read: '2026-12-26', born: {youth: [2007, 2011], child: [2012, 2018], small: [2019, 2022]},
  seasons: [['2026-11-12', '2026-12-04', 0], ['2026-12-05', '2026-12-18', 1], ['2026-12-19', '2027-01-06', 2], ['2027-01-07', '2027-01-29', 1], ['2027-01-30', '2027-02-26', 2], ['2027-02-27', '2027-04-18', 1]],
  prices: {
    'From 11:00': [[75.5, 60, 41.5], [78.5, 63, 43], [80, 64, 44]],
    'From 12:00': [[69.5, 55.5, 38], [72.5, 58, 40], [74, 59, 40.5]],
    'From 13:00': [[63.5, 51, 35], [66, 53, 36.5], [67.5, 54, 37]],
    '1 day': [[81, 65, 44.5], [84.5, 67.5, 46.5], [86.5, 69, 47.5]],
    '1.5 days, from 11:00': [[148, 118.5, 81.5], [154.5, 123.5, 85], [157.5, 126, 86.5]],
    '2 days': [[161, 129, 88.5], [168, 134.5, 92.5], [171.5, 137, 94]],
    '3 days': [[236.5, 189, 130], [246.5, 197, 135.5], [251.5, 201, 138.5]],
    '4 days': [[309, 247.5, 170], [322, 258, 177], [329, 263, 181]],
    '5 days': [[384.5, 307.5, 211.5], [400.5, 320.5, 220.5], [409, 327, 225]],
    'Any 5 of 7 days': [[405.5, 324.5, 223], [422.5, 338, 232.5], [431.5, 345, 237]],
    '6 days': [[450, 360, 247.5], [469, 375, 258], [478.5, 383, 263]],
    'Any 6 of 8 days': [[480.5, 384.5, 264], [501, 400.5, 275.5], [511, 409, 281]],
    '7 days': [[498.5, 398.5, 274], [519.5, 415.5, 285.5], [530, 424, 291.5]]
  }};
// Things that cannot be measured, with who says so
const NOTES = {
  R21ar: ['It ends in the village centre by the post office, not at a lift. The nearest one, the Zentrum Shuttle, is about 350 m away.', 'OpenStreetMap'],
  'RAbfahrt zur Pension Waldesruhu': ['It ends at the guest house, not at a lift, and has no official number. The nearest run is 8, about 120 m away in a straight line and 30 m higher.', 'OpenStreetMap'],
  R31k: ['World Cup race slope, and officially the steepest in Sölden.', 'soelden.com'],
  R13b: ['Described as wide and friendly, good for beginners and for carving.', 'snowplaza.nl', ['easy', 'carve']],
  R14k: ['Wide for a black run.', 'Sölden blog'],
  R1r: ['Described as wide and varied, with great views.', 'snowplaza.nl'],
  R30b: ['The long link from the Rettenbach glacier back to the C31 and A17 lifts.', 'ultimate-ski.com'],
  RFunslopeb: ['A fun slope with bumps and banked turns, not a normal run.', ''],
  RMinib: ['Short practice slope at Giggijoch.', '']
};
// Must-see tour. at: [lift, 0 lower or 1 upper station] where a stop is reached. pos: where it is on the map (OpenStreetMap). visit: minutes there.
// run: skied from at (or from the top of a numbered run) down to end, on runs up to level. hours: [from, last entry].
const HI = 'soelden.com, highlights', SITE = 'soelden.com, 007 Elements';
const STOPS = [
  {id: 'elements', tag: '007', name: '007 Elements', at: ['A11', 1], pos: [46.942, 10.96692], visit: 90, hours: ['09:00', '15:30'], text: 'James Bond exhibition inside the summit. The resort says a visit takes about 1.5 hours, last entry is 15:30, and it closes at 16:30. Needs its own ticket with a time slot. It is not heated.', src: SITE},
  {id: 'iceq', tag: '007', name: 'ice Q, the Hoffler Klinik', at: ['A11', 1], pos: [46.94221, 10.96763], visit: 10, text: 'The glass restaurant is the clinic in Spectre where Bond meets Madeleine Swann. Time for photos only, not for lunch.', src: SITE},
  {id: 'rover', tag: '007', name: 'Spectre Land Rover', at: ['A11', 1], pos: [46.94179, 10.96859], visit: 5, text: 'A Land Rover Defender from the film’s chase, on show near the top station.', src: 'OpenStreetMap'},
  {id: 'middle', tag: '007', name: 'Gaislachkogl middle station', at: ['A10', 1], visit: 5, text: 'The station and its cable car appear in Spectre. You change lifts here on the way up.', src: SITE},
  {id: 'tunnel', tag: '007', name: 'Glacier road tunnel', at: ['E66', 0], pos: [46.9244, 10.94453], visit: 5, text: 'The road tunnel between the two glaciers, used for the Spectre chase. This is its Tiefenbach end. See it from outside: it is a road, not a run.', src: 'iceq.at, James Bond'},
  {id: 'chase', tag: '007', name: 'Run 30, the car chase', at: ['D53', 1], run: '30', level: 0, text: 'The Spectre chase was filmed on the glacier road. The resort says you see it up close from run 30.', src: SITE},
  {id: 'gaislachkogl', tag: 'BIG3', name: 'BIG3 Gaislachkogl', at: ['A11', 1], pos: [46.94228, 10.96765], visit: 15, text: 'Platform at 3,048 m, reached by a suspension bridge from the ice Q roof.', src: HI},
  {id: 'tiefenbachkogl', tag: 'BIG3', name: 'BIG3 Tiefenbachkogl', at: ['E66', 1], pos: [46.92097, 10.91818], visit: 15, text: 'Platform at 3,250 m: a footbridge that ends in the air above the glacier.', src: HI},
  {id: 'schneid', tag: 'BIG3', name: 'BIG3 Schwarze Schneid', at: ['E62', 1], pos: [46.92399, 10.92865], visit: 45, text: 'Platform at 3,340 m. Leave your skis or board at the top station and walk up: the resort says 15 to 20 minutes.', src: HI},
  {id: 'worldcup', tag: 'RUN', name: 'World Cup slope, run 31', run: '31', level: 2, text: 'The race slope of the Ski World Cup opening. Up to 65% steep, the steepest run in the area.', src: 'soelden.com, Rettenbach glacier'},
  {id: 'long-glacier', tag: 'RUN', name: 'Longest run, from the glacier', at: ['E62', 1], end: ['A10', 0], level: 0, covers: ['chase'], text: 'From Schwarze Schneid at 3,250 m down to the village. The resort gives about 15 km. This way includes run 30, the car chase.', src: 'soelden.com, Winter Challenge'},
  {id: 'long-gaislachkogl', tag: 'RUN', name: 'Longest run, from Gaislachkogl', at: ['A11', 1], end: ['A10', 0], level: 1, text: 'From the summit down to the village. The resort gives about 10 km.', src: 'soelden.com, Winter Challenge'},
  {id: 'long-rosskirpl', tag: 'RUN', name: 'Longest run, from Rosskirpl', at: ['C37', 1], end: ['C30', 0], level: 2, text: 'From the top of the Rosskirpl lift to the Giggijoch valley station. It starts on a black run.', src: 'soelden.com, Winter Challenge'}
];
