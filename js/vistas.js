// Vistas de consulta y lectura compartidas (PL Plataforma §5). Todas usan los filtros compartidos de ctx.filtros.
import { CATEGORIAS, LECTURAS, SIN_LECTURA, LOCALIDADES, SUBMAPAS, LINEA_TIEMPO, DISCREPANCIAS, SERVICIOS, MEDIOS, DIM_CARTO,
  DIM_PROTOTIPO, HIPOTESIS, ESTADOS_VARIABLE, TIPOS_MARCA, POSICIONES, CAPAS_GIGA, MAPAS_TESIS, PROCEDENCIA_MAPAS_TESIS, NIVELES_MAPA } from './fuentes.js';
import { ctx, esc, $, $$, toast, intentar, actor, lectura, lecturaDe, locEtq, loc, cat, catEtq, tonoCat, ejemplo, firma, fecha,
  nReg, tituloVista, dialogo, opcion, grupoOpciones, descargar, aCSV, esEquipo, modoAnalisis, formaLectura, rolDe } from './ui.js';
import { mapaSVG, puntoSVG, celdaDe, colorGrupo, indiceBase, lugaresBase, indiceOficiales, ANCHO, ALTO } from './mapa.js';
import { transformacion } from './geo.js';
import { sesionActiva, miniMatriz } from './taller.js';
import { huella } from './store.js';

const S = () => ctx.store;
const A = () => ({ actor: actor() });
const rerender = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
// El estado de una variable se dice en llano fuera del modo análisis (regla 8).
const ESTADO_LLANO = { nombrada: 'Tiene nombre', respaldada: 'Apareció más de una vez', triangulada: 'Lo sostienen varias fuentes', 'en disputa': 'Hay quien dice otra cosa', validada: 'Confirmada por el grupo', retirada: 'Se retiró' };
const estadoLlano = e => (modoAnalisis() ? e : ESTADO_LLANO[e] || e);

