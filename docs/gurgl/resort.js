'use strict';
// Everything in the app that is true for Obergurgl-Hochgurgl only. soelden/resort.js has the same names. Lifts have no numbers here, so names stand for them.
const RESORT = {
  site: 'gurgl.com', centre: [46.879, 11.047], grid: [46.835, 10.975],   // grid: where the points in data.js count from
  relief: [1219962, 5929684],                            // west and north edge of the relief in web mercator metres
  countries: [['Austria', 46.8965, 11.0868], ['Italy', 46.8965, 11.1080], ['Austria', 46.8590, 11.0660], ['Italy', 46.8590, 11.0890]],      // names on both sides of the border
  start: 'all', go: {all: [46.8785, 11.0480, 13.1], ober: [46.8630, 11.0330, 14.1], hoch: [46.8935, 11.0660, 14.1]},
  from: [['Festkoglbahn, Obergurgl', 'Festkoglbahn'], ['Hohe Mut Bahn, Obergurgl', 'Hohe Mut Bahn I'], ['Hochgurglbahn, valley station', 'Hochgurglbahn I'], ['Hochgurgl village', 'Große Karbahn'], ['Kirchenkarbahn', 'Kirchenkarbahn I']],
  areas: [['Obergurgl', 46.8700, 11.0275], ['Hochgurgl', 46.8995, 11.0505]],
  roots: ['Festkoglbahn', 'Roßkarbahn I', 'Hohe Mut Bahn I', 'Wiesenlift', 'Mahdstuhllift', 'Hochgurglbahn I', 'Hochgurglbahn II', 'Große Karbahn', 'Krumpwasserlift', 'Kirchenkarbahn I'],   // where a day can start: both villages, the valley station and the car park at Kirchenkar
  guide: ['37', '33', '4', '30', '26'],                  // runs with space around them, for the start guide
  dated: '26 Dec 2026', live: 'https://www.gurgl.com/en/live-information/status?card=slopes',
  gaps: 'There is no must-see tour for Gurgl yet. The run by the Wiesenlift, which the resort also calls 6, is drawn without a number. The Weltcuphang and the small village railway in Hochgurgl (Snow Cab) are not on the resort’s list, so their status is unknown. The live status leaves out Plattachbahn II.',
  credit: 'Relief in Italy: Autonomous Province of Bolzano, CC0.',
  uk: {
    'There is no must-see tour for Gurgl yet. The run by the Wiesenlift, which the resort also calls 6, is drawn without a number. The Weltcuphang and the small village railway in Hochgurgl (Snow Cab) are not on the resort’s list, so their status is unknown. The live status leaves out Plattachbahn II.': 'Для Gurgl ще немає туру «Найцікавіше». Траса біля Wiesenlift, яку курорт теж називає 6, намальована без номера. Weltcuphang і маленької залізниці в селі Hochgurgl (Snow Cab) немає в списку курорту, тож їхній статус невідомий. У живому статусі бракує Plattachbahn II.',
    'Relief in Italy: Autonomous Province of Bolzano, CC0.': 'Рельєф в Італії: Автономна провінція Больцано, CC0.'
  },
  jump: [['ober', 'Obergurgl'], ['hoch', 'Hochgurgl']],
  ice: false, forecast: 'Forecast for the top of Roßkarbahn', high: 'At the top of Wurmkogl, {0}: {1}. Strong wind can stop lifts.'
};
// Open or closed: the feed behind the resort's own interactive map
const FEED = 'https://winter.intermaps.com/obergurgl_hochgurgl/data?lang=en';
// Our lifts -> titles in the feed
const LIFT_TITLES = {
  'Top Wurmkoglbahn I': '4SB Top - Wurmkogl I', 'Top Wurmkoglbahn II': '4SB TOP - Wurmkogl II', 'Große Karbahn': '6SB Grosse Karbahn', 'Hochgurglbahn I': '8EUB Hochgurgl I', 'Hochgurglbahn II': '8EUB Hochgurgl II', 'Top Schermer 3000': '8EUB Top Schermer 3000',
  Topexpress: '8EUB Topexpress Gurgl', 'Kirchenkarbahn I': '10EUB Kirchenkarbahn I', 'Kirchenkarbahn II': '10EUB Kirchenkarbahn II', Krumpwasserlift: 'SL Krumpwasserlift', 'Vorderer Wurmkogllift I': 'SL Vorderer Wurmkogllift I', 'Vorderer Wurmkogllift II': 'SL Vorder Wurmkogllift II',
  'Förderband Hochgurgl': 'Förderband Hochgurgl', Bruggenbodenlift: '4SB Bruggenbodenbahn', 'Plattachbahn I': '4SB Plattachbahn', 'Plattachbahn II': '4SB Plattachbahn II', 'Roßkarbahn I': '10EUB Rosskarbahn I', 'Roßkarbahn II': '10EUB Rosskarbahn II', Steinmannbahn: '6SB Steinmannbahn',
  Festkoglbahn: '6EUB Festkoglbahn', 'Hohe Mut Bahn I': '8EUB Hohe Mut Bahn I', 'Hohe Mut Bahn II': '8EUB Hohe Mut Bahn II', Gipfellift: 'SL Gipfellift', Mahdstuhllift: 'SL Mahdstuhllift', Wiesenlift: 'SL Wiesenlift'
};
// 35 is a black and a blue run, so the colour counts too. The run by the Wiesenlift is also titled 6: on our map it has no number.
const runId = o => /Wiesenlift/.test(o.popup.title) ? 'none' : `${o.number}${/Talabfahrt/.test(o.popup.title) ? ' Talabfahrt' : ''}|${{'2614-easy': 'b', '2615-medium': 'r', '2616-difficult': 'k', 2617: 's'}[o.type]}`;
// Our places -> names in the feed. Places without a clear match are left out.
const HUTS = {
  'Zirben Alm': ['Zirben Alm'], 'Top Mountain Star': ['Top Mountain Star'], 'Kirchenkarhütte': ['Kirchenkarhütte'], 'Schönwieshütte': ['Schönwieshütte'], 'Wurmkogelhütte': ['Wurmkoglhütte'], 'Crosspoint': ['Top Mountain Crosspoint'],
  'Nederhütte (nur Winterbetrieb)': ['Nederhütte'], 'Downhill Grill': ['Downhill Grill'], 'Hohe Mut': ['Hohe Mut Alm'], 'Festkoglhütte': ['quattro Festkogl Alm']
};
// Weather: stations of Tirol [id, number, name], g is the one in the bar at the bottom. Forecast for two points. Every run and lift lies in this avalanche region.
const STATIONS = [['f', '30cd03a2-4ea9-4a68-38a5-e4eea02caea9', 'Festkogl'], ['g', 'e1506f47-cf55-bc14-286d-ac987a24d58a', 'Roßkar']];
const FORECAST_AT = 'latitude=46.859,46.880&longitude=11.044,11.084&elevation=2662,3023', REGION = 'AT-07-21';
// Lift times from the status page on gurgl.com, read on TIMES_READ: first ride, last ride up and down. They were the same for every lift.
// They change during the season. Read them again and change the date with them. The village railway in Hochgurgl (Snow Cab) is not listed.
const TIMES_READ = '26 Dec 2026';
const TIMES = Object.fromEntries(Object.keys(LIFT_TITLES).map(n => [n, ['09:00', '16:00', '16:00']]));
// Where ski passes are sold, from gurgl.com (sales points), read on PASS_READ. Positions: the lower stations in OpenStreetMap.
const PASS_READ = '2026-12-26', PASS_DESK = {desk: ['08:30', '16:00']}, PASS_COLLECT = {...PASS_DESK, only: 'Machine for tickets bought online: day and night.'};
const PASS_PLACES = [
  {name: 'Ski passes, Festkoglbahn valley station', pos: [46.875718, 11.033078], ...PASS_COLLECT},
  {name: 'Ski passes, Hohe Mut Bahn valley station', pos: [46.869221, 11.026964], ...PASS_COLLECT},
  {name: 'Ski passes, Hochgurglbahn valley station', pos: [46.897801, 11.040744], ...PASS_COLLECT},
  {name: 'Ski passes, Große Karbahn', pos: [46.899712, 11.051728], ...PASS_DESK},
  {name: 'Ski passes, Kirchenkarbahn', pos: [46.909281, 11.053290], ...PASS_DESK}
];
// Prices as in soelden/resort.js. For PASS_FROM the page gives only the lowest price: the real one rises with demand
const PASS_LIST = 'https://www.gurgl.com/en/activities/winter/skiing-snowboarding/ski-passes-prices/ski-pass-prices';
const PASS_LIVE = 'https://raw.githubusercontent.com/Lieforse/soelden-ski-map/prices-gurgl/prices.json';
const PASS_SEASON_NAMES = ['Pre-season', 'High season', 'Peak season'];
const PASS_FROM = ['From 11:00', 'From 12:00', 'From 13:00', 'From 14:00', '1 day', '1.5 days, from 11:00', '2 days'], PASS_NOTES = [
  'Up to 2 days these are the lowest prices. The real price rises with demand: look at the screens at the desk or in the online shop. The card costs 3 euros more, which you get back when you return it.'];
