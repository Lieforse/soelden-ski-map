'use strict';
// Weather and avalanche level from open data a phone can read directly. No DOM here.
// Measured: Tirol's stations. Forecast: Open-Meteo. Avalanche level: the official bulletin for region AT-07-20, which holds every run and lift here.
const WX = {
  stations: 'https://static.avalanche.report/weather_stations/stations.geojson',
  forecast: 'https://api.open-meteo.com/v1/forecast?latitude=46.973,46.922&longitude=10.967,10.925&elevation=2532,3250&hourly=temperature_2m,weather_code,wind_gusts_10m,snowfall&wind_speed_unit=kmh&forecast_hours=24&timeformat=unixtime&timezone=Europe%2FVienna',
  bulletin: 'https://static.avalanche.report/bulletins/latest/EUREGIO_en_CAAMLv6.json'
};
const STATIONS = [['e', 'd23dbf74-1f6b-5c37-337e-0875ba456823', 'Rettenbach glacier'], ['g', '5769e2d4-77f2-4a97-c521-f7929db270ae', 'Giggijoch'], ['v', '80b5d623-5fb3-4abe-ed2e-ad5cfe789785', 'Sölden village']];
const REGION = 'AT-07-20', LEVEL = {low: 1, moderate: 2, considerable: 3, high: 4, very_high: 5};
const SKY = [[0, 'Clear#sky'], [2, 'Some clouds'], [3, 'Overcast'], [48, 'Fog'], [57, 'Drizzle'], [67, 'Rain'], [77, 'Snow'], [82, 'Rain showers'], [86, 'Snow showers'], [99, 'Thunderstorm']];   // WMO codes, up to and including
const num = v => typeof v === 'number' && Number.isFinite(v) ? v : null;
const readers = {
  stations: j => STATIONS.map(([id, uuid, name]) => {
    const f = j.features.find(f => f.id === uuid); if (!f) return null;
    const p = f.properties;                               // HSD24 is the change in snow depth, not new snow
    return {id, name, z: Math.round(f.geometry.coordinates[2]), at: Date.parse(p.date), temp: num(p.LT), depth: num(p.HS), change: num(p.HSD24)};
  }).filter(Boolean),
  forecast: j => j.map(({elevation, hourly: h}) => ({z: elevation, hours: h.time.map((t, i) => ({t: t * 1000, temp: h.temperature_2m[i], sky: SKY.find(([c]) => h.weather_code[i] <= c)?.[1] ?? '', gust: h.wind_gusts_10m[i], snow: h.snowfall[i]}))})),
  bulletin: j => {
    const b = j.bulletins.find(b => b.regions.some(r => r.regionID === REGION));
    return {from: Date.parse(b.validTime.startTime), to: Date.parse(b.validTime.endTime), ratings: b.dangerRatings.filter(r => LEVEL[r.mainValue]).map(r => ({level: LEVEL[r.mainValue], word: r.mainValue.replace('_', ' '), above: r.elevation?.lowerBound, below: r.elevation?.upperBound, part: r.validTimePeriod}))};
  }
};
// What still counts at a given time. Old readings are dropped, not shown as if they were current.
const freshStations = (s, now) => (s || []).filter(x => now - x.at < 3 * 36e5 && x.temp !== null);
const validBulletin = (b, now) => b && b.ratings.length && now >= b.from && now < b.to ? b : null;
const topLevel = b => Math.max(...b.ratings.map(r => r.level));
function steps(hours, now) {                              // every third hour from now, with the snow that falls in between
  const h = hours.filter(x => x.t > now - 36e5), out = [];
  for (let i = 0; i < h.length; i += 3) out.push({...h[i], snow: h.slice(Math.max(0, i - 2), i + 1).reduce((a, x) => a + x.snow, 0)});
  return out;
}
if (typeof module !== 'undefined') module.exports = {readers, freshStations, validBulletin, topLevel, steps};