// ---------- filtros compartidos ----------
export function barraFiltros(campos = ['localidad', 'categoria', 'lectura']) {
  const f = ctx.filtros;
  const sel = (id, nombre, ops) => `<label>${nombre}<select data-filtro="${id}"><option value="">Todas</option>${ops.map(([v, t]) => `<option value="${esc(v)}" ${String(f[id] || '') === String(v) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
  const ops = {
    localidad: () => sel('localidad', 'Localidad', LOCALIDADES.map(l => [l.id, `${l.simbolo} ${l.nombre}`])),
    categoria: () => sel('categoria', 'Categoría', CATEGORIAS.map(c => [c.n, `${c.n}. ${c.nombre}`])),
    lectura: () => sel('lectura', 'Lectura', [...LECTURAS, SIN_LECTURA].map(l => [l.id, modoAnalisis() ? l.id : l.llano])),
    dimension: () => sel('dimension', 'Dimensión del prototipo', DIM_PROTOTIPO.map(d => [d.id, d.nombre])),
    posicion: () => sel('posicion', 'Posición de participantes', POSICIONES.slice(0, 3).map(p => [p.id, p.nombre])),
  };
  const activos = Object.entries(f).filter(([, v]) => v).length;
  return `<div class="barra-filtros no-imprimir" data-filtros>
    <b class="titulo-filtros">Filtros compartidos${activos ? ` (${activos})` : ''}:</b>${campos.map(c => ops[c]()).join('')}${activos ? '<button class="btn chico" data-limpiar>Quitar filtros</button>' : ''}</div>`;
}
export function montarFiltros(el) {
  $$('[data-filtro]', el).forEach(s => s.onchange = () => { ctx.filtros[s.dataset.filtro] = s.value; rerender(); });
  $('[data-limpiar]', el)?.addEventListener('click', () => { ctx.filtros = {}; rerender(); });
}
const pasaMarca = m => {
  const f = ctx.filtros; const s = S().estado.sesion[m.sesion];
  return (!f.localidad || s?.localidad === f.localidad) && (!f.categoria || Number(m.categoria) === Number(f.categoria));
};

// ---------- tablero general ----------
export function vistaInicio() {
  const st = S(); const e = st.estado;
  const fichas = st.lista('ficha', ctx.rol).filter(f => st.matriz(ctx.filtros, ctx.rol).some(r => Object.values(r.celdas).flat().includes(f)));
  const ses = Object.values(e.sesion).filter(s => !ctx.filtros.localidad || s.localidad === ctx.filtros.localidad);
  const vars = Object.values(e.variable);
  const estados = Object.fromEntries(ESTADOS_VARIABLE.map(x => [x, 0])); vars.forEach(v => estados[st.estadoVariable(v).estado]++);
  const hip = st.hipotesisEstado();
  const decl = st.declaraciones();
  const ind = st.indicadores();
  const alertas = esEquipo() ? st.alertas() : [];
  const ultima = localStorage.getItem(`fv1:visita:${ctx.rol}:${ctx.codigo}`);
  const cambios = ultima ? st.eventos.filter(ev => ev.ts > ultima && ev.tipo && st.puedeVer(ctx.rol, ev.tipo, ev.despues)).length : 0;
  const barras = (obj, max, colorFn, href) => Object.entries(obj).map(([k, v]) => `<a href="${href}" style="display:grid;grid-template-columns:150px 1fr 40px;gap:.5rem;align-items:center;text-decoration:none;color:inherit;margin:.25rem 0"><span style="font-size:.85rem">${k}</span><span style="background:var(--papel-2);height:16px;border-radius:3px"><span style="display:block;height:100%;width:${max ? (v / max) * 100 : 0}%;background:${colorFn(k)};border-radius:3px"></span></span><b>${v}</b></a>`).join('');
  const porLectura = Object.fromEntries([...LECTURAS, SIN_LECTURA].map(l => [l.id, fichas.filter(f => f.lectura === l.id).length]));
  return {
    html: `${tituloVista('¿Cómo va la investigación con Fronteras V1?', 'Resumen en una pantalla. Cada cifra abre la vista que la detalla y dice cuántos registros la sostienen.')}
      ${barraFiltros(['localidad'])}
      ${cambios ? `<a class="aviso" href="#/historia" style="display:block;text-decoration:none;color:inherit">🔔 <b>${cambios} cambios</b> desde su última visita (${fecha(ultima)}). Ver qué cambió →</a>` : ''}
      <div class="rejilla">
        <a class="tarjeta" href="#/taller" style="text-decoration:none;color:inherit"><h3>Sesiones por localidad</h3>${LOCALIDADES.map(l => { const n = ses.filter(s => s.localidad === l.id).length; return `<div class="renglon"><span>${l.simbolo} ${l.nombre}</span><b>${n}</b></div>`; }).join('')}${nReg(ses.length)}</a>
        <a class="tarjeta" href="#/matriz" style="text-decoration:none;color:inherit"><h3>${modoAnalisis() ? 'Quiebres por lectura' : 'Lo que se encontró'}</h3>${[...LECTURAS, SIN_LECTURA].map(l => `<div class="renglon">${lectura(l.id)}<b>${porLectura[l.id]}</b></div>`).join('')}${nReg(fichas.length)}</a>
        <a class="tarjeta" href="#/variables" style="text-decoration:none;color:inherit"><h3>Variables por estado <span class="etq emergente">emergente</span></h3>${ESTADOS_VARIABLE.map(x => `<div class="renglon"><span>${estadoLlano(x)}${['validada'].includes(x) ? ' <span class="etq v2">V2</span>' : ''}</span><b>${estados[x]}</b></div>`).join('')}${nReg(vars.length)}</a>
        ${esEquipo() ? `<a class="tarjeta" href="#/marco" style="text-decoration:none;color:inherit"><h3>Hipótesis de diseño</h3>${['abierta', 'sostenida', 'refutada', 'modificada'].map(x => `<div class="renglon"><span>${x}</span><b>${hip.filter(h => h.estado === x).length}</b></div>`).join('')}${nReg(8)}</a>
        <a class="tarjeta" href="#/marco" style="text-decoration:none;color:inherit"><h3>Indicadores del marco lógico</h3>${ind.map(i => `<div class="renglon"><span><small class="suave">${esc(i.id)}</small> ${esc(i.nombre)}</span><b style="white-space:nowrap">${i.valor == null ? '—' : esc(i.valor)}</b></div>`).join('')}<span class="n-reg">Los 12 de la planeación (IM-10 en dos). Contados desde los registros; ninguno se digita.</span></a>
        <a class="tarjeta" href="#/entrevistas" style="text-decoration:none;color:inherit"><h3>Posiciones declaradas por sesión</h3>${LOCALIDADES.map(l => { const ds = decl.filter(d => d.localidad === l.id); return `<div style="margin:.2rem 0"><span>${l.simbolo} ${l.nombre}</span> <span class="suave">${POSICIONES.slice(0, 3).map(p => `${p.nombre.slice(0, 4)}. ${ds.filter(x => x.posicion === p.id).length}`).join(' · ')}</span></div>`; }).join('')}${nReg(decl.length)}</a>` : ''}
      </div>
      ${alertas.length ? `<h2 style="margin-top:1.5rem">Alertas</h2><div class="rejilla">${alertas.map(a => `<div class="tarjeta firmada" style="--firma:${a.tipo === 'calidad' ? 'var(--verificar)' : 'var(--alerta)'}"><span class="etq">${a.tipo}</span> ${esc(a.texto)}</div>`).join('')}</div>` : ''}
      <h2 style="margin-top:1.5rem">${modoAnalisis() ? 'Quiebres por lectura' : 'Lo que se encontró'}</h2><div class="tarjeta">${barras(Object.fromEntries(Object.entries(porLectura).map(([k, v]) => [lecturaDe(k).corto, v])), Math.max(1, ...Object.values(porLectura)), () => 'var(--tinta-2)', '#/matriz')}</div>`,
    montar(el) { montarFiltros(el); setTimeout(() => localStorage.setItem(`fv1:visita:${ctx.rol}:${ctx.codigo}`, new Date().toISOString()), 4000); },
  };
}

// ---------- mesa de capas ----------
// Toda capa empieza apagada o encendida por decisión de quien mira; la norma nunca viene encendida por defecto (regla 1).
const capasEstado = { norma: { N1: false, N2: false, N3: false, N4: false }, vividas: true, vivSub: {}, escalas: {}, opN: .9, opV: 1, fronterasN2: false };
const ESCALAS_NORMA = ['Municipal', 'Corregimental', 'Veredal'];
export function vistaMesa() {
  const sid = sesionActiva(); const sa = sid && S().estado.sesion[sid];
  const dibujando = sa && sa.estado === 'abierta' && sa.momento === 3;
  if (dibujando) Object.keys(capasEstado.norma).forEach(k => capasEstado.norma[k] = false);
  const todas = S().lista('marca', ctx.rol).filter(pasaMarca);
  const subs = [...new Set(todas.map(m => m.submapa))].sort();
  const marcas = todas.filter(m => capasEstado.vivSub[m.submapa] !== false);
  const todasNormas = Object.values(S().estado.normativo);
  const escalas = [...new Set([...ESCALAS_NORMA, ...todasNormas.map(n => n.escala || 'Sin escala')])];
  const normas = todasNormas.filter(n => capasEstado.escalas[n.escala || 'Sin escala'] !== false);
  const fichas = S().lista('ficha', ctx.rol);
  return {
    html: `${tituloVista('¿Dónde coincide y dónde choca lo normado con lo vivido?', 'Cada capa se enciende y se apaga. La norma es una voz con autor, fecha y fuente; no es el fondo del mapa.')}
      ${barraFiltros(['localidad', 'categoria'])}
      <div class="rejilla-2"><div class="mapa-marco" id="mapa">${mapaSVG({ normativos: normas, marcas, fichas, capas: capasEstado, opNorma: capasEstado.opN, opVivida: capasEstado.opV, vista: vistaMapa, verBase: vistaMapa.ver })}</div>
      <div><div class="capas">
        <div class="tarjeta"><div class="fila"><span class="leyenda-voz"><span class="lin-norma"></span> Voz normativa</span><span class="leyenda-voz"><span class="lin-vivida"></span> Voz vivida</span></div>
        <p class="suave" style="margin:.4rem 0 0">Mismo grosor, distinta mano. Ninguna es el fondo de la otra.</p></div>
        ${dibujando ? `<div class="aviso">La sesión ${esc(sid)} está en el momento de dibujo: la capa normativa no puede encenderse hasta la superposición.</div>` : ''}
        ${(() => { const pl = S().planoOficial(); return pl ? `<div class="aviso ok"><b>${pl.base ? 'La mesa trabaja sobre el mapa base real' : 'Plano armado con las geometrías oficiales'}</b> (${esc(pl.crs)}). ${pl.elementos.length} ${pl.elementos.length === 1 ? 'geometría oficial cargada' : 'geometrías oficiales cargadas'}. Lo de EJEMPLO no se dibuja aquí. ${pl.fijo ? 'Encuadre fijado.' : '<b>Encuadre sin fijar:</b> fíjelo en «Capa normativa» antes del campo, o las celdas cambiarán al cargar más archivos.'}${pl.otroSistema.length ? ` <b>${pl.otroSistema.length} con otro sistema de referencia no se dibujan:</b> ${pl.otroSistema.map(esc).join(', ')}.` : ''} ${pl.base ? 'El mapa base viene de OpenStreetMap y no es oficial.' : 'Falta el mapa base (ríos, vías, poblados): actívelo en «Mapa base real».'}</div>` : ''; })()}
        ${['N1', 'N2', 'N3', 'N4'].map(n => `<div class="capa ${dibujando ? 'bloqueada' : ''}"><input type="checkbox" data-capa="${n}" ${capasEstado.norma[n] ? 'checked' : ''} ${dibujando ? 'disabled' : ''} id="c${n}"><label for="c${n}" style="margin:0"><span class="lin-norma" style="display:inline-block;vertical-align:middle"></span> ${n} · ${esc(SUBMAPAS.find(x => x.cod === n).nombre)}</label></div>`).join('')}
        <div class="capa"><span>Transparencia de la norma</span><span></span><input type="range" min=".1" max="1" step=".1" value="${capasEstado.opN}" data-op="opN" ${dibujando ? 'disabled' : ''}></div>
        <div class="capa" style="display:block"><b style="font-size:.85rem">La norma, por escala</b> <span class="suave">(municipio, corregimiento y vereda se leen por separado)</span><div class="fila" style="margin-top:.3rem">${escalas.map(e => `<label style="display:inline-flex;gap:.35rem;font-weight:400;margin:0"><input type="checkbox" data-esc="${esc(e)}" ${capasEstado.escalas[e] !== false ? 'checked' : ''}> ${esc(e)} <small class="suave">(${todasNormas.filter(n => (n.escala || 'Sin escala') === e).length})</small></label>`).join('')}</div></div>
        <div class="capa"><input type="checkbox" data-viv ${capasEstado.vividas ? 'checked' : ''} id="cv"><label for="cv" style="margin:0"><span class="lin-vivida" style="display:inline-block"></span> Capas vividas (${marcas.length} marcas)</label><input type="range" min=".1" max="1" step=".1" value="${capasEstado.opV}" data-op="opV"></div>
        ${subs.map(sm => `<div class="capa" style="padding-left:1.6rem"><input type="checkbox" data-sub="${esc(sm)}" id="cs${esc(sm)}" ${capasEstado.vivSub[sm] !== false ? 'checked' : ''}><label for="cs${esc(sm)}" style="margin:0">${esc(sm)} · ${esc((() => { const sub = SUBMAPAS.find(x => x.cod === sm); return sub?.nombre || CATEGORIAS.find(c => c.n === sub?.cat)?.nombre.split(',')[0] || 'Otra'; })())} <small class="suave">(${todas.filter(m => m.submapa === sm).length})</small></label></div>`).join('')}
      </div>
      <div class="tarjeta" id="detalle" style="margin-top:1rem"><p class="suave">Toque un elemento del mapa para ver su fuente o su relato.</p></div>
      ${S().planoOficial() ? controlesZoom() : ''}
      <button class="btn chico" id="svg-exp" style="margin-top:.6rem">⬇ Imagen de la mesa (SVG)</button></div></div>
      ${(() => { const ms = dibujando ? [] : S().mapasVisibles(ctx.rol); const sel = ms.find(m => m.id === capasEstado.mapaTesis);
        return `<div class="tarjeta" style="margin-top:1rem"><h3>Mapa de la tesis, al lado <span class="etq verificar">Dato por verificar</span></h3>
          ${dibujando ? '<p class="suave">Bloqueado durante el dibujo, igual que la capa normativa.</p>' : ms.length ? `<p class="suave">Se muestra al lado y no encima: no está a la misma escala que el mapa base, y los datos de EJEMPLO no corresponden al territorio.</p>
          <select id="mt"><option value="">No mostrar</option>${ms.map(m => `<option value="${m.id}" ${capasEstado.mapaTesis === m.id ? 'selected' : ''}>${esc(m.titulo)}</option>`).join('')}</select>
          ${sel ? `<div style="margin-top:.8rem;max-width:900px">${figuraMapaTesis(sel)}</div>` : ''}` : '<p class="suave">No hay mapas de la tesis autorizados para su rol.</p>'}</div>`; })()}`,
    montar(el) {
      montarFiltros(el);
      $$('[data-capa]', el).forEach(c => c.onchange = () => { capasEstado.norma[c.dataset.capa] = c.checked; rerender(); });
      $('[data-viv]', el).onchange = e => { capasEstado.vividas = e.target.checked; rerender(); };
      $$('[data-sub]', el).forEach(c => c.onchange = () => { capasEstado.vivSub[c.dataset.sub] = c.checked; rerender(); });
      $('#mt', el)?.addEventListener('change', e => { capasEstado.mapaTesis = e.target.value || null; rerender(); });
      montarZoom(el);
      // La imagen lleva escritos los colores reales (las variables CSS no viajan con el archivo) y el sello de EJEMPLO que ya trae el mapa.
      $('#svg-exp', el).onclick = () => { const css = getComputedStyle(document.documentElement);
        const txt = new XMLSerializer().serializeToString($('#mapa svg', el)).replace(/var\(--([a-z0-9-]+)(?:,[^)]*)?\)/g, (m, n) => css.getPropertyValue(`--${n}`).trim() || m);
        descargar(`mesa-de-capas-${new Date().toISOString().slice(0, 10)}.svg`, txt, 'image/svg+xml'); };
      $$('[data-ver]', el).forEach(b => b.onclick = () => verMapaGrande(MAPAS_TESIS.find(m => m.id === b.dataset.ver)));
      $$('[data-esc]', el).forEach(c => c.onchange = () => { capasEstado.escalas[c.dataset.esc] = c.checked; rerender(); });
      $$('[data-op]', el).forEach(r => r.oninput = () => { capasEstado[r.dataset.op] = Number(r.value); $$(r.dataset.op === 'opN' ? '.el-norma' : '.el-vivido', el).forEach(g => g.setAttribute('opacity', r.value)); });
      $('#mapa svg', el).addEventListener('click', ev => {
        const n = ev.target.closest('[data-norma]'), m = ev.target.closest('[data-marca]'), f = ev.target.closest('[data-ficha]');
        if (n) $('#detalle', el).innerHTML = fichaFuente(S().estado.normativo[n.dataset.norma]);
        else if (m) $('#detalle', el).innerHTML = tarjetaMarca(S().estado.marca[m.dataset.marca]);
        else if (f) location.hash = `#/ficha/${f.dataset.ficha}`;
      });
    },
  };
}
export function fichaFuente(n) {
  if (!n) return '';
  return `<h3>Ficha de fuente · ${esc(n.id)}</h3>${n.ejemplo ? '<span class="etq ejemplo">EJEMPLO</span> ' : ''}${n.verificado === false ? '<span class="etq verificar">Dato por verificar</span>' : ''}
    <table><tr><th>Elemento</th><td>${esc(n.nombre)}</td></tr><tr><th>Documento</th><td>${esc(n.documento)}</td></tr><tr><th>Autoridad</th><td>${esc(n.autoridad)}</td></tr><tr><th>Fecha</th><td>${esc(n.fecha)}</td></tr><tr><th>Artículo o folio</th><td>${esc(n.articulo)}</td></tr><tr><th>Archivo</th><td>${esc(n.archivo)}</td></tr><tr><th>Escala</th><td>${esc(n.escala || '—')}</td></tr><tr><th>Qué dice</th><td>${esc(n.dice || '—')}</td></tr></table>`;
}
export function tarjetaMarca(m) {
  if (!m) return '';
  const s = S().estado.sesion[m.sesion];
  return `<h3>${esc(m.id)} ${ejemplo(m)}</h3><p style="font-family:var(--mano);font-size:1.15rem">«${esc(m.relato)}»</p>
    <p>${catEtq(m.categoria)}<br>Grupo ${esc(m.grupo)} · ${esc(TIPOS_MARCA.find(t => t.id === m.tipoMarca)?.nombre)} · ${esc(m.zona?.valor || 'sin lugar')}<br>Sesión <a href="#/taller/${esc(m.sesion)}">${esc(m.sesion)}</a> · ${locEtq(s?.localidad)} · lámina ${esc(`${m.sesion}-${m.submapa}-${m.grupo}`)}</p>
    ${(() => { const lam = S().estado.lamina[`${m.sesion}-${m.submapa}-${m.grupo}`]; const foto = lam?.foto && S().storage.get(`fv1:media:${lam.foto}`); const au = m.audio && S().storage.get(`fv1:media:${m.audio}`);
      return `${foto ? `<img src="${foto}" alt="Foto de la lámina ${esc(lam.id)}" style="display:block;max-width:100%;border:1px solid var(--linea-2);border-radius:6px;margin:.4rem 0">` : lam ? '<p class="suave">Lámina sin foto.</p>' : ''}${au ? `<audio controls src="${au}" style="width:100%"></audio>` : ''}`; })()}
    <small>Visible para: ${esc(m.visibilidad)} · ${firma(m.creado?.por)}</small> <a href="#/historia/marca/${esc(m.id)}">Historia</a>`;
}

