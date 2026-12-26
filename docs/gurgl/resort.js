'use strict';
// Everything in the app that is true for Obergurgl-Hochgurgl only. soelden/resort.js has the same names. Lifts have no numbers here, so names stand for them.
const RESORT = {
  site: 'gurgl.com', centre: [46.879, 11.047], grid: [46.835, 10.975],   // grid: where the points in data.js count from
  relief: [1219962, 5929684],                            // west and north edge of the relief in web mercator metres
  start: 'all', go: {all: [46.8785, 11.0480, 13.1], ober: [46.8630, 11.0330, 14.1], hoch: [46.8935, 11.0660, 14.1]},
  from: [['Festkoglbahn, Obergurgl', 'Festkoglbahn'], ['Hohe Mut Bahn, Obergurgl', 'Hohe Mut Bahn I'], ['Hochgurglbahn, valley station', 'Hochgurglbahn I'], ['Hochgurgl village', 'Große Karbahn'], ['Kirchenkarbahn', 'Kirchenkarbahn I']],
  areas: [['Obergurgl', 46.8700, 11.0275], ['Hochgurgl', 46.8995, 11.0505]],
  roots: ['Festkoglbahn', 'Roßkarbahn I', 'Hohe Mut Bahn I', 'Wiesenlift', 'Mahdstuhllift', 'Hochgurglbahn I', 'Hochgurglbahn II', 'Große Karbahn', 'Krumpwasserlift', 'Kirchenkarbahn I'],   // where a day can start: both villages, the valley station and the car park at Kirchenkar
  guide: ['37', '33', '4', '30', '26'],                  // runs with space around them, for the start guide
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
// Not collected for this resort yet: ski pass sales, notes on runs and a must-see tour. The app hides what is empty.
const PASS_READ = '', PASS_PLACES = [], NOTES = {}, STOPS = [];
