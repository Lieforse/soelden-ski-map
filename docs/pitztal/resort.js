'use strict';
// Everything in the app that is true for the Pitztal Glacier and Rifflsee only. soelden/resort.js has the same names. Lifts have no numbers here, so names stand for them.
const RESORT = {
  site: 'pitztaler-gletscher.at', centre: [46.942, 10.866], grid: [46.895, 10.825],   // grid: where the points in data.js count from
  relief: [1200036, 5939706],                            // west and north edge of the relief in web mercator metres
  countries: [],
  walks: [['Gletscherexpress', 2442, 3159]],             // 183 m along a flat road from its valley station to the ski track to Mandarfen
  start: 'all', go: {all: [46.9395, 10.8660, 12.5], glacier: [46.9195, 10.8720, 13.7], rifflsee: [46.9635, 10.8530, 14.1], valley: [46.9640, 10.8700, 14.3]},
  from: [['Mandarfen, valley station of the Rifflseebahn', 'Rifflseebahn'], ['Mittelberg, valley station of the Gletscherexpress', 'Gletscherexpress'], ['Glacier, lower station of the Wildspitzbahn', 'Wildspitzbahn']],
  areas: [['Pitztal Glacier', 46.9190, 10.8745], ['Rifflsee', 46.9660, 10.8490], ['Mandarfen', 46.9700, 10.8712], ['Mittelberg', 46.9572, 10.8725]],
  roots: ['Rifflseebahn', 'Gletscherexpress', 'Dorflift Mandarfen'],      // where a day can start: the lifts in the valley
  guide: ['29', '28', '33', '22', '10'],                 // runs with space around them, for the start guide
  dated: '26 Dec 2026', live: 'https://www.pitztaler-gletscher.at/en/status',
  gaps: 'There is no must-see tour for the Pitztal yet. The emergency run from the glacier to the valley is left out: it is not on the resort’s list, and tour guides warn of avalanches there. From the glacier you go down with the Gletscherexpress. Freeride descents, such as Grubenkar, are left out too. Run 8 (Seekogel) is not in OpenStreetMap under that number. Run 37 and the Snowpark are not on the resort’s list, so their status is unknown. The resort calls run 23 blue on its status page and red on its interactive map; here it is blue, as in OpenStreetMap.',
  credit: '',
  uk: {
    'Pitztal Glacier': 'Льодовик Pitztal', 'Rifflsee': 'Rifflsee', 'Mandarfen': 'Mandarfen', 'Mittelberg': 'Mittelberg', 'Glacier': 'Льодовик', 'Valley': 'Долина', 'Pitztaler Gletscher': 'Pitztaler Gletscher', 'Rifflsee, Grubenkopf valley station': 'Rifflsee, нижня станція Grubenkopf',
    'Mandarfen, valley station of the Rifflseebahn': 'Mandarfen, нижня станція Rifflseebahn', 'Mittelberg, valley station of the Gletscherexpress': 'Mittelberg, нижня станція Gletscherexpress', 'Glacier, lower station of the Wildspitzbahn': 'Льодовик, нижня станція Wildspitzbahn',
    'Forecast for the top of the Gletscherexpress': 'Прогноз для верхньої станції Gletscherexpress', 'At the top of the Wildspitzbahn, {0}: {1}. Strong wind can stop lifts.': 'На вершині Wildspitzbahn, {0}: {1}. Сильний вітер може зупинити підйомники.',
    'There is no must-see tour for the Pitztal yet. The emergency run from the glacier to the valley is left out: it is not on the resort’s list, and tour guides warn of avalanches there. From the glacier you go down with the Gletscherexpress. Freeride descents, such as Grubenkar, are left out too. Run 8 (Seekogel) is not in OpenStreetMap under that number. Run 37 and the Snowpark are not on the resort’s list, so their status is unknown. The resort calls run 23 blue on its status page and red on its interactive map; here it is blue, as in OpenStreetMap.': 'Для Pitztal ще немає туру «Найцікавіше». Аварійного спуску з льодовика в долину тут немає: його немає у списку курорту, а путівники попереджають там про лавини. З льодовика спускайтеся на Gletscherexpress. Фрирайдних спусків, як-от Grubenkar, тут теж немає. Траси 8 (Seekogel) немає в OpenStreetMap під цим номером. Траси 37 і Snowpark немає у списку курорту, тож їхній стан невідомий. Трасу 23 курорт називає синьою на сторінці стану і червоною на інтерактивній карті; тут вона синя, як в OpenStreetMap.',
    'Ski passes, Gletscherexpress valley station': 'Скіпаси, нижня станція Gletscherexpress', 'Ski passes, Rifflseebahn valley station': 'Скіпаси, нижня станція Rifflseebahn',
    'Desk: Monday to Friday 8:15 to 11:45. Saturday, Sunday and every day from 25 December to 10 January: 8:15 to 16:00.': 'Каса: понеділок – п’ятниця 8:15–11:45. Субота, неділя та щодня з 25 грудня до 10 січня: 8:15–16:00.',
    'Winter': 'Зима', 'Any 2 of 3 days': 'Будь-які 2 із 3 днів', 'Any 3 of 4 days': 'Будь-які 3 із 4 днів', 'Any 4 of 5 days': 'Будь-які 4 із 5 днів', 'Any 5 of 6 days': 'Будь-які 5 із 6 днів', 'Any 6 of 7 days': 'Будь-які 6 із 7 днів', 'Any 7 of 8 days': 'Будь-які 7 із 8 днів', 'Any 10 of 12 days': 'Будь-які 10 із 12 днів', 'Any 14 of 16 days': 'Будь-які 14 із 16 днів',
    'Youth: born {0}. Child: born {1}. Bring a photo ID for these. Younger children: free, only 2 euros for the card.': 'Молодь: {0} року народження. Діти: {1}. Візьміть документ із фото. Менші діти: безкоштовно, лише 2 євро за картку.',
    'Prices at the desk. The resort sells passes online for up to 30% less; tickets bought online can be collected at the machines day and night.': 'Ціни в касі. Онлайн курорт продає скіпаси дешевше, до 30%; квитки, куплені онлайн, можна забрати в автоматах цілодобово.',
    'Every pass is good for the glacier and Rifflsee. The Dorflift Mandarfen is included from 2 days, and so is one day in the Kaunertal (glacier or Fendels) or at the Hochzeiger.': 'Кожен скіпас діє на льодовику і на Rifflsee. Від 2 днів включено Dorflift Mandarfen та один день у Kaunertal (льодовик або Fendels) чи на Hochzeiger.',
    'In winter 2026/27 Rifflsee is planned to be open from 12 December to 4 April.': 'Узимку 2026/27 Rifflsee планують відкрити з 12 грудня до 4 квітня.'
  },
  jump: [['glacier', 'Glacier'], ['rifflsee', 'Rifflsee'], ['valley', 'Valley']],
  ice: true, forecast: 'Forecast for the top of the Gletscherexpress', high: 'At the top of the Wildspitzbahn, {0}: {1}. Strong wind can stop lifts.'
};
// Open or closed: the feed behind the resort's own interactive map
const FEED = 'https://winter.intermaps.com/pitztaler_gletscher/data?lang=en';
// Our lifts -> titles in the feed
const LIFT_TITLES = {
  Gletscherexpress: 'Gletscherexpress', Wildspitzbahn: 'Wildspitzbahn', Mittelbergbahn: 'Mittelbergbahn', Gletscherseebahn: 'Gletscherseebahn', Brunnenkogel: 'Brunnenkogel', Mittagskogel: 'Mittagskogel', 'Förderband': 'Förderbänder',
  Rifflseebahn: 'Rifflsee', Grubenkopf: 'Grubenkopf', 'Sunna Alm Bahn': 'SunnaAlm Bahn', Muttenkopf: 'Muttenkopf', Hirschtallift: 'Hirschtallift', 'Dorflift Mandarfen': 'Mandarfen'
};
const runId = o => o.number;
// Our places -> names in the feed. Places without a clear match are left out.
const HUTS = {Kristall: ['Bergrestaurant Kristall'], Wildspitze: ['Bergrestaurant Wildspitze'], 'Cafe 3440': ['Café 3.440'], 'Riffelseehütte': ['Rifflsee Hütte'], 'Taschach Alpe': ['Taschach Alm']};
// Weather: stations of Tirol [id, number, name], g is the one in the bar at the bottom. Forecast for two points. Every run and lift lies in this avalanche region.
const STATIONS = [['g', 'e769cc3a-5396-dc5d-c350-ff15eaf1d326', 'Pitztaler Gletscher'], ['r', '6bcc6bd3-3d04-fb38-f485-2fe21cfc8eb8', 'Rifflsee, Grubenkopf valley station']];
const FORECAST_AT = 'latitude=46.927,46.913&longitude=10.880,10.862&elevation=2850,3423', REGION = 'AT-07-20';
// Times of each lift from the resort's status page, read on TIMES_READ. The Dorflift also runs until 19:00 on Tuesday and Thursday. No time is given for the Förderband.
const TIMES_READ = '26 Dec 2026';
const TIMES = {
  Gletscherexpress: ['08:40', '16:20'], Wildspitzbahn: ['09:00', '15:45'], Gletscherseebahn: ['09:00', '16:00'], Mittelbergbahn: ['09:00', '15:45'], Brunnenkogel: ['08:40', '16:00'], Mittagskogel: ['08:40', '16:00'],
  Rifflseebahn: ['08:40', '16:00'], 'Sunna Alm Bahn': ['09:00', '16:00'], Grubenkopf: ['09:00', '15:45'], Muttenkopf: ['09:00', '15:45'], Hirschtallift: ['09:00', '15:45'], 'Dorflift Mandarfen': ['09:00', '16:00']
};
// Where ski passes are sold, from the resort's status page, read on PASS_READ. Positions: the valley stations in OpenStreetMap.
const PASS_READ = '2026-12-26';
const PASS_PLACES = [{name: 'Ski passes, Gletscherexpress valley station', pos: [46.9583, 10.8714], desk: ['08:15', '16:00']},
  {name: 'Ski passes, Rifflseebahn valley station', pos: [46.9686, 10.8698], only: 'Desk: Monday to Friday 8:15 to 11:45. Saturday, Sunday and every day from 25 December to 10 January: 8:15 to 16:00.'}];