// ---------- capa normativa ----------
export function vistaNormativo() {
  const normas = Object.values(S().estado.normativo);
  const puede = ctx.rol === 'investigador';
  return {
    html: `${tituloVista('¿Qué dice la norma, quién la hizo y cuándo?', 'Cada elemento normativo lleva documento, autoridad, fecha, artículo y archivo de respaldo. Sin esos campos no se guarda.')}
      <div class="aviso">Los ${normas.filter(n => n.ejemplo).length} elementos cargados son de EJEMPLO. Los límites, veredas y normas reales solo entran desde archivos oficiales (procedimiento en docs/06-capa-normativa.md).</div>
      <div class="rejilla-2"><div><h2>Expediente: lo que la norma dice sobre cada zona</h2>
        <table><thead><tr><th>Código</th><th>Elemento</th><th>Fuente</th><th>Qué dice</th></tr></thead><tbody>${normas.map(n => `<tr><td><b>${esc(n.id)}</b> ${ejemplo(n)}</td><td>${esc(n.nombre)}<br><small>${esc(n.escala || '')}</small></td><td>${esc(n.documento)}, ${esc(n.articulo)}<br><small>${esc(n.autoridad)} · ${esc(n.fecha)}</small></td><td>${esc(n.dice || '')}</td></tr>`).join('')}</tbody></table>
        ${(() => { const io = indiceOficiales(); if (!io) return ''; const ya = new Set(normas.map(n => n.geoOficial?.ref).filter(Boolean));
          return `<h3 style="margin-top:1.4rem">Límites descargados de fuentes oficiales</h3><p class="suave">${esc(io.nota)}</p>${io.conjuntos.map(c => { const faltan = c.elementos.filter(x => !ya.has(x.ref)).length;
            return `<div class="tarjeta" style="margin-bottom:.6rem"><b>${esc(c.titulo)}</b> · ${c.elementos.length} elementos · escala ${esc(c.escala.toLowerCase())}<br><small><b>Lo hizo:</b> ${esc(c.autoridad)} · <b>consultado el</b> ${esc(c.descargado)}<br><b>Qué valor tiene:</b> ${esc(c.estado)}<br><b>Licencia:</b> ${esc(c.licencia)}</small><br>
              ${faltan ? (puede ? `<button class="btn chico" data-cargar="${esc(c.id)}" style="margin-top:.4rem">Cargar ${faltan} en la capa normativa (quedan por verificar)</button>` : '<small class="suave">Los carga el investigador.</small>') : '<small>✔ Ya están en la capa normativa.</small>'}</div>`; }).join('')}
            <details><summary>Lo que no se pudo descargar</summary><ul>${io.noDescargado.map(x => `<li><b>${esc(x.que)}.</b> ${esc(x.porque)} <small>Dónde: ${esc(x.donde)}</small></li>`).join('')}</ul></details>`; })()}
        ${(() => { const pl = S().planoOficial(); return `<h3 style="margin-top:1.4rem">Plano de trabajo</h3>${pl ? `<p>Armado con <b>${pl.elementos.length}</b> geometrías oficiales en <b>${esc(pl.crs)}</b>. Nada se reproyecta: todas deben venir en el mismo sistema.${pl.otroSistema.length ? ` <b>Con otro sistema, sin dibujar:</b> ${pl.otroSistema.map(esc).join(', ')}.` : ''}</p>
          <p>${pl.fijo ? '✔ Encuadre fijado: las celdas de la cuadrícula ya no cambian.' : 'Encuadre sin fijar: cambia cada vez que se carga un archivo.'} ${puede && !pl.fijo ? '<button class="btn chico" id="fijar-plano">Fijar el encuadre para el campo</button>' : ''}</p>` : '<p class="suave">Todavía no hay geometrías oficiales cargadas. La mesa usa el plano de EJEMPLO. Al cargar el primer GeoJSON oficial, la mesa pasa a dibujarlo.</p>'}`; })()}
        <h3 style="margin-top:1.4rem">Por zona: qué norma toca cada celda del mapa</h3>
        ${(() => { const z = {}; for (const n of normas) for (const p of n.geometria?.puntos || []) (z[celdaDe(...p)] ||= new Set()).add(n.id);
          const filas = Object.entries(z).sort(([a], [b]) => a.localeCompare(b));
          return filas.length ? `<div class="tabla-scroll"><table><thead><tr><th>Celda</th><th>Elementos normativos que pasan por ahí</th></tr></thead><tbody>${filas.map(([c, ids]) => `<tr><td><b>${esc(c)}</b></td><td>${[...ids].map(id => { const n = S().estado.normativo[id]; return `${esc(id)} · ${esc(n.nombre || '')} <small class="suave">(${esc(n.autoridad)}, ${esc(n.fecha)})</small>`; }).join('<br>')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="suave">Ningún elemento tiene geometría todavía.</p>'; })()}
        <h3 style="margin-top:1.4rem">Cifras que no coinciden entre fuentes</h3><p class="suave">Se muestran como están; no se corrigen.</p>
        <table><thead><tr><th>Asunto</th><th>Versiones</th><th>Dónde se resuelve</th></tr></thead><tbody>${DISCREPANCIAS.map(d => `<tr><td>${esc(d.asunto)} <span class="etq verificar">Dato por verificar</span></td><td>${esc(d.versiones)}</td><td>${esc(d.resuelve)}</td></tr>`).join('')}</tbody></table>
      </div><div class="tarjeta"><h2>Cargar un elemento normativo</h2>${puede ? '' : '<p class="aviso">Solo el investigador carga la capa normativa.</p>'}
        <label>Submapa</label><select id="sm">${['N1', 'N2', 'N3', 'N4'].map(n => `<option value="${n}">${n} · ${esc(SUBMAPAS.find(x => x.cod === n).nombre)}</option>`).join('')}</select>
        <label for="nom">Elemento</label><input id="nom" placeholder="Ej.: límite municipal">
        <label for="doc">Documento</label><input id="doc" placeholder="Ej.: Ordenanza, ley, esquema de ordenamiento, plancha del IGAC">
        <label for="aut">Autoridad que lo expidió</label><input id="aut"><div class="rejilla"><div><label for="fec">Fecha</label><input id="fec" type="date"></div><div><label for="art">Artículo o folio</label><input id="art"></div></div>
        <label for="esc">Escala de la norma</label><select id="esc"><option></option>${['Veredal', 'Corregimental', 'Municipal', 'Departamental', 'Ambiental regional', 'Nacional'].map(x => `<option>${x}</option>`).join('')}</select>
        <label for="dice">Qué dice (cita)</label><textarea id="dice"></textarea>
        <label for="arch">Archivo de respaldo (GeoJSON, PDF o imagen)</label><input id="arch" type="file" accept=".geojson,.json,.pdf,image/*">
        <div id="aviso-crs"></div>
        <label style="display:flex;gap:.5rem;font-weight:400"><input type="checkbox" id="verif"> Verificado contra el archivo oficial</label>
        <button class="btn principal" id="guardar" style="margin-top:.8rem" ${puede ? '' : 'disabled'}>Guardar elemento</button>
      </div></div>`,
    montar(el) {
      // Cargar un conjunto descargado: cada elemento entra con su fuente y sin verificar. La geometría queda en el archivo.
      $$('[data-cargar]', el).forEach(b => b.onclick = () => { const c = indiceOficiales().conjuntos.find(x => x.id === b.dataset.cargar); const ya = new Set(normas.map(n => n.geoOficial?.ref).filter(Boolean)); const ind = indiceBase();
        if (!S().planoOficial() && !ind) return toast('Primero hace falta el mapa base real: sin él no hay plano donde dibujar estos límites.', true);
        if (!confirm(`Se cargan ${c.elementos.filter(x => !ya.has(x.ref)).length} elementos de «${c.titulo}», cada uno con su fuente y rotulado POR VERIFICAR.${S().planoOficial() ? '' : ' La mesa pasará a trabajar sobre el mapa base real.'} ¿Seguir?`)) return;
        const ok = intentar(() => { if (!S().planoOficial()) S().cambiar('config', 'general', { planoOficial: { crs: ind.sistema, caja: ind.caja, base: true, fijado: new Date().toISOString() } }, A());
          let n = 0; for (const x of c.elementos) if (!ya.has(x.ref)) { S().registrar('normativo', { submapa: c.submapa, nombre: x.nombre, escala: c.escala, documento: c.documento, autoridad: c.autoridad, fecha: c.descargado, articulo: x.articulo, archivo: `mapas/oficiales/${c.archivo}`, dice: x.dice, verificado: false, fuenteUrl: c.servicio, geoOficial: { crs: c.sistema, ref: x.ref } }, A()); n++; } return n; });
        if (ok) { toast(`${ok} elementos cargados. Enciéndalos en la mesa de capas.`); rerender(); } });
      $('#fijar-plano', el)?.addEventListener('click', () => { const pl = S().planoOficial(); if (pl && confirm('Al fijar el encuadre, las celdas quedan estables. Cargue antes todos los límites que vaya a usar. ¿Fijar ahora?') && intentar(() => S().cambiar('config', 'general', { planoOficial: { crs: pl.crs, caja: pl.caja, fijado: new Date().toISOString() } }, A()), 'Encuadre fijado')) rerender(); });
      let archivo = null, geometria = null, respaldo = null, geoOficial = null;
      $('#arch', el).onchange = async e => {
        const f = e.target.files[0]; archivo = f?.name || null; geometria = null; respaldo = null; geoOficial = null; $('#aviso-crs', el).innerHTML = '';
        // El archivo de respaldo se guarda en el equipo (hasta 3 MB) con su huella: la fuente queda junto al elemento.
        if (f) {
          if (f.size <= 3 * 1048576) { const dato = await new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = mal; r.readAsDataURL(f); }); respaldo = { dato, huella: huella(dato), bytes: f.size }; }
          else $('#aviso-crs', el).innerHTML = '<div class="aviso">El archivo pesa más de 3 MB: se guarda solo su nombre. Conserve el original en el expediente.</div>';
        }
        if (f && /json$/i.test(f.name)) {
          try {
            const gj = JSON.parse(await f.text());
            const crs = gj.crs?.properties?.name;
            const g = gj.features?.[0]?.geometry || gj.geometry;
            $('#aviso-crs', el).innerHTML = `<div class="aviso">${crs ? `Sistema de referencia declarado: <b>${esc(crs)}</b>.` : '<b>El archivo no declara sistema de referencia.</b>'} La geometría se guarda <b>tal como viene</b>, sin reproyectar, y la mesa la dibuja en su propio plano de trabajo. Se guarda el archivo como respaldo y la geometría queda pendiente hasta tener la base oficial.</div>`;
            if (g) { geometria = null; geoOficial = { crs: crs || 'sin declarar', geometry: g }; } // no se reproyecta: se conserva tal como vino, con su sistema de referencia
          } catch { $('#aviso-crs', el).innerHTML = '<div class="aviso">El archivo no es un GeoJSON válido.</div>'; }
        }
      };
      $('#guardar', el).onclick = () => {
        const o = { submapa: $('#sm', el).value, nombre: $('#nom', el).value, documento: $('#doc', el).value, autoridad: $('#aut', el).value, fecha: $('#fec', el).value, articulo: $('#art', el).value, escala: $('#esc', el).value, dice: $('#dice', el).value, archivo, geometria, verificado: $('#verif', el).checked };
        if (respaldo) { o.archivoHuella = respaldo.huella; o.archivoBytes = respaldo.bytes; o.archivoGuardado = `norma-${respaldo.huella}`; }
        if (geoOficial) o.geoOficial = geoOficial;
        const r = intentar(() => S().registrar('normativo', o, A()), 'Elemento normativo guardado');
        if (r) { if (respaldo) S().storage.set(`fv1:media:${o.archivoGuardado}`, respaldo.dato); rerender(); }
      };
    },
  };
}

// ---------- matriz ----------
export function vistaMatriz() {
  const filas = S().matriz(ctx.filtros, ctx.rol);
  const cols = [...LECTURAS, SIN_LECTURA];
  const max = Math.max(1, ...filas.flatMap(r => cols.map(c => (r.celdas[c.id] || []).length)));
  const total = filas.reduce((a, r) => a + Object.values(r.celdas).flat().length, 0);
  return {
    html: `${tituloVista('¿Qué lectura predomina en cada zona?', 'Cada fila es una zona (celda, lugar nombrado o relación). Cada celda abre las fichas con su evidencia. La matriz se arma sola desde las fichas.')}
      ${barraFiltros(['localidad', 'categoria', 'lectura', 'dimension', 'posicion'])}
      <div class="tabla-scroll tarjeta"><table class="matriz"><thead><tr><th>Zona</th>${cols.map(l => `<th>${lectura(l.id)}</th>`).join('')}</tr></thead><tbody>
      ${filas.map(r => `<tr><td><b>${esc(r.zona?.valor)}</b><br><small>${esc({ celda: 'celda', lugar: 'lugar nombrado', relacion: 'relación' }[r.zona?.tipo] || '')}</small></td>${cols.map(c => {
        const fs = r.celdas[c.id] || []; const k = fs.length / max;
        const ints = fs.map(f => f.intensidad).filter(Boolean);
        return `<td class="celda" data-fichas="${esc(fs.map(f => f.id).join(','))}" style="background:rgba(31,58,92,${k * .2})" ${fs.length ? `tabindex="0" role="button" aria-label="${fs.length} fichas"` : ''}>${fs.length ? `${fs.length}<br><small style="font-weight:400">${esc(ints.join(', '))}</small>` : ''}</td>`;
      }).join('')}</tr>`).join('') || '<tr><td colspan="6">No hay fichas con estos filtros.</td></tr>'}</tbody></table>${nReg(total)}</div>
      <div class="fila no-imprimir" style="margin-top:.8rem"><button class="btn chico" id="csv">⬇ Tabla (CSV)</button><button class="btn chico" onclick="window.print()">🖨 Imprimir</button></div>
      <div id="detalle" style="margin-top:1rem"></div>`,
    montar(el) {
      montarFiltros(el);
      $$('[data-fichas]', el).forEach(td => { const abrir = () => { const ids = td.dataset.fichas.split(',').filter(Boolean); if (ids.length) $('#detalle', el).innerHTML = `<h2>Fichas de esta celda</h2><div class="rejilla">${ids.map(id => tarjetaFicha(S().estado.ficha[id])).join('')}</div>`; }; td.onclick = abrir; td.onkeydown = e => e.key === 'Enter' && abrir(); });
      $('#csv', el).onclick = () => descargar('matriz-correspondencia.csv', aCSV(filas.flatMap(r => cols.map(c => ({ zona: r.zona?.valor, tipo_zona: r.zona?.tipo, lectura: c.id, fichas: (r.celdas[c.id] || []).map(f => f.id).join(' '), n: (r.celdas[c.id] || []).length })))), 'text/csv');
    },
  };
}
export function tarjetaFicha(f) {
  if (!f) return '';
  const t = S().triangulacion(f.id);
  return `<a class="tarjeta" href="#/ficha/${esc(f.id)}" style="text-decoration:none;color:inherit;display:block"><b>${esc(f.id)}</b> ${ejemplo(f)} ${f.lecturaDe === 'institucional' ? '<span class="etq">institucional</span>' : ''}<div>${lectura(f.lectura)}</div><p style="margin:.3rem 0">${esc(f.descripcion || f.vivido)}</p>${f.decisionDiseno && esEquipo() ? `<p style="margin:.2rem 0;font-size:.85rem"><b>Qué pide cambiar:</b> ${esc(f.decisionDiseno)}</p>` : ''}<small>${esc(f.intensidad || '—')} · ${esc(f.alcance || '—')} · ${modoAnalisis() ? `triangulación: ${t.estado}` : ''}</small></a>`;
}

