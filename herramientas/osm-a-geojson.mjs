// Convierte una descarga de OpenStreetMap (Overpass, «out geom») en las capas del mapa base de la plataforma.
// Uso:  node herramientas/osm-a-geojson.mjs <descarga.json> [carpeta de salida = mapas/base]
// El mapa base no lleva límites administrativos (PL Mapas §3): aquí solo entran agua, vías, lugares y cerros.
// Nada se inventa ni se corrige: los nombres y las geometrías salen tal como están en OpenStreetMap.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const [, , entrada, salida = new URL('../mapas/base/', import.meta.url).pathname] = process.argv;
if (!entrada) { console.error('Falta el archivo de la descarga.'); process.exit(1); }
const osm = JSON.parse(readFileSync(entrada, 'utf8'));
const r5 = v => Math.round(v * 1e5) / 1e5; // 5 decimales: cerca de un metro
// Área pedida: la caja que contiene los municipios de Samaná (relación 407422 de OSM, DIVIPOLA 17662) y Norcasia (407427, DIVIPOLA 17495), con un margen.
const CAJA_PEDIDA = [-75.15, 5.30, -74.72, 5.77]; // [oeste, sur, este, norte]
const CONSULTA = '[out:json][timeout:180][bbox:5.30,-75.15,5.77,-74.72];(way["waterway"~"^(river|stream|canal)$"];way["natural"="water"];relation["natural"="water"];way["highway"]["highway"!~"^(footway|steps|service|construction|proposed|platform|corridor|elevator)$"];node["place"~"^(city|town|village|hamlet|isolated_dwelling|locality|suburb|neighbourhood)$"];node["natural"="peak"];);out geom;';
const pt = g => [r5(g.lon), r5(g.lat)];

// Simplificación de Douglas-Peucker: quita vértices que se apartan menos de la tolerancia (en grados; 0,00003° ≈ 3 m).
function simplificar(p, tol = 0.00003) {
  if (p.length < 3) return p;
  const d2 = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1]; const l = dx * dx + dy * dy; let t = l ? ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l : 0; t = Math.max(0, Math.min(1, t)); return (q[0] - a[0] - t * dx) ** 2 + (q[1] - a[1] - t * dy) ** 2; };
  const guarda = new Uint8Array(p.length); guarda[0] = guarda[p.length - 1] = 1; const pila = [[0, p.length - 1]];
  while (pila.length) { const [i, j] = pila.pop(); let m = -1, max = tol * tol; for (let k = i + 1; k < j; k++) { const d = d2(p[k], p[i], p[j]); if (d > max) { max = d; m = k; } } if (m > 0) { guarda[m] = 1; pila.push([i, m], [m, j]); } }
  return p.filter((_, i) => guarda[i]);
}
// Une tramos sueltos en anillos cerrados (los embalses y lagunas grandes vienen partidos en varios tramos).
function anillos(tramos) {
  const libres = tramos.map(t => [...t]); const out = [];
  const igual = (a, b) => a[0] === b[0] && a[1] === b[1];
  while (libres.length) {
    let a = libres.pop(); let cambio = true;
    while (!igual(a[0], a.at(-1)) && cambio) { cambio = false;
      for (let i = 0; i < libres.length; i++) { const b = libres[i];
        if (igual(a.at(-1), b[0])) a = a.concat(b.slice(1)); else if (igual(a.at(-1), b.at(-1))) a = a.concat([...b].reverse().slice(1));
        else if (igual(a[0], b.at(-1))) a = b.concat(a.slice(1)); else if (igual(a[0], b[0])) a = [...b].reverse().concat(a.slice(1)); else continue;
        libres.splice(i, 1); cambio = true; break; } }
    if (a.length >= 4 && igual(a[0], a.at(-1))) out.push(a);
  }
  return out;
}
const props = (t, extra = {}) => { const o = { ...extra }; if (t.name) o.nombre = t.name; return o; };
const capas = { agua: [], hidrografia: [], vias: [], lugares: [] };
const TIPO_VIA = { trunk: 'principal', primary: 'principal', secondary: 'secundaria', secondary_link: 'secundaria', tertiary: 'terciaria', unclassified: 'veredal', residential: 'calle', pedestrian: 'calle', track: 'carreteable', path: 'camino', bridleway: 'camino de herradura' };

