// Mesa de capas en SVG. Mapa base de EJEMPLO sin límites administrativos.
// La norma se dibuja con línea técnica; lo vivido con trazo de mano. Igual grosor: ninguna voz es el fondo de la otra.
import { esc, lecturaDe, formaLectura } from './ui.js';
import { trazosDe, transformacion } from './geo.js';

export const ANCHO = 800, ALTO = 560, COL = 100, FIL = 80;
export const LETRAS = 'ABCDEFGH';
export const celdaDe = (x, y) => `${LETRAS[Math.max(0, Math.min(7, Math.floor(x / COL)))]}${Math.max(1, Math.min(7, Math.floor(y / FIL) + 1))}`;
export const centroCelda = c => [LETRAS.indexOf(c[0]) * COL + COL / 2, (Number(c.slice(1)) - 1) * FIL + FIL / 2];
const COLOR_GRUPO = { G1: 'var(--g1)', G2: 'var(--g2)', G3: 'var(--g3)', G4: 'var(--g4)', IND: 'var(--ind)' };
export const colorGrupo = g => COLOR_GRUPO[g] || (g?.startsWith('E') ? 'var(--ind)' : 'var(--vivida)');

const pts = p => p.map(q => q.join(',')).join(' ');

function defs() {
  return `<defs>
    <filter id="mano" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
    <filter id="difusa" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
    <pattern id="rayado-norma" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="var(--norma)" stroke-width="1.2" opacity=".55"/></pattern>
    <pattern id="trama-sensible" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="2" fill="var(--d-politica)" opacity=".5"/><circle cx="10" cy="10" r="2" fill="var(--d-politica)" opacity=".5"/></pattern>
    <pattern id="papel" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".5" fill="#c4c5bf" opacity=".35"/></pattern>
  </defs>`;
}

function base() {
  // Geografía inventada, solo para ensayar la mesa.
  return `<g class="base" aria-label="Mapa base de ejemplo">
    <rect width="${ANCHO}" height="${ALTO}" fill="#fbfbf9"/><rect width="${ANCHO}" height="${ALTO}" fill="url(#papel)"/>
    <g fill="none" stroke="#e4e4df" stroke-width="1">
      <path d="M40 120 C140 60 260 90 300 150 S220 260 120 240 S10 180 40 120Z"/><path d="M70 130 C150 95 240 115 265 155 S200 225 125 215 S45 175 70 130Z"/>
      <path d="M560 380 C640 330 760 360 770 430 S700 530 610 510 S500 430 560 380Z"/><path d="M590 400 C650 370 730 390 735 435 S690 495 625 485 S560 435 590 400Z"/>
      <path d="M480 60 C560 30 680 50 700 110 S620 190 540 170 S440 100 480 60Z"/>
    </g>
    <path d="M0 210 C90 230 140 300 230 300 S360 250 430 310 S560 420 640 400 S760 330 800 350" fill="none" stroke="#9db4c6" stroke-width="7" stroke-linecap="round"/>
    <path d="M230 300 C250 360 230 420 270 470 S330 540 360 560" fill="none" stroke="#9db4c6" stroke-width="4"/>
    <path d="M640 400 C680 450 690 500 720 560" fill="none" stroke="#9db4c6" stroke-width="4"/>
    <ellipse cx="560" cy="300" rx="70" ry="38" fill="#e3ebf1" stroke="#9db4c6" stroke-width="2"/>
    <ellipse cx="150" cy="450" rx="26" ry="18" fill="#e3ebf1" stroke="#9db4c6" stroke-width="2"/>
    <g fill="none" stroke="#a3a49e" stroke-width="3.2"><path d="M0 70 C120 80 200 150 250 260 S420 230 600 210 S740 160 800 150"/><path d="M250 260 C300 350 420 380 470 470 S600 520 800 500" stroke-dasharray="8 6"/></g>
    <g font-family="var(--sans)" font-size="11" fill="#686d75">
      ${[[250, 260, 'Centro poblado de ejemplo 1'], [600, 210, 'Centro poblado de ejemplo 2'], [90, 70, 'Centro poblado de ejemplo 3'], [470, 470, 'Centro poblado de ejemplo 4']].map(([x, y, t]) => `<rect x="${x - 5}" y="${y - 5}" width="10" height="10" fill="#686d75"/><text x="${x + 9}" y="${y - 8}">${t}</text>`).join('')}
      <text x="530" y="304" font-style="italic">Embalse (ejemplo)</text><text x="122" y="482" font-style="italic">Laguna (ejemplo)</text><text x="20" y="200" font-style="italic">Río (ejemplo)</text>
    </g>
  </g>`;
}