// One price list for the whole winter, a PDF linked on this page. The daily job takes the list of the next winter as soon as it is linked there.
const PASS_LIST = 'https://www.pitztaler-gletscher.at/en/tickets/skipass';
const PASS_LIVE = 'https://raw.githubusercontent.com/Lieforse/soelden-ski-map/prices-pitztal/prices.json';
const PASS_SEASON_NAMES = ['Winter'], PASS_FROM = [], PASS_NOTES = [
  'Prices at the desk. The resort sells passes online for up to 30% less; tickets bought online can be collected at the machines day and night.',
  'Every pass is good for the glacier and Rifflsee. The Dorflift Mandarfen is included from 2 days, and so is one day in the Kaunertal (glacier or Fendels) or at the Hochzeiger.',
  'In winter 2026/27 Rifflsee is planned to be open from 12 December to 4 April.'];
// Headings in the price table, above the pass they start with; and who pays less
const PASS_GROUPS = {}, PASS_AGES = 'Youth: born {0}. Child: born {1}. Bring a photo ID for these. Younger children: free, only 2 euros for the card.';
const PASSES = {read: '2026-12-26', born: {youth: [2007, 2011], child: [2012, 2018]},
  seasons: [['2026-09-26', '2027-05-02', 0]],
  prices: {
    'From 11:00': [[65, 55, 39]], 'From 13:00': [[55, 47, 33]], 'From 14:00': [[45, 38, 27]], '1 day': [[77, 65, 46]],
    'Any 2 of 3 days': [[152, 129, 91]], 'Any 3 of 4 days': [[228, 194, 137]], 'Any 4 of 5 days': [[299, 254, 179]], 'Any 5 of 6 days': [[355, 302, 213]], 'Any 6 of 7 days': [[410, 349, 246]],
    'Any 7 of 8 days': [[441, 375, 265]], 'Any 10 of 12 days': [[557, 473, 334]], 'Any 14 of 16 days': [[644, 547, 386]]
  }};
// Not collected for this resort yet: notes on runs and a must-see tour. The app hides what is empty.
const NOTES = {}, STOPS = [];