for (const e of osm.elements) {
  const t = e.tags || {};
  if (e.type === 'node') {
    if (t.place) capas.lugares.push({ type: 'Feature', properties: props(t, { tipo: { town: 'cabecera o centro mayor', village: 'centro poblado', hamlet: 'caserío', locality: 'paraje', isolated_dwelling: 'vivienda aislada', suburb: 'barrio', neighbourhood: 'barrio' }[t.place] || t.place, osm: t.place }), geometry: { type: 'Point', coordinates: pt(e) } });
    else if (t.natural === 'peak') capas.lugares.push({ type: 'Feature', properties: props(t, { tipo: 'cerro', ...(t.ele ? { altura: t.ele } : {}) }), geometry: { type: 'Point', coordinates: pt(e) } });
  } else if (e.type === 'way' && e.geometry) {
    const linea = simplificar(e.geometry.map(pt));
    if (t.waterway) capas.hidrografia.push({ type: 'Feature', properties: props(t, { tipo: { river: 'río', stream: 'quebrada', canal: 'canal' }[t.waterway] }), geometry: { type: 'LineString', coordinates: linea } });
    else if (t.natural === 'water') { const cerrado = linea.length >= 4 && linea[0][0] === linea.at(-1)[0] && linea[0][1] === linea.at(-1)[1]; if (cerrado) capas.agua.push({ type: 'Feature', properties: props(t, { tipo: t.water || 'agua' }), geometry: { type: 'Polygon', coordinates: [linea] } }); }
    else if (t.highway) capas.vias.push({ type: 'Feature', properties: props(t, { tipo: TIPO_VIA[t.highway] || t.highway, osm: t.highway, ...(t.ref ? { ref: t.ref } : {}), ...(t.surface ? { superficie: t.surface } : {}), ...(t.bridge && t.bridge !== 'no' ? { puente: true } : {}) }), geometry: { type: 'LineString', coordinates: linea } });
  } else if (e.type === 'relation' && t.natural === 'water') {
    const ext = anillos(e.members.filter(m => m.type === 'way' && m.geometry && m.role !== 'inner').map(m => m.geometry.map(pt))).map(a => simplificar(a));
    if (ext.length) capas.agua.push({ type: 'Feature', properties: props(t, { tipo: t.water || 'agua' }), geometry: ext.length === 1 ? { type: 'Polygon', coordinates: [ext[0]] } : { type: 'MultiPolygon', coordinates: ext.map(a => [a]) } });
    else console.warn(`Sin anillo cerrado: relación ${e.id} ${t.name || ''}`);
  }
}

mkdirSync(salida, { recursive: true });
const todas = Object.values(capas).flat(); const xs = [], ys = [];
const recorre = c => (typeof c[0] === 'number' ? (xs.push(c[0]), ys.push(c[1])) : c.forEach(recorre));
todas.forEach(f => recorre(f.geometry.coordinates));
const indice = {
  fuente: 'OpenStreetMap (openstreetmap.org), por la interfaz Overpass',
  licencia: 'Open Database License (ODbL) 1.0. Atribución obligatoria: © colaboradores de OpenStreetMap. Si se publica una base de datos derivada, debe compartirse con la misma licencia.',
  estado: 'NO OFICIAL. Datos hechos por voluntarios: sirven de mapa base de trabajo. Se reemplazan por la cartografía del IGAC cuando esté disponible (PL Mapas).',
  datosAl: osm.osm3s?.timestamp_osm_base || null,
  sistema: 'EPSG:4326 (WGS 84), longitud y latitud en grados',
  // Encuadre de trabajo: el área que se pidió. Hay ríos y vías que siguen más allá; se cortan en el borde de la mesa.
  caja: CAJA_PEDIDA,
  extensionDeLosDatos: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)].map(r5),
  consulta: CONSULTA,
  contenido: 'Hidrografía, cuerpos de agua, vías y caminos, lugares con nombre y cerros. Sin límites administrativos.',
  capas: Object.entries(capas).map(([id, fs]) => ({ id, archivo: `${id}.geojson`, elementos: fs.length, conNombre: fs.filter(f => f.properties.nombre).length })),
};
for (const [id, fs] of Object.entries(capas)) writeFileSync(`${salida}/${id}.geojson`, JSON.stringify({ type: 'FeatureCollection', features: fs }));
writeFileSync(`${salida}/indice.json`, JSON.stringify(indice, null, 2) + '\n');
console.log(JSON.stringify(indice, null, 1));