function rejilla() {
  let s = '<g class="rejilla" font-family="var(--sans)" font-size="11" font-weight="700" fill="var(--rejilla, #5f646c)">';
  for (let i = 1; i < 8; i++) s += `<line x1="${i * COL}" y1="0" x2="${i * COL}" y2="${ALTO}" stroke="#dcdcd6" stroke-width=".8" stroke-dasharray="2 4"/>`;
  for (let j = 1; j < 7; j++) s += `<line x1="0" y1="${j * FIL}" x2="${ANCHO}" y2="${j * FIL}" stroke="#dcdcd6" stroke-width=".8" stroke-dasharray="2 4"/>`;
  for (let i = 0; i < 8; i++) s += `<text x="${i * COL + 6}" y="13">${LETRAS[i]}</text>`;
  for (let j = 0; j < 7; j++) s += `<text x="4" y="${j * FIL + 28}">${j + 1}</text>`;
  // marcas de registro para ubicar la foto de la lámina
  for (const [x, y] of [[12, 12], [ANCHO - 12, 12], [12, ALTO - 12], [ANCHO - 12, ALTO - 12]]) s += `<g stroke="#14161a" stroke-width="1.4"><circle cx="${x}" cy="${y}" r="6" fill="none"/><line x1="${x - 9}" y1="${y}" x2="${x + 9}" y2="${y}"/><line x1="${x}" y1="${y - 9}" x2="${x}" y2="${y + 9}"/></g>`;
  return s + '</g>';
}

function normativo(n, op, sinRotulo = false) {
  const g = n.geometria; if (!g?.puntos?.length) return '';
  // Lo que no se ha comparado con el archivo oficial lo dice en el mismo mapa (RF-03).
  const lbl = sinRotulo ? '' : `<text x="${g.puntos[0][0] + 8}" y="${g.puntos[0][1] + 18}" font-family="var(--sans)" font-size="11" font-weight="700" fill="var(--norma)" style="letter-spacing:.04em">${esc(n.id)}${n.ejemplo ? ' · EJEMPLO' : n.verificado ? '' : ' · POR VERIFICAR'}</text>`;
  let forma;
  if (g.tipo === 'punto') { const [x, y] = g.puntos[0]; forma = `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#fff" stroke="var(--norma)" stroke-width="3"/><path d="M${x - 11} ${y}h22M${x} ${y - 11}v22" stroke="var(--norma)" stroke-width="1.4"/>`; }
  else if (g.tipo === 'area') forma = `<polygon points="${pts(g.puntos)}" fill="url(#rayado-norma)" stroke="var(--norma)" stroke-width="3" stroke-linejoin="miter"/>`;
  else forma = `<polyline points="${pts(g.puntos)}" fill="none" stroke="var(--norma)" stroke-width="3"/><polyline points="${pts(g.puntos)}" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="10 6"/>`;
  return `<g class="el-norma" data-norma="${esc(n.id)}" opacity="${op}" style="cursor:pointer" tabindex="0" role="button" aria-label="Elemento normativo ${esc(n.id)}: ${esc(n.nombre || '')}">${forma}${lbl}</g>`;
}

