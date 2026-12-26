'use strict';
// Everything in the app that is true for Hochoetz only. soelden/resort.js has the same names. Lifts have no numbers here, so names stand for them.
const RESORT = {
  site: 'oetztal.com', centre: [47.212, 10.928], grid: [47.185, 10.875],   // grid: where the points in data.js count from
  relief: [1206715, 5984085],                            // west and north edge of the relief in web mercator metres
  countries: [],
  start: 'all', go: {all: [47.2125, 10.9290, 13.0], top: [47.2130, 10.9380, 14.2], ochsen: [47.2270, 10.9330, 14.8], valley: [47.2010, 10.9040, 14.6]},
  from: [['Oetz, valley station of the Acherkogelbahn', 'Acherkogelbahn'], ['Ochsengarten, valley station of the Ochsengartenbahn', 'Ochsengartenbahn'], ['Lower station of the Wetterkreuzbahn', 'Wetterkreuzbahn']],
  areas: [['Hochoetz', 47.2098, 10.9318], ['Oetz', 47.2012, 10.8965], ['Ochsengarten', 47.2290, 10.9325]],
  roots: ['Acherkogelbahn', 'Ochsengartenbahn', 'Balbach Wiesenlift'],      // where a day can start: the lifts at the two car parks
  guide: ['10', '13', '11', '9', '4'],                   // runs with space around them, for the start guide
  dated: '26 Dec 2026', live: 'https://www.oetztal.com/en/activities/winter/skiing-snowboarding/hochoetz-ski-area/live-information',
  gaps: 'There is no must-see tour for Hochoetz yet. The short moving belts Ötziband and Widiband are not in OpenStreetMap, so they are not drawn. Where OpenStreetMap and the resort’s own map give a run another number or colour, the resort’s map counts. The ungroomed routes have numbers of their own, 1 to 6, which are not those of the runs. A branch of run 9 ends at the road, about 450 m from the Ochsengartenbahn.',
  credit: '',
  uk: {
    'Hochoetz': 'Hochoetz',
    'Oetz': 'Oetz',
    'Ochsengarten': 'Ochsengarten',
    'Kühtai, 6 km to the east': 'Kühtai, 6 км на схід',
    'Oetz, valley station of the Acherkogelbahn': 'Oetz, нижня станція Acherkogelbahn',
    'Ochsengarten, valley station of the Ochsengartenbahn': 'Ochsengarten, нижня станція Ochsengartenbahn',
    'Lower station of the Wetterkreuzbahn': 'Нижня станція Wetterkreuzbahn',
    'Forecast for the top of the Acherkogelbahn': 'Прогноз для верхньої станції Acherkogelbahn',
    'At the top of the Wetterkreuzbahn, {0}: {1}. Strong wind can stop lifts.': 'На вершині Wetterkreuzbahn, {0}: {1}. Сильний вітер може зупинити підйомники.',
    'Ski passes, Acherkogelbahn valley station': 'Скіпаси, нижня станція Acherkogelbahn',
    'Ski passes, Ochsengartenbahn valley station': 'Скіпаси, нижня станція Ochsengartenbahn',
    'Desk: Sunday to Friday 8:30 to 17:00, Saturday 8:30 to 18:00.': 'Каса: неділя – п’ятниця 8:30–17:00, субота 8:30–18:00.',
    'Tickets for the next day are sold from 15:00.': 'Квитки на наступний день продають з 15:00.',
    'Hochoetz only': 'Лише Hochoetz',
    'Hochoetz and Kühtai': 'Hochoetz і Kühtai',
    'Youth: born {0}. Child: born {1}. Born 2019 or later: 2 euros a day with a parent who pays. From 80 years: child price. Bring a photo ID for these.': 'Молодь: {0} року народження. Діти: {1}. 2019 року й молодші: 2 євро на день з кимось із батьків, хто платить. Від 80 років: дитяча ціна. Візьміть документ із фото.',
    'There is no must-see tour for Hochoetz yet. The short moving belts Ötziband and Widiband are not in OpenStreetMap, so they are not drawn. Where OpenStreetMap and the resort’s own map give a run another number or colour, the resort’s map counts. The ungroomed routes have numbers of their own, 1 to 6, which are not those of the runs. A branch of run 9 ends at the road, about 450 m from the Ochsengartenbahn.': 'Для Hochoetz ще немає туру «Найцікавіше». Коротких стрічок Ötziband і Widiband немає в OpenStreetMap, тож їх не намальовано. Де OpenStreetMap і карта курорту дають трасі різний номер чи колір, діє карта курорту. Непідготовлені маршрути мають власні номери, від 1 до 6, інші, ніж у трас. Одна гілка траси 9 закінчується біля дороги, приблизно за 450 м від Ochsengartenbahn.',
    'Morning, until 12:30': 'Ранок, до 12:30',
    '10 days': '10 днів',
    '14 days': '14 днів',
    'Low season': 'Низький сезон',
    'From 2 days a pass is good for both Hochoetz and Kühtai. A free ski bus runs between them every 15 minutes.': 'Від 2 днів скіпас діє і в Hochoetz, і в Kühtai. Між ними кожні 15 хвилин їздить безкоштовний скібус.'
  },
  jump: [['top', 'Hochoetz'], ['ochsen', 'Ochsengarten'], ['valley', 'Oetz']],
  ice: false, forecast: 'Forecast for the top of the Acherkogelbahn', high: 'At the top of the Wetterkreuzbahn, {0}: {1}. Strong wind can stop lifts.',
  own: f => ({...f, lifts: f.lifts.filter(o => o.number), slopes: f.slopes.filter(o => /^(Piste Nr|Skiroute) /.test(o.popup.title))})
};
// Open or closed: the feed behind the interactive map of Kühtai and Hochoetz. It lists both, so RESORT.own picks out what is here
const FEED = 'https://winter.intermaps.com/kuehtai_hochoetz/data?lang=en';
// Our lifts -> titles in the feed
const LIFT_TITLES = {
  Acherkogelbahn: '8 EUB Acherkogel', Ochsengartenbahn: '8 EUB Ochsengarten', Wetterkreuzbahn: '6 KSB Wetterkreuz mit Haube', Brunnenkopf: '4 KSB Brunnenkopf', 'Kühtaile': '6-CLD-B Kuehtaile', Balbach: 'DSB Balbach', 'Acherkogel Sektion II': 'DSB Acherkogel Sektion II', Mohrenkopf: 'DSB Mohrenkopf',
  'Balbach Wiesenlift': 'Balbach Wiesenlift', 'Ötzilift': 'Oetzilift', Weselelift: 'Weselelift', Zirbenlift: 'Zirbenlift', WidiLift: 'Widilift'
};
const runId = o => { const s = o.popup.title.match(/^Skiroute (\d)$/); return s ? s[1] + '|s' : o.number + '|' + {easy: 'b', medium: 'r', difficult: 'k'}[o.popup.difficulty]; };      // runs and ungroomed routes have the same numbers
// Our places -> names in the feed. Places without a clear match are left out.
const HUTS = {'Balbach Alm': ['Balbach Alm'], 'Neue Bielefelder Hütte': ['Bielefelderhütte (mit Bedienung)'], 'Panorama-Restaurant': ['Panoramarestaurant Hochoetz'], 'Kühtaile Alm': ['Kühtaile Alm']};
// Weather: stations of Tirol [id, number, name], g is the one in the bar at the bottom. Forecast for two points. Every run and lift lies in this avalanche region.
const STATIONS = [['g', '8f489e68-230b-92de-43c1-206f82f8e7b1', 'Kühtai, 6 km to the east']];
const FORECAST_AT = 'latitude=47.2121,47.2113&longitude=10.9318,10.9485&elevation=2017,2268', REGION = 'AT-07-14-02';
// First and last ride from the resort's page, read on TIMES_READ. On Tuesday the Wiesenlift also runs from 20:00 to 22:00.
const TIMES_READ = '26 Dec 2026';
const TIMES = Object.fromEntries(Object.keys(LIFT_TITLES).map(n => [n, n === 'Acherkogelbahn' ? ['08:45', '16:30'] : ['09:00', /^(Wetterkreuzbahn|Balbach|Balbach Wiesenlift|WidiLift)$/.test(n) ? '16:00' : '16:15']]));
// Where ski passes are sold, from the same page, read on PASS_READ. Positions: the valley stations in OpenStreetMap.
const PASS_READ = '2026-12-26';
const PASS_PLACES = [{name: 'Ski passes, Acherkogelbahn valley station', pos: [47.1999, 10.9031], only: 'Desk: Sunday to Friday 8:30 to 17:00, Saturday 8:30 to 18:00.'}, {name: 'Ski passes, Ochsengartenbahn valley station', pos: [47.2272, 10.9328], desk: ['09:00', '16:00']}];
const PASS_LIST = 'https://www.oetztal.com/en/activities/winter/skiing-snowboarding/hochoetz-ski-area/skipass-prices/winter-2026-2027';
const PASS_LIVE = 'https://raw.githubusercontent.com/Lieforse/soelden-ski-map/prices-hochoetz/prices.json';
const PASS_SEASON_NAMES = ['Low season', 'Main season', 'Peak season'], PASS_FROM = [], PASS_NOTES = [
  'From 2 days a pass is good for both Hochoetz and Kühtai. A free ski bus runs between them every 15 minutes.', 'Tickets for the next day are sold from 15:00.'];
