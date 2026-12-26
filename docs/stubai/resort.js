'use strict';
// Everything in the app that is true for the Stubai Glacier only. soelden/resort.js has the same names. Lifts have no numbers here, so names stand for them.
const RESORT = {
  site: 'stubaier-gletscher.com', centre: [46.990, 11.125], grid: [46.945, 11.075],   // grid: where the points in data.js count from
  relief: [1228757, 5946200],                            // west and north edge of the relief in web mercator metres
  countries: [['Austria', 46.9700, 11.1690], ['Italy', 46.9610, 11.1740]],      // names on both sides of the border
  start: 'all', go: {all: [46.9890, 11.1270, 13.1], eisgrat: [46.9840, 11.1130, 14.1], gams: [46.9950, 11.1200, 14.6], valley: [47.0100, 11.1530, 14.3]},
  from: [['Mutterberg, valley station of the Eisgratbahn', '3S Eisgrat I'], ['Mutterberg, valley station of the Gamsgartenbahn', 'Gamsgarten I'], ['Fernau middle station, Eisgratbahn', '3S Eisgrat II'], ['Fernau middle station, Gamsgartenbahn', 'Gamsgarten II']],
  areas: [['Eisgrat', 46.9862, 11.1168], ['Gamsgarten', 46.9947, 11.1232], ['Mutterberg', 47.0125, 11.1565]],
  roots: ['3S Eisgrat I', 'Gamsgarten I'],               // where a day can start: both gondolas at the car park, the only road up
  guide: ['17', '7', '5', '1', '21'],                    // runs with space around them, for the start guide
  dated: '26 Dec 2026', live: 'https://www.stubaier-gletscher.com/en/stubai-live/open-facilities/',
  gaps: 'There is no must-see tour for the Stubai Glacier yet. The drag lift Windachferner is not in OpenStreetMap, so it is not drawn. OpenStreetMap draws the drag lift Daunferner I higher than the resort says it goes, so here it ends where run 7 starts. Of run 29 only the last 220 m are drawn under that number. Eisnase, Gaches Eck, Gamsgartenschuss and Skiweg Daunferner are not on the resort’s list, so their status is unknown. Skiweg Daunferner climbs about 27 m on its way.',
  credit: 'Relief in Italy: Autonomous Province of Bolzano, CC0.',
  uk: {
    'Eisgrat': 'Eisgrat', 'Gamsgarten': 'Gamsgarten', 'Mutterberg': 'Mutterberg', 'Valley': 'Долина', 'Eissee': 'Eissee', 'Stubaier Wildspitze': 'Stubaier Wildspitze',
    'Mutterberg, valley station of the Eisgratbahn': 'Mutterberg, нижня станція Eisgratbahn', 'Mutterberg, valley station of the Gamsgartenbahn': 'Mutterberg, нижня станція Gamsgartenbahn', 'Fernau middle station, Eisgratbahn': 'Середня станція Fernau, Eisgratbahn', 'Fernau middle station, Gamsgartenbahn': 'Середня станція Fernau, Gamsgartenbahn',
    'Forecast for Gamsgarten': 'Прогноз для Gamsgarten', 'At the top of Schaufeljoch, {0}: {1}. Strong wind can stop lifts.': 'На вершині Schaufeljoch, {0}: {1}. Сильний вітер може зупинити підйомники.',
    'Relief in Italy: Autonomous Province of Bolzano, CC0.': 'Рельєф в Італії: Автономна провінція Больцано, CC0.',
    'There is no must-see tour for the Stubai Glacier yet. The drag lift Windachferner is not in OpenStreetMap, so it is not drawn. OpenStreetMap draws the drag lift Daunferner I higher than the resort says it goes, so here it ends where run 7 starts. Of run 29 only the last 220 m are drawn under that number. Eisnase, Gaches Eck, Gamsgartenschuss and Skiweg Daunferner are not on the resort’s list, so their status is unknown. Skiweg Daunferner climbs about 27 m on its way.': 'Для льодовика Stubai ще немає туру «Найцікавіше». Бугеля Windachferner немає в OpenStreetMap, тож його не намальовано. OpenStreetMap малює бугель Daunferner I вище, ніж вказує курорт, тож тут він закінчується там, де починається траса 7. Від траси 29 під цим номером намальовано лише останні 220 м. Eisnase, Gaches Eck, Gamsgartenschuss і Skiweg Daunferner немає в списку курорту, тож їхній статус невідомий. Skiweg Daunferner дорогою підіймається приблизно на 27 м.',
    'Ski passes, Eisgratbahn valley station': 'Скіпаси, нижня станція Eisgratbahn', 'Ski passes, Gamsgartenbahn valley station': 'Скіпаси, нижня станція Gamsgartenbahn',
    'The resort gives no opening hours for this desk. The first lift goes up at 8:30.': 'Годин роботи цієї каси курорт не вказує. Перший підйомник їде о 8:30.', 'Winter': 'Зима', 'Spring': 'Весна', '2.5 days, from 12:00': '2,5 дня, з 12:00', '1.5 days, from 12:00': '1,5 дня, з 12:00', 'Any 5 of 6 days': 'Будь-які 5 із 6 днів',
    'Youth: born {0}. Child: born {1}. Bring a photo ID for these. Under 10 years: free with a parent who pays, only at the desk by the lift. Born 1942–1961: about 20% less than adults. Born earlier: free.': 'Молодь: {0} року народження. Діти: {1}. Візьміть документ із фото. До 10 років: безкоштовно з кимось із батьків, хто платить, лише в касі біля підйомника. 1942–1961 року народження: приблизно на 20% дешевше, ніж дорослим. Старші: безкоштовно.',
    'Until 16 April passes for 4 days or more are also good for Schlick 2000, the Elferbahnen and the Serlesbahnen. The card costs 2 euros deposit.': 'До 16 квітня скіпаси від 4 днів діють також на Schlick 2000, Elferbahnen і Serlesbahnen. За картку беруть 2 євро застави.',
    'There is also a ticket office with a machine in Neustift, opposite the BP petrol station, which is outside this map.': 'Є ще каса з автоматом у Neustift, навпроти заправки BP, за межами цієї карти.'
  },
  jump: [['eisgrat', 'Eisgrat'], ['gams', 'Gamsgarten'], ['valley', 'Valley']],
  ice: true, forecast: 'Forecast for Gamsgarten', high: 'At the top of Schaufeljoch, {0}: {1}. Strong wind can stop lifts.'
};
// Open or closed: the feed behind the resort's own interactive map
const FEED = 'https://winter.intermaps.com/stubaier_gletscher/data?lang=en';
// Our lifts -> titles in the feed. The Snowpark-Lift there and the Zoo-Shuttle on the resort's list have the same length and heights
const LIFT_TITLES = {
  '3S Eisgrat I': '3S Eisgratbahn I', '3S Eisgrat II': '3S Eisgratbahn II', 'Gamsgarten I': 'Gamsgarten I', 'Gamsgarten II': 'Gamsgarten II', Schaufeljoch: 'Schaufeljoch', Rotadl: 'Rotadl', Eisjoch: 'Eisjoch', Fernau: 'Fernau', Murmele: 'Murmele', Daunjoch: 'Daunjoch', Pfaffengrat: 'Pfaffengrat', Wildspitz: 'Wildspitz',
  'Fernau SL': 'Schlepplift Fernau', Gaiskarferner: 'Schlepplift Gaiskarferner', 'Daunferner I': 'Schlepplift Daunferner I', 'Daunferner II': 'Schlepplift Daunferner II', Daunscharte: 'Schlepplift Daunscharte', Kitzlift: 'Tellerlift Kitzlift', 'Übungslift Gamsgarten': 'Übungslift Gamsgarten', 'Zoo-Shuttle': 'Snowpark-Lift', 'Zauberteppich Eisgrat': 'Zauberteppich Eisgrat'
};
const runId = o => o.popup.title.match(/^\d+/)?.[0];      // the feed has the number only in the title
// Our places -> names in the feed. Places without a clear match are left out.
const HUTS = {
  'SB Restaurant Gamsgarten': ['Marktrestaurant Gamsgarten'], 'Zur Goldenen Gams': ['Bedienungsrestaurant Zur Goldenen Gams'], 'Haubenrestaurant Schaufelspitz': ['Bedienungsrestaurant Schaufelspitz'], 'Zum Steinbock': ['Cafe Bar Zum Steinbock'], 'Bödele Hütte': ['Bödele Hütte'], Jochdohle: ['Jochdohle']
};
// Weather: stations of Tirol [id, number, name], g is the one in the bar at the bottom. Forecast for two points. Every run and lift lies in this avalanche region.
const STATIONS = [['w', '6115f4f9-f5ec-e777-e063-40900a0a5f90', 'Stubaier Wildspitze'], ['g', '7a0fbd74-0656-8f50-97d6-06907b5ba7fc', 'Eissee']];
const FORECAST_AT = 'latitude=46.997,46.977&longitude=11.120,11.111&elevation=2626,3168', REGION = 'AT-07-22';
// Times from the resort's page on opening hours, read on TIMES_READ: first ride, last ride up, last ride down. It gives them for the whole area, not for each lift.
const TIMES_READ = '26 Dec 2026';
const TIMES = Object.fromEntries(Object.keys(LIFT_TITLES).map(n => [n, ['08:30', '16:00', /Eisgrat I|Gamsgarten I|Schaufeljoch/.test(n) ? '16:15' : '16:00']]));
// Where ski passes are sold, from the resort's price page, read on PASS_READ. Positions: the valley stations in OpenStreetMap.
const PASS_READ = '2026-12-26', PASS_ONLY = 'The resort gives no opening hours for this desk. The first lift goes up at 8:30.';
const PASS_PLACES = [{name: 'Ski passes, Eisgratbahn valley station', pos: [47.0133, 11.1622], only: PASS_ONLY}, {name: 'Ski passes, Gamsgartenbahn valley station', pos: [47.0108, 11.1549], only: PASS_ONLY}];
const PASS_LIST = 'https://www.stubaier-gletscher.com/en/ski-area/prices/';
const PASS_LIVE = 'https://raw.githubusercontent.com/Lieforse/soelden-ski-map/prices-stubai/prices.json';
const PASS_SEASON_NAMES = ['Winter', 'Spring'], PASS_FROM = [], PASS_NOTES = [
  'Until 16 April passes for 4 days or more are also good for Schlick 2000, the Elferbahnen and the Serlesbahnen. The card costs 2 euros deposit.', 'There is also a ticket office with a machine in Neustift, opposite the BP petrol station, which is outside this map.'];