function vivida(m, op, resaltar) {
  const g = m.geometria; const color = colorGrupo(m.grupo);
  if (!g) return '';
  if (g.tipo === 'difusa' || m.categoria === 10) {
    const [x, y] = g.celda && /^[A-H][1-7]$/.test(g.celda) ? centroCelda(g.celda) : (g.puntos?.[0] || [400, 280]);
    return `<g data-marca="${esc(m.id)}" opacity="${op}" style="cursor:pointer"><ellipse cx="${x}" cy="${y}" rx="70" ry="52" fill="url(#trama-sensible)" filter="url(#difusa)"/><text x="${x}" y="${y}" text-anchor="middle" font-family="var(--mano)" font-size="13" fill="var(--d-politica)">zona difusa</text></g>`;
  }
  if (!g.puntos?.length) return '';
  const ancho = m.tipoMarca === 'frontera' ? 5.5 : 3;
  const sel = resaltar ? ' stroke-dasharray="none"' : '';
  let forma;
  if (g.tipo === 'punto') { const [x, y] = g.puntos[0]; forma = `<circle cx="${x}" cy="${y}" r="9" fill="${color}" fill-opacity=".18" stroke="${color}" stroke-width="3" filter="url(#mano)"/>`; }
  else if (g.tipo === 'area') forma = `<polygon points="${pts(g.puntos)}" fill="${color}" fill-opacity="${m.tipoMarca === 'frontera' ? .07 : .16}" stroke="${color}" stroke-width="${ancho}" stroke-linejoin="round" filter="url(#mano)"${sel}/>`;
  else forma = `<polyline points="${pts(g.puntos)}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round" filter="url(#mano)"/>`;
  const [lx, ly] = g.puntos[0];
  return `<g class="el-vivido${resaltar ? ' resaltado' : ''}" data-marca="${esc(m.id)}" opacity="${op}" style="cursor:pointer" tabindex="0" role="button" aria-label="Marca ${esc(m.id)} del grupo ${esc(m.grupo)}">${forma}<text x="${lx + 10}" y="${ly - 8}" font-family="var(--mano)" font-size="14" fill="${color}" font-weight="700">${esc(m.grupo)}${m.tipoMarca === 'frontera' ? ' · frontera' : ''}</text></g>`;
}

function quiebre(f) {
  if (!f.zona) return '';
  let c;
  if (f.zona.tipo === 'celda' && /^[A-H][1-7]$/.test(f.zona.valor)) c = centroCelda(f.zona.valor);
  else return '';
  const l = lecturaDe(f.lectura);
  return `<g data-ficha="${esc(f.id)}" style="cursor:pointer" transform="translate(${c[0] - 15},${c[1] - 15}) scale(1.5)"><circle cx="10" cy="10" r="11" fill="#fff" opacity=".9"/>${formaLectura(l.forma, 'var(--tinta)')}</g>`;
}

// ---------- mapa base real (mapas/base/, docs/15-fuentes-de-mapas.md) ----------
// Agua, ríos, vías y lugares descargados de una fuente con procedencia. Sin límites administrativos (PL Mapas §3).
let baseDescargada = null; const memoBase = new Map();
export function fijarBase(b) { baseDescargada = b || null; memoBase.clear(); }
export const indiceBase = () => baseDescargada?.indice || null;
export const lugaresBase = () => baseDescargada?.capas.lugares || [];
// Límites descargados (mapas/oficiales/): la geometría vive en el archivo; el registro solo guarda la referencia.
let oficiales = { indice: null, porRef: new Map() };
export function fijarOficiales(o) { oficiales = o || { indice: null, porRef: new Map() }; }
export const indiceOficiales = () => oficiales.indice;
const geometriaDe = n => n.geoOficial?.geometry || (n.geoOficial?.ref ? oficiales.porRef.get(n.geoOficial.ref) : null) || null;
const ESTILO_VIA = { principal: ['#7d7f79', 2.6, ''], secundaria: ['#8a8c86', 2, ''], terciaria: ['#96988f', 1.5, ''], veredal: ['#a3a49e', 1.1, ''], calle: ['#b3b4ae', .8, ''], carreteable: ['#a3a49e', 1.1, '5 3'], camino: ['#8a7f6a', .9, '2 3'], 'camino de herradura': ['#8a7f6a', .9, '1 3'] };
// Distancia en metros entre dos puntos en grados (para la escala gráfica). Válida para áreas pequeñas.
const metros = (a, b) => { const R = 6371008.8, r = Math.PI / 180; const x = (b[0] - a[0]) * r * Math.cos(((a[1] + b[1]) / 2) * r), y = (b[1] - a[1]) * r; return Math.hypot(x, y) * R; };