// ---------- detalle de ficha (cadena completa) ----------
export function vistaFicha(id) {
  const f = S().estado.ficha[id];
  if (!f || !S().puedeVer(ctx.rol, 'ficha', f)) return { html: '<p>Esta ficha no existe o no está disponible para su rol.</p>' };
  const n = f.normativo && S().estado.normativo[f.normativo];
  const marcas = (f.marcas || []).map(m => S().estado.marca[m]).filter(m => m && S().puedeVer(ctx.rol, 'marca', m));
  const t = S().triangulacion(id);
  const vars = S().lista('variable', ctx.rol).filter(v => v.fichas.includes(id));
  const inst = Object.values(S().estado.lecturaInst).filter(l => l.ficha === id);
  const verifs = Object.values(S().estado.verificacion).filter(v => v.ficha === id);
  return {
    html: `<a href="#/matriz" class="btn chico">← Matriz</a>
      <h1 style="margin-top:.6rem">Ficha de contraste ${esc(f.id)} ${ejemplo(f)}</h1>
      <div class="rejilla-2"><div class="tarjeta">
        <h3>Identificación</h3><p>${esc(f.fecha)} · ${esc(f.lugar)} · actores presentes: ${esc(f.actores)} · sesión <a href="#/taller/${esc(f.sesion)}">${esc(f.sesion)}</a></p>
        <h3>${modoAnalisis() ? 'Tipo de quiebre' : '¿Qué pasa aquí?'}</h3><p style="font-size:1.2rem">${lectura(f.lectura, { forzarTermino: modoAnalisis() })}</p>
        <h3>Descripción</h3><p>${esc(f.descripcion || '—')}</p>
        <p>Intensidad: <b>${esc(f.intensidad || '—')}</b> · Alcance: <b>${esc(f.alcance || '—')}</b> · Zona: <b>${esc(f.zona?.valor)}</b></p>
        <h3>Decisión de diseño</h3><p>${esc(f.decisionDiseno || '—')}</p><h3>Trazabilidad</h3><p>Versión afectada: ${esc(f.version)} · ${firma(f.creado?.por)} · <a href="#/historia/ficha/${esc(f.id)}">Historia</a></p>
      </div><div>
        <div class="tarjeta" style="border-left:6px solid var(--norma)"><h3>Voz normativa</h3>${n ? fichaFuente(n) : `<p>La norma no dice nada sobre esto${modoAnalisis() ? ' (posible omisión)' : ''}.</p>`}</div>
        <div class="tarjeta" style="border-left:6px solid var(--vivida);margin-top:1rem"><h3>Voz vivida</h3><p style="font-family:var(--mano);font-size:1.1rem">${esc(f.vivido)}</p>${marcas.map(m => `<div style="border-top:1px solid var(--linea);padding-top:.5rem;margin-top:.5rem">${tarjetaMarca(m)}</div>`).join('')}</div>
      </div></div>
      ${modoAnalisis() ? `<h2 style="margin-top:1.4rem">Fuentes que la sostienen · <span class="etq">${esc(t.estado)}</span></h2>
        <table><thead><tr><th>Cartografía</th><th>Entrevista</th><th>Documento</th><th>Observación</th></tr></thead><tbody><tr>${['cartografia', 'entrevista', 'documento', 'observacion'].map(k => `<td>${t.fuentes[k].map(esc).join('<br>') || '—'}</td>`).join('')}</tr></tbody></table>` : ''}
      <h2 style="margin-top:1.4rem">Lectura comunitaria y lectura institucional, lado a lado</h2>
      <div class="rejilla"><div class="tarjeta"><h3>Comunidad</h3>${lectura(f.lectura)}<p>${esc(f.descripcion || f.vivido)}</p></div>
        <div class="tarjeta"><h3>Instituciones</h3>${inst.map(l => `<p><b>${esc(l.entidad)}</b>: ${esc({ si: 'lo reconoce', en_parte: 'lo reconoce en parte', no: 'no lo reconoce' }[l.reconoce] || { reconoce: 'lo reconoce', no_reconoce: 'no lo reconoce', otro_formato: 'pide otro formato' }[l.valoracion] || '—')}${l.comentario ? ` — «${esc(l.comentario)}»` : ''}</p>`).join('') || '<p class="suave">Sin lectura institucional todavía.</p>'}</div>
        <div class="tarjeta"><h3>Verificación con participantes</h3>${verifs.map(v => `<p>${esc(v.veredicto)}: ${esc(v.comentario)}</p>`).join('') || '<p class="suave">Pendiente (M8 y M9).</p>'}${esEquipo() ? '<button class="btn chico" id="verif">Registrar verificación</button>' : ''}</div></div>
      <h2 style="margin-top:1.4rem">Variables que respalda</h2>${vars.map(v => `<a href="#/variables/${esc(v.id)}" class="btn chico" style="font-family:var(--mano)">${esc(v.nombreComunitario)}</a>`).join(' ') || '<p class="suave">Ninguna.</p>'}`,
    montar(el) {
      $('#verif', el)?.addEventListener('click', () => {
        let ver = null;
        dialogo(`<h2>Verificación con participantes</h2><p>¿Qué dijeron sobre la interpretación del equipo?</p><div class="opciones" id="o">${opcion('confirma', 'Confirman', false)}${opcion('corrige', 'Corrigen', false)}${opcion('rechaza', 'Rechazan', false)}</div><label for="c">Con sus palabras</label><textarea id="c"></textarea><button class="btn principal" id="g" style="margin-top:.6rem">Guardar</button>`, d => {
          grupoOpciones($('#o', d), v => ver = v);
          $('#g', d).onclick = () => { if (ver && intentar(() => S().registrar('verificacion', { ficha: id, veredicto: ver, comentario: $('#c', d).value }, A()), 'Guardado junto a la interpretación del equipo')) { d.close(); rerender(); } };
        });
      });
    },
  };
}

// ---------- variables ----------
export function vistaVariables(id) {
  if (id) return fichaVariable(id);
  const vars = S().lista('variable', ctx.rol).filter(v => (!ctx.filtros.categoria || Number(v.categoria) === Number(ctx.filtros.categoria)) && (!ctx.filtros.lectura || v.lectura === ctx.filtros.lectura) && (!ctx.filtros.localidad || v.fichas.some(f => S().estado.sesion[S().estado.ficha[f]?.sesion]?.localidad === ctx.filtros.localidad)));
  const sesiones = Object.values(S().estado.sesion).sort((a, b) => a.fecha.localeCompare(b.fecha));
  const nuevasPorSesion = sesiones.map(s => ({ s, n: Object.values(S().estado.variable).filter(v => v.sesionOrigen === s.id).length }));
  const sinInst = vars.filter(v => !v.fichas.some(f => Object.values(S().estado.lecturaInst).some(l => l.ficha === f)));
  return {
    html: `${tituloVista('¿Qué nombró la comunidad y en qué estado está cada nombre?', 'Las variables nacen cuando un grupo le pone nombre a lo que apareció. El nombre del grupo no se edita ni se reemplaza.')}
      ${barraFiltros(['localidad', 'categoria', 'lectura'])}
      <div class="rejilla">${vars.map(v => { const est = S().estadoVariable(v); return `<a class="tarjeta" href="#/variables/${esc(v.id)}" style="text-decoration:none;color:inherit"><span class="etq">${esc(estadoLlano(est.estado))}</span> ${ejemplo(v)}<h3 style="font-family:var(--mano);font-size:1.35rem;margin:.4rem 0">${esc(v.nombreComunitario)}</h3><div>${lectura(v.lectura)}</div><small>${esc(v.id)} · ${v.fichas.length} fichas · origen ${esc(v.sesionOrigen)}</small></a>`; }).join('') || '<p>No hay variables con estos filtros.</p>'}</div>
      ${modoAnalisis() ? `<div class="rejilla-2" style="margin-top:1.4rem"><div class="tarjeta"><h3>Aparición en el tiempo</h3><p class="suave">Variables nuevas por sesión. Cuando la curva se aplana hay saturación.</p>
        <svg viewBox="0 0 400 120" style="width:100%">${nuevasPorSesion.map((x, i) => `<g transform="translate(${20 + i * (360 / Math.max(1, nuevasPorSesion.length))},0)"><rect y="${100 - x.n * 25}" width="30" height="${x.n * 25}" fill="var(--tinta-2)"/><text y="114" font-size="9">${esc(x.s.id)}</text><text y="${95 - x.n * 25}" font-size="11" font-weight="700">${x.n}</text></g>`).join('')}</svg></div>
        <div class="tarjeta"><h3>Sin lectura institucional (${sinInst.length})</h3>${sinInst.map(v => `<div style="font-family:var(--mano)">${esc(v.nombreComunitario)}</div>`).join('')}</div></div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Variables homónimas <span class="etq sugerencia">módulo preparado · se activa en V2</span></h3><p class="suave">La detección de nombres parecidos entre localidades queda lista pero apagada en V1. La plataforma nunca fusiona, renombra ni crea variables.</p></div>` : ''}`,
    montar: montarFiltros,
  };
}
function fichaVariable(id) {
  const v = S().estado.variable[id]; if (!v || !S().puedeVer(ctx.rol, 'variable', v)) return { html: '<p>No existe o no está disponible para su rol.</p>' };
  const est = S().estadoVariable(v);
  const hist = S().eventos.filter(e => e.tipo === 'variable' && e.objId === id);
  const locs = [...new Set(v.fichas.map(f => S().estado.sesion[S().estado.ficha[f]?.sesion]?.localidad).filter(Boolean))];
  return {
    html: `<a href="#/variables" class="btn chico">← Variables</a>
      <h1 style="font-family:var(--mano);margin-top:.6rem">${esc(v.nombreComunitario)}</h1><p>${ejemplo(v)} <span class="etq">${esc(estadoLlano(est.estado))}</span> <span class="suave">${esc(modoAnalisis() ? est.razon : '')}</span></p>
      <div class="rejilla-2"><div class="tarjeta"><table>
        <tr><th>Nombre comunitario</th><td style="font-family:var(--mano);font-size:1.1rem">${esc(v.nombreComunitario)} <small class="suave">(no se edita)</small></td></tr>
        ${modoAnalisis() ? `<tr><th>Código del investigador</th><td><input id="cod" value="${esc(v.codigoInvestigador)}" ${ctx.rol === 'investigador' ? '' : 'disabled'}><small>Campo aparte. Nunca reemplaza el nombre del grupo.</small></td></tr>` : ''}
        <tr><th>Lectura</th><td>${lectura(v.lectura)}</td></tr><tr><th>Dimensión y categoría</th><td>${esc(v.dimension || '—')} · ${v.categoria ? catEtq(v.categoria) : '—'}</td></tr>
        <tr><th>Cómo se reconoce</th><td>${esc(v.comoReconocer)}</td></tr><tr><th>Indicador</th><td>${modoAnalisis() ? `<input id="ind" value="${esc(v.indicador || '')}" placeholder="Cualitativo o cuantitativo; fórmula si aplica">` : esc(v.indicador || '—')}</td></tr>
        <tr><th>Evidencia</th><td>${v.fichas.map(f => `<a href="#/ficha/${esc(f)}">${esc(f)}</a>`).join(', ')}</td></tr>
        <tr><th>Recorrido por localidad</th><td>${LOCALIDADES.map(l => `${l.simbolo} ${l.nombre}: ${locs.includes(l.id) ? 'aparece' : '—'}`).join(' · ')}</td></tr>
        <tr><th>Linaje</th><td>Sesión de origen ${esc(v.sesionOrigen)}${(v.linaje || []).map(x => ` · ${esc(x)}`).join('')}</td></tr></table>
        ${modoAnalisis() ? `<div class="fila" style="margin-top:.8rem"><button class="btn" id="guardar">Guardar código e indicador</button><button class="btn" id="disputa">Marcar en disputa (comentario)</button><button class="btn peligro" id="retirar">Retirar con motivo</button></div>` : ''}
      </div><div class="tarjeta"><h3>Estado e historia</h3><ul class="historia">${hist.map(e => `<li style="--firma:${rolDe(e.actor?.rol).color}">${fecha(e.ts)} · ${esc(e.op)} · ${firma(e.actor)}</li>`).join('')}</ul>
        <p class="suave">«Respaldada», «triangulada» y «en disputa» se calculan desde la evidencia. «Validada» llega en V2.</p></div></div>`,
    montar(el) {
      $('#guardar', el)?.addEventListener('click', () => intentar(() => S().cambiar('variable', id, { codigoInvestigador: $('#cod', el)?.value || '', indicador: $('#ind', el)?.value || '' }, A()), 'Guardado'));
      $('#disputa', el)?.addEventListener('click', () => { const c = prompt('¿Quién la contradice y cómo?'); if (c) { intentar(() => { S().cambiar('variable', id, { disputa: c }, A()); S().registrar('comentario', { objeto: id, texto: c }, A()); }, 'Marcada en disputa'); rerender(); } });
      $('#retirar', el)?.addEventListener('click', () => { const c = prompt('Motivo del retiro (queda registrado):'); if (c) { intentar(() => S().cambiar('variable', id, { retirada: true, motivoRetiro: c }, A()), 'Retirada'); rerender(); } });
    },
  };
}

