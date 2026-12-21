// Erzeugt die Einsatzgebiet-Karte (200 km um Raunheim) als Inline-SVG in index.html.
// Keine externen Kartendienste → keine Cookies, keine DSGVO-Einwilligung nötig.
// Ausführen: npm run map
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoCircle, geoConicConformal, geoPath, geoDistance } from 'd3-geo';

const require = createRequire(import.meta.url);
const world = require('world-atlas/countries-50m.json');

const CENTER = { name: 'Raunheim', lon: 8.4536, lat: 50.0097 };
const RADIUS_KM = 200;
const W = 800;
const H = 760;

const LOCAL_KM = 50; // innerer Kreis: Rhein-Main

// Rhein-Main: liegt maßstäblich dicht beieinander → Beschriftung mit Linie neben dem inneren Kreis.
// side = Seite des Labels, ly = Höhe des Labels relativ zu Raunheim
const LOCAL = [
  ['Frankfurt', 8.6821, 50.1109, 1, -62],
  ['Offenbach', 8.7761, 50.0956, 1, -34],
  ['Langen', 8.6686, 49.9899, 1, -6],
  ['Darmstadt', 8.6512, 49.8728, 1, 22],
  ['Wiesbaden', 8.2398, 50.0782, -1, -14],
  ['Mainz', 8.2473, 49.9929, -1, 16],
];

// Weitere Städte; dx/dy verschieben das Label, anchor = Textausrichtung, true = auf dem Handy ausblenden
const CITIES = [
  ['Limburg', 8.0628, 50.3836, -8, -8, 'end', true],
  ['Mannheim', 8.466, 49.4875, 9, 5, 'start'],
  ['Koblenz', 7.589, 50.3569, -9, 14, 'end'],
  ['Würzburg', 9.9534, 49.7913, 0, 27, 'middle'],
  ['Karlsruhe', 8.4037, 49.0069, 9, 5, 'start'],
  ['Stuttgart', 9.1829, 48.7758, 0, 27, 'middle'],
  ['Köln', 6.9603, 50.9375, 9, 5, 'start'],
  ['Düsseldorf', 6.7735, 51.2277, 9, 5, 'start'],
  ['Dortmund', 7.4653, 51.5136, 9, 5, 'start'],
  ['Kassel', 9.4797, 51.3127, -9, 5, 'end'],
  ['Nürnberg', 11.0767, 49.4521, -9, -8, 'end'],
  ['Saarbrücken', 6.9969, 49.2402, 9, 5, 'start'],
  ['Luxemburg', 6.1296, 49.6116, 9, 5, 'start', true],
  ['Straßburg', 7.7521, 48.5734, 9, 14, 'start', true],
];

const center = [CENTER.lon, CENTER.lat];
const circleOf = (r) => geoCircle().center(center).radius((r / 6371) * (180 / Math.PI)).precision(1)();
const circle = circleOf(RADIUS_KM);

const projection = geoConicConformal()
  .parallels([48, 52])
  .rotate([-CENTER.lon, 0])
  .fitExtent([[40, 40], [W - 40, H - 40]], circle)
  .clipExtent([[0, 0], [W, H]]);
const path = geoPath(projection).digits(1);

const countries = feature(world, world.objects.countries).features;
const GERMANY = '276';
const km = (lon, lat) => Math.round(geoDistance(center, [lon, lat]) * 6371);

let svg = `<svg viewBox="0 0 ${W} ${H}" class="map h-auto w-full" role="img" aria-labelledby="map-title map-desc">
  <title id="map-title">Einsatzgebiet: ${RADIUS_KM} km um ${CENTER.name}</title>
  <desc id="map-desc">Karte mit einem Umkreis von ${RADIUS_KM} Kilometern um ${CENTER.name}. Der innere Kreis zeigt das Rhein-Main-Gebiet (${LOCAL_KM} km). Enthalten sind u. a. ${[...LOCAL, ...CITIES].map((c) => c[0]).join(', ')}.</desc>
  <rect width="${W}" height="${H}" fill="#f8fafc"/>
  <g fill="#f1f5f9" stroke="#fff" stroke-width="1.5">`;