// Headings in the price table, above the pass they start with; and who pays less
const PASS_GROUPS = {}, PASS_AGES = 'Youth: born {0}. Child: born {1}. Bring a photo ID for these. Under 10 years: free with a parent who pays, only at the desk by the lift. Born 1942–1961: about 20% less than adults. Born earlier: free.';
const PASSES = {read: '2026-12-26', born: {youth: [2008, 2011], child: [2012, 2016]},
  seasons: [['2026-10-24', '2027-04-16', 0], ['2027-04-17', '2027-05-17', 1]],
  prices: {
    'From 11:00': [[71.3, 46.3, 35.7], [60.6, 39.4, 30.3]],
    'From 12:00': [[65.6, 42.6, 32.8], [55.8, 36.3, 27.9]],
    'From 13:00': [[61.4, 39.9, 30.7], [52.2, 33.9, 26.1]],
    '1 day': [[75.5, 49.1, 37.8], [64.2, 41.7, 32.1]],
    '1.5 days, from 12:00': [[118.2, 76.8, 59.1], [100.5, 65.3, 50.3]],
    '2 days': [[147.3, 95.7, 73.7], [125.2, 81.4, 62.6]],
    '2.5 days, from 12:00': [[157.3, 102.2, 78.7], [133.7, 86.9, 66.9]],
    '3 days': [[214.6, 139.5, 107.3], [182.4, 118.6, 91.2]],
    '4 days': [[267.9, 174.1, 133.9], [227.7, 148, 113.9]],
    '5 days': [[312, 202.8, 156], [265.2, 172.4, 132.6]],
    'Any 5 of 6 days': [[339.1, 220.4, 169.6], [288.2, 187.3, 144.1]],
    '6 days': [[355, 230.8, 177.5], [301.8, 196.2, 150.9]],
    '7 days': [[399.3, 259.5, 199.7], [339.4, 220.6, 169.7]]
  }};
// Not collected for this resort yet: notes on runs and a must-see tour. The app hides what is empty.
const NOTES = {}, STOPS = [];