function baseReal(T, caja, zoom = 1, ver = {}) {
  const papel = `<rect width="${ANCHO}" height="${ALTO}" fill="#fbfbf9"/><rect width="${ANCHO}" height="${ALTO}" fill="url(#papel)"/>`;
  if (!baseDescargada) return `<g class="base" aria-label="Plano de las geometrías oficiales">${papel}</g>`;
  const k = `${caja.join(',')}|${zoom}|${JSON.stringify(ver)}`;
  if (memoBase.has(k)) return memoBase.get(k);
  const c = baseDescargada.capas, m = 0.02; // margen en grados para no cortar lo que cruza el borde
  const cerca = cs => cs.some(([x, y]) => x >= caja[0] - m && x <= caja[2] + m && y >= caja[1] - m && y <= caja[3] + m);
  const d = (cs, cerrar) => cs.map((p, n) => `${n ? 'L' : 'M'}${T.aPlano(p).join(' ')}`).join('') + (cerrar ? 'Z' : '');
  const f = px => (px / zoom).toFixed(2); // las letras conservan su tamaño en pantalla al acercar
  let out = `<g class="base mapa-base" aria-label="Mapa base">${papel}`;
  if (ver.agua !== false) out += `<g fill="#dbe7f0" stroke="#8fb0c9" stroke-width="1">${c.agua.map(a => (a.geometry.type === 'Polygon' ? [a.geometry.coordinates] : a.geometry.coordinates).filter(p => cerca(p[0])).map(p => `<path d="${d(p[0], true)}">${a.properties.nombre ? `<title>${esc(a.properties.nombre)}</title>` : ''}</path>`).join('')).join('')}</g>`;
  if (ver.rios !== false) out += `<g fill="none" stroke="#8fb0c9" stroke-linecap="round">${c.hidrografia.filter(h => (zoom >= 2 || h.properties.tipo !== 'quebrada' || h.properties.nombre) && cerca(h.geometry.coordinates)).map(h => `<path d="${d(h.geometry.coordinates)}" stroke-width="${h.properties.tipo === 'río' ? 2.2 : .9}">${h.properties.nombre ? `<title>${esc(h.properties.nombre)}</title>` : ''}</path>`).join('')}</g>`;
  if (ver.vias !== false) out += `<g fill="none" stroke-linecap="round">${c.vias.filter(v => (zoom >= 2 || !['calle'].includes(v.properties.tipo)) && cerca(v.geometry.coordinates)).map(v => { const [col, w, dash] = ESTILO_VIA[v.properties.tipo] || ['#a3a49e', 1, '']; return `<path d="${d(v.geometry.coordinates)}" stroke="${col}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}>${v.properties.nombre ? `<title>${esc(v.properties.nombre)}</title>` : ''}</path>`; }).join('')}</g>`;
  if (ver.rios !== false) { // un rótulo por río, en su tramo más largo
    const mayor = {}; for (const h of c.hidrografia) { const n = h.properties.nombre; if (!n || (h.properties.tipo !== 'río' && zoom < 4) || !cerca(h.geometry.coordinates)) continue; if (!mayor[n] || h.geometry.coordinates.length > mayor[n].length) mayor[n] = h.geometry.coordinates; }
    out += `<g font-family="var(--sans)" font-style="italic" font-size="${f(9.5)}" fill="#4f7391">${Object.entries(mayor).map(([n, cs]) => { const [x, y] = T.aPlano(cs[cs.length >> 1]); return `<text x="${x}" y="${y}" dx="${f(4)}" dy="${f(-3)}">${esc(n)}</text>`; }).join('')}</g>`;
  }
  if (ver.lugares !== false) {
    const nivel = t => (['cabecera o centro mayor', 'centro poblado'].includes(t) ? 1 : t === 'caserío' ? 2 : 4);
    out += `<g font-family="var(--sans)" fill="#3b3f46">${c.lugares.filter(l => nivel(l.properties.tipo) <= zoom && cerca([l.geometry.coordinates])).map(l => { const [x, y] = T.aPlano(l.geometry.coordinates); const n = nivel(l.properties.tipo), r = n === 1 ? 4 : 2;
      return `${l.properties.tipo === 'cerro' ? `<path d="M${x - r / zoom * 2} ${y + r / zoom}L${x} ${y - r / zoom * 2}L${x + r / zoom * 2} ${y + r / zoom}Z" fill="none" stroke="#6b6558" stroke-width="1"/>` : `<rect x="${x - r / zoom}" y="${y - r / zoom}" width="${2 * r / zoom}" height="${2 * r / zoom}" fill="${n === 1 ? '#3b3f46' : '#8a8c86'}"/>`}<text x="${x}" y="${y}" dx="${f(6)}" dy="${f(3)}" font-size="${f(n === 1 ? 11.5 : 8.5)}" font-weight="${n === 1 ? 700 : 400}" stroke="#fbfbf9" stroke-width="${f(2.4)}" paint-order="stroke">${esc(l.properties.nombre || '')}</text>`; }).join('')}</g>`;
  }
  out += '</g>'; memoBase.set(k, out); return out;
}
// Escala gráfica real: el tramo redondo que mejor cabe en unos 110 puntos del plano.
function escalaGrafica(T, caja, zoom) {
  const y = (caja[1] + caja[3]) / 2; const mPorGrado = metros([caja[0], y], [caja[0] + 1, y]); const mPorPunto = mPorGrado / T.escala / zoom;
  const tramo = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000].filter(v => v / mPorPunto <= 130).pop() || 50;
  return { ancho: tramo / mPorPunto, texto: tramo >= 1000 ? `${tramo / 1000} km` : `${tramo} m` };
}

