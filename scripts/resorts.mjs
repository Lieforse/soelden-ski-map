// What the data scripts need to know about each resort. Every script takes its name: node scripts/fetch-data.mjs gurgl
export const RESORTS = {
  soelden: {
    origin: [10.875, 46.905], box: [46.905, 10.875, 47.0, 11.03], lon: [10.905, 11.03], relief: [1208316.5, 5941297],   // west of 10.905 E is the Pitztal glacier: other resort, clashing run numbers
    heights: {w: 10.900, e: 11.034, s: 46.908, n: 46.990, W: 2040, H: 1824},
    routes: ['60', '61', '62', '63', '64', '65', '70', '71', '72', '73', '80', '81', 'Gaislachalm'],   // official ski routes: not groomed, whatever colour OSM gives them
    skip: [411503401],                                   // the 10 km Ötztal freeride tour, not part of the resort
    stays: [46.905, 10.905, 46.997, 11.029], villages: [46.93, 10.97, 46.996, 11.028],
    ice: '(46.905,10.895,46.95,10.96)', iceNames: 'Rettenbachferner|Tiefenbachferner|Seiter Ferner', lifts: {}, minutes: {}
  },
  gurgl: {
    origin: [10.975, 46.835], box: [46.838, 10.985, 46.920, 11.092], lon: [10.985, 11.105], relief: [1219962, 5929684],
    heights: {w: 10.950, e: 11.130, s: 46.830, n: 46.930, W: 2740, H: 2224},
    routes: ['1a', '2', '9', '14'], skip: [],
    stays: [46.838, 10.985, 46.920, 11.105], villages: [46.838, 10.985, 46.920, 11.105], border: true, ice: '', iceNames: '',
    // Lifts by way number, named as on the resort's list: OSM has no name for them, or one name for two sections
    lifts: {23431389: 'Roßkarbahn I', 91758763: 'Roßkarbahn II', 23431381: 'Topexpress', 1578280273: 'Förderband Hochgurgl'},
    // Minutes from gurgl.com, 26 Dec 2026. It gives Roßkarbahn (6.3) and Plattachbahn (7.9) as a whole: split here by length
    minutes: {'Top Wurmkoglbahn I': 6.8, 'Top Wurmkoglbahn II': 4, 'Große Karbahn': 7, 'Hochgurglbahn I': 2.7, 'Hochgurglbahn II': 6.2, 'Top Schermer 3000': 5.4, Topexpress: 9.9, 'Kirchenkarbahn I': 4.3, 'Kirchenkarbahn II': 2,
      Krumpwasserlift: 3, 'Vorderer Wurmkogllift I': 6.5, 'Vorderer Wurmkogllift II': 2, 'Förderband Hochgurgl': 2, Bruggenbodenlift: 2.8, 'Plattachbahn I': 3.8, 'Plattachbahn II': 4.1, 'Roßkarbahn I': 2.4, 'Roßkarbahn II': 3.9,
      Steinmannbahn: 2.6, Festkoglbahn: 7.3, 'Hohe Mut Bahn I': 3.9, 'Hohe Mut Bahn II': 5.1, Gipfellift: 5, Mahdstuhllift: 2, Wiesenlift: 2},
    // The valley run of 12 is open or closed on its own, so it is a run of its own. A connection with only a name is a link.
    label: t => /Talabfahrt/.test(t.name) ? '12 Talabfahrt' : /^Verbindung/.test(t.name) ? '' : null
  }
};
// border: a national border runs through the relief
export const id = process.argv[2], resort = RESORTS[id];
if (!resort) throw new Error('Name a resort: ' + Object.keys(RESORTS).join(' or '));
export const src = n => new URL(`../data-src/${id}/${n}`, import.meta.url);
export const grid = (lon, lat) => [Math.round((lon - resort.origin[0]) * 5e4), Math.round((lat - resort.origin[1]) * 5e4)];
