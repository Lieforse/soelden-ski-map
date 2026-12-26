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
  },
  stubai: {
    origin: [11.075, 46.945], box: [46.945, 11.085, 47.020, 11.175], lon: [11.085, 11.175], relief: [1228757, 5946200],
    heights: {w: 11.050, e: 11.200, s: 46.940, n: 47.030, W: 2280, H: 2002},
    routes: ['34', '35', '36', '37', '38', '39', '40'], skip: [411503401],      // the freeride tour to the Ötztal
    stays: [46.945, 11.085, 47.020, 11.200], villages: [46.945, 11.085, 47.020, 11.200], border: true, ice: '(46.95,11.07,47.01,11.15)', iceNames: 'Daunkogelferner|Schaufelferner|Fernauferner|Gaißkarferner|Gaiskarferner|Windacher Ferner|Eisjochferner',
    // Lifts by way number, named as on the resort's list
    lifts: {26531292: 'Schaufeljoch', 27174762: 'Gaiskarferner', 27174763: 'Pfaffengrat', 27174764: 'Fernau', 27174766: 'Murmele', 27174767: 'Rotadl', 27174768: 'Eisjoch', 28620915: 'Daunferner I', 28825649: 'Gamsgarten I', 28825688: 'Wildspitz', 29208380: 'Daunscharte',
      29380801: 'Kitzlift', 29422773: 'Fernau SL', 33263761: 'Daunferner II', 200813092: 'Daunjoch', 407273253: '3S Eisgrat I', 407293015: 'Übungslift Gamsgarten', 446323854: 'Gamsgarten II', 447819757: '3S Eisgrat II', 1554224659: 'Zoo-Shuttle', 1576684995: 'Zauberteppich Eisgrat'},
    minutes: {}, down: ['3S Eisgrat I', '3S Eisgrat II', 'Gamsgarten I', 'Gamsgarten II', 'Schaufeljoch'],      // the resort sells rides up and down on its gondolas to all three mountain stations
    until: {28620915: 4697316885},      // Daunferner I is drawn up to its old top at 3,201 m. The resort gives 3,116 m and 1,114 m of length: that is the point where run 7 starts, 3,121 m and 1,131 m
    // Two upper pieces of route 35 are called “14 Wilde Grub'n”, and a short slope by the practice lift has the number of run 12, which is far away
    label: t => { const n = t.name || t['piste:name']; return /Wilde Grub/.test(n) ? '35' : /Skiroute Fernau$/.test(n) ? '34' : n === 'Eisjoch' ? '5' : /^(Grubenschuss|Kitz|Big Family Slopestyle)$/.test(n) ? '' : null; }
  },
  pitztal: {
    origin: [10.825, 46.895], box: [46.905, 10.830, 46.985, 10.905], lon: [10.830, 10.9049], relief: [1200036, 5939706],
    heights: {w: 10.800, e: 10.930, s: 46.895, n: 46.988, W: 1976, H: 2068},
    routes: [],
    // The emergency run from the glacier to the valley: not on the resort's list, and tour guides warn of avalanches there. The freeride descents, which are not marked runs, and a piece that leads nowhere
    skip: [23510278, 1235253819, 1235253820, 1552084808, 1419236941, 1419236942, 815460281, 49833032],
    stays: [46.905, 10.830, 46.985, 10.905], villages: [46.905, 10.830, 46.985, 10.905], ice: '(46.90,10.83,46.935,10.91)', iceNames: 'Mittelbergferner|Brunnenkogelferner|Karlesferner|Hangender Ferner|Taschachferner',
    // Lifts by way number, named as on the resort's list
    lifts: {23511343: 'Brunnenkogel', 23511348: 'Gletscherseebahn', 29006419: 'Sunna Alm Bahn', 95648828: 'Förderband', 133135170: 'Dorflift Mandarfen'},
    minutes: {}, down: ['Rifflseebahn', 'Wildspitzbahn'],      // rides up and down are sold for both
    // The link from the Hirschtal has the number of a hiking path. The first piece below the Wildspitzbahn belongs to 28 (red) and 26 (black)
    label: t => t['piste:type'] && t.highway === 'path' && t.sac_scale ? '' : t.ref === '26' && t['piste:difficulty'] === 'intermediate' ? '28' : t.name === 'Notwegabfahrt' ? '' : t.ref || t['piste:ref'] || null
  },
  // Hochoetz and Kühtai share a ski pass, but no lift joins them and their run numbers repeat: two maps. Colours are those of the resort's own map, seen on 26 Dec 2026:
  // OpenStreetMap often has another colour for a piece of a run. The ski routes there have the numbers 1 to 6 and 1 to 2 again.
  hochoetz: {
    origin: [10.875, 47.185], box: [47.190, 10.895, 47.235, 10.965], lon: [10.895, 10.965], relief: [1206715, 5984085],
    heights: {w: 10.880, e: 10.980, s: 47.185, n: 47.245, W: 1520, H: 1335},
    routes: [], skip: [1578274755, 778509921],           // a “Skiroute 5” by the Kühtaile lift that is not on the resort's map; a link drawn uphill
    stays: [47.190, 10.880, 47.240, 10.960], villages: [47.190, 10.880, 47.240, 10.960], ice: '', iceNames: '',
    lifts: {}, minutes: {}, down: ['Acherkogelbahn', 'Ochsengartenbahn'],      // rides up and down are sold for both
    colours: {3: 'b', 6: 'b', 7: 'b', 11: 'b', 1: 'r', 2: 'r', 4: 'r', 5: 'r', 9: 'r', 10: 'r', 13: 'r', 8: 'k', 12: 'k', 14: 'k'},
    route: t => t['piste:grooming'] === 'backcountry',
    // On the resort's map: the black run under the Mohrenkopf lift is 8, and the groomed “Skiroute 6” straight to the Ochsengarten station is a part of 9
    label: t => { const n = t.name || ''; return /^Skiroute 6 /.test(n) ? '9' : /^Skiroute \d$/.test(n) ? n.slice(-1) : !n && !t.ref && t['piste:difficulty'] === 'advanced' ? '8' : /^(Übungshang|Widi|Ziehweg.*|Brunnenkopf|Skiweg Mo.*)$/.test(n) && !t.ref ? '' : t.ref || null; }
  },
  kuehtai: {
    origin: [10.985, 47.185], box: [47.195, 11.0, 47.235, 11.048], lon: [11.0, 11.048], relief: [1217513, 5984413],
    heights: {w: 10.990, e: 11.060, s: 47.185, n: 47.245, W: 1064, H: 1335},
    routes: [], skip: [],
    stays: [47.195, 11.0, 47.235, 11.050], villages: [47.195, 11.0, 47.235, 11.050], ice: '', iceNames: '',
    lifts: {1316808630: 'Förderband'}, minutes: {},
    colours: {18: 'b', 1: 'r', 2: 'r', 3: 'r', 4: 'r', 8: 'r', 9: 'r', 10: 'r', 11: 'r', 12: 'r', 13: 'r', 15: 'r', 16: 'r', 17: 'r', '4a': 'k', 5: 'k', 6: 'k', 7: 'k', 14: 'k', '1/2': 'r', '10 Wiesberg': 'r'},
    route: t => t['piste:grooming'] === 'backcountry' || t.name === 'Skiroute 2',
    // The resort has two runs 10: the short one to the Wiesbergbahn is open or closed on its own
    label: (t, id) => id === 1173394398 ? '10 Wiesberg' : t.name === 'Skiroute 2' ? '2' : t.ref ? t.ref.replace(';', '/') : t.name === 'Übungshang' ? 'Wunderteppich-Übungshang' : null
  }
};
// border: a national border runs through the relief
export const id = process.argv[2], resort = RESORTS[id];
if (!resort) throw new Error('Name a resort: ' + Object.keys(RESORTS).join(' or '));
export const src = n => new URL(`../data-src/${id}/${n}`, import.meta.url);
export const grid = (lon, lat) => [Math.round((lon - resort.origin[0]) * 5e4), Math.round((lat - resort.origin[1]) * 5e4)];
