'use strict';
// Everything in the app that is true for Kühtai only. soelden/resort.js has the same names. Lifts have no numbers here, so names stand for them.
const RESORT = {
  site: 'kuehtai.info', centre: [47.214, 11.025], grid: [47.185, 10.985],   // grid: where the points in data.js count from
  relief: [1217513, 5984413],                            // west and north edge of the relief in web mercator metres
  countries: [],
  start: 'all', go: {all: [47.2150, 11.0250, 13.4], north: [47.2235, 11.0200, 14.3], south: [47.2065, 11.0220, 14.3], village: [47.2135, 11.0200, 14.9]},
  from: [['Kühtai, lower station of the KaiserBahn', 'KaiserBahn'], ['Kühtai, lower station of the HochAlterBahn', 'HochAlterBahn'], ['Kühtai, lower station of the DreiSeenBahn', 'DreiSeenBahn'], ['Kühtai, lower station of the GaisKogelBahn', 'GaisKogelBahn']],
  areas: [['Kühtai', 47.2128, 11.0205]],
  roots: ['KaiserBahn', 'HochAlterBahn', 'DreiSeenBahn', 'HoheMutBahn', 'GaisKogelBahn', 'Wiesbergbahn', 'Alpenrosenlift', 'Sonnenlift', 'StartBahn', 'KühTeppich', 'Wunderteppich'],      // where a day can start: every lift that begins in the village
  guide: ['15', '16', '2', '13', '10'],                  // runs with space around them, for the start guide
  dated: '26 Dec 2026', live: 'https://www.kuehtai.info/en/winter/ski-trail-map/',
  gaps: 'There is no must-see tour for Kühtai yet. The resort’s list has run 16 twice, on 26 December once open and once closed. As long as the two do not agree, its status here is unknown. The snow park KPark is not drawn, and a small moving belt by the Wunderteppich is not on the list. The resort gives no hours for the moving belts. It has two runs 10; the short one is called 10 Wiesberg here. The ungroomed routes 1 and 2 are not the runs 1 and 2. In OpenStreetMap the blue runs at the Sonnenlift start about 115 m from its top.',
  credit: '',
  uk: {
    'Kühtai': 'Kühtai',
    'North side': 'Північний бік',
    'South side': 'Південний бік',
    'Village': 'Село',
    'Kühtai Längental': 'Kühtai Längental',
    'Kühtai Hochalter': 'Kühtai Hochalter',
    'Kühtai, lower station of the KaiserBahn': 'Kühtai, нижня станція KaiserBahn',
    'Kühtai, lower station of the HochAlterBahn': 'Kühtai, нижня станція HochAlterBahn',
    'Kühtai, lower station of the DreiSeenBahn': 'Kühtai, нижня станція DreiSeenBahn',
    'Kühtai, lower station of the GaisKogelBahn': 'Kühtai, нижня станція GaisKogelBahn',
    'Forecast for the village of Kühtai': 'Прогноз для села Kühtai',
    'At the top of the HochAlterBahn, {0}: {1}. Strong wind can stop lifts.': 'На вершині HochAlterBahn, {0}: {1}. Сильний вітер може зупинити підйомники.',
    'Ski passes, DreiSeenBahn': 'Скіпаси, DreiSeenBahn',
    'Ski passes, StartBahn': 'Скіпаси, StartBahn',
    'Ski passes, HochAlterBahn': 'Скіпаси, HochAlterBahn',
    'Ski passes, GaisKogelBahn': 'Скіпаси, GaisKogelBahn',
    'There is a ticket machine too. The resort gives no hours for it.': 'Є також автомат. Годин його роботи курорт не вказує.',
    'Kühtai only': 'Лише Kühtai',
    'Kühtai and Hochoetz': 'Kühtai і Hochoetz',
    'Youth: born {0}. Child: born {1}. Born 2019–2022: 2 euros a day. Born 1952 or earlier: child price from 1 day. Bring a photo ID for these.': 'Молодь: {0} року народження. Діти: {1}. 2019–2022 року: 2 євро на день. 1952 року й раніше: дитяча ціна від 1 дня. Візьміть документ із фото.',
    'There is no must-see tour for Kühtai yet. The resort’s list has run 16 twice, on 26 December once open and once closed. As long as the two do not agree, its status here is unknown. The snow park KPark is not drawn, and a small moving belt by the Wunderteppich is not on the list. The resort gives no hours for the moving belts. It has two runs 10; the short one is called 10 Wiesberg here. The ungroomed routes 1 and 2 are not the runs 1 and 2. In OpenStreetMap the blue runs at the Sonnenlift start about 115 m from its top.': 'Для Kühtai ще немає туру «Найцікавіше». У списку курорту траса 16 є двічі, 26 грудня раз відкрита і раз закрита. Поки вони не збігаються, її стан тут невідомий. Сноупарк KPark не намальовано, а малої стрічки біля Wunderteppich немає у списку. Годин роботи стрічок курорт не вказує. На курорті дві траси 10; коротша тут зветься 10 Wiesberg. Непідготовлені маршрути 1 і 2 – це не траси 1 і 2. В OpenStreetMap сині траси біля Sonnenlift починаються приблизно за 115 м від його верху.',
    'Morning, until 12:30': 'Ранок, до 12:30',
    '10 days': '10 днів',
    '14 days': '14 днів',
    'Low season': 'Низький сезон',
    'The card costs 3 euros deposit.': 'За картку беруть 3 євро застави.',
    'From 2 days a pass is good for both Hochoetz and Kühtai. A free ski bus runs between them every 15 minutes.': 'Від 2 днів скіпас діє і в Hochoetz, і в Kühtai. Між ними кожні 15 хвилин їздить безкоштовний скібус.'
  },
  jump: [['north', 'North side'], ['south', 'South side'], ['village', 'Village']],
  ice: false, forecast: 'Forecast for the village of Kühtai', high: 'At the top of the HochAlterBahn, {0}: {1}. Strong wind can stop lifts.',
  // Run 16 is in the feed twice, as “KaiserBahn” and as “Nr. 16”. Its status counts only while both say the same
  own: f => { const two = f.slopes.filter(o => o.number === '16'), same = two.every(o => o.status === two[0].status); return {...f, lifts: f.lifts.filter(o => !o.number), slopes: f.slopes.filter(o => !/^(Piste Nr|Skiroute) /.test(o.popup.title) && !two.slice(1).includes(o)).map(o => o === two[0] && !same ? {...o, status: 'unknown'} : o)}; }
};
// Open or closed: the feed behind the interactive map of Kühtai and Hochoetz. It lists both, so RESORT.own picks out what is here
const FEED = 'https://winter.intermaps.com/kuehtai_hochoetz/data?lang=en';
// Our lifts -> titles in the feed
const LIFT_TITLES = {
  KaiserBahn: 'KaiserBahn', HochAlterBahn: 'HochAlterBahn', DreiSeenBahn: 'DreiSeenBahn', HoheMutBahn: 'HoheMutBahn', StartBahn: 'StartBahn', Sonnenlift: 'Sonnenlift', Schwarzmooslift: 'Schwarzmooslift', GaisKogelBahn: 'GaisKogelBahn', Alpenrosenlift: 'Alpenrosenlift',
  'KühTeppich': 'KühTeppich', Wunderteppich: 'Wunderteppich', Wiesbergbahn: 'WiesBergBahn'
};
// Numbers with the colour: the ungroomed routes 1 and 2 are not the runs 1 and 2. Unnumbered runs go by name
const RUN_NAMES = {'1 Gaiskogel': '1|s', '2 Hohe Mut': '2|s', 'Sonnenlift-Übungshang': 'Sonnenlift Übungshang', 'Sonnenlift-Skiweg': 'Sonnenlift Skiweg', 'StartBahn-Skiweg': 'StartBahn Skiweg', 'Skiweg Loisl´s Schirm': 'Skiweg Loisl\'s Schirm'};
const runId = o => { const t = o.popup.title; return o.number ? o.number + (o.number === '10' && t === 'Wiesberg' ? ' Wiesberg' : '') + '|' + {easy: 'b', medium: 'r', difficult: 'k'}[o.popup.difficulty] : RUN_NAMES[t] || t; };
// Our places -> names in the feed. Places without a clear match are left out.
const HUTS = {'Dreiseenhütte': ['DreiSeenHütte'], 'Dortmunder Hütte': ['Dortmunder Hütte'], 'Pizzeria da Bruno': ['Pizzeria Da Bruno'], "Loisl's Schirmbar": ["Loisl's Schirm"], 'Graf Ferdinand-Haus': ['Graf Ferdinand Haus'], Dorfstadl: ['Kühtaier Dorfstadl']};
// Weather: stations of Tirol [id, number, name], g is the one in the bar at the bottom. Forecast for two points. Every run and lift lies in this avalanche region.
const STATIONS = [['g', '8f489e68-230b-92de-43c1-206f82f8e7b1', 'Kühtai Längental'], ['h', '486961d0-4ef5-5dd5-220a-c680206624a7', 'Kühtai Hochalter']];
const FORECAST_AT = 'latitude=47.2143,47.2302&longitude=11.0241,11.0276&elevation=2017,2507', REGION = 'AT-07-09';
// First and last ride from the resort's page, read on TIMES_READ: “Bahnen” until 16:00, “Lifte” until 16:15. It says nothing about the moving belts.
const TIMES_READ = '26 Dec 2026';
const TIMES = Object.fromEntries(Object.keys(LIFT_TITLES).filter(n => !/teppich/i.test(n)).map(n => [n, ['09:00', /lift$/.test(n) ? '16:15' : '16:00']]));
// Where ski passes are sold, from the same page, read on PASS_READ. Positions: the lower stations in OpenStreetMap.
const PASS_READ = '2026-12-26', PASS_MACHINE = 'There is a ticket machine too. The resort gives no hours for it.';
const PASS_PLACES = [{name: 'Ski passes, DreiSeenBahn', pos: [47.2117, 11.0152], desk: ['09:00', '16:00'], only: PASS_MACHINE}, {name: 'Ski passes, StartBahn', pos: [47.2143, 11.0241], desk: ['09:00', '16:00']},
  {name: 'Ski passes, HochAlterBahn', pos: [47.2150, 11.0259], desk: ['09:00', '16:00'], only: PASS_MACHINE}, {name: 'Ski passes, GaisKogelBahn', pos: [47.2165, 11.0318], desk: ['09:00', '16:00'], only: PASS_MACHINE}];