for (const f of countries) {
  const d = path(f);
  if (d && f.id !== GERMANY) svg += `<path d="${d}"/>`;
}
svg += `</g>
  <path d="${path(countries.find((f) => f.id === GERMANY))}" fill="#e2e8f0" stroke="#fff" stroke-width="1.5"/>
  <path d="${path(circle)}" fill="#f97316" fill-opacity="0.06" stroke="#f97316" stroke-width="2" stroke-dasharray="6 6"/>
  <path d="${path(circleOf(LOCAL_KM))}" fill="#f97316" fill-opacity="0.16" stroke="#ea580c" stroke-width="2"/>
  <g>`;
// Schriftgrößen und Kontur der Labels: .map in src/style.css
const [cx, cy] = projection(center);
const n = (v) => v.toFixed(1);
const topOf = (r) => projection([CENTER.lon, CENTER.lat + r / 111.2])[1];
const label = (name, lon, lat, x, y, anchor, cls = '') =>
  `<text${cls && ` class="${cls}"`} x="${n(x)}" y="${n(y)}" text-anchor="${anchor}">${name}<tspan class="map-km"> ${km(lon, lat)} km</tspan></text>`;
for (const [name, lon, lat, dx, dy, anchor, minor] of CITIES) {
  const [x, y] = projection([lon, lat]);
  svg += `<circle${minor ? ' class="map-minor"' : ''} cx="${n(x)}" cy="${n(y)}" r="3.5" fill="#0f172a"/>`;
  svg += label(name, lon, lat, x + dx, y + dy, anchor, minor ? 'map-minor' : '');
}
const edge = cy - topOf(LOCAL_KM) + 10; // Labels beginnen knapp außerhalb des inneren Kreises
for (const [name, lon, lat, side, ly] of LOCAL) {
  const [x, y] = projection([lon, lat]);
  svg += `<path d="M${n(x)},${n(y)}L${n(cx + side * edge)},${n(cy + ly)}" stroke="#0f172a" stroke-width="1" stroke-opacity="0.55"/>`;
  svg += `<circle cx="${n(x)}" cy="${n(y)}" r="4" fill="#0f172a"/>`;
  svg += label(name, lon, lat, cx + side * (edge + 5), cy + ly + 5, side > 0 ? 'start' : 'end', 'map-local');
}
svg += `</g>
  <circle cx="${n(cx)}" cy="${n(cy)}" r="14" fill="#f97316" fill-opacity="0.35"/>
  <circle cx="${n(cx)}" cy="${n(cy)}" r="7" fill="#f97316" stroke="#fff" stroke-width="1.5"/>
  <text class="map-home" x="${n(cx - 6)}" y="${n(cy + 58)}" text-anchor="middle">${CENTER.name}</text>
  <text class="map-ring" x="${n(cx + 30)}" y="${n(topOf(LOCAL_KM) - 9)}" text-anchor="middle">Rhein-Main · ${LOCAL_KM} km</text>
  <text class="map-ring" x="${n(cx)}" y="${n(topOf(RADIUS_KM) - 12)}" text-anchor="middle">${RADIUS_KM} km</text>
</svg>`;

const file = new URL('../index.html', import.meta.url);
const html = readFileSync(file, 'utf8');
const re = /(<!-- MAP:START -->)[\s\S]*?(<!-- MAP:END -->)/;
if (!re.test(html)) throw new Error('MAP-Marker in index.html nicht gefunden');
writeFileSync(file, html.replace(re, `$1\n${svg}\n$2`));
console.log(`Karte geschrieben (${(svg.length / 1024).toFixed(1)} KB)`);