// opciones: { normativos, marcas, fichas, capas: {base, rejilla, norma: {N1..}, vividas: bool}, opNorma, opVivida, resaltar, dibujo, real: {crs, caja}, vista: {zoom, cx, cy}, verBase: {agua, rios, vias, lugares} }
// Con «real» la mesa se arma sobre las geometrías oficiales: lo de EJEMPLO no se dibuja ahí, y lo real no se dibuja en el plano de EJEMPLO.
let planoVigente = null;
export function fijarPlano(p) { planoVigente = p || null; }
export function mapaSVG(opciones = {}) {
  const o = { ...opciones, real: opciones.real === false ? null : opciones.real || planoVigente };
  const capasN = o.capas?.norma || {};
  const opN = o.opNorma ?? 1, opV = o.opVivida ?? 1;
  const T = o.real ? transformacion(o.real.caja) : null;
  // Acercamiento: se mueve la ventana (viewBox), no los datos. Los toques siguen dando la coordenada correcta.
  const zoom = Math.max(1, o.vista?.zoom || 1), vw = ANCHO / zoom, vh = ALTO / zoom;
  const vx = Math.min(ANCHO - vw, Math.max(0, (o.vista?.cx ?? ANCHO / 2) - vw / 2)), vy = Math.min(ALTO - vh, Math.max(0, (o.vista?.cy ?? ALTO / 2) - vh / 2));
  const conBase = T && baseDescargada; const ind = baseDescargada?.indice;
  const eg = conBase ? escalaGrafica(T, o.real.caja, zoom) : null;
  const delPlano = x => (x?.plano === 'oficial') === !!T;
  const normas = (o.normativos || []).filter(n => capasN[n.submapa]).map(n => {
    if (!T) return normativo(n, opN);
    const g = geometriaDe(n);
    return g ? trazosDe(g).map((t, i) => normativo({ ...n, geometria: { tipo: t.tipo, puntos: t.puntos.map(T.aPlano) } }, opN, i > 0)).join('') : '';
  }).join('');
  const vividas = o.capas?.vividas === false ? '' : (o.marcas || []).filter(m => m.geometria && delPlano(m.geometria))
    .map(m => vivida(T && m.geometria.real ? { ...m, geometria: { ...m.geometria, puntos: m.geometria.real.map(T.aPlano) } } : m, opV, o.resaltar === m.id)).join('');
  const quiebres = (o.fichas || []).filter(delPlano).map(quiebre).join('');
  const dib = o.dibujo?.length ? `<polyline points="${pts(o.dibujo)}" fill="none" stroke="var(--tinta)" stroke-width="3" stroke-dasharray="6 4"/>${o.dibujo.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="var(--tinta)"/>`).join('')}` : '';
  return `<svg viewBox="${vx} ${vy} ${vw} ${vh}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Mesa de capas">${defs()}${o.capas?.base === false ? '' : T ? baseReal(T, o.real.caja, zoom, o.verBase || {}) : base()}${o.capas?.rejilla === false ? '' : rejilla()}
    <g class="capa-vivida">${vividas}</g><g class="capa-norma">${normas}</g><g class="capa-quiebres">${quiebres}</g><g class="dibujo">${dib}</g>
    <g transform="translate(${vx},${vy}) scale(${1 / zoom})">
      <text x="${ANCHO - 10}" y="${ALTO - 8}" text-anchor="end" font-family="var(--sans)" font-size="10" font-weight="700" fill="#464b78" stroke="#fbfbf9" stroke-width="3" paint-order="stroke">${conBase ? `Mapa base: © colaboradores de OpenStreetMap (ODbL) · no oficial · datos al ${esc((ind.datosAl || '').slice(0, 10))}` : T ? `PLANO DE LAS GEOMETRÍAS OFICIALES · ${esc(o.real.crs || 'sistema sin declarar')} · falta el mapa base` : 'MAPA BASE DE EJEMPLO — no representa el territorio'}</text>
      <g transform="translate(${ANCHO - (eg ? eg.ancho : 100) - 20},${ALTO - 52})" font-family="var(--sans)" font-size="9" fill="#3b3f46">${eg ? `<rect width="${eg.ancho}" height="5" fill="#fbfbf9" stroke="#3b3f46"/><rect width="${eg.ancho / 2}" height="5" fill="#3b3f46"/><text y="16" stroke="#fbfbf9" stroke-width="2.5" paint-order="stroke">${eg.texto}</text>` : '<rect width="100" height="5" fill="none" stroke="#3b3f46"/><rect width="50" height="5" fill="#3b3f46"/><text y="16">escala gráfica por fijar</text>'}</g>
      <g transform="translate(${ANCHO - 30},40)" font-family="var(--sans)" font-size="12" font-weight="700" fill="#14161a"><path d="M0 -18 L7 6 L0 0 L-7 6Z"/><text x="-4" y="20">N</text></g>
    </g>
  </svg>`;
}

export function puntoSVG(svg, ev) {
  const p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
  const q = p.matrixTransform(svg.getScreenCTM().inverse());
  return [Math.round(q.x), Math.round(q.y)];
}