// ---------- mapa de fronteras reconocidas ----------
export function vistaFronteras() {
  const fr = S().lista('marca', ctx.rol).filter(m => m.tipoMarca === 'frontera' && pasaMarca({ ...m, categoria: ctx.filtros.categoria ? Number(ctx.filtros.categoria) : m.categoria }));
  return {
    html: `${tituloVista('¿Hasta dónde llega el territorio según cada grupo?', 'Todas las fronteras propias dibujadas, superpuestas sin fundirse. Ninguna se promedia.')}
      ${barraFiltros(['localidad'])}
      <div class="rejilla-2"><div class="mapa-marco">${mapaSVG({ marcas: fr, normativos: Object.values(S().estado.normativo), capas: { norma: { N2: capasEstado.fronterasN2 } }, opNorma: .55 })}</div>
      <div>${fr.map(m => { const s = S().estado.sesion[m.sesion]; const ps = (m.aportantes || []).map(p => S().estado.participante[p]).filter(Boolean); return `<div class="tarjeta firmada" style="--firma:${colorGrupo(m.grupo)};margin-bottom:.6rem"><b>${locEtq(s?.localidad)} · ${esc(m.grupo)}</b> ${ejemplo(m)}<p style="font-family:var(--mano);margin:.3rem 0">«${esc(m.relato)}»</p><small>${esc(m.id)}${ps.length ? ` · generación: ${esc([...new Set(ps.map(p => p.generacion || 'no dijo'))].join(', '))}` : ''}</small></div>`; }).join('') || '<p>No hay fronteras propias registradas.</p>'}
      <label style="display:flex;gap:.5rem;align-items:center;font-weight:400"><input type="checkbox" id="fr-n2" ${capasEstado.fronterasN2 ? 'checked' : ''}> <span class="lin-norma"></span> Encender el límite oficial (N2) para comparar</label>
      <p class="suave">${nReg(fr.length)} · El límite oficial viene apagado: primero se mira lo que dibujó cada grupo.</p></div></div>`,
    montar(el) { montarFiltros(el); $('#fr-n2', el).onchange = e => { capasEstado.fronterasN2 = e.target.checked; rerender(); }; },
  };
}

// ---------- accesibilidad ----------
export function vistaAccesibilidad() {
  const regs = Object.values(S().estado.accesibilidad).filter(r => !ctx.filtros.localidad || r.localidad === ctx.filtros.localidad);
  const destinos = ['Cabecera de Samaná', 'Norcasia'];
  const maxMin = Math.max(60, ...regs.map(r => Number(r.minutos) || 0));
  const fila = (serv, epoca) => {
    const rs = regs.filter(r => r.servicio === serv && r.epoca === epoca && r.minutos !== '' && r.minutos != null);
    return `<g>${rs.map(r => { const x = 160 + (Number(r.minutos) / maxMin) * 560; const sam = r.destino === destinos[0]; return `<g data-reg="${esc(r.id)}" style="cursor:pointer"><title>${esc(r.destino)}: ${r.minutos} min, $${r.costo} · ${esc(r.medio)} · ${esc(r.origenDato)}</title>${sam ? `<rect x="${x - 6}" y="-6" width="12" height="12" fill="var(--norma)"/>` : `<circle cx="${x}" cy="0" r="7" fill="none" stroke="var(--vivida)" stroke-width="3"/>`}</g>`; }).join('')}<text x="0" y="4" font-size="12">${esc(serv)}</text><text x="740" y="4" font-size="10" fill="#686d75">${nRegTxt(rs.length)}</text></g>`;
  };
  const nRegTxt = n => `${n} reg.`;
  return {
    html: `${tituloVista('¿Cuánto más cuesta ir a Samaná que a Norcasia?', 'Cada punto es un registro declarado por un grupo o medido en un recorrido. No se completan vacíos con promedios ni se usan tiempos de servicios de mapas.')}
      ${barraFiltros(['localidad'])}
      <div class="tarjeta"><h3>Índice de asimetría <small class="suave">fórmula fijada el 2026-11-30 · docs/07-accesibilidad.md</small></h3>
        <p class="suave">Cuántas veces más toma (o cuesta) llegar a la cabecera de Samaná que a Norcasia: mediana de un destino dividida por la mediana del otro. Cada grupo tiene su índice: lo que dijo un grupo no se funde con lo que dijo otro. Lo declarado y lo medido van por separado. Compara recorridos; no dice a qué municipio conviene pertenecer.</p>
        ${(() => { const ix = S().asimetria(); const n1 = v => v == null ? '—' : v.toFixed(1).replace('.', ','); return ix.length ? `<div class="tabla-scroll"><table><thead><tr><th>Localidad y grupo</th><th>Servicio</th><th>Época</th><th>Dato</th><th>Minutos a Samaná</th><th>Minutos a Norcasia</th><th>Asimetría de tiempo</th><th>Asimetría de costo</th><th>Registros</th></tr></thead><tbody>${ix.map(x => `<tr><td>${locEtq(x.localidad)} · ${esc(x.grupo)} ${x.ejemplo ? '<span class="etq ejemplo">Ejemplo</span>' : ''}</td><td>${esc(x.servicio)}</td><td>${esc(x.epoca)}</td><td>${esc(x.origenDato)}</td><td>${x.tSamana ?? '—'}</td><td>${x.tNorcasia ?? '—'}</td><td><b>${n1(x.asimetriaTiempo)}</b></td><td><b>${n1(x.asimetriaCosto)}</b></td><td>${x.registros.length}${x.registros.length < 3 ? ' ⚠' : ''}</td></tr>`).join('')}</tbody></table></div><p class="suave">Sin los dos destinos no hay índice: la casilla queda vacía. ⚠ = menos de tres registros: no es tendencia.</p>` : '<p class="suave">Sin registros todavía.</p>'; })()}</div>
      ${['seca', 'lluvias'].map(ep => `<div class="tarjeta" style="margin-bottom:1rem"><h3>Época ${ep === 'seca' ? 'seca' : 'de lluvias'}</h3>
        <div class="fila" style="font-size:.85rem"><span><svg width="14" height="14"><rect width="12" height="12" fill="var(--norma)"/></svg> Cabecera de Samaná</span><span><svg width="16" height="16"><circle cx="8" cy="8" r="6" fill="none" stroke="var(--vivida)" stroke-width="3"/></svg> Norcasia</span></div>
        <svg viewBox="0 0 800 ${SERVICIOS.length * 34 + 30}" style="width:100%" font-family="var(--sans)">${SERVICIOS.map((s, i) => `<g transform="translate(0,${20 + i * 34})"><line x1="160" x2="720" stroke="#ddd"/>${fila(s, ep)}</g>`).join('')}
          <g transform="translate(0,${SERVICIOS.length * 34 + 22})" font-size="10" fill="#686d75">${[0, .25, .5, .75, 1].map(k => `<text x="${160 + k * 560}" text-anchor="middle">${Math.round(k * maxMin)} min</text>`).join('')}</g></svg></div>`).join('')}
      <div class="rejilla-2"><div class="tarjeta"><h3>Registros (${regs.length})</h3><div class="tabla-scroll"><table><thead><tr><th>Servicio</th><th>Destino</th><th>Tiempo</th><th>Costo</th><th>Medio</th><th>Veces/mes</th><th>Época</th><th>Origen</th><th></th></tr></thead><tbody>${regs.map(r => `<tr><td>${esc(r.servicio)}</td><td>${esc(r.destino)}</td><td>${r.minutos ?? '—'} min</td><td>$${esc(r.costo ?? '—')}</td><td>${esc(r.medio)}</td><td>${esc(r.frecuencia ?? '—')}</td><td>${esc(r.epoca)}</td><td>${esc(r.origenDato)}</td><td>${ejemplo(r)}</td></tr>`).join('')}</tbody></table></div>
        <button class="btn chico" id="csv" style="margin-top:.6rem">⬇ Planilla T4 (CSV)</button></div>
      ${esEquipo() ? `<div class="tarjeta"><h3>Añadir a la planilla T4</h3>
        <div class="rejilla"><div><label>Localidad</label><select id="loc">${LOCALIDADES.map(l => `<option value="${l.id}">${l.nombre}</option>`).join('')}</select></div><div><label>Servicio</label><select id="ser">${SERVICIOS.map(s => `<option>${s}</option>`).join('')}</select></div>
        <div><label>Destino</label><select id="des"><option>Cabecera de Samaná</option><option>Norcasia</option><option value="otro">Otro que el grupo indique</option></select></div><div><label>Minutos (ida)</label><input id="min" type="number" min="0"></div>
        <div><label>Costo ida y regreso ($)</label><input id="cos" type="number" min="0"></div><div><label>Medio</label><select id="med">${MEDIOS.map(m => `<option>${m}</option>`).join('')}</select></div>
        <div><label>Veces al mes</label><input id="fre" type="number" min="0"></div><div><label>Época</label><select id="epo"><option value="seca">Seca</option><option value="lluvias">De lluvias</option></select></div>
        <div><label>Origen del dato</label><select id="ori"><option value="declarado">Declarado por el grupo</option><option value="medido">Medido en el recorrido T2</option></select></div>
        <div><label for="gru">Grupo que lo dijo</label><input id="gru" placeholder="G1, G2…" value="G1"></div></div>
        <button class="btn principal" id="guardar" style="margin-top:.7rem">Guardar registro</button></div>` : ''}</div>`,
    montar(el) {
      montarFiltros(el);
      $('#csv', el).onclick = () => descargar('planilla-T4.csv', aCSV(regs.map(({ creado, ...r }) => r)), 'text/csv');
      $('#guardar', el)?.addEventListener('click', () => {
        let des = $('#des', el).value; if (des === 'otro') des = prompt('¿Qué destino indicó el grupo?') || '';
        if (intentar(() => S().registrar('accesibilidad', { localidad: $('#loc', el).value, sesion: sesionActiva(), servicio: $('#ser', el).value, destino: des, minutos: $('#min', el).value === '' ? null : Number($('#min', el).value), costo: $('#cos', el).value === '' ? null : Number($('#cos', el).value), medio: $('#med', el).value, frecuencia: $('#fre', el).value === '' ? null : Number($('#fre', el).value), epoca: $('#epo', el).value, origenDato: $('#ori', el).value, grupo: $('#gru', el).value.trim().toUpperCase() || 'sin grupo' }, A()), 'Registro guardado')) rerender();
      });
    },
  };
}