const PASS_LIST = 'https://www.kuehtai.info/winter/skipass-preise/';
const PASS_LIVE = 'https://raw.githubusercontent.com/Lieforse/soelden-ski-map/prices-kuehtai/prices.json';
const PASS_SEASON_NAMES = ['Low season', 'Main season', 'Peak season'], PASS_FROM = [], PASS_NOTES = [
  'From 2 days a pass is good for both Hochoetz and Kühtai. A free ski bus runs between them every 15 minutes.', 'The card costs 3 euros deposit.'];
// Headings in the price table, above the pass they start with; and who pays less
const PASS_GROUPS = {'Morning, until 12:30': 'Kühtai only', '2 days': 'Kühtai and Hochoetz'}, PASS_AGES = 'Youth: born {0}. Child: born {1}. Born 2019–2022: 2 euros a day. Born 1952 or earlier: child price from 1 day. Bring a photo ID for these.';
const PASSES = {read: '2026-12-26', born: {youth: [2007, 2011], child: [2012, 2018]},
  seasons: [['2026-11-27', '2026-12-18', 0], ['2026-12-19', '2027-01-06', 2], ['2027-01-07', '2027-01-29', 1], ['2027-01-30', '2027-02-26', 2], ['2027-02-27', '2027-04-02', 1], ['2027-04-03', '2027-04-11', 0]],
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
    '5 days': [[232, 185, 127.5], [290, 232, 159.5], [304.5, 243.5, 167.5]],
    '6 days': [[269, 215, 148], [336, 269, 185], [353, 282, 194]],
    '7 days': [[303, 242.5, 166.5], [379, 303, 208.5], [397.5, 318, 218.5]],
    '10 days': [[397, 317.5, 218.5], [496.5, 397, 273], [521.5, 417, 286.5]],
    '14 days': [[500, 400, 275], [625, 500, 343.5], [656, 525, 361]]
  }};
// Not collected for this resort yet: notes on runs and a must-see tour. The app hides what is empty.
const NOTES = {}, STOPS = [];
