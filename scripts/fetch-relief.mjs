// Shaded relief from Land Tirol's map service, plain and with contour lines -> data-src/<resort>/relief/.   node scripts/fetch-relief.mjs gurgl
// Four pictures of 1200 x 900: north-west, north-east, south-west, south-east. Then run scripts/style-terrain.py.
import {mkdirSync, writeFileSync} from 'node:fs';
import {resort, src} from './resorts.mjs';
const [w, n] = resort.relief, DX = 9784, DY = 7338;      // west and north edge, and the size of one picture, in web mercator metres
mkdirSync(src('relief/'), {recursive: true});
await Promise.all([0, 1, 2, 3].flatMap(i => [['shade', 'Image_Schummerung_multi_DGM'], ['contours', 'Image_Schummerung_multi_DGM,Hoehenschichtlinien_20m']].map(async ([name, layers]) => {
  const x = w + i % 2 * DX, y = n - (i >> 1) * DY;
  const r = await fetch(`https://gis.tirol.gv.at/arcgis/services/Service_Public/terrain/MapServer/WMSServer?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&CRS=EPSG:3857&FORMAT=image/jpeg&WIDTH=1200&HEIGHT=900&LAYERS=${layers}&STYLES=${',' .repeat(layers.split(',').length - 1)}&BBOX=${x},${y - DY},${x + DX},${y}`, {headers: {'user-agent': 'ski-map-data-refresh'}});
  if (r.headers.get('content-type') !== 'image/jpeg') throw new Error(await r.text());
  writeFileSync(src(`relief/${name}-${i}.jpg`), new Uint8Array(await r.arrayBuffer()));
})));