// Headings in the price table, above the pass they start with; and who pays less
const PASS_GROUPS = {'From 11:00': 'Obergurgl-Hochgurgl only, lowest prices', '3 days': 'Every ski area in the Ötztal'}, PASS_AGES = 'Youth: born {0}. Child: born {1}. Bring a photo ID for these. Born {2}: 2 euros a day. From 75 years: child price.';
const PASSES = {read: '2026-12-26', born: {youth: [2007, 2011], child: [2012, 2018], small: [2019, 2022]},
  seasons: [['2026-11-19', '2026-12-04', 0], ['2026-12-05', '2026-12-18', 1], ['2026-12-19', '2027-01-06', 2], ['2027-01-07', '2027-01-29', 1], ['2027-01-30', '2027-02-26', 2], ['2027-02-27', '2027-04-18', 1]],
  prices: {
    'From 11:00': [[58.5, 46, 31.5], [64, 51.5, 35.5], [69.5, 55.5, 39]],
    'From 12:00': [[54.5, 42.5, 29.5], [59.5, 48, 33], [64.5, 51.5, 36.5]],
    'From 13:00': [[50.5, 39.5, 27], [54.5, 44, 30.5], [59.5, 47.5, 33.5]],
    'From 14:00': [[39.5, 30.5, 21], [42.5, 34.5, 23.5], [46.5, 37, 26]],
    '1 day': [[64, 50, 34.5], [69.5, 56, 38.5], [75.5, 60.5, 42.5]],
    '1.5 days, from 11:00': [[114.5, 89.5, 61.5], [124, 100, 69], [135, 108, 76]],
    '2 days': [[121.5, 97.5, 67.5], [135.5, 108.5, 75.5], [147, 117.5, 82]],
    '3 days': [[236.5, 189, 130], [246.5, 197, 135.5], [251.5, 201, 138.5]],
    '4 days': [[309, 247.5, 170], [322, 258, 177], [329, 263, 181]],
    '5 days': [[384.5, 307.5, 211.5], [400.5, 320.5, 220.5], [409, 327, 225]],
    'Any 5 of 7 days': [[405.5, 324.5, 223], [422.5, 338, 232.5], [431.5, 345, 237]],
    '6 days': [[450, 360, 247.5], [469, 375, 258], [478.5, 383, 263]],
    'Any 6 of 8 days': [[480.5, 384.5, 264], [501, 400.5, 275.5], [511, 409, 281]],
    '7 days': [[498.5, 398.5, 274], [519.5, 415.5, 285.5], [530, 424, 291.5]]
  }};
// Not collected for this resort yet: notes on runs and a must-see tour. The app hides what is empty.
const NOTES = {}, STOPS = [];