// ---------- línea de tiempo T1 ----------
export function vistaTiempo() {
  const com = S().lista('hechoT1', ctx.rol);
  const anios = [...new Set([...LINEA_TIEMPO.map(h => h.anio), ...com.map(h => Number(h.anio))])].sort((a, b) => a - b);
  return {
    html: `${tituloVista('¿Qué pasó y cómo se recuerda?', 'Arriba, los hechos documentados con su fuente (línea técnica). Abajo, lo que recuerdan y añaden los grupos (trazo de mano). Se discuten; no se corrigen unos con otros.')}
      <div class="tarjeta tabla-scroll"><div style="display:grid;grid-template-columns:repeat(${anios.length}, minmax(170px,1fr));gap:.6rem;min-width:${anios.length * 180}px">
        ${anios.map(a => `<div><div style="font-family:var(--serif);font-size:1.6rem;font-weight:700;border-bottom:3px solid var(--norma)">${a}</div>
          ${LINEA_TIEMPO.filter(h => h.anio === a).map(h => `<div style="border-left:3px solid var(--norma);padding:.4rem .5rem;margin:.4rem 0;background:var(--norma-f)"><span class="etq">${esc(h.tipo)}</span><p style="margin:.3rem 0;font-size:.9rem">${esc(h.hecho)}</p><small>Fuente: ${esc(h.fuente)}</small></div>`).join('')}
          ${com.filter(h => Number(h.anio) === a).map(h => `<div style="border-left:3px dashed var(--vivida);padding:.4rem .5rem;margin:.4rem 0;background:var(--vivida-f)"><span class="etq">${esc(h.tipo || 'recuerdo')}</span> ${ejemplo(h)}<p style="margin:.3rem 0;font-family:var(--mano)">${esc(h.hecho)}</p><small>${esc(h.sesion || '')} · ${esc(h.grupo || '')}</small></div>`).join('')}</div>`).join('')}
      </div></div>
      ${esEquipo() ? `<div class="tarjeta" style="margin-top:1rem;max-width:640px"><h3>Añadir lo que dice el grupo</h3><div class="rejilla"><div><label for="a">Año</label><input id="a" type="number"></div><div><label for="t">Tipo</label><select id="t"><option>recuerdo</option><option>corrección</option><option>discusión</option></select></div></div><label for="h">Hecho, con sus palabras</label><textarea id="h"></textarea><button class="btn principal" id="g" style="margin-top:.6rem">Añadir</button></div>` : ''}`,
    montar(el) { $('#g', el)?.addEventListener('click', () => { if (intentar(() => S().registrar('hechoT1', { anio: Number($('#a', el).value), tipo: $('#t', el).value, hecho: $('#h', el).value, sesion: sesionActiva() }, A()), 'Añadido')) rerender(); }); },
  };
}

// ---------- submapas ----------
export function vistaSubmapas() {
  const grupos = [['normativo', 'Normativos', 'Equipo, desde fuentes oficiales'], ['vivido', 'Vividos', 'Comunidad'], ['transversal', 'Transversales', 'Comunidad y equipo'], ['hito', 'De hito', 'Base del equipo; contenido de la comunidad']];
  return {
    html: `${tituloVista('¿Con qué mapas se trabaja en cada sesión?', 'Un mapa regional, cuatro de localidad y 25 submapas: 4 normativos, 10 vividos, 4 transversales y 7 de hito. Cualquier vivido se superpone con cualquier normativo a la misma escala.')}
      ${grupos.map(([g, t, quien]) => `<h2 style="margin-top:1.2rem">${t} <small class="suave">· ${quien}</small></h2><div class="rejilla">${SUBMAPAS.filter(s => s.grupo === g).map(s => {
        const c = s.cat && cat(s.cat);
        const n = Object.values(S().estado.marca).filter(m => m.submapa === s.cod).length;
        return `<div class="tarjeta" style="${c ? `border-top:5px solid ${tonoCat(s.cat)}` : g === 'normativo' ? 'border-top:5px double var(--norma)' : ''}"><div class="renglon"><b style="font-family:var(--serif);font-size:1.3rem">${s.cod}</b>${s.cod === 'S10' ? '<span class="etq verificar">voluntario</span>' : ''}</div>
          <h3>${esc(s.nombre || c?.nombre)}</h3><p style="font-size:.9rem">${esc(s.contenido || s.dibuja || s.cubre)}</p>
          ${s.trazo ? `<small>Trazo: ${esc(s.trazo)} · ${esc(s.proto)}</small>` : ''}${s.fuente ? `<small>Fuente: ${esc(s.fuente)}<br>Se contrasta con: ${s.contrasta.join(', ')}</small>` : ''}
          ${s.como ? `<small>${esc(s.como)}. ${esc(s.aporta)}</small>` : ''}${s.grupo === 'hito' ? `<small>${s.localidades.map(locEtq).join(', ')} · normativos ${s.normativos.join(', ')} · vividos ${s.vividos.join(', ')}</small><br><a href="#/hitos/${s.cod}">Ficha de hito →</a>` : ''}
          ${c ? `<details style="margin-top:.4rem"><summary>Las 5 preguntas</summary><ol style="font-size:.85rem">${c.preguntas.map((p, i) => `<li>${esc(S().textoVigente(`C${c.n}-P${i + 1}`) || p)}</li>`).join('')}</ol></details><small>${nReg(n)}</small>` : ''}</div>`;
      }).join('')}</div>`).join('')}`,
  };
}

// ---------- ficha de hito ----------
export function vistaHitos(cod) {
  const hitos = SUBMAPAS.filter(s => s.grupo === 'hito');
  const h = hitos.find(x => x.cod === cod) || hitos[0];
  const normas = Object.values(S().estado.normativo).filter(n => h.normativos.includes(n.submapa));
  const marcas = S().lista('marca', ctx.rol).filter(m => h.vividos.includes(m.submapa) && h.localidades.includes(S().estado.sesion[m.sesion]?.localidad));
  const rels = S().lista('relacion', ctx.rol);
  const panel = (titulo, pregunta, cont, color) => `<div class="tarjeta" style="border-top:5px solid ${color}"><h3>${titulo}</h3><p class="suave">${pregunta}</p>${cont}</div>`;
  return {
    html: `${tituloVista('¿Qué normas y qué usos se cruzan en este lugar?', 'Cada hito se lee con las cuatro dimensiones del prototipo, en orden.')}
      <div class="pestanas">${hitos.map(x => `<button onclick="location.hash='#/hitos/${x.cod}'" aria-selected="${x.cod === h.cod}">${x.cod}</button>`).join('')}</div>
      <h2>${h.cod} · ${esc(h.nombre)}</h2><p>${esc(h.cubre)} · Tipo: ${esc(h.tipo)} · Se abre en la sesión ${h.sesion} · ${h.localidades.map(locEtq).join(', ')}</p>
      <div class="rejilla">
        ${panel('Normativa', 'Qué normas y autoridades lo regulan, y a qué escala', normas.map(n => `<p><b>${esc(n.id)}</b> ${ejemplo(n)} ${esc(n.nombre)}<br><small>${esc(n.escala || '—')} · ${esc(n.documento)} · ${esc(n.autoridad)}</small></p>`).join('') || '<p class="suave">Sin elementos cargados.</p>', 'var(--norma)')}
        ${panel('Vivida', 'Cómo lo usa, lo nombra y lo recuerda la gente', marcas.map(m => `<p style="font-family:var(--mano)">«${esc(m.relato)}» <small>${esc(m.id)}</small></p>`).join('') || '<p class="suave">Sin marcas todavía.</p>', 'var(--vivida)')}
        ${panel('Sistémica', 'Con qué otros hitos se conecta por agua, vía, mercado o servicio', rels.filter(r => r.capa !== 'Actores y gobernanza').slice(0, 5).map(r => `<p>${esc(r.origen.nombre)} → ${esc(r.destino.nombre)} <small>(${esc(r.etiqueta)})</small></p>`).join('') || '<p class="suave">Sin relaciones.</p>', 'var(--d-funcional)')}
        ${panel('De mediación', 'Quién decide sobre él y quién no fue consultado', Object.values(S().estado.marca).filter(m => ['S08', 'S09'].includes(m.submapa) && S().puedeVer(ctx.rol, 'marca', m)).map(m => `<p style="font-family:var(--mano)">«${esc(m.relato)}»</p>`).join('') || '<p class="suave">Sin marcas.</p>', 'var(--d-politica)')}
      </div>`,
  };
}