// Headings in the price table, above the pass they start with; and who pays less
const PASS_GROUPS = {'Morning, until 12:30': 'Hochoetz only', '2 days': 'Hochoetz and Kühtai'}, PASS_AGES = 'Youth: born {0}. Child: born {1}. Born 2019 or later: 2 euros a day with a parent who pays. From 80 years: child price. Bring a photo ID for these.';
const PASSES = {read: '2026-12-26', born: {youth: [2007, 2011], child: [2012, 2018]},
  seasons: [['2026-12-04', '2026-12-18', 0], ['2026-12-19', '2027-01-06', 2], ['2027-01-07', '2027-01-29', 1], ['2027-01-30', '2027-02-26', 2], ['2027-02-27', '2027-04-02', 1], ['2027-04-03', '2027-04-11', 0]],
  prices: {
    'Morning, until 12:30': [[43, 34, 23.5], [53.5, 43, 29.5], [56, 45, 31]],
    'From 11:00': [[48, 38.5, 26.5], [60, 48, 33], [63, 50.5, 34.5]],
    'From 12:00': [[45.5, 36.5, 25], [56.5, 45.5, 31], [59.5, 47.5, 33]],
    'From 13:00': [[43, 34, 23.5], [53.5, 43, 29.5], [56, 45, 31]],
    'From 14:00': [[41, 33, 22.5], [51.5, 41, 28], [54, 43, 29.5]],
    '1 day': [[50.5, 40.5, 28], [63, 50.5, 34.5], [66.5, 53, 36.5]],
    '2 days': [[98.5, 79, 54], [123, 98.5, 67.5], [129, 103.5, 71]],
    '3 days': [[147, 118, 81], [184, 147, 101], [193, 154.5, 106.5]],
    '4 days': [[191.5, 153.5, 105.5], [239.5, 191.5, 132], [251.5, 201.5, 138.5]],
    '5 days': [[232, 185.5, 127.5], [290, 232, 159.5], [304.5, 243.5, 167.5]],
    '6 days': [[269, 215, 148], [336, 269, 185], [353, 282, 194]],
    '7 days': [[303, 242.5, 166.5], [379, 303, 208.5], [397.5, 318, 218.5]],
    '10 days': [[397, 317.5, 218.5], [496.5, 397, 273], [521.5, 417, 286.5]],
    '14 days': [[500, 400, 275], [625, 500, 343.5], [656, 525, 361]]
  }};
// Not collected for this resort yet: notes on runs and a must-see tour. The app hides what is empty.
const NOTES = {}, STOPS = [];