// ---------- giga-mapa base ----------
export function vistaGiga() {
  const rels = S().lista('relacion', ctx.rol);
  const nodos = new Map();
  for (const r of rels) for (const n of [r.origen, r.destino]) if (!nodos.has(n.nombre)) nodos.set(n.nombre, { ...n, x: 0, y: 0, vx: 0, vy: 0 });
  const ns = [...nodos.values()];
  // Disposición determinista: cada municipio a su lado del límite; el nodo con más vínculos al centro de su lado.
  const grado = n => rels.filter(r => r.origen.nombre === n.nombre || r.destino.nombre === n.nombre).length;
  const lados = { 'Municipio A': [210, 265], 'Municipio B': [610, 265] };
  const porMun = {}; ns.forEach(n => (porMun[lados[n.municipio] ? n.municipio : 'Municipio B'] ||= []).push(n));
  for (const [mun, lista] of Object.entries(porMun)) {
    lista.sort((a, b) => grado(b) - grado(a));
    const [cx, cy] = lados[mun];
    lista.forEach((n, i) => {
      if (i === 0) { n.x = cx; n.y = cy; return; }
      const a = -Math.PI / 2 + ((i - 1) / Math.max(1, lista.length - 1)) * Math.PI * 2;
      n.x = Math.max(70, Math.min(730, cx + Math.cos(a) * 140)); n.y = Math.max(50, Math.min(480, cy + Math.sin(a) * 175));
    });
  }
  const cruza = r => r.origen.municipio !== r.destino.municipio;
  const forma = t => t === 'servicio' ? 'rect' : t === 'actor' ? 'rombo' : 'circulo';
  const nodo = n => { const s = forma(n.tipo); const sh = s === 'rect' ? `<rect x="-10" y="-10" width="20" height="20" fill="#fff" stroke="var(--tinta)" stroke-width="2.5"/>` : s === 'rombo' ? `<path d="M0 -13 L13 0 L0 13 L-13 0Z" fill="#fff" stroke="var(--d-politica)" stroke-width="2.5"/>` : `<circle r="11" fill="#fff" stroke="var(--vivida)" stroke-width="2.5"/>`; return `<g transform="translate(${n.x},${n.y})" data-nodo="${esc(n.nombre)}" style="cursor:grab">${sh}<text y="26" text-anchor="middle" font-size="11" font-family="var(--sans)">${esc(n.nombre)}</text></g>`; };
  return {
    html: `${tituloVista('¿Qué se conecta con qué más allá del límite?', 'Lugares, actores, servicios y flujos que salen de las marcas. Las relaciones que cruzan el límite municipal se resaltan y no se recortan. En V1 es una vista básica de lectura y de adición de relaciones.')}
      <div class="rejilla-2"><div class="mapa-marco"><svg viewBox="0 0 800 540" id="red" role="img" aria-label="Red de relaciones">
        <line x1="420" y1="0" x2="420" y2="540" stroke="var(--norma)" stroke-width="2" stroke-dasharray="8 5"/><text x="428" y="18" font-size="11" fill="var(--norma)" font-weight="700">límite municipal (EJEMPLO)</text>
        <text x="20" y="530" font-size="12" font-weight="700" fill="#686d75">Municipio A (EJEMPLO)</text><text x="640" y="530" font-size="12" font-weight="700" fill="#686d75">Municipio B (EJEMPLO)</text>
        ${rels.map(r => { const a = nodos.get(r.origen.nombre), b = nodos.get(r.destino.nombre); return `<g><line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${cruza(r) ? 'var(--alerta)' : '#a3a49e'}" stroke-width="${cruza(r) ? 4 : 2}" ${r.tipoRel === 'actor' ? 'stroke-dasharray="4 4"' : ''}/><text x="${(a.x + b.x) / 2}" y="${(a.y + b.y) / 2 - 6}" font-size="10" text-anchor="middle" fill="${cruza(r) ? 'var(--alerta)' : '#6b6458'}">${esc(r.etiqueta)}${cruza(r) ? ' ⇄' : ''}</text></g>`; }).join('')}
        ${ns.map(nodo).join('')}</svg></div>
      <div class="tarjeta"><h3>Leyenda</h3><p>○ lugar · □ servicio · ◇ actor · <b style="color:var(--alerta)">línea gruesa</b>: cruza el límite</p><p>${nReg(rels.length)} relaciones · ${rels.filter(cruza).length} cruzan el límite</p>
        <p class="suave">La red no depende de que las marcas tengan coordenadas.</p>
        ${esEquipo() ? `<h3>Añadir relación</h3><label>Desde</label><input id="o" list="nl"><label>Hasta</label><input id="d" list="nl"><datalist id="nl">${ns.map(n => `<option value="${esc(n.nombre)}">`).join('')}</datalist>
        <label>Qué la une</label><input id="e"><label>Tipo</label><select id="t"><option value="flujo">Flujo</option><option value="servicio">Servicio</option><option value="actor">Actor</option></select><label>Capa del giga-mapa</label><select id="cg">${CAPAS_GIGA.filter(c => c.id !== 'Base oficial').map(c => `<option ${c.id === 'Movilidad y servicios' ? 'selected' : ''}>${esc(c.id)}</option>`).join('')}</select>
        <label>Municipio del destino (si es nuevo)</label><select id="mu"><option>Municipio A</option><option>Municipio B</option><option>Otro</option></select>
        <button class="btn principal" id="g" style="margin-top:.6rem">Añadir</button>` : ''}</div></div>`,
    montar(el) {
      const svg = $('#red', el); let arr = null;
      svg.addEventListener('pointerdown', e => { const g = e.target.closest('[data-nodo]'); if (g) { arr = g; g.setPointerCapture(e.pointerId); } });
      svg.addEventListener('pointermove', e => { if (!arr) return; const [x, y] = puntoSVG(svg, e); arr.setAttribute('transform', `translate(${x},${y})`); });
      svg.addEventListener('pointerup', () => arr = null);
      $('#g', el)?.addEventListener('click', () => {
        const busca = nom => nodos.get(nom) || { nombre: nom, tipo: $('#t', el).value === 'actor' ? 'actor' : 'lugar', municipio: $('#mu', el).value };
        const o = busca($('#o', el).value), d = busca($('#d', el).value);
        if (!o.nombre || !d.nombre) return toast('Complete desde y hasta.', true);
        if (intentar(() => S().registrar('relacion', { origen: { nombre: o.nombre, tipo: o.tipo, municipio: o.municipio }, destino: { nombre: d.nombre, tipo: d.tipo, municipio: d.municipio }, tipoRel: $('#t', el).value, etiqueta: $('#e', el).value, capa: $('#cg', el).value, sesion: sesionActiva() }, A()), 'Relación añadida')) rerender();
      });
    },
  };
}

// ---------- mapas de la tesis ----------
// Tres imágenes con límites y veredas. No son el mapa base: son una capa de referencia con su procedencia (PL Mapas §3).
const enDibujo = () => { const sid = sesionActiva(); const sa = sid && S().estado.sesion[sid]; return sa && sa.estado === 'abierta' && sa.momento === 3 ? sid : null; };
export function figuraMapaTesis(m, { chica = false } = {}) {
  return `<figure class="tarjeta" style="margin:0">
    <button class="mapa-tesis" data-ver="${esc(m.id)}" aria-label="Ver grande: ${esc(m.titulo)}" style="display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in"><img src="${esc(m.archivo)}" alt="${esc(m.titulo)}. ${esc(m.muestra)}" width="${m.ancho}" height="${m.alto}" loading="lazy" style="display:block;width:100%;height:auto;border:1px solid var(--linea-2);border-radius:6px"></button>
    <figcaption style="margin-top:.6rem"><b style="font-family:var(--serif);font-size:1.15rem">${esc(m.titulo)}</b> <span class="etq verificar">Dato por verificar</span>${m.propuesta ? ' <span class="etq v2">Proposición</span>' : ''}
      ${chica ? '' : `<p style="margin:.4rem 0">${esc(m.muestra)}</p>`}
      ${m.aviso ? `<div class="aviso etico" style="margin:.4rem 0">${esc(m.aviso)}</div>` : ''}
      <p class="suave" style="margin:.3rem 0;font-size:.85rem"><b>Procedencia:</b> ${esc(PROCEDENCIA_MAPAS_TESIS)} Original: ${esc(m.original)}.</p></figcaption></figure>`;
}
export function verMapaGrande(m) {
  dialogo(`<h2>${esc(m.titulo)} <span class="etq verificar">Dato por verificar</span></h2>${m.aviso ? `<div class="aviso etico">${esc(m.aviso)}</div>` : ''}
    <div style="overflow:auto;max-height:72vh;border:1px solid var(--linea-2);border-radius:6px"><img id="img-g" src="${esc(m.archivo)}" alt="${esc(m.titulo)}. ${esc(m.muestra)}" style="display:block;width:100%;height:auto"></div>
    <div class="fila" style="margin-top:.6rem"><button class="btn" id="zmas" type="button">＋ Acercar</button><button class="btn" id="zmenos" type="button">－ Alejar</button><span class="suave">${esc(PROCEDENCIA_MAPAS_TESIS)}</span></div>`, d => {
    d.style.width = 'min(96vw, 1300px)'; let z = 100; const img = $('#img-g', d);
    const pon = () => { img.style.width = `${z}%`; img.style.maxWidth = 'none'; };
    $('#zmas', d).onclick = () => { z = Math.min(400, z + 50); pon(); }; $('#zmenos', d).onclick = () => { z = Math.max(100, z - 50); pon(); };
  });
}
let comparar = ['general', 'proposicion-proyectual'];
export function vistaMapasTesis() {
  const dib = enDibujo();
  if (dib) return { html: `${tituloVista('Mapas de la tesis', 'Mapas con límites y veredas.')}<div class="aviso">La sesión ${esc(dib)} está en el momento de dibujo. Los mapas con límites no se muestran hasta la superposición: primero dibuja el grupo, sin ver la división oficial.</div>` };
  const ms = S().mapasVisibles(ctx.rol);
  const puede = ['investigador', 'director'].includes(ctx.rol);
  const par = comparar.map(id => ms.find(m => m.id === id)).filter(Boolean);
  return {
    html: `${tituloVista('¿Cómo se ha dibujado la división del territorio?', 'Tres mapas de la tesis, con límites y veredas. Cada uno es una voz con procedencia; ninguno es el fondo del mapa.')}
      <div class="aviso"><b>No son el mapa base.</b> La planeación pide un mapa base sin límites («los límites son una capa aparte»). Estos mapas se usan como referencia en la superposición y en el análisis, no para dibujar encima. Sus archivos no declaran autor, fecha ni fuente cartográfica: quedan como <b>dato por verificar</b> hasta contrastarlos con el expediente oficial.</div>
      ${ms.length ? `<div class="rejilla-2" style="align-items:start">${ms.map(m => `<div>${figuraMapaTesis(m)}
        <div class="fila" style="margin-top:.4rem"><a class="btn chico" href="${esc(m.archivo)}" target="_blank" rel="noopener">Abrir la imagen para imprimir</a>
        ${puede ? `<label style="margin:0;font-weight:400;display:inline-flex;gap:.4rem;align-items:center">Quién lo ve <select data-nivel="${esc(m.id)}" style="min-width:170px">${NIVELES_MAPA.map(n => `<option value="${n.id}" ${m.nivel === n.id ? 'selected' : ''}>${esc(n.nombre)}</option>`).join('')}</select></label>` : `<span class="suave">Lo ve: ${esc(NIVELES_MAPA.find(n => n.id === m.nivel)?.nombre)}</span>`}</div></div>`).join('')}</div>` : '<p class="aviso">El investigador todavía no ha autorizado mostrar estos mapas a su rol.</p>'}
      ${ms.length > 1 ? `<h2 style="margin-top:1.6rem">Comparar dos mapas lado a lado</h2>
        <div class="fila">${[0, 1].map(i => `<select data-cmp="${i}">${ms.map(m => `<option value="${m.id}" ${comparar[i] === m.id ? 'selected' : ''}>${esc(m.titulo)}</option>`).join('')}</select>`).join('<span class="suave">frente a</span>')}</div>
        <div class="rejilla-2" style="align-items:start;margin-top:.6rem">${par.map(m => figuraMapaTesis(m, { chica: true })).join('')}</div>
        <p class="suave">Los tres archivos no están a la misma escala ni comparten encuadre: la comparación es visual, no métrica.</p>` : ''}
      <p class="suave" style="margin-top:1rem">${nReg(ms.length)} · Por defecto los ve solo el equipo. El investigador decide cuáles se muestran a la comunidad o al público; el cambio queda firmado.</p>`,
    montar(el) {
      $$('[data-ver]', el).forEach(b => b.onclick = () => verMapaGrande(MAPAS_TESIS.find(m => m.id === b.dataset.ver)));
      $$('[data-cmp]', el).forEach(c => c.onchange = () => { comparar[Number(c.dataset.cmp)] = c.value; rerender(); });
      $$('[data-nivel]', el).forEach(c => c.onchange = () => { const cfg = S().estado.config.general || {};
        if (c.value !== 'equipo' && !confirm('Este mapa no tiene fuente verificada. ¿Mostrarlo fuera del equipo, rotulado como dato por verificar?')) return rerender();
        if (intentar(() => S().cambiar('config', 'general', { mapasTesis: { ...(cfg.mapasTesis || {}), [c.dataset.nivel]: c.value } }, A()), 'Guardado')) rerender(); });
    },
  };
}

// ---------- catálogo de componentes y lámina de muestra del modo (prompts 6 y 25; docs/05-diseno.md) ----------
export function vistaComponentes() {
  const css = getComputedStyle(document.documentElement);
  const tk = n => `<span class="ficha-token"><i style="background:var(--${n})"></i><code>--${n}</code> ${esc(css.getPropertyValue(`--${n}`).trim())}</span>`;
  const modo = rolDe(ctx.rol).modo;
  return {
    html: `${tituloVista('Componentes y lámina de muestra', `Así se ve la plataforma en modo ${modo}. Entre con otro rol para ver los otros dos modos.`)}
      <div class="muestra"><h3>Colores</h3>
        <p><b>Superficies y tinta</b><br>${['papel', 'papel-2', 'papel-3', 'tinta', 'tinta-2', 'tinta-3', 'linea-2', 'rejilla'].map(tk).join('')}</p>
        <p><b>Dos voces</b><br>${['norma', 'vivida'].map(tk).join('')} <span class="leyenda-voz"><span class="lin-norma"></span> norma</span> <span class="leyenda-voz"><span class="lin-vivida"></span> vivido</span></p>
        <p><b>Grupos, dimensiones y estados</b><br>${['g1', 'g2', 'g3', 'g4', 'd-funcional', 'd-simbolica', 'd-politica', 'ok', 'alerta', 'ejemplo', 'verificar'].map(tk).join('')}</p></div>
      <div class="muestra"><h3>Letra</h3><p style="font-family:var(--serif);font-size:1.6rem;margin:0">Títulos y preguntas: ¿hasta dónde llega nuestro territorio?</p><p style="margin:.3rem 0">Texto corriente, en español llano.</p><p style="font-family:var(--mano);font-size:1.2rem;margin:0">«Lo que dijo el grupo, con sus palabras» (EJEMPLO)</p></div>
      <div class="muestra"><h3>Botones y opciones</h3><div class="fila"><button class="btn principal">Acción principal</button><button class="btn">Acción secundaria</button><button class="btn chico">Pequeño</button><button class="btn peligro">Cuidado</button></div>
        <div class="opciones" style="margin-top:.6rem">${opcion('a', 'Opción elegida', true, 'con ayuda')}${opcion('b', 'Otra opción', false)}</div>
        <label style="display:flex;gap:.5rem;align-items:center;font-weight:400;margin-top:.6rem"><input type="checkbox" checked> Casilla de toque</label></div>
      <div class="muestra"><h3>Las cuatro lecturas, por forma y por frase</h3><div class="fila">${[...LECTURAS, SIN_LECTURA].map(l => `<span style="display:inline-flex;align-items:center;gap:.4rem"><svg viewBox="0 0 20 20" width="30" height="30" aria-hidden="true">${formaLectura(l.forma)}</svg> «${esc(l.llano)}» ${modoAnalisis() ? `<small class="suave">(${esc(l.id)})</small>` : ''}</span>`).join('')}</div></div>
      <div class="muestra"><h3>Etiquetas y avisos</h3><p><span class="etq ejemplo">Ejemplo</span> <span class="etq verificar">Dato por verificar</span> <span class="etq sugerencia">Sugerencia</span> <span class="etq emergente">Emergente</span> <span class="etq v2">V2</span></p>
        <div class="aviso">Aviso corriente.</div><div class="aviso ok">Algo quedó hecho.</div><div class="aviso etico">Nota ética.</div></div>
      <div class="muestra"><h3>Tarjeta, pregunta y cifra con sus registros</h3><div class="rejilla-2"><div class="tarjeta firmada" style="--firma:var(--g1)"><b>SD-S01-S01-G1-M01</b> <span class="etq ejemplo">Ejemplo</span><p style="font-family:var(--mano);font-size:1.1rem">«Relato del grupo»</p>${nReg(1)}</div>
        <div class="pregunta-grande" style="--tono:var(--d-funcional)"><div class="renglon"><span>1. Categoría</span><b>Pregunta 1 de 5</b></div><p class="texto">${esc(CATEGORIAS[0].preguntas[0])}</p></div></div></div>
      <div class="muestra"><h3>Mesa de capas</h3><div class="mapa-marco" style="max-width:640px">${mapaSVG({ normativos: Object.values(S().estado.normativo).slice(0, 2), marcas: S().lista('marca', ctx.rol).slice(0, 2), capas: { norma: { N2: true, N4: true } } })}</div><p class="suave">En esta muestra la norma está encendida para comparar las dos voces. En la plataforma viene apagada.</p></div>`,
  };
}

// ---------- mapa base real y acercamiento ----------
// El mapa base se descargó de una fuente con procedencia y no lleva límites: sobre él se puede trabajar desde el dibujo.
const vistaMapa = { zoom: 1, cx: ANCHO / 2, cy: ALTO / 2, ver: { agua: true, rios: true, vias: true, lugares: true } };
function controlesZoom() {
  return `<div class="zoom-mapa no-imprimir" role="group" aria-label="Acercar y mover el mapa"><button class="btn chico" data-z="mas" aria-label="Acercar">＋</button><button class="btn chico" data-z="menos" aria-label="Alejar">－</button><button class="btn chico" data-z="O" aria-label="Mover al oeste">←</button><button class="btn chico" data-z="N" aria-label="Mover al norte">↑</button><button class="btn chico" data-z="S" aria-label="Mover al sur">↓</button><button class="btn chico" data-z="E" aria-label="Mover al este">→</button><button class="btn chico" data-z="todo">Ver todo</button><span class="suave">Acercamiento × ${vistaMapa.zoom}</span></div>`;
}
function montarZoom(el) {
  $$('[data-z]', el).forEach(b => b.onclick = () => { const v = vistaMapa, paso = ANCHO / v.zoom / 3;
    ({ mas: () => { v.zoom = Math.min(16, v.zoom * 2); }, menos: () => { v.zoom = Math.max(1, v.zoom / 2); }, todo: () => { v.zoom = 1; v.cx = ANCHO / 2; v.cy = ALTO / 2; },
      O: () => { v.cx -= paso; }, E: () => { v.cx += paso; }, N: () => { v.cy -= paso * ALTO / ANCHO; }, S: () => { v.cy += paso * ALTO / ANCHO; } })[b.dataset.z]();
    const mw = ANCHO / v.zoom / 2, mh = ALTO / v.zoom / 2; v.cx = Math.min(ANCHO - mw, Math.max(mw, v.cx)); v.cy = Math.min(ALTO - mh, Math.max(mh, v.cy)); rerender(); });
  // Doble toque sobre el mapa: acerca a ese punto.
  $('#mapa svg', el)?.addEventListener('dblclick', e => { const [x, y] = puntoSVG(e.currentTarget, e); vistaMapa.cx = x; vistaMapa.cy = y; vistaMapa.zoom = Math.min(16, vistaMapa.zoom * 2); rerender(); });
}
export function vistaBase() {
  const ind = indiceBase();
  if (!ind) return { html: `${tituloVista('Mapa base real', 'Todavía no hay un mapa base descargado en este equipo.')}<div class="aviso">Falta la carpeta <code>mapas/base/</code>. Se genera con <code>node herramientas/osm-a-geojson.mjs</code> (docs/15-fuentes-de-mapas.md).</div>` };
  const pl = S().planoOficial(); const activo = !!pl?.base; const puede = ctx.rol === 'investigador';
  const CAPAS = [['agua', 'Embalse, lagunas y cuerpos de agua'], ['rios', 'Ríos y quebradas'], ['vias', 'Vías, carreteables y caminos'], ['lugares', 'Poblados, caseríos, parajes y cerros']];
  return {
    html: `${tituloVista('¿Cómo es la región, antes de cualquier límite?', 'Agua, vías y lugares, con coordenadas reales. Sin límites municipales, de corregimiento ni de vereda: esos son una capa aparte.')}
      <div class="rejilla-2" style="align-items:start"><div><div class="mapa-marco" id="mapa">${mapaSVG({ real: { crs: ind.sistema, caja: ind.caja }, capas: { norma: {}, rejilla: activo }, marcas: [], vista: vistaMapa, verBase: vistaMapa.ver })}</div>
        ${controlesZoom()}
        <div class="zoom-mapa no-imprimir"><span class="suave">Ir a:</span>${LOCALIDADES.map(l => `<button class="btn chico" data-ir="${esc(l.nombre)}">${esc(l.nombre)}</button>`).join('')}</div>
        <p class="suave">Doble toque para acercar a un punto. Al acercar aparecen caseríos (× 2) y parajes, cerros y quebradas menores (× 4). Pase el cursor por un río o una vía para ver su nombre.</p>
        <button class="btn chico" id="base-svg">⬇ Imagen de este mapa (SVG, para imprimir en pliego)</button></div>
      <div>
        <div class="tarjeta"><h3>Capas del mapa base</h3>${CAPAS.map(([k, n]) => `<label style="display:flex;gap:.5rem;align-items:center;font-weight:400"><input type="checkbox" data-vb="${k}" ${vistaMapa.ver[k] !== false ? 'checked' : ''}> ${esc(n)} <small class="suave">(${ind.capas.find(c => c.id === (k === 'rios' ? 'hidrografia' : k))?.elementos ?? '—'})</small></label>`).join('')}</div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Procedencia <span class="etq verificar">No oficial</span></h3>
          <p><b>Fuente:</b> ${esc(ind.fuente)}.<br><b>Datos al:</b> ${esc((ind.datosAl || '').slice(0, 10))}.<br><b>Sistema:</b> ${esc(ind.sistema)}.<br><b>Contenido:</b> ${esc(ind.contenido)}</p>
          <p class="suave">${esc(ind.estado)}</p><p class="suave"><b>Licencia:</b> ${esc(ind.licencia)}</p></div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Plano de trabajo de la mesa</h3>
          ${activo ? `<div class="aviso ok">Este mapa <b>es</b> el plano de trabajo: las marcas se ubican sobre él y guardan coordenadas reales. Los datos de EJEMPLO no se dibujan aquí.</div>${puede ? '<button class="btn" id="base-off">Volver al plano de EJEMPLO</button>' : ''}`
            : `<p>La mesa usa hoy ${pl ? 'un plano armado con las geometrías oficiales cargadas' : 'el plano de EJEMPLO'}. Para trabajar con sesiones reales, use este mapa como plano de trabajo.</p>${puede ? '<button class="btn principal" id="base-on">Usar este mapa como plano de trabajo</button>' : '<p class="suave">Lo activa el investigador.</p>'}`}
          <p class="suave" style="margin-top:.5rem">El cambio queda firmado. Los límites oficiales se cargan aparte, en «Capa normativa», cada uno con su fuente.</p></div>
      </div></div>`,
    montar(el) {
      montarZoom(el);
      $$('[data-vb]', el).forEach(c => c.onchange = () => { vistaMapa.ver[c.dataset.vb] = c.checked; rerender(); });
      // «Ir a» usa la coordenada que trae el propio mapa base para ese nombre: nada se ubica de memoria.
      $$('[data-ir]', el).forEach(b => b.onclick = () => { const l = lugaresBase().find(x => x.properties.nombre === b.dataset.ir && ['cabecera o centro mayor', 'centro poblado'].includes(x.properties.tipo));
        if (!l) return toast(`El mapa base no trae un centro poblado llamado «${b.dataset.ir}».`, true);
        const [x, y] = transformacion(ind.caja).aPlano(l.geometry.coordinates); vistaMapa.cx = x; vistaMapa.cy = y; vistaMapa.zoom = 4; rerender(); });
      $('#base-on', el)?.addEventListener('click', () => { if (confirm('La mesa pasará a este mapa real. Los datos de EJEMPLO dejan de dibujarse en la mesa (no se borran). ¿Seguir?') && intentar(() => S().cambiar('config', 'general', { planoOficial: { crs: ind.sistema, caja: ind.caja, base: true, fijado: new Date().toISOString() } }, A()), 'La mesa trabaja ahora sobre el mapa base real')) rerender(); });
      $('#base-off', el)?.addEventListener('click', () => { if (intentar(() => S().cambiar('config', 'general', { planoOficial: null }, A()), 'La mesa volvió al plano de EJEMPLO')) rerender(); });
      $('#base-svg', el).onclick = () => { const css = getComputedStyle(document.documentElement); descargar(`mapa-base-${(ind.datosAl || '').slice(0, 10)}.svg`, new XMLSerializer().serializeToString($('#mapa svg', el)).replace(/var\(--([a-z0-9-]+)(?:,[^)]*)?\)/g, (m, n) => css.getPropertyValue(`--${n}`).trim() || m), 'image/svg+xml'); };
    },
  };
}
