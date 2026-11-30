// Vistas para el equipo y los pares, y salidas de V1.
import { MATRIZ_ML_PROTOTIPO, RIESGOS, CRITERIOS_CAMPO, CRITERIOS_CIERRE, HIPOTESIS, FAMILIAS, CRUCES, TIPOS_ENTREVISTA, PERFILES, GUIAS,
  LOCALIDADES, POSICIONES, CATEGORIAS, LECTURAS, SIN_LECTURA, DIM_PROTOTIPO, TEXTO_PRESENTACION, MOMENTOS, INDICADORES_VALIDACION, SERVICIOS, MEDIOS, TIPOS_MARCA, itemsExpertos, ESCALA_COMPRENSIBILIDAD, PARTES_DISPOSITIVO, PROCEDENCIA_MAPAS_TESIS } from './fuentes.js';
import { ctx, esc, $, $$, toast, intentar, actor, lectura, locEtq, cat, catEtq, tonoCat, ejemplo, firma, fecha, nReg, tituloVista, huellaCodigo, nuevoCodigoAcceso,
  dialogo, opcion, grupoOpciones, descargar, aCSV, esEquipo, modoAnalisis, rolDe } from './ui.js';
import { mapaSVG } from './mapa.js';
import { descargarCopia, leerCopia, exportacionCompleta } from './copias.js';
import { tarjetaFicha, tarjetaMarca } from './vistas.js';
import { formValoracionInst, montarValoracionInst, guardarValoracionInst, RECONOCE } from './taller.js';
import { cvr, icvi, reducir, posicionEn, POS_PLURALIDAD } from './store.js';

const S = () => ctx.store;
const A = () => ({ actor: actor() });
const rerender = () => window.dispatchEvent(new HashChangeEvent('hashchange'));
const sinPermiso = txt => ({ html: `<div class="aviso">${txt}</div>` });

// ---------- marco lógico vivo ----------
export function vistaMarco() {
  if (!esEquipo()) return sinPermiso('El tablero del marco lógico es para el equipo y los pares; no se muestra en el taller.');
  const st = S(); const ind = st.indicadores(); const hip = st.hipotesisEstado(); const cr = st.criterios();
  const fallas = Object.values(st.estado.falla).sort((a, b) => (b.creado?.ts || '').localeCompare(a.creado?.ts || ''));
  const vars = Object.values(st.estado.variable);
  const acts = Object.values(st.estado.actividad).sort((a, b) => a.mesPrevisto.localeCompare(b.mesPrevisto));
  const vi = st.validacionInstrumentos();
  const check = c => `<span style="font-size:1.2rem">${c.ok ? '☑' : '☐'}</span>`;
  return {
    html: `${tituloVista('¿Cumple V1 lo que planeó el marco lógico?', 'Los indicadores metodológicos se cuentan desde los registros. Los analíticos solo aparecen cuando la comunidad los nombra.')}
      <div class="pestanas" role="tablist">${['Matriz e indicadores', 'Hipótesis', 'Supuestos y riesgos', 'Fallas del prototipo', 'Criterios de cierre', 'Cronograma', 'Validación de instrumentos'].map((t, i) => `<button data-tab="${i}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
      <section data-panel="0">
        <h2>Matriz de marco lógico del prototipo <small class="suave">(Planeación, sección 5)</small></h2>
        <div class="tabla-scroll"><table><thead><tr><th>Nivel</th><th>Resumen narrativo</th><th>Indicadores metodológicos</th><th>Medios de verificación</th><th>Supuestos</th></tr></thead><tbody>${MATRIZ_ML_PROTOTIPO.map(r => `<tr><td><b>${esc(r.nivel)}</b></td><td>${esc(r.resumen)}</td><td>${esc(r.ind)}</td><td>${esc(r.mv)}</td><td>${esc(r.sup)}</td></tr>`).join('')}</tbody></table></div>
        <p class="suave">La matriz de la tesis (fin, propósito, C1, C2, C3) se incorpora textual desde el Documento de Candidatura cuando esté en fuentes/ <span class="etq verificar">Dato por verificar</span>.</p>
        <h2 style="margin-top:1.4rem">Indicadores metodológicos <small class="suave">(Planeación, pestaña Marco lógico §7) · calculados, no digitados</small></h2>
        <div class="tabla-scroll"><table><thead><tr><th>Código</th><th>Nivel</th><th>Indicador</th><th>Valor</th><th>Meta</th><th>Medio de verificación</th><th></th></tr></thead><tbody>${ind.map(i => `<tr><td><b>${esc(i.id)}</b></td><td>${esc(i.nivel)}</td><td>${esc(i.nombre)}${i.nota ? `<br><small class="suave">${esc(i.nota)}</small>` : ''}</td><td style="font-family:var(--serif);font-size:1.15rem;white-space:nowrap">${i.valor == null ? '—' : esc(i.valor)}</td><td>${esc(i.meta)}</td><td>${esc(i.mv)}</td><td><button class="btn chico" data-mv="${esc(i.id)}">⬇ Registros (${i.registros.length})</button></td></tr>`).join('')}</tbody></table></div>
        <p class="suave">Las metas «por definir» las fija el investigador; la plataforma no las propone.</p>
        <h2 style="margin-top:1.4rem">Indicadores analíticos <span class="etq emergente">emergente</span></h2>
        <p class="suave">No se precargan. Solo variables nombradas en campo, con su lectura y el indicador que se acuerde.</p>
        <table><thead><tr><th>Variable (nombre del grupo)</th><th>Lectura</th><th>Evidencia</th><th>Indicador acordado</th></tr></thead><tbody>${vars.map(v => `<tr><td style="font-family:var(--mano)">${esc(v.nombreComunitario)} ${ejemplo(v)}</td><td>${lectura(v.lectura)}</td><td>${v.fichas.length} fichas</td><td>${esc(v.indicador || 'por acordar')}</td></tr>`).join('') || '<tr><td colspan="4">Ninguna todavía.</td></tr>'}</tbody></table>
      </section>
      <section data-panel="1" hidden><h2>Ocho hipótesis de diseño</h2><div class="rejilla">${hip.map(h => `<div class="tarjeta"><b style="font-family:var(--serif);font-size:1.4rem">H${h.n}</b> <span class="etq">${esc(h.estado)}</span><h3>${esc(h.conjetura)}</h3><p><b>Señal de refutación:</b> ${esc(h.refutacion)}</p><p class="suave">Qué cambiaría en V2: ${esc(h.v2)}</p>
        <p>${h.evidencias.length} evidencias: ${h.evidencias.map(esc).join(', ') || '—'}</p>
        ${ctx.rol === 'investigador' ? `<select data-hip="${h.n}">${['abierta', 'sostenida', 'refutada', 'modificada'].map(x => `<option ${x === h.estado ? 'selected' : ''}>${x}</option>`).join('')}</select><input data-hipnota="${h.n}" placeholder="Nota y evidencia del cambio de estado" value="${esc(h.nota)}" style="margin-top:.4rem">` : ''}</div>`).join('')}</div></section>
      <section data-panel="2" hidden><h2>Bitácora de riesgos <small class="suave">(Planeación, sección 11)</small></h2><table><thead><tr><th>Riesgo</th><th>Efecto sobre V1</th><th>Mitigación</th><th>Seguimiento</th></tr></thead><tbody>${RIESGOS.map((r, i) => { const reg = st.estado.nota[`riesgo-${i}`]; return `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td><input data-riesgo="${i}" value="${esc(reg?.texto || '')}" placeholder="Anotar"></td></tr>`; }).join('')}</tbody></table></section>
      <section data-panel="3" hidden><h2>Bitácora de fallas del prototipo (${fallas.length})</h2><p class="suave">Lo que no se entendió, lo que se pidió, lo que el grupo cambió. Entrada rápida con el botón «Anotar falla».</p>
        <table><thead><tr><th>Cuándo</th><th>Sesión</th><th>Tipo</th><th>Qué pasó</th><th>Hipótesis</th><th>Firma</th></tr></thead><tbody>${fallas.map(f => `<tr><td>${fecha(f.creado?.ts)}</td><td>${esc(f.sesion || '—')}</td><td>${esc(f.tipoFalla)}</td><td>${esc(f.que)}</td><td>${f.hipotesis ? `H${f.hipotesis}` : '—'}</td><td>${firma(f.creado?.por)}</td></tr>`).join('')}</tbody></table></section>
      <section data-panel="4" hidden><h2>V1 está lista para campo cuando</h2>${CRITERIOS_CAMPO.map(c => `<p>${check(cr.campo[c.id])} ${esc(c.texto)}<br><small class="suave">${esc(cr.campo[c.id].razon)}</small></p>`).join('')}
        <h2>V1 se cierra cuando</h2>${CRITERIOS_CIERRE.map(c => `<p>${check(cr.cierre[c.id])} ${esc(c.texto)}<br><small class="suave">${esc(cr.cierre[c.id].razon)}</small></p>`).join('')}
        <p class="suave">Cada estado se calcula desde los datos. Los que dependen de un documento externo (aval, acta de formación, prueba sin conexión) se registran en Datos y ética.</p></section>
      <section data-panel="5" hidden><h2>Cronograma de actividades <small class="suave">(fuente de IM-12)</small></h2>
        <p class="suave">Una actividad cuenta como cumplida si se cerró dentro de su mes previsto o antes.</p>
        <table><thead><tr><th>Código</th><th>Actividad</th><th>Componente</th><th>Mes previsto</th><th>Cierre</th><th>Estado</th></tr></thead><tbody>${acts.map(a => `<tr><td>${esc(a.id)}</td><td>${esc(a.nombre)}</td><td>${esc(a.componente || '—')}</td><td>${esc(a.mesPrevisto)}</td><td>${a.fechaCierre ? esc(a.fechaCierre) : ctx.rol === 'investigador' ? `<input type="date" data-cierre="${esc(a.id)}" style="max-width:170px">` : '—'}</td><td>${!a.fechaCierre ? 'Pendiente' : a.fechaCierre.slice(0, 7) <= a.mesPrevisto ? 'Cerrada en su mes' : 'Cerrada después de su mes'}</td></tr>`).join('') || '<tr><td colspan="6">No hay actividades registradas.</td></tr>'}</tbody></table>
        ${ctx.rol === 'investigador' ? `<div class="tarjeta" style="margin-top:1rem;max-width:720px"><h3>Nueva actividad</h3><label for="an">Actividad</label><input id="an"><div class="rejilla"><div><label for="ac">Componente</label><select id="ac">${MATRIZ_ML_PROTOTIPO.map(r => `<option>${esc(r.nivel)}</option>`).join('')}</select></div><div><label for="am">Mes previsto</label><input id="am" type="month"></div></div><button class="btn" id="ag" style="margin-top:.6rem">Guardar actividad</button></div>` : ''}</section>
      <section data-panel="6" hidden><h2>Validación de instrumentos en tres dimensiones <small class="suave">(nivel de instrumentos, PL §6)</small></h2>
        <div class="rejilla">
          <div class="tarjeta"><h3>Comunidad</h3><p>${esc(vi.comunidad.resumen)}</p><table><thead><tr><th>Parte</th>${ESCALA_COMPRENSIBILIDAD.map(e => `<th title="${esc(e.nombre)}">${e.simbolo} ${esc(e.nombre)}</th>`).join('')}<th>Sin acuerdo</th></tr></thead><tbody>${vi.comunidad.porParte.map(p => `<tr><td>${esc(p.nombre)}</td>${ESCALA_COMPRENSIBILIDAD.map(e => `<td>${p.niveles[e.id]}</td>`).join('')}<td>${p.sinAcuerdo}</td></tr>`).join('')}</tbody></table><p class="suave" style="margin-top:.4rem">Cada cifra es un número de sesiones. Valoración del grupo, oral y visual; el desacuerdo no se promedia.</p></div>
          <div class="tarjeta"><h3>Instituciones</h3><p>${esc(vi.instituciones.resumen)}</p>${RECONOCE.map(([id, t]) => `<div class="renglon"><span>${t}</span><b>${vi.instituciones.registros.filter(l => l.reconoce === id).length}</b></div>`).join('')}<a href="#/institucional" class="suave">Ver valoraciones →</a></div>
          <div class="tarjeta"><h3>Pares</h3><p>${esc(vi.pares.resumen)}</p><p><a href="#/expertos">Juicio de expertos →</a></p><p class="suave">Auditorías y dictámenes registrados abajo: ${vi.manual.filter(m => m.dimension === 'pares').length}</p></div>
        </div>
        <h3 style="margin-top:1rem">Registro de validación</h3>
        <table><thead><tr><th>Código</th><th>Dimensión</th><th>Instrumento</th><th>Resultado</th><th>Firma</th></tr></thead><tbody>${vi.manual.map(m => `<tr><td>${esc(m.id)}</td><td>${esc(m.dimension)}</td><td>${esc(m.instrumento)}</td><td>${esc(m.resultado)}</td><td>${firma(m.creado?.por)}</td></tr>`).join('') || '<tr><td colspan="5">Sin registros todavía.</td></tr>'}</tbody></table>
        ${['investigador', 'director'].includes(ctx.rol) ? `<div class="tarjeta" style="margin-top:1rem;max-width:720px"><h3>Registrar una validación</h3><div class="rejilla"><div><label for="vd">Dimensión</label><select id="vd"><option value="comunidad">Comunidad</option><option value="instituciones">Instituciones</option><option value="pares">Pares (auditoría o dictamen)</option></select></div><div><label for="vin">Instrumento</label><input id="vin" placeholder="Ej.: ficha de contraste"></div></div><label for="vr">Resultado, tal como se dio</label><textarea id="vr"></textarea><button class="btn" id="vg" style="margin-top:.6rem">Guardar</button></div>` : ''}</section>`,
    montar(el) {
      $$('[data-tab]', el).forEach(b => b.onclick = () => { $$('[data-tab]', el).forEach(x => x.setAttribute('aria-selected', x === b)); $$('[data-panel]', el).forEach(p => p.hidden = p.dataset.panel !== b.dataset.tab); });
      $$('[data-mv]', el).forEach(b => b.onclick = () => { const i = ind.find(x => x.id === b.dataset.mv); descargar(`verificacion-${i.id}.json`, { codigo: i.id, indicador: i.nombre, nivel: i.nivel, valor: i.valor, meta: i.meta, nota: i.nota, registros: i.registros }); });
      $('#ag', el)?.addEventListener('click', () => { if (intentar(() => S().registrar('actividad', { nombre: $('#an', el).value, componente: $('#ac', el).value, mesPrevisto: $('#am', el).value, fechaCierre: null }, A()), 'Actividad guardada')) rerender(); });
      $$('[data-cierre]', el).forEach(i => i.onchange = () => { if (i.value && intentar(() => S().cambiar('actividad', i.dataset.cierre, { fechaCierre: i.value }, A()), 'Cierre registrado')) rerender(); });
      $('#vg', el)?.addEventListener('click', () => { if (intentar(() => S().registrar('validacion', { dimension: $('#vd', el).value, instrumento: $('#vin', el).value, resultado: $('#vr', el).value }, A()), 'Validación registrada')) rerender(); });
      $$('[data-hip]', el).forEach(s => s.onchange = () => intentar(() => S().cambiar('hipotesis', `H${s.dataset.hip}`, { estado: s.value, nota: $(`[data-hipnota="${s.dataset.hip}"]`, el).value }, A()), 'Estado de la hipótesis actualizado'));
      $$('[data-riesgo]', el).forEach(i => i.onchange = () => { const id = `riesgo-${i.dataset.riesgo}`; intentar(() => S().estado.nota[id] ? S().cambiar('nota', id, { texto: i.value }, A()) : S().registrar('nota', { id, texto: i.value }, A()), 'Anotado'); });
    },
  };
}

// ---------- trazabilidad y versiones ----------
export function vistaTrazabilidad() {
  if (!esEquipo()) return sinPermiso('La cadena de trazabilidad es para el equipo y los pares.');
  const decs = Object.values(S().estado.decision).sort((a, b) => (a.creado?.ts || '').localeCompare(b.creado?.ts || ''));
  return {
    html: `${tituloVista('¿Qué cambió de V1 a V2 y por qué?', 'Cada cambio se lee como cadena: hallazgo, evidencia, decisión, cambio y nueva prueba. Desde cada decisión se llega a la sesión y a la evidencia.')}
      <div style="position:relative;padding-left:1.5rem;border-left:4px solid var(--tinta)">${decs.map(d => { const c = S().cadena(d.id); return `<div class="tarjeta" style="margin-bottom:1rem"><span class="etq">${esc(d.version)}</span> ${ejemplo(d)} <span class="etq ${c.completa ? 'emergente' : 'verificar'}">${c.completa ? 'cadena completa' : 'cadena incompleta'}</span> <small>${fecha(d.creado?.ts)} · sesión <a href="#/taller/${esc(d.sesion)}">${esc(d.sesion)}</a> ${d.hipotesis ? `· H${d.hipotesis}` : ''}</small>
        <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:.5rem;margin-top:.6rem;font-size:.9rem">
          <div><b>Hallazgo</b><br>${esc(d.hallazgo)}</div><div><b>Evidencia</b><br>${c.evidencia.map(e => !e.existe ? `${esc(e.id)} <small class="suave">(ya no existe)</small>` : e.tipo === 'ficha' ? `<a href="#/ficha/${esc(e.id)}">${esc(e.id)}</a>${e.marcas.map(m => `<br><small class="suave">↳ marca ${esc(m.id)} · lámina ${esc(m.lamina || '—')}</small>`).join('')}` : `${esc(e.id)} <small class="suave">(${esc(e.tipo)})</small>`).join('<br>') || '—'}</div>
          <div><b>Decisión</b><br>${esc(d.decision)}</div><div><b>Cambio</b><br>${esc(d.cambio || '—')}</div><div><b>Nueva prueba</b><br>${esc(d.nuevaPrueba || 'pendiente (V2)')}${ctx.rol === 'investigador' ? `<br><button class="btn chico" data-np="${esc(d.id)}">Anotar la nueva prueba</button>` : ''}</div></div></div>`; }).join('') || '<p>No hay decisiones registradas.</p>'}</div>
      <p class="suave">Por versión: ${['V1', 'V2', 'V3'].map(v => `${v}: ${decs.filter(d => d.version === v).length}`).join(' · ')} decisiones.</p>
      <button class="btn" id="exp">⬇ Expediente de trazabilidad (JSON)</button>`,
    montar(el) { $$('[data-np]', el).forEach(b => b.onclick = () => { const t = prompt('¿En qué sesión o prueba se volvió a probar este cambio, y qué pasó?'); if (t && intentar(() => S().cambiar('decision', b.dataset.np, { nuevaPrueba: t }, A()), 'Nueva prueba anotada')) rerender(); });
      $('#exp', el).onclick = () => descargar('expediente-trazabilidad.json', { generado: new Date().toISOString(), decisiones: decs, cadenas: decs.map(d => S().cadena(d.id)), fallas: Object.values(S().estado.falla), hipotesis: S().hipotesisEstado(), aportesInstrumento: Object.values(S().estado.aporteInstrumento) }); },
  };
}

// ---------- entrevistas ----------
export function vistaEntrevistas() {
  if (!['investigador', 'director'].includes(ctx.rol)) return sinPermiso('Las entrevistas y la codificación solo las ven el investigador y el director.');
  const ents = Object.values(S().estado.entrevista);
  const sat = S().saturacion();
  const fichas = Object.values(S().estado.ficha);
  const edita = ctx.rol === 'investigador';
  return {
    html: `${tituloVista('¿Qué evidencia dan las entrevistas que el mapa no puede dar?', 'Comparten códigos y unidad de registro con la cartografía. Nunca aparecen en el taller ni en salidas públicas sin autorización expresa.')}
      <div class="pestanas">${['Fichas de entrevista', 'Guías', 'Segmentos', 'Diario de campo', 'Triangulación', 'Saturación y pluralidad'].map((t, i) => `<button data-tab="${i}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
      <section data-panel="0"><div class="rejilla-2"><div><table><thead><tr><th>Código</th><th>Perfil</th><th>Generación</th><th>Posición</th><th>Síntesis</th><th>Códigos nuevos</th></tr></thead><tbody>${ents.map(e => `<tr><td><b>${esc(e.id)}</b> ${ejemplo(e)}<br><small>${esc(e.fecha)}</small></td><td>${esc(e.perfil)}</td><td>${esc(e.generacion)}</td><td>${esc(POSICIONES.find(p => p.id === e.posicion)?.nombre)}</td><td>${esc(e.sintesis)}</td><td>${e.codigosNuevos ? 'sí' : 'no'}</td></tr>`).join('')}</tbody></table></div>
        ${edita ? `<div class="tarjeta"><h3>Nueva ficha de entrevista</h3><div class="rejilla"><div><label>Tipo</label><select id="et">${TIPOS_ENTREVISTA.map(t => `<option value="${t.id}">${t.id} · ${t.nombre}</option>`).join('')}</select></div><div><label>Localidad</label><select id="el">${LOCALIDADES.map(l => `<option value="${l.id}">${l.nombre}</option>`).join('')}</select></div></div>
          <label>Perfil</label><select id="ep">${PERFILES.map(p => `<option>${esc(p)}</option>`).join('')}</select>
          <div class="rejilla"><div><label>Generación</label><select id="eg"><option>vivió 1999 como adulto</option><option>creció después</option></select></div><div><label>Posición declarada</label><select id="eo">${POSICIONES.map(p => `<option value="${p.id}">${p.nombre}</option>`).join('')}</select></div>
          <div><label>Fecha</label><input id="ef" type="date"></div><div><label>Lugar (sin dirección de vivienda)</label><input id="eu"></div></div>
          <label>Consentimiento</label><select id="ec"><option value="verbal">Verbal</option><option value="firmado">Firmado</option></select>
          <label>Síntesis (3 a 5 líneas, el mismo día)</label><textarea id="es"></textarea><label style="display:flex;gap:.5rem;font-weight:400"><input type="checkbox" id="en"> Aportó códigos nuevos</label>
          <label>Notas reflexivas (cómo pudo influir quien entrevistó)</label><textarea id="er"></textarea>
          <label>Audio o transcripción (queda en este equipo; no se envía fuera)</label><input type="file" id="ea" accept="audio/*,.txt,.docx">
          <button class="btn principal" id="eguardar" style="margin-top:.6rem">Guardar ficha</button></div>` : ''}</div></section>
      <section data-panel="1" hidden>${Object.entries(GUIAS).map(([k, g]) => `<div class="tarjeta" style="margin-bottom:1rem"><h3>${k} · ${esc(g.titulo)}</h3>${g.bloques ? `<table>${g.bloques.map(b => `<tr><td><b>${esc(b[0])}</b></td><td>${esc(b[1])}</td><td><i>${esc(b[2])}</i></td></tr>`).join('')}</table>` : ''}${g.juegos ? `<table>${g.juegos.map(j => `<tr><td><b>${esc(j[0])}</b></td><td>${esc(j[1])}</td><td>${esc(j[2])}</td></tr>`).join('')}</table><p><b>Seis pasos para cada incidente:</b></p><ol>${g.pasos.map(p => `<li>${esc(p)}</li>`).join('')}</ol>` : ''}</div>`).join('')}
        <div class="aviso etico">Se pregunta por experiencias, no por opiniones sobre la segregación. No se piden nombres de terceros ni hechos de violencia. Se cierra con «¿qué no le pregunté y debería saber?».</div></section>
      <section data-panel="2" hidden><table><thead><tr><th>Entrevista</th><th>Fragmento</th><th>Triple</th><th>Códigos abiertos</th><th>Enlace</th></tr></thead><tbody>${Object.values(S().estado.segmento).map(s => `<tr><td>${esc(s.entrevista)}</td><td>${esc(s.texto)}</td><td>${esc(s.dimension)} · ${esc(s.categoria)} · ${lectura(s.lectura)}</td><td>${(s.codigosAbiertos || []).map(esc).join(', ')}</td><td>${(s.fichas || []).map(f => `<a href="#/ficha/${esc(f)}">${esc(f)}</a>`).join(', ')} (${esc(s.relacion)})</td></tr>`).join('')}</tbody></table>
        ${edita ? `<div class="tarjeta" style="margin-top:1rem;max-width:720px"><h3>Nuevo segmento</h3><label>Entrevista</label><select id="se">${ents.map(e => `<option>${esc(e.id)}</option>`).join('')}</select><label>Fragmento (sin nombres ni datos que identifiquen)</label><textarea id="st"></textarea>
          <div class="rejilla"><div><label>Dimensión del prototipo</label><select id="sd">${DIM_PROTOTIPO.map(d => `<option value="${d.id}">${d.nombre}</option>`).join('')}</select></div><div><label>Categoría</label><select id="sc">${CATEGORIAS.map(c => `<option value="${c.n}">${c.n}. ${esc(c.nombre)}</option>`).join('')}</select></div><div><label>Lectura</label><select id="sl">${[...LECTURAS, SIN_LECTURA].map(l => `<option value="${l.id}">${l.id}</option>`).join('')}</select></div></div>
          <label>Códigos abiertos (en palabras del entrevistado, separados por ;)</label><input id="so"><label>Ficha que respalda o contradice</label><select id="sf"><option value="">—</option>${fichas.map(f => `<option>${esc(f.id)}</option>`).join('')}</select><select id="sr"><option value="apoya">la respalda</option><option value="contradice">la contradice</option></select>
          <button class="btn principal" id="sguardar" style="margin-top:.6rem">Guardar segmento</button></div>` : ''}</section>
      <section data-panel="3" hidden>${Object.values(S().estado.diario).map(d => `<div class="tarjeta" style="margin-bottom:.8rem"><b>${esc(d.fecha)}</b> ${ejemplo(d)}<div class="rejilla" style="margin-top:.4rem"><div><b>Visto</b><br>${esc(d.visto)}</div><div><b>Oído</b><br>${esc(d.oido)}</div><div><b>Interpretado</b><br>${esc(d.interpretado)}</div><div><b>Sentido</b><br>${esc(d.sentido)}</div></div>${d.recorrido ? `<p class="suave">Recorrido T2: ${esc(d.recorrido.salida)}–${esc(d.recorrido.llegada)} · ${esc(d.recorrido.medio)} · $${esc(d.recorrido.costo)} · ${esc(d.recorrido.tramos)}</p>` : ''}</div>`).join('')}
        ${edita ? `<div class="tarjeta" style="max-width:720px"><h3>Nueva jornada</h3><label>Fecha</label><input id="df" type="date">${['visto', 'oido', 'interpretado', 'sentido'].map(k => `<label>${{ visto: 'Lo que se vio', oido: 'Lo que se oyó', interpretado: 'Lo que se interpreta', sentido: 'Lo que se sintió' }[k]}</label><textarea id="d-${k}"></textarea>`).join('')}<button class="btn principal" id="dguardar" style="margin-top:.6rem">Guardar jornada</button></div>` : ''}</section>
      <section data-panel="4" hidden><table><thead><tr><th>Quiebre</th><th>Cartografía</th><th>Entrevista</th><th>Documento</th><th>Observación</th><th>Estado</th></tr></thead><tbody>${fichas.map(f => { const t = S().triangulacion(f.id); return `<tr><td><a href="#/ficha/${esc(f.id)}">${esc(f.id)}</a></td>${['cartografia', 'entrevista', 'documento', 'observacion'].map(k => `<td>${t.fuentes[k].length || '—'}</td>`).join('')}<td><span class="etq">${esc(t.estado)}</span></td></tr>`; }).join('')}</tbody></table>
        <p class="suave">Triangulado si lo sostienen dos fuentes o más de distinto tipo. «Una fuente» no se descarta: se busca contraste. Pregunta abierta para el investigador: ¿el elemento normativo de la ficha cuenta como fuente documental? Hoy cuenta, como dice la tabla de la pestaña de entrevistas.</p></section>
      <section data-panel="5" hidden><table><thead><tr><th>Perfil</th><th>Localidad</th><th>Entrevistas</th><th>Posiciones oídas</th><th>Serie de códigos nuevos</th><th>¿Se puede cerrar?</th></tr></thead><tbody>${sat.map(g => `<tr><td>${esc(g.perfil)}</td><td>${locEtq(g.localidad)}</td><td>${g.entrevistas.length}</td><td>${g.posiciones.map(p => esc(POSICIONES.find(x => x.id === p)?.nombre)).join(', ')}</td><td>${g.serie.map(x => x ? '●' : '○').join(' ')}</td><td>${g.cerrado ? '✔ Cerrado' : g.puedeCerrar ? `Lo decide el investigador ${ctx.rol === 'investigador' ? `<button class="btn chico" data-cerrar="${esc(g.perfil)}|${esc(g.localidad)}">Cerrar perfil</button>` : ''}` : '<b>No</b>: solo una posición registrada'}</td></tr>`).join('')}</tbody></table>
        <p class="suave">Pregunta de siempre: «¿quién piensa distinto y deberíamos oír?»</p></section>`,
    montar(el) {
      $$('[data-tab]', el).forEach(b => b.onclick = () => { $$('[data-tab]', el).forEach(x => x.setAttribute('aria-selected', x === b)); $$('[data-panel]', el).forEach(p => p.hidden = p.dataset.panel !== b.dataset.tab); });
      $$('[data-cerrar]', el).forEach(b => b.onclick = () => { const [perfil, loc] = b.dataset.cerrar.split('|'); if (confirm(`¿Cerrar el perfil «${perfil}» en ${loc}? Queda registrado.`) && intentar(() => S().cerrarPerfil(perfil, loc, A()), 'Perfil cerrado')) rerender(); });
      $('#eguardar', el)?.addEventListener('click', () => { if (intentar(() => S().registrar('entrevista', { tipoEntrevista: $('#et', el).value, localidad: $('#el', el).value, perfil: $('#ep', el).value, generacion: $('#eg', el).value, posicion: $('#eo', el).value, fecha: $('#ef', el).value, lugar: $('#eu', el).value, consentimiento: { forma: $('#ec', el).value }, sintesis: $('#es', el).value, codigosNuevos: $('#en', el).checked, notas: $('#er', el).value, entrevistador: ctx.codigo, adjunto: $('#ea', el).files[0]?.name || null }, A()), 'Ficha guardada')) rerender(); });
      $('#sguardar', el)?.addEventListener('click', () => { if (intentar(() => S().registrar('segmento', { entrevista: $('#se', el).value, texto: $('#st', el).value, dimension: $('#sd', el).value, categoria: Number($('#sc', el).value), lectura: $('#sl', el).value, codigosAbiertos: $('#so', el).value.split(';').map(x => x.trim()).filter(Boolean), fichas: $('#sf', el).value ? [$('#sf', el).value] : [], relacion: $('#sr', el).value }, A()), 'Segmento guardado')) rerender(); });
      $('#dguardar', el)?.addEventListener('click', () => { if (intentar(() => S().registrar('diario', { fecha: $('#df', el).value, ...Object.fromEntries(['visto', 'oido', 'interpretado', 'sentido'].map(k => [k, $(`#d-${k}`, el).value])), fichas: [] }, A()), 'Jornada guardada')) rerender(); });
    },
  };
}

// ---------- libro de códigos y cruces ----------
let cruceLibre = ['categoria', 'generacion'];
export function vistaCodigos() {
  if (!esEquipo()) return sinPermiso('El libro de códigos es para el equipo.');
  const reg = S().estado.familia.familias || { aprobadas: [] };
  const fichas = Object.values(S().estado.ficha);
  const ses = S().estado.sesion;
  const cruce = (filas, cols, fFila, fCol) => {
    const t = {}; for (const f of fichas) { const r = fFila(f), c = fCol(f); if (r == null || c == null) continue; for (const rr of [].concat(r)) { (t[rr] ||= {}); (t[rr][c] ||= []).push(f.id); } }
    return `<table><thead><tr><th></th>${cols.map(c => `<th>${esc(c[1])}</th>`).join('')}</tr></thead><tbody>${filas.map(r => `<tr><td>${esc(r[1])}</td>${cols.map(c => { const ids = t[r[0]]?.[c[0]] || []; return `<td data-ids="${esc(ids.join(','))}" style="cursor:${ids.length ? 'pointer' : 'default'}">${ids.length ? `${ids.length}${ids.length < 3 ? ' <span title="Muy pocos registros: no es tendencia">⚠</span>' : ''}` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;
  };
  const lecCols = [...LECTURAS, SIN_LECTURA].map(l => [l.id, l.id]);
  const catLoc = cruce(CATEGORIAS.map(c => [c.n, `${c.n}. ${c.nombre}`]), lecCols, f => f.categorias, f => f.lectura);
  const locLec = cruce(LOCALIDADES.map(l => [l.id, l.nombre]), lecCols, f => ses[f.sesion]?.localidad, f => f.lectura);
  const escLec = cruce(['Veredal', 'Corregimental', 'Municipal', 'Departamental', 'Ambiental regional', 'Nacional'].map(x => [x, x]), lecCols, f => S().estado.normativo[f.normativo]?.escala, f => f.lectura);
  const posLec = cruce(POSICIONES.slice(0, 3).map(p => [p.id, p.nombre]), lecCols, f => [...new Set(Object.values(S().estado.participante).filter(p => p.sesiones?.includes(f.sesion)).map(p => posicionEn(p, f.sesion)))], f => f.lectura);
  return {
    html: `${tituloVista('¿Con qué códigos se analiza y qué cruces salen?', 'Doce familias: cinco fijadas por la tesis (obligatorias) y siete propuestas que el investigador debe aprobar. El nombre comunitario de una variable nunca se reemplaza por un código.')}
      <table><thead><tr><th>Familia</th><th>Categorías</th><th>Origen</th><th>Se aplica a</th><th>Estado</th></tr></thead><tbody>${FAMILIAS.map(f => { const tesis = f.origen === 'tesis'; const ok = tesis || reg.aprobadas.includes(f.id); return `<tr><td><b>${esc(f.nombre)}</b></td><td>${esc(f.cats)}</td><td>${esc(tesis ? 'Tesis' : f.origen)}</td><td>${esc(f.aplica)}</td><td>${tesis ? 'Obligatoria' : ok ? 'Aprobada' : '<span class="etq sugerencia">Pendiente</span>'} ${!tesis && ctx.rol === 'investigador' ? `<button class="btn chico" data-fam="${f.id}">${ok ? 'Retirar aprobación' : 'Aprobar'}</button>` : ''}</td></tr>`; }).join('')}</tbody></table>
      <p class="suave">Cada cambio del libro queda fechado y con motivo en el registro de eventos.</p>
      <h2 style="margin-top:1.4rem">Cruces calculados</h2><p class="suave">Cada celda abre los registros que la componen. ⚠ = menos de tres registros: se muestra con advertencia y no como tendencia.</p>
      <div class="rejilla-2"><div class="tarjeta"><h3>${esc(CRUCES[0][0])}: por categoría</h3><div class="tabla-scroll">${catLoc}</div></div><div class="tarjeta"><h3>${esc(CRUCES[0][0])}: por localidad</h3>${locLec}</div></div>
      <div class="rejilla-2" style="margin-top:1rem"><div class="tarjeta"><h3>${esc(CRUCES[1][0])}</h3><p class="suave">${esc(CRUCES[1][1])}</p>${escLec}</div><div class="tarjeta"><h3>${esc(CRUCES[3][0])}</h3><p class="suave">${esc(CRUCES[3][1])}</p>${posLec}</div></div>
      <div class="tarjeta" style="margin-top:1rem"><h3>Cruce libre</h3><p class="suave">Elija dos ejes. Sirve también para categoría por generación y para lectura comunitaria frente a institucional. Tipo de hito por dimensión queda pendiente: las fichas todavía no se enlazan a un hito.</p>
        <div class="fila"><select id="cx-f">${S().ejesCruce().map(([id, n]) => `<option value="${id}" ${id === cruceLibre[0] ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><span class="suave">por</span><select id="cx-c">${S().ejesCruce().map(([id, n]) => `<option value="${id}" ${id === cruceLibre[1] ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select><button class="btn chico" id="cx-csv">⬇ Tabla (CSV)</button></div>
        ${(() => { const c = S().cruce(...cruceLibre); return c.filas.length ? `<div class="tabla-scroll"><table><thead><tr><th>${esc(c.ejeFila)} \\ ${esc(c.ejeCol)}</th>${c.cols.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${c.filas.map(r => `<tr><td>${esc(r)}</td>${c.cols.map(x => { const ids = c.celdas[r]?.[x] || []; return `<td data-ids="${esc(ids.join(','))}" style="cursor:${ids.length ? 'pointer' : 'default'}">${ids.length ? `${ids.length}${ids.length < 3 ? ' <span title="Muy pocos registros: no es tendencia">⚠</span>' : ''}` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>` : '<p class="suave">Sin registros para ese cruce.</p>'; })()}</div>
      <h2 style="margin-top:1.4rem">Códigos del libro</h2><p class="suave">Cada código lleva definición, ejemplo y criterios de inclusión y de exclusión. El «tema» agrupa códigos en el segundo ciclo. Todo cambio queda fechado en el registro de eventos: esa es la versión del libro.</p>
      <div class="rejilla-2"><div class="tabla-scroll"><table><thead><tr><th>Código</th><th>Familia</th><th>Definición</th><th>Ejemplo</th><th>Se aplica cuando</th><th>No se aplica cuando</th><th>Tema</th></tr></thead><tbody>${Object.values(S().estado.codigo).map(c => `<tr><td><b>${esc(c.codigo)}</b> ${ejemplo(c)}</td><td>${esc(FAMILIAS.find(f => f.id === c.familia)?.nombre || c.familia)}</td><td>${esc(c.definicion)}</td><td>${esc(c.ejemplo)}</td><td>${esc(c.incluye)}</td><td>${esc(c.excluye)}</td><td>${ctx.rol === 'investigador' ? `<input data-tema="${esc(c.id)}" value="${esc(c.tema || '')}" placeholder="Tema" style="min-width:110px">` : esc(c.tema || '—')}</td></tr>`).join('') || '<tr><td colspan="7" class="suave">Todavía no hay códigos.</td></tr>'}</tbody></table></div>
      ${ctx.rol === 'investigador' ? `<div class="tarjeta"><h3>Añadir un código</h3><label for="cd-c">Código</label><input id="cd-c"><label for="cd-f">Familia</label><select id="cd-f">${FAMILIAS.map(f => `<option value="${esc(f.id)}">${esc(f.nombre)}</option>`).join('')}</select><label for="cd-d">Definición</label><textarea id="cd-d"></textarea><label for="cd-e">Ejemplo (segmento o relato)</label><textarea id="cd-e"></textarea><label for="cd-i">Se aplica cuando</label><input id="cd-i"><label for="cd-x">No se aplica cuando</label><input id="cd-x"><button class="btn principal" id="cd-g" style="margin-top:.6rem">Guardar código</button></div>` : ''}</div>
      <div id="det"></div><button class="btn" id="exp">⬇ Libro y segmentos (JSON abierto)</button>`,
    montar(el) {
      $$('[data-fam]', el).forEach(b => b.onclick = () => { const motivo = prompt('Motivo del cambio (queda fechado):'); if (!motivo) return; const ap = reg.aprobadas.includes(b.dataset.fam) ? reg.aprobadas.filter(x => x !== b.dataset.fam) : [...reg.aprobadas, b.dataset.fam]; if (intentar(() => S().cambiar('familia', 'familias', { aprobadas: ap, motivo }, A()), 'Libro de códigos actualizado')) rerender(); });
      $('#cx-f', el).onchange = e => { cruceLibre[0] = e.target.value; rerender(); }; $('#cx-c', el).onchange = e => { cruceLibre[1] = e.target.value; rerender(); };
      $('#cx-csv', el).onclick = () => { const c = S().cruce(...cruceLibre); descargar(`cruce-${cruceLibre.join('-por-')}.csv`, aCSV(c.filas.map(r => ({ [c.ejeFila]: r, ...Object.fromEntries(c.cols.map(x => [x, (c.celdas[r]?.[x] || []).length])), fichas: c.cols.flatMap(x => c.celdas[r]?.[x] || []).join(' ') }))), 'text/csv'); };
      $('#cd-g', el)?.addEventListener('click', () => { if (intentar(() => S().registrar('codigo', { codigo: $('#cd-c', el).value, familia: $('#cd-f', el).value, definicion: $('#cd-d', el).value, ejemplo: $('#cd-e', el).value, incluye: $('#cd-i', el).value, excluye: $('#cd-x', el).value }, A()), 'Código guardado')) rerender(); });
      $$('[data-tema]', el).forEach(i => i.onchange = () => intentar(() => S().cambiar('codigo', i.dataset.tema, { tema: i.value.trim() }, A()), 'Tema guardado'));
      $$('[data-ids]', el).forEach(td => td.onclick = () => { const ids = td.dataset.ids.split(',').filter(Boolean); if (ids.length) $('#det', el).innerHTML = `<h3>Registros de la celda</h3><div class="rejilla">${ids.map(id => tarjetaFicha(S().estado.ficha[id])).join('')}</div>`; });
      $('#exp', el).onclick = () => descargar('libro-de-codigos.json', { nota: 'Formato abierto provisional. El estándar de intercambio cualitativo (p. ej. REFI-QDA) debe verificarse antes de implementarlo (prompt 22).', familias: FAMILIAS, aprobadas: reg.aprobadas, segmentos: Object.values(S().estado.segmento) });
    },
  };
}

// ---------- juicio de expertos ----------
// Fórmulas, umbrales y ejemplos a mano: docs/08-validez.md. La plataforma muestra los resultados; no los interpreta.
export function vistaExpertos() {
  if (!['experto', 'investigador', 'director'].includes(ctx.rol)) return sinPermiso('El juicio de expertos es para el panel y el investigador.');
  const st = S(); const vc = st.validezContenido(); const R = vc.regla;
  const evals = Object.values(st.estado.evaluacion);
  const grupos = [...new Set(vc.items.map(i => i.grupo))];
  let grupoSel = sessionStorage.getItem('fv1:exp-grupo'); if (!grupos.includes(grupoSel)) grupoSel = grupos[0];
  const cfg = st.estado.config.general || {};
  const esExp = ctx.rol === 'experto', esInv = ctx.rol === 'investigador';
  const n2 = v => v == null ? '—' : v.toFixed(2).replace('.', ',');
  const ESTADO = { supera: 'emergente', 'no supera': 'verificar', 'panel insuficiente': 'v2', 'sin evaluar': 'v2' };
  const etqEstado = i => `<span class="etq ${ESTADO[i.estado]}">${esc(i.estado)}</span>${i.motivo ? `<br><small class="suave">${esc(i.motivo)}</small>` : ''}`;
  const nSupera = vc.items.filter(i => i.estado === 'supera').length;
  const bajo = vc.items.filter(i => i.estado === 'no supera');
  const ajustados = vc.items.filter(i => i.version > 0);
  const miaDe = it => { const e = evals.find(x => x.item === it.id && x.experto === ctx.codigo); return e && Number(e.version ?? 0) === it.version ? e : {}; };
  const sel = (it, mia, k) => `<select data-it="${it.id}" data-k="${k}" style="min-width:60px"><option></option>${[1, 2, 3, 4].map(v => `<option ${Number(mia[k]) === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`;
  const fila = it => {
    const mia = esExp ? miaDe(it) : null;
    const texto = `<td><small>${it.id}${it.version ? ` · versión ${it.version}` : ''}</small><br>${esc(it.texto)}</td>`;
    if (esExp) return `<tr>${texto}<td>${sel(it, mia, 'suficiencia')}</td><td>${sel(it, mia, 'claridad')}</td><td>${sel(it, mia, 'coherencia')}</td><td>${sel(it, mia, 'relevancia')}</td><td><select data-it="${it.id}" data-k="esencial"><option></option>${['esencial', 'útil pero no esencial', 'no necesario'].map(v => `<option ${mia.esencial === v ? 'selected' : ''}>${v}</option>`).join('')}</select></td><td><input data-it="${it.id}" data-k="comentario" value="${esc(mia.comentario || '')}"></td></tr>`;
    return `<tr>${texto}<td>${it.n}</td><td>${it.n ? `${it.nEsencial} de ${it.n}` : '—'}</td><td>${n2(it.cvr)}</td><td>${n2(it.cvrMin)}${it.neMin ? `<br><small class="suave">${it.neMin} de ${it.n}</small>` : ''}</td><td>${n2(it.icvi)}</td><td>${n2(it.icviMin)}</td><td><small>${['suficiencia', 'claridad', 'coherencia'].map(k => `${k.slice(0, 3)}. ${it.otras[k].respondieron ? `${it.otras[k].con3o4} de ${it.otras[k].respondieron}` : '—'}`).join('<br>')}</small></td><td>${etqEstado(it)}</td></tr>`;
  };
  return {
    html: `${tituloVista('¿Los instrumentos son claros, suficientes, coherentes y relevantes?', 'Primer nivel de validación de la tesis. Los resultados se muestran sin interpretarlos.')}
      ${esExp ? `<p class="suave">Código de experto: <b>${esc(ctx.codigo)}</b>. Califique cada ítem de 1 a 4 y diga si es esencial. Usted no ve las calificaciones de los demás.</p>` : `
      <div class="tarjeta"><h3>Regla para decir si un ítem supera el umbral <small class="suave">fijada el ${esc(R.fecha)} · docs/08-validez.md</small></h3>
        <p><b>${esc(R.supera)}</b></p>
        <ul><li><b>CVR:</b> ${esc(R.cvr)}</li><li><b>I-CVI:</b> ${esc(R.icvi)}</li><li><b>Panel:</b> ${esc(R.panel)}</li><li><b>Instrumento completo:</b> ${esc(R.scvi)} Hoy: <b>${n2(vc.scviAve)}</b>.</li></ul>
        ${vc.manual ? `<div class="aviso">El investigador escribió umbrales propios (CVR ≥ ${esc(cfg.umbralCVR || 'regla')}, I-CVI ≥ ${esc(cfg.umbralICVI || 'regla')}). Mandan esos sobre la regla.</div>` : ''}
      </div>
      <p>Expertos que han evaluado: <b>${vc.expertos}</b>${cfg.nExpertos ? ` de ${esc(cfg.nExpertos)} previstos` : ''} · <b>${nSupera} de ${vc.items.length}</b> ítems sobre el umbral (IM-04; meta: ${esc(st.indicadores().find(i => i.id === 'IM-04').meta)}) · ${nReg(evals.length)}</p>`}
      <div class="pestanas">${grupos.map(g => `<button data-g="${esc(g)}" aria-selected="${g === grupoSel}">${esc(g.split('.')[0].length < 3 ? `Cat. ${g.split('.')[0]}` : g)}</button>`).join('')}</div>
      <div class="tabla-scroll"><table><thead><tr><th>Ítem</th>${esExp ? '<th>Suficiencia</th><th>Claridad</th><th>Coherencia</th><th>Relevancia</th><th>¿Esencial?</th><th>Comentario</th>' : '<th>Expertos</th><th>Esencial</th><th>CVR</th><th>CVR mínimo</th><th>I-CVI</th><th>I-CVI mínimo</th><th title="Expertos que calificaron 3 o 4 en suficiencia, claridad y coherencia">Suf., cla. y coh. (3 o 4)</th><th>Resultado</th>'}</tr></thead><tbody>
      ${vc.items.filter(i => i.grupo === grupoSel).map(fila).join('')}</tbody></table></div>
      ${esExp ? '' : `
      <div class="tarjeta" style="margin-top:1rem"><h3>Informe de ajustes</h3>
        <p class="suave">Ítems por debajo del umbral con los comentarios del panel. Un ítem ajustado guarda su versión anterior y vuelve a calificarse: las calificaciones de la versión vieja no cuentan.</p>
        ${bajo.length ? `<div class="tabla-scroll"><table><thead><tr><th>Ítem</th><th>Por qué no supera</th><th>Comentarios</th>${esInv ? '<th>Versión corregida</th>' : ''}</tr></thead><tbody>${bajo.map(it => `<tr><td><small>${it.id}</small><br>${esc(it.texto)}</td><td>${esc(it.motivo)}</td><td>${it.comentarios.map(c => `<small><b>${esc(c.experto)}:</b> ${esc(c.comentario)}</small>`).join('<br>') || '—'}</td>${esInv ? `<td><textarea data-aj="${it.id}" rows="3" style="width:100%">${esc(it.texto)}</textarea><input data-ajm="${it.id}" placeholder="Por qué se ajusta" style="width:100%;margin-top:.3rem"><button class="btn" data-ajb="${it.id}" style="margin-top:.3rem">Registrar versión corregida</button></td>` : ''}</tr>`).join('')}</tbody></table></div>` : '<p>Ningún ítem está por debajo del umbral.</p>'}
        ${ajustados.length ? `<h3 style="margin-top:1rem">Historia de versiones</h3>${ajustados.map(it => `<details><summary><b>${it.id}</b> · ${it.version} ${it.version === 1 ? 'ajuste' : 'ajustes'}</summary><ol start="0" style="font-size:.9rem">${st.versionesItem(it.id).map(v => `<li>${esc(v.texto)}<br><small class="suave">${v.n ? `${fecha(v.fecha)} · ${esc(v.por || '')} · ${esc(v.motivo)}` : 'Texto de la fuente'}</small></li>`).join('')}</ol></details>`).join('')}` : ''}
        <button class="btn" id="infv" style="margin-top:.6rem">⬇ Informe de validez de contenido (JSON)</button> <button class="btn" id="infc">⬇ Resultados por ítem (CSV)</button>
      </div>
      ${esInv ? `<div class="tarjeta" style="margin-top:1rem;max-width:620px"><h3>Cambiar la regla (opcional)</h3><p class="suave">Vacío = se usa la regla publicada. Si escribe un número, manda el suyo para todos los ítems.</p><div class="rejilla"><div><label>CVR mínimo</label><input id="u1" value="${esc(cfg.umbralCVR || '')}"></div><div><label>I-CVI mínimo</label><input id="u2" value="${esc(cfg.umbralICVI || '')}"></div><div><label>Número de expertos previsto</label><input id="u3" value="${esc(cfg.nExpertos || '')}"></div></div><button class="btn" id="ug" style="margin-top:.6rem">Guardar</button> <button class="btn" id="ur" style="margin-top:.6rem">Volver a la regla publicada</button></div>` : ''}`}
      <div class="tarjeta" style="margin-top:1rem"><h3>Cuestionario de validación de la Fase 3 <span class="etq v2">preparado, sin activar</span></h3><p>${INDICADORES_VALIDACION.map(esc).join(' · ')}</p></div>`,
    montar(el) {
      $$('[data-g]', el).forEach(b => b.onclick = () => { sessionStorage.setItem('fv1:exp-grupo', b.dataset.g); rerender(); });
      $$('[data-it]', el).forEach(i => i.onchange = () => {
        const it = vc.items.find(x => x.id === i.dataset.it);
        const id = `EV-${ctx.codigo}-${it.id}`; const prev = S().estado.evaluacion[id];
        const v = { [i.dataset.k]: i.value, version: it.version };
        // Si el ítem cambió de versión, la calificación vieja no se mezcla con la nueva (queda en la historia de eventos).
        const limpio = prev && Number(prev.version ?? 0) !== it.version ? { suficiencia: '', claridad: '', coherencia: '', relevancia: '', esencial: '', comentario: '' } : {};
        intentar(() => prev ? S().cambiar('evaluacion', id, { ...limpio, ...v }, A()) : S().registrar('evaluacion', { id, experto: ctx.codigo, item: it.id, ...v }, A()));
      });
      $$('[data-ajb]', el).forEach(b => b.onclick = () => { const k = b.dataset.ajb;
        if (intentar(() => S().ajustarItem(k, $(`[data-aj="${k}"]`, el).value, $(`[data-ajm="${k}"]`, el).value, A()), 'Versión corregida registrada: el ítem vuelve a calificarse')) rerender(); });
      const umb = (o, msg) => { if (intentar(() => S().cambiar('config', 'general', o, A()), msg)) rerender(); };
      $('#ug', el)?.addEventListener('click', () => umb({ umbralCVR: $('#u1', el).value.trim(), umbralICVI: $('#u2', el).value.trim(), nExpertos: $('#u3', el).value.trim() }, 'Guardado'));
      $('#ur', el)?.addEventListener('click', () => umb({ umbralCVR: '', umbralICVI: '' }, 'Se usa la regla publicada'));
      $('#infv', el)?.addEventListener('click', () => descargar('informe-validez-contenido.json', { generado: new Date().toISOString(), regla: R, umbralesManuales: vc.manual ? { cvr: cfg.umbralCVR, icvi: cfg.umbralICVI } : null, expertos: vc.expertos, scviAve: vc.scviAve, items: vc.items.map(i => ({ ...i, versiones: S().versionesItem(i.id) })) }));
      $('#infc', el)?.addEventListener('click', () => descargar('validez-por-item.csv', aCSV(vc.items.map(i => ({ item: i.id, version: i.version, texto: i.texto, expertos: i.n, esencial: i.nEsencial, relevante_3_4: i.nRelevante, cvr: i.cvr, cvr_minimo: i.cvrMin, icvi: i.icvi, icvi_minimo: i.icviMin, suficiencia_3_4: i.otras.suficiencia.con3o4, claridad_3_4: i.otras.claridad.con3o4, coherencia_3_4: i.otras.coherencia.con3o4, resultado: i.estado }))), 'text/csv'));
    },
  };
}

// ---------- historia, qué cambió, reproducción ----------
export function vistaHistoria(tipo, id) {
  const st = S();
  const visibles = st.eventos.filter(e => e.tipo ? st.puedeVer(ctx.rol, e.tipo, e.despues) : esEquipo());
  if (tipo && id) {
    const evs = visibles.filter(e => e.tipo === tipo && e.objId === id);
    return { html: `<a href="javascript:history.back()" class="btn chico">← Volver</a><h1 style="margin-top:.6rem">Historia de ${esc(id)}</h1><ul class="historia">${evs.map(e => `<li style="--firma:${rolDe(e.actor?.rol).color}"><b>${fecha(e.ts)}</b> · ${esc(e.op)} · ${firma(e.actor)}${e.op === 'cambiar' ? `<br><small>${Object.keys(e.despues).filter(k => JSON.stringify(e.antes?.[k]) !== JSON.stringify(e.despues[k]) && k !== 'creado').map(k => `${esc(k)}: «${esc(JSON.stringify(e.antes?.[k] ?? ''))}» → «${esc(JSON.stringify(e.despues[k]))}»`).join('<br>')}</small>` : ''}</li>`).join('')}</ul>` };
  }
  const ultima = localStorage.getItem(`fv1:visita-historia:${ctx.rol}:${ctx.codigo}`) || '';
  const nuevos = visibles.filter(e => e.ts > ultima);
  const sesiones = Object.values(st.estado.sesion);
  const usos = st.usos();
  return {
    html: `${tituloVista('¿Qué cambió y quién lo cambió?', 'Cada acción queda como un evento firmado que solo se añade. Nada se sobrescribe.')}
      <div class="pestanas">${['Qué cambió', 'Reproducir una sesión', 'Registro completo', ...(esEquipo() ? ['Uso de vistas por rol'] : [])].map((t, i) => `<button data-tab="${i}" aria-selected="${i === 0}">${t}</button>`).join('')}</div>
      <section data-panel="0"><p>${nuevos.length} cambios desde su última visita${ultima ? ` (${fecha(ultima)})` : ''}.</p><ul class="historia">${nuevos.slice(-60).reverse().map(e => `<li class="nuevo" style="--firma:${rolDe(e.actor?.rol).color}">${fecha(e.ts)} · <b>${esc(e.op)}</b> ${esc(e.tipo || '')} <a href="#/historia/${esc(e.tipo)}/${esc(e.objId)}">${esc(e.objId)}</a> · ${firma(e.actor)}</li>`).join('')}</ul></section>
      <section data-panel="1" hidden><label>Sesión</label><select id="rs">${sesiones.map(s => `<option>${esc(s.id)}</option>`).join('')}</select><input type="range" id="rt" min="0" max="100" value="100" style="margin:1rem 0"><p id="rl"></p><div class="mapa-marco" id="rm"></div></section>
      <section data-panel="2" hidden><p>${nReg(visibles.length)}</p><div class="tabla-scroll"><table><thead><tr><th>Cuándo</th><th>Quién</th><th>Operación</th><th>Objeto</th><th>Sesión</th></tr></thead><tbody>${visibles.slice(-200).reverse().map(e => `<tr><td>${fecha(e.ts)}</td><td>${firma(e.actor)}</td><td>${esc(e.op)}</td><td>${esc(e.tipo || '')} ${esc(e.objId)}</td><td>${esc(e.sesion || '')}</td></tr>`).join('')}</tbody></table></div>
        <label>Reconstruir el estado en una fecha</label><div class="fila"><input type="datetime-local" id="fe" style="max-width:280px"><button class="btn" id="rec">Ver conteos en esa fecha</button></div><p id="rr"></p></section>
      <section data-panel="3" hidden><p class="suave">Agregado por rol, sin identificar a nadie. Alimenta los indicadores de comprensibilidad y capacidad de mediación.</p><table><thead><tr><th>Rol</th><th>Vista</th><th>Veces</th></tr></thead><tbody>${Object.entries(usos).map(([k, v]) => { const [r, vi] = k.split('|'); return `<tr><td>${esc(rolDe(r).nombre)}</td><td>${esc(vi)}</td><td>${v}</td></tr>`; }).join('')}</tbody></table></section>`,
    montar(el) {
      setTimeout(() => localStorage.setItem(`fv1:visita-historia:${ctx.rol}:${ctx.codigo}`, new Date().toISOString()), 3000);
      $$('[data-tab]', el).forEach(b => b.onclick = () => { $$('[data-tab]', el).forEach(x => x.setAttribute('aria-selected', x === b)); $$('[data-panel]', el).forEach(p => p.hidden = p.dataset.panel !== b.dataset.tab); });
      const repro = () => {
        const sid = $('#rs', el).value; if (!sid) return;
        const evs = st.eventos.filter(e => e.sesion === sid || e.despues?.sesion === sid);
        if (!evs.length) { $('#rl', el).textContent = 'Sin eventos.'; return; }
        const k = Number($('#rt', el).value) / 100; const idx = Math.max(0, Math.round(k * (evs.length - 1)));
        const hasta = evs[idx].ts; const e = reducir(st.eventos, hasta);
        const marcas = Object.values(e.marca).filter(m => m.sesion === sid && st.puedeVer(ctx.rol, 'marca', m));
        $('#rl', el).innerHTML = `${fecha(hasta)} · ${idx + 1} de ${evs.length} eventos · ${marcas.length} marcas · ${Object.values(e.ficha).filter(f => f.sesion === sid).length} fichas`;
        $('#rm', el).innerHTML = mapaSVG({ marcas, fichas: Object.values(e.ficha).filter(f => f.sesion === sid), capas: { norma: {} } });
      };
      $('#rs', el).onchange = repro; $('#rt', el).oninput = repro; repro();
      $('#rec', el).onclick = () => { const v = $('#fe', el).value; if (!v) return; const e = reducir(st.eventos, new Date(v).toISOString()); $('#rr', el).textContent = `En esa fecha: ${Object.keys(e.sesion).length} sesiones, ${Object.keys(e.marca).length} marcas, ${Object.keys(e.ficha).length} fichas, ${Object.keys(e.variable).length} variables.`; };
    },
  };
}

// ---------- mi huella (participante) ----------
export function vistaHuella() {
  const cod = ctx.codigo; const p = S().estado.participante[cod];
  if (ctx.rol !== 'participante') return sinPermiso('«Mi huella» es la vista de cada participante. Entre con su código de participante.');
  if (!p) return { html: `${tituloVista('Mi huella', '')}<div class="aviso">El código ${esc(cod)} no está registrado o sus aportes fueron retirados.</div>` };
  const marcas = Object.values(S().estado.marca).filter(m => (m.aportantes || []).includes(cod));
  return {
    html: `${tituloVista('¿Qué aporté y qué pasó con eso?', 'Aquí ve todo lo que usted aportó, en qué ficha entró, qué variable respalda y quién lo comentó. No necesita dar ningún dato personal.')}
      <p>Código: <b>${esc(cod)}</b> · ${locEtq(p.localidad)} · sesiones: ${(p.sesiones || []).map(esc).join(', ')}</p>
      <div class="rejilla">${marcas.map(m => { const fs = Object.values(S().estado.ficha).filter(f => (f.marcas || []).includes(m.id)); const vs = Object.values(S().estado.variable).filter(v => v.fichas.some(f => fs.find(x => x.id === f))); return `<div class="tarjeta">${tarjetaMarca(m)}<p style="margin-top:.5rem">Entró en: ${fs.map(f => `<a href="#/ficha/${esc(f.id)}">${esc(f.id)}</a>`).join(', ') || 'ninguna ficha todavía'}</p><p>Respalda: ${vs.map(v => `<span style="font-family:var(--mano)">${esc(v.nombreComunitario)}</span>`).join(', ') || '—'}</p><button class="btn chico" data-coment="${esc(m.id)}">Comentar o pedir corrección</button> <button class="btn chico peligro" data-retirar-uno="${esc(m.id)}">Retirar este aporte</button></div>`; }).join('') || '<p>No hay aportes con su código.</p>'}</div>
      <div class="tarjeta" style="margin-top:1.4rem;border-color:var(--verificar)"><h2>Retirar mis aportes</h2><p>Usted puede retirar lo que aportó. Se borra de verdad: de los datos, de las copias guardadas en los equipos y de todas las salidas. Solo queda una constancia de que hubo un retiro, sin su contenido.</p><button class="btn peligro" id="retirar">Retirar todos mis aportes</button></div>`,
    montar(el) {
      $$('[data-coment]', el).forEach(b => b.onclick = () => { const t = prompt('Escriba su comentario o la corrección que pide:'); if (t) intentar(() => S().registrar('comentario', { objeto: b.dataset.coment, texto: t, tipo: 'corrección pedida' }, A()), 'Comentario guardado. El equipo lo verá firmado por su rol.'); });
      $$('[data-retirar-uno]', el).forEach(b => b.onclick = () => { if (!confirm('¿Retirar este aporte? Si usted fue la única persona que lo aportó, se borra de verdad y no se puede deshacer.')) return; const r = intentar(() => S().retirarAporte(b.dataset.retirarUno, cod, A())); if (r) { toast(r === 'borrada' ? 'El aporte se borró. Queda solo la constancia.' : 'Su código se quitó de ese aporte.'); rerender(); } });
      $('#retirar', el).onclick = () => { if (!confirm('¿Seguro? Esto borra sus aportes y no se puede deshacer.')) return; const n = intentar(() => S().retirarParticipante(cod, A())); if (n != null) { toast(`Se borraron ${n} registros. Queda solo la constancia del retiro.`); rerender(); } };
    },
  };
}

// ---------- lectura institucional (funcionario) ----------
export function vistaInstitucional() {
  const fichas = S().lista('ficha', 'funcionario');
  const vals = Object.values(S().estado.lecturaInst);
  const esFun = ctx.rol === 'funcionario';
  return {
    html: `${tituloVista('¿Qué autorizó mostrar la comunidad y con qué norma se cruza?', 'Solo material autorizado como público, con su referencia normativa. La valoración institucional es corta, se guarda aparte y no cambia la lectura de la comunidad.')}
      ${esFun ? `${formValoracionInst(fichas)}<button class="btn principal" id="g" style="margin-top:.8rem">Registrar valoraciones</button>`
        : `<div class="rejilla">${fichas.map(f => { const n = S().estado.normativo[f.normativo]; return `<div class="tarjeta">${tarjetaFicha(f)}<p><b>Referencia normativa:</b> ${n ? `${esc(n.documento)}, ${esc(n.articulo)} (${esc(n.autoridad)}, ${esc(n.fecha)})` : 'la norma no lo dice'}</p></div>`; }).join('') || '<p>No hay quiebres públicos todavía.</p>'}</div>`}
      <h2 style="margin-top:1.4rem">Valoraciones registradas (${vals.length})</h2>
      <table><thead><tr><th>Entidad</th><th>Quiebre</th><th>¿Lo reconoce?</th><th>Aplicabilidad</th><th>Comentario</th><th>Sesión</th></tr></thead><tbody>${vals.map(v => `<tr><td>${esc(v.entidad)}</td><td>${esc(v.ficha)}</td><td>${esc(RECONOCE.find(r => r[0] === v.reconoce)?.[1] || v.valoracion || '—')}</td><td>${esc(v.aplicabilidad || '—')}</td><td>${esc(v.comentario || '—')}</td><td>${esc(v.sesion || 'consulta')}</td></tr>`).join('') || '<tr><td colspan="6">Ninguna todavía.</td></tr>'}</tbody></table>
      <button class="btn" id="exp" style="margin-top:1rem">⬇ Lectura institucional (JSON)</button>`,
    montar(el) {
      if (esFun) { const leer = montarValoracionInst(el); $('#g', el).onclick = () => { guardarValoracionInst(el, leer, null); rerender(); }; }
      $('#exp', el).onclick = () => descargar('lectura-institucional.json', S().exportarInstitucional());
    },
  };
}

// ---------- mapa de actores (RF-42) ----------
export function vistaActores() {
  if (!['investigador', 'director'].includes(ctx.rol)) return sinPermiso('El mapa de actores es del investigador y el director.');
  const st = S(); const actores = Object.values(st.estado.actor); const decl = st.declaraciones();
  const nomPos = id => POSICIONES.find(p => p.id === id)?.nombre || id;
  const edita = ctx.rol === 'investigador';
  return {
    html: `${tituloVista('¿Qué actores y qué posiciones deben estar en cada localidad?', 'Mapa de actores inicial (paso 3 del marco lógico). Alimenta la convocatoria: compara las posiciones que se espera tener con las que las personas declararon en las sesiones.')}
      <div class="rejilla">${LOCALIDADES.map(l => {
        const esperadas = [...new Set(actores.filter(a => a.localidad === l.id).flatMap(a => a.posicionesEsperadas || []))];
        const declaradas = [...new Set(decl.filter(d => d.localidad === l.id).map(d => d.posicion))];
        const faltan = esperadas.filter(p => !declaradas.includes(p));
        return `<div class="tarjeta"><h3>${l.simbolo} ${esc(l.nombre)}</h3><div class="renglon"><span>Actores registrados</span><b>${actores.filter(a => a.localidad === l.id).length}</b></div>
          <p style="margin:.3rem 0"><b>Se espera:</b> ${esperadas.map(nomPos).join(', ') || '—'}</p><p style="margin:.3rem 0"><b>Declararon:</b> ${declaradas.filter(p => POS_PLURALIDAD.includes(p)).map(nomPos).join(', ') || '—'}</p>
          ${faltan.length ? `<p class="aviso" style="margin:.3rem 0">Falta oír: ${faltan.map(nomPos).join(', ')}</p>` : ''}</div>`;
      }).join('')}</div>
      <h2 style="margin-top:1.4rem">Actores</h2>
      <table><thead><tr><th>Código</th><th>Tipo</th><th>Descripción</th><th>Localidad</th><th>Posiciones que se espera oír</th><th>Relaciones</th></tr></thead><tbody>${actores.map(a => `<tr><td>${esc(a.id)}</td><td>${esc(a.tipo)}</td><td>${esc(a.descripcion)}</td><td>${locEtq(a.localidad)}</td><td>${(a.posicionesEsperadas || []).map(nomPos).join(', ') || '—'}</td><td>${esc(a.relaciones || '—')}</td></tr>`).join('') || '<tr><td colspan="6">No hay actores registrados.</td></tr>'}</tbody></table>
      ${edita ? `<div class="tarjeta" style="margin-top:1rem;max-width:760px"><h3>Nuevo actor</h3><p class="suave">Por su función o colectivo, sin nombres de personas.</p>
        <div class="rejilla"><div><label for="at">Tipo</label><input id="at" placeholder="Ej.: organización comunitaria, entidad pública"></div><div><label for="al">Localidad</label><select id="al">${LOCALIDADES.map(l => `<option value="${l.id}">${esc(l.nombre)}</option>`).join('')}</select></div></div>
        <label for="ad">Descripción</label><input id="ad">
        <label>Posiciones que se espera oír en la convocatoria</label><div>${POS_PLURALIDAD.map(p => `<label style="display:inline-flex;gap:.3rem;font-weight:400;margin-right:.9rem"><input type="checkbox" class="ape" value="${p}">${esc(nomPos(p))}</label>`).join('')}</div>
        <label for="ar">Relaciones con otros actores</label><input id="ar">
        <button class="btn" id="ag" style="margin-top:.6rem">Guardar actor</button></div>` : ''}`,
    montar(el) {
      $('#ag', el)?.addEventListener('click', () => { if (intentar(() => S().registrar('actor', { tipo: $('#at', el).value, localidad: $('#al', el).value, descripcion: $('#ad', el).value, posicionesEsperadas: $$('.ape', el).filter(c => c.checked).map(c => c.value), relaciones: $('#ar', el).value }, A()), 'Actor guardado')) rerender(); });
    },
  };
}

// ---------- atlas comunitario ----------
export function vistaAtlas() {
  const locSel = ctx.filtros.localidad || (ctx.rol === 'participante' && S().estado.participante[ctx.codigo]?.localidad) || 'SD';
  const atlas = S().exportarAtlas(locSel);
  const porCat = {}; atlas.marcas.forEach(m => (porCat[m.categoria] ||= []).push(m));
  return {
    html: `${tituloVista(`Atlas comunitario de ${LOCALIDADES.find(l => l.id === locSel)?.nombre}`, 'Mapas y relatos que los grupos autorizaron como visibles para la comunidad. Se entiende sin haber estado en el taller.')}
      <div class="fila no-imprimir" style="margin-bottom:1rem">${LOCALIDADES.map(l => `<button class="btn chico" onclick="location.hash='#/atlas';window.__fv1.filtros.localidad='${l.id}';dispatchEvent(new HashChangeEvent('hashchange'))" ${l.id === locSel ? 'style="background:var(--tinta);color:#fff"' : ''}>${l.simbolo} ${l.nombre}</button>`).join('')}<button class="btn chico" onclick="print()">🖨 Imprimir atlas</button></div>
      <div class="mapa-marco">${mapaSVG({ marcas: atlas.marcas, capas: { norma: {} } })}</div>
      ${Object.entries(porCat).map(([c, ms]) => `<section style="margin-top:1.4rem"><h2>${c === 'otra' ? 'Otros temas' : `${esc(cat(c)?.nombre)}`}</h2><p class="suave">${c !== 'otra' ? esc(cat(c)?.foco) : ''}</p><div class="rejilla">${ms.map(m => `<div class="tarjeta firmada" style="--firma:var(--${m.grupo?.toLowerCase()})"><p style="font-family:var(--mano);font-size:1.15rem">«${esc(m.relato)}»</p><small>Grupo ${esc(m.grupo)} · ${esc(m.zona?.valor || '')} ${ejemplo(m)}</small></div>`).join('')}</div></section>`).join('') || '<p>Aún no hay material autorizado para la comunidad.</p>'}`,
  };
}

// ---------- datos, ética y respaldo ----------
export function vistaDatos() {
  if (!esEquipo()) return sinPermiso('Esta vista es para el equipo.');
  const st = S(); const cfg = st.estado.config.general || {};
  const part = Object.values(st.estado.participante);
  const uso = (() => { let n = 0; for (const k of st.storage.keys()) n += (st.storage.get(k) || '').length; return n; })();
  return {
    html: `${tituloVista('¿Dónde están los datos, quién los ve y cómo se retiran?', 'Todo se guarda primero en este equipo. Ningún dato de participantes sale a servicios externos. No hay telemetría.')}
      <div class="rejilla-2"><div>
        <div class="tarjeta"><h3>Salidas de V1</h3><div class="fila">
          <button class="btn chico" data-exp="eventos">⬇ Registro completo de eventos</button><button class="btn chico" data-exp="geojson">⬇ GeoJSON</button><button class="btn chico" data-exp="fichas">⬇ Fichas (CSV)</button>
          <button class="btn chico" data-exp="institucional">⬇ Lectura institucional</button><button class="btn chico" data-exp="expediente">⬇ Expediente de evidencias</button><button class="btn chico" data-exp="abiertos">⬇ Datos abiertos + diccionario</button><button class="btn chico" data-exp="v2">⬇ Paquete de traspaso a V2</button><button class="btn chico" data-exp="territorio">⬇ Paquete de territorio</button>
        </div><p class="suave">Cada salida respeta la visibilidad de cada marca y excluye a quien retiró su consentimiento. La categoría 10 no entra en salidas institucionales.</p></div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Copia para otro equipo y sincronización</h3>
          <p>Sin servidor, los equipos del proyecto se juntan por archivo. Al cerrar cada sesión se descarga una copia sola. Juntar <b>suma</b> los registros de los dos equipos: nada se descarta y lo que choca queda como conflicto para que una persona decida.</p>
          <div class="fila"><button class="btn principal" id="copia">⬇ Descargar copia para otro equipo</button><label class="btn" for="juntar" style="cursor:pointer">⇄ Juntar una copia de otro equipo</label><input type="file" id="juntar" accept=".json" hidden></div>
          <p class="suave">Este equipo: <b>${esc(st.dispositivo)}</b> · ${st.eventos.length} eventos${ctx.almacen?.cifrado ? ' · las copias salen cifradas con la clave del equipo' : ''}.</p>
          ${(() => { const cs = st.conflictos(); return cs.length ? `<div class="aviso"><b>${cs.length} ${cs.length === 1 ? 'conflicto' : 'conflictos'} por revisar.</b> Los dos registros se conservan; se muestra el más reciente. Revise y, si hace falta, corrija con un cambio nuevo.<ul>${cs.map(c => `<li><b>${esc(c.clase)}</b> · ${esc(c.tipo)} <a href="#/historia/${esc(c.tipo)}/${encodeURIComponent(c.objId)}">${esc(c.objId)}</a> · eventos ${c.eventos.map(esc).join(' y ')}</li>`).join('')}</ul></div>` : '<p class="suave">Sin conflictos.</p>'; })()}
          <button class="btn" id="zip" style="margin-top:.4rem">⬇ Exportación completa (ZIP: GeoJSON, CSV, JSON e imágenes)</button></div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Respaldo y restauración en este equipo</h3><p class="suave">Se guarda una copia sola al cerrar cada sesión (quedan las 12 últimas). Restaurar comprueba la huella de la copia antes y después.</p><button class="btn" id="resp">Guardar copia ahora</button>
          <ul>${st.respaldos().map(k => { const v = st.verificarRespaldo(k); return `<li>${esc(k.replace('fv1:respaldo:', ''))} · ${v.ok ? `${v.n} eventos · huella ${esc(v.huella)}` : `<b>${esc(v.razon)}</b>`} ${v.ok ? `<button class="btn chico" data-rest="${esc(k)}">Restaurar</button>` : ''}</li>`; }).join('') || '<li class="suave">Sin copias.</li>'}</ul></div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Seguridad de este equipo</h3><div id="seg"><p class="suave">Calculando espacio…</p></div>
          ${ctx.almacen?.cifrado ? `<p>✔ <b>Datos cifrados</b> (AES-GCM, clave derivada con PBKDF2). Al abrir la plataforma se pide la clave.</p><button class="btn" id="bloq">Bloquear ahora</button>`
            : ctx.almacen?.tipo === 'indexeddb' ? `<p><b>Los datos de este equipo no están cifrados.</b> Antes de ir a campo, active el cifrado. La clave no se guarda en ninguna parte: si se olvida, los datos de este equipo no se abren y solo quedan las copias.</p>
              <label for="c1">Clave del equipo (mínimo 8 caracteres)</label><input id="c1" type="password" autocomplete="new-password"><label for="c2">Repita la clave</label><input id="c2" type="password" autocomplete="new-password">
              <button class="btn principal" id="cifrar" style="margin-top:.6rem">Cifrar los datos de este equipo</button>` : `<div class="aviso">${esc(ctx.almacen?.aviso || 'Este navegador no permite cifrar.')}</div>`}</div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Instantánea citable</h3><p class="suave">Copia congelada y fechada de los datos, con identificador, para citar en la tesis.</p><button class="btn" id="inst">Crear instantánea</button>
          <ul>${Object.values(st.estado.instantanea).map(i => `<li><b>${esc(i.id)}</b> · ${fecha(i.creado?.ts)} · ${i.nEventos} eventos · huella ${esc(i.huella)}</li>`).join('')}</ul></div>
      </div><div>
        <div class="tarjeta"><h3>Retiro de un participante</h3><p>El borrado es real y verificable: datos, respaldos locales, fotos y salidas. Queda solo la constancia del retiro.</p><select id="pret">${part.map(p => `<option>${esc(p.id)}</option>`).join('')}</select><button class="btn peligro" id="ret" style="margin-top:.5rem">Retirar sus aportes</button></div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Accesos por invitación</h3>
          <p class="suave">Cada invitación sirve para un rol. La plataforma guarda solo la huella del código: entréguelo en persona; no se puede volver a ver. Mientras un rol no tenga invitaciones, la entrada a ese rol es libre (modo de prueba).</p>
          ${ctx.rol === 'investigador' ? `<div class="fila"><select id="inv-rol">${['facilitador', 'relator', 'investigador', 'director', 'comite', 'funcionario', 'experto'].map(r => `<option>${r}</option>`).join('')}</select><input id="inv-nota" placeholder="Para quién (función, sin nombre)"><button class="btn" id="inv-crear">Crear invitación</button></div>` : ''}
          <ul>${(cfg.invitaciones || []).map((i, n) => `<li>${esc(i.rol)} · ${esc(i.nota || '')} · ${fecha(i.creado)} ${i.revocada ? '<b>revocada</b>' : ctx.rol === 'investigador' ? `<button class="btn chico" data-revocar="${n}">Revocar</button>` : ''}</li>`).join('') || '<li class="suave">Sin invitaciones: entrada libre de prueba.</li>'}</ul></div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Gobierno de los datos</h3>
          <label>Custodio institucional</label><input id="cus" value="${esc(cfg.custodio || '')}" placeholder="POR DEFINIR (no lo decide la plataforma)">
          <label>Plazo de conservación</label><input id="con" value="${esc(cfg.conservacion || '')}" placeholder="POR DEFINIR">
          <label for="ava">Aval ético (número del acta o radicado)</label><input id="ava" value="${esc(cfg.avalEtico || '')}"><label for="ava-h">Vigente hasta</label><input id="ava-h" type="date" value="${esc(cfg.avalHasta || '')}">
          <label for="act">Acta de formación del equipo (número o nombre)</label><input id="act" value="${esc(cfg.actaFormacion || '')}"><label for="act-f">Fecha de la formación</label><input id="act-f" type="date" value="${esc(cfg.actaFormacionFecha || '')}">
          <label for="sin-f">Jornada de ocho horas sin conexión, en el equipo real (docs/03 §6): fecha</label><input id="sin-f" type="date" value="${esc(cfg.pruebaSinConexionFecha || '')}"><label for="sin-r">Resultado</label><select id="sin-r">${['', 'cero eventos perdidos', 'se perdieron eventos'].map(x => `<option ${cfg.pruebaSinConexionResultado === x ? 'selected' : ''}>${x}</option>`).join('')}</select><label for="sin">Notas de la prueba (equipo, batería, espacio)</label><input id="sin" value="${esc(cfg.pruebaSinConexion || '')}">
          <p class="suave">${esc(st.avalVigente().razon)}</p>
          <button class="btn" id="cfg" style="margin-top:.6rem">Guardar</button></div>
        <div class="aviso etico" style="margin-top:1rem"><b>Sin servidor en V1.</b> El servidor institucional y la sincronización en línea quedan diseñados en docs/03-arquitectura.md y esperan custodio y lugar (POR DEFINIR). Mientras tanto, los equipos se juntan por archivo.</div>
        <div class="tarjeta" style="margin-top:1rem"><h3>Borrar los datos de este equipo</h3>${ctx.rol === 'investigador' ? `<p class="suave">Borra todo lo registrado en este equipo, también sus copias internas. Antes se descarga una copia completa.</p><button class="btn peligro" id="reset">Borrar todo y recargar el EJEMPLO</button><button class="btn peligro" id="vaciar" style="margin-top:.5rem">Borrar todo y empezar en limpio, sin EJEMPLO</button>` : '<p class="suave">Solo el investigador borra los datos de un equipo.</p>'}</div>
      </div></div>`,
    montar(el) {
      const exps = {
        eventos: () => descargar('fronteras-eventos.json', { generado: new Date().toISOString(), eventos: st.eventos }),
        geojson: () => descargar('fronteras.geojson', st.exportarGeoJSON(ctx.rol), 'application/geo+json'),
        fichas: () => descargar('fichas-contraste.csv', aCSV(Object.values(st.estado.ficha).map(({ creado, ...f }) => f)), 'text/csv'),
        institucional: () => descargar('lectura-institucional.json', st.exportarInstitucional()),
        expediente: () => descargar('expediente-evidencias.json', st.exportarExpediente(ctx.rol)),
        abiertos: () => descargar('datos-abiertos.json', st.exportarAbiertos()),
        v2: () => descargar('traspaso-V2.json', st.exportarV2()),
        territorio: () => descargar('paquete-territorio.json', { nota: 'Configuración del caso separada del motor. Base para transferir el modelo a otro municipio.', normativo: Object.values(st.estado.normativo), localidades: LOCALIDADES }),
      };
      $$('[data-exp]', el).forEach(b => b.onclick = exps[b.dataset.exp]);
      $('#resp', el).onclick = () => { st.respaldar('manual'); toast('Copia guardada'); rerender(); };
      $$('[data-rest]', el).forEach(b => b.onclick = () => { if (confirm('¿Restaurar esta copia? El estado actual se reemplaza (antes se guarda una copia automática).')) { st.respaldar('antes-de-restaurar', true); const r = intentar(() => st.restaurar(b.dataset.rest, A())); if (r) { toast(`Restaurado y verificado: ${r.n} eventos, huella ${r.huella}`); rerender(); } } });
      $('#copia', el).onclick = async () => { try { const r = await descargarCopia('manual'); toast(`Copia descargada: ${r.n} eventos${r.cifrada ? ', cifrada' : ''}`); } catch (e) { toast(e.message, true); } };
      $('#zip', el).onclick = () => { const n = exportacionCompleta(); toast(`Exportación lista: ${n} archivos`); };
      $('#juntar', el).onchange = async e => { const f = e.target.files[0]; if (!f) return;
        try {
          const d = await leerCopia(await f.text(), () => new Promise((ok, mal) => dialogo(`<h2>Copia cifrada</h2><p>Escriba la clave del equipo que hizo la copia.</p><label for="fc">Clave</label><input id="fc" type="password" autocomplete="off"><button class="btn principal" id="fok" style="margin-top:.6rem">Abrir</button>`, d2 => { let dada = false; $('#fok', d2).onclick = () => { dada = true; const v = $('#fc', d2).value; d2.close(); ok(v); }; d2.addEventListener('close', () => { if (!dada) mal(new Error('Cancelado')); }, { once: true }); })));
          st.respaldar('antes-de-juntar', true);
          const r = intentar(() => st.fusionar(d, A()));
          if (r) { toast(`Juntado: ${r.nuevos} eventos nuevos, ${r.repetidos} ya estaban${r.conflictos.length ? `, ${r.conflictos.length === 1 ? '1 conflicto' : `${r.conflictos.length} conflictos`} por revisar` : ''}`); rerender(); }
        } catch (err) { toast(err.message, true); } finally { e.target.value = ''; } };
      $('#bloq', el)?.addEventListener('click', () => location.reload());
      $('#inv-crear', el)?.addEventListener('click', async () => {
        const rol = $('#inv-rol', el).value, codigo = nuevoCodigoAcceso(rol);
        const inv = { rol, nota: $('#inv-nota', el).value.trim(), huella: await huellaCodigo(codigo), creado: new Date().toISOString() };
        if (intentar(() => st.cambiar('config', 'general', { invitaciones: [...(cfg.invitaciones || []), inv] }, A()))) {
          dialogo(`<h2>Invitación para ${esc(rol)}</h2><p>Entregue este código en persona. No se vuelve a mostrar.</p><p style="font-size:1.6rem;font-family:monospace;letter-spacing:.08em">${esc(codigo)}</p><button class="btn principal" id="ok-inv">Listo</button>`, d => { $('#ok-inv', d).onclick = () => { d.close(); rerender(); }; });
        }
      });
      $$('[data-revocar]', el).forEach(b => b.onclick = () => { const l = [...(cfg.invitaciones || [])]; l[Number(b.dataset.revocar)] = { ...l[Number(b.dataset.revocar)], revocada: new Date().toISOString() }; if (intentar(() => st.cambiar('config', 'general', { invitaciones: l }, A()), 'Invitación revocada')) rerender(); });
      $('#cifrar', el)?.addEventListener('click', async () => {
        const c1 = $('#c1', el).value, c2 = $('#c2', el).value;
        if (c1 !== c2) return toast('Las dos claves no coinciden.', true);
        if (!confirm('Si nadie recuerda la clave, los datos de este equipo no se podrán abrir. ¿Cifrar ahora?')) return;
        try { toast('Cifrando…'); await ctx.almacen.activarCifrado(c1); await ctx.almacen.esperar(); toast('Datos cifrados. Escriba la clave para volver a entrar.'); setTimeout(() => location.reload(), 1400); } catch (err) { toast(err.message, true); }
      });
      ctx.almacen?.espacio?.().then(esp => {
        const mb = v => v == null ? '—' : `${(v / 1048576).toFixed(1).replace('.', ',')} MB`;
        const caja = $('#seg', el); if (!caja) return;
        caja.innerHTML = `<p>Almacén: <b>${ctx.almacen.tipo === 'indexeddb' ? 'IndexedDB' : 'localStorage (limitado)'}</b> · usado ${mb(esp.usado)} de ${mb(esp.cuota)} disponibles para la plataforma · ${esp.persistente ? '✔ el navegador no borrará estos datos por falta de espacio' : '⚠ el navegador podría borrar estos datos si se queda sin espacio'}</p>${esp.persistente ? '' : '<button class="btn chico" id="pers">Pedir que no se borren</button>'}`;
        $('#pers', caja)?.addEventListener('click', async () => { const ok = await ctx.almacen.pedirPersistencia(); toast(ok ? 'El navegador conservará los datos.' : 'El navegador no lo concedió. Instale la plataforma en el equipo y vuelva a intentarlo.', !ok); rerender(); });
      });
      $('#inst', el).onclick = async () => { const txt = JSON.stringify(st.eventos); const h = crypto.subtle ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)))].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('') : String(txt.length); const k = st.respaldar(`instantanea-${h}`); intentar(() => st.registrar('instantanea', { nEventos: st.eventos.length, huella: h, clave: k }, A()), 'Instantánea creada'); rerender(); };
      $('#ret', el).onclick = () => { const c = $('#pret', el).value; if (c && confirm(`¿Retirar todos los aportes de ${c}? No se puede deshacer.`)) { const n = intentar(() => st.retirarParticipante(c, A())); if (n != null) { toast(`${n} registros borrados`); rerender(); } } };
      $('#cfg', el).onclick = () => intentar(() => st.cambiar('config', 'general', { custodio: $('#cus', el).value, conservacion: $('#con', el).value, avalEtico: $('#ava', el).value.trim(), avalHasta: $('#ava-h', el).value, actaFormacion: $('#act', el).value.trim(), actaFormacionFecha: $('#act-f', el).value, pruebaSinConexion: $('#sin', el).value, pruebaSinConexionFecha: $('#sin-f', el).value, pruebaSinConexionResultado: $('#sin-r', el).value }, A()), 'Guardado');
      const borrarTodo = async (sinEjemplo) => { if (!confirm(`Se borra todo lo registrado en este equipo${sinEjemplo ? ' y se empieza en limpio' : ' y se recarga el EJEMPLO'}. Antes se descarga una copia. ¿Seguir?`)) return;
        try { await descargarCopia('antes-de-borrar'); } catch (e) { if (!confirm(`No se pudo descargar la copia (${e.message}). ¿Borrar de todos modos?`)) return; }
        if (!intentar(() => st.reiniciar(A()))) return;
        sinEjemplo ? localStorage.setItem('fv1:sinEjemplo', '1') : localStorage.removeItem('fv1:sinEjemplo'); await ctx.almacen?.esperar?.(); location.reload(); };
      $('#reset', el)?.addEventListener('click', () => borrarTodo(false));
      $('#vaciar', el)?.addEventListener('click', () => borrarTodo(true));
    },
  };
}

// ---------- kit de mesa imprimible ----------
export function vistaKit(sesionId) {
  const sesiones = Object.values(S().estado.sesion).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const sSel = S().estado.sesion[sesionId] || null;
  const kits = Object.values(S().estado.kit);
  const hoja = (cod, titulo, cuerpo) => `<div class="hoja"><div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;margin-bottom:.4cm"><b style="font-family:var(--serif);font-size:16pt">${titulo}</b><span style="font-size:9pt">Fronteras V1 · ${cod} · <span class="cod-hoja">Sesión ${esc(sSel?.id || '________')}</span></span></div>${cuerpo}</div>`;
  const normasKit = Object.values(S().estado.normativo);
  const mapasKit = S().mapasVisibles('participante'); // el kit va a la mesa: solo los mapas autorizados para la comunidad
  const campo = (t, h = 1) => `<div style="font-size:9pt;font-weight:700">${t}</div>${'<div class="campo-imp"></div>'.repeat(h)}`;
  return {
    html: `<div class="no-imprimir">${tituloVista('Kit de mesa', 'Si la plataforma falla, el taller se hace completo con este papel. Mismos textos y códigos que la plataforma; legible en blanco y negro.')}<div class="tarjeta" style="margin-bottom:1rem;max-width:760px"><label for="ks">Sesión para la que se imprime</label><select id="ks"><option value="">— Elija la sesión —</option>${sesiones.map(x => `<option ${x.id === sSel?.id ? 'selected' : ''}>${esc(x.id)}</option>`).join('')}</select>
        ${sSel ? `<p class="suave" style="margin-top:.4rem">Submapas previstos: ${S().submapasSesion(sSel).join(', ') || '—'} · ${kits.filter(k => k.sesion === sSel.id).length ? 'kit ya generado para esta sesión' : 'kit sin generar'}</p>` : '<p class="suave" style="margin-top:.4rem">Al imprimir se registra que el kit de esa sesión se generó (cuenta para IM-05).</p>'}
        <button class="btn principal" id="kimp" style="margin-top:.5rem">🖨 Imprimir el kit</button></div></div>
      ${hoja('KIT-RUTA', 'Hoja de ruta del facilitador', `<ol style="font-size:11pt">${MOMENTOS.map(m => `<li><b>${m.nombre}.</b> Comunidad: ${esc(m.comunidad)}. Equipo: ${esc(m.equipo)}. Queda: ${esc(m.queda)}.</li>`).join('')}</ol><p style="font-size:10pt"><b>Recuerde:</b> el trazo es de quien dibuja · el desacuerdo se anota tal como se dijo · nadie está obligado a responder · la categoría 10 solo si el grupo decide · toda sesión termina con fecha de devolución.</p>`)}
      ${hoja('KIT-CONS', 'Consentimiento — para leer en voz alta', `<p style="font-size:9pt;border:1px solid #000;padding:.1cm .2cm"><b>Texto en borrador.</b> Lo redactó el equipo a partir de PL §8 y §12; debe aprobarlo el comité de ética antes del campo.</p>${Object.values(TEXTO_PRESENTACION).map(t => `<p style="font-size:13pt;font-family:var(--serif)">${esc(t)}</p>`).join('')}${campo('Sesión (código)')}${campo('Forma: ☐ verbal ☐ firmado · Grabación: ☐ sí ☐ no')}${campo('Códigos de asistentes', 3)}`)}
      ${CATEGORIAS.map(c => hoja(`KIT-C${c.n}`, `Tarjetas · ${c.n}. ${esc(c.nombre)}`, `<p style="font-size:10pt">${esc(c.foco)} · Dimensión ${esc(c.dim)} · Submapa ${c.submapa}${c.sensible ? ' · VOLUNTARIA' : ''}</p><div class="tarjetas-preg">${c.preguntas.map((p, i) => { const v = S().versionesItem(`C${c.n}-P${i + 1}`); return `<div class="tarjeta-preg">${esc(v.at(-1)?.texto || p)}<span class="cod">${c.submapa} · P${i + 1}${v.length > 1 ? ` · versión ${v.length - 1}` : ''}</span></div>`; }).join('')}</div>`)).join('')}
      ${hoja('KIT-CONV', 'Convenciones de dibujo', `<table style="font-size:11pt"><tr><th>Trazo</th><th>Uso sugerido</th><th>Qué se anota al lado</th></tr>${[['Punto', 'Un lugar', 'Nombre que le da el grupo'], ['Línea continua', 'Ruta o camino que se usa', 'Medio y tiempo'], ['Línea punteada', 'Ruta que se corta o se evita', 'Cuándo y por qué'], ['Flecha', 'Hacia dónde va algo', 'Qué va'], ['Área rayada', 'Zona de uso, cuidado o pertenencia', 'Quién la usa'], ['Área en blanco con borde', 'Zona de ausencia', 'Qué falta'], ['Línea gruesa', 'La frontera que el grupo reconoce', 'Quién la dibujó']].map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table><h3>Nuestras convenciones</h3>${campo('', 6)}`)}
      ${hoja('KIT-FICHA', 'Ficha de contraste (Marco lógico 4.1)', `${campo('Código de ficha · fecha · taller/lugar · actores presentes', 2)}${campo('Elemento normativo: qué establece la norma o el mapa oficial, con su fuente', 2)}${campo('Elemento vivido: qué muestra la comunidad, con su evidencia', 2)}<div style="font-size:11pt;margin:.2cm 0"><b>Tipo:</b> ○ Aquí coincide · △ Aquí choca · ⬚ Esto no aparece · ◇ Esto lo usamos a nuestro modo · ? No sabemos dónde ponerlo</div>${campo('Descripción', 3)}<div style="font-size:11pt">Intensidad: ☐ alta ☐ media ☐ baja · Alcance: ☐ localizado ☐ extendido</div>${campo('Decisión de diseño', 2)}${campo('Trazabilidad: versión ☐V1 ☐V2 ☐V3 · evidencia asociada')}`)}
      ${hoja('KIT-T4', 'Planilla de accesibilidad (T4)', `<table style="font-size:10pt"><tr><th>Servicio</th><th>Destino</th><th>Tiempo ida</th><th>Costo ida y regreso</th><th>Medio</th><th>Veces/mes</th><th>Época</th><th>Origen</th></tr>${SERVICIOS.flatMap(s => ['Samaná', 'Norcasia'].map(d => `<tr><td>${s}</td><td>${d}</td><td></td><td></td><td></td><td></td><td>seca / lluvias</td><td>declarado / medido</td></tr>`)).join('')}</table><p style="font-size:9pt">Medios: ${MEDIOS.join(', ')}</p>`)}
      ${hoja('KIT-VAR', 'Tarjetas para nombrar', `<div class="tarjetas-preg">${[1, 2, 3, 4].map(() => `<div class="tarjeta-preg"><div style="font-size:10pt">Nombre que le damos:</div><div class="campo-imp"></div><div style="font-size:10pt">Cómo lo reconoceríamos en otra parte:</div><div class="campo-imp"></div><div class="campo-imp"></div><span class="cod">VAR-__ · fichas: ______</span></div>`).join('')}</div>`)}
      ${hoja('KIT-ASIS', 'Asistentes por código (sin nombres)', `<p style="font-size:10pt">La posición la dice la persona, solo si quiere. El equipo no la asigna.</p><table style="font-size:10pt"><tr><th>Código</th><th>Grupo de dibujo</th><th>Posición frente al proceso</th><th>Generación</th><th>¿Llegó después del consentimiento?</th></tr>${Array.from({ length: 14 }, () => '<tr><td style="height:.8cm">P-___-___</td><td>G__</td><td>☐ favorable ☐ crítica ☐ no definida ☐ no quiso decir</td><td>☐ vivió 1999 de adulto ☐ creció después</td><td>☐ sí: se le leyó el texto y aceptó</td></tr>').join('')}</table>`)}
      ${hoja('KIT-MARCA', 'Planilla de marcas (una fila por trazo)', `<table style="font-size:9pt"><tr><th>N.º</th><th>Submapa</th><th>Cat. y pregunta</th><th>Grupo</th><th>Trazo</th><th>Lugar o celda</th><th>Lo que dijo el grupo, con sus palabras</th><th>Quién la ve</th><th>¿Leída en voz alta?</th></tr>${Array.from({ length: 12 }, (_, i) => `<tr><td style="height:1.3cm">M${String(i + 1).padStart(2, '0')}</td><td>S__</td><td>__ · P__</td><td>G__</td><td></td><td></td><td style="width:38%"></td><td>☐ grupo ☐ comunidad ☐ público</td><td>☐</td></tr>`).join('')}</table><p style="font-size:9pt">Trazo: punto · línea · área · frontera propia · trazo libre · zona difusa · relato sin lugar. En la categoría 10: sin ubicación exacta y sin nombres de personas.</p>`)}
      ${hoja('KIT-NORMA', 'Lámina normativa: la fuente de cada elemento', normasKit.length ? `<table style="font-size:10pt"><tr><th>Código</th><th>Elemento</th><th>Lo dice</th><th>Fecha</th><th>Documento y artículo</th><th>Qué dice</th></tr>${normasKit.map(n => `<tr><td><b>${esc(n.id)}</b>${n.ejemplo ? ' · EJEMPLO' : n.verificado ? '' : ' · POR VERIFICAR'}</td><td>${esc(n.nombre || '')}<br>${esc(n.escala || '')}</td><td>${esc(n.autoridad)}</td><td>${esc(n.fecha)}</td><td>${esc(n.documento)} · ${esc(n.articulo)}</td><td>${esc(n.dice || '')}</td></tr>`).join('')}</table><p style="font-size:9pt">La norma es una voz con autor y fecha. Se pone sobre la mesa en la superposición, no antes.</p>` : '<p>No hay elementos normativos cargados.</p>')}
      ${hoja('KIT-CART', 'Cartelera de la matriz (pegar en la pared)', `<table style="font-size:13pt;width:100%"><tr><th style="width:24%">Zona o lugar</th><th>○ Aquí coincide</th><th>△ Aquí choca</th><th>⬚ Esto no aparece</th><th>◇ Esto lo usamos a nuestro modo</th><th>? No sabemos dónde ponerlo</th></tr>${Array.from({ length: 8 }, () => '<tr><td style="height:2.2cm"></td><td></td><td></td><td></td><td></td><td></td></tr>').join('')}</table><p style="font-size:10pt">En cada casilla va el código de la ficha. Si dos grupos leen distinto la misma zona, van las dos fichas: ninguna se borra.</p>`)}
      ${hoja('KIT-CIERRE', 'Cierre: ¿se entendió? · decisiones · piloto', `<p style="font-size:11pt"><b>¿Se entendió?</b> El grupo dice y señala. Si no hay acuerdo, marque todo lo que se dijo.</p><table style="font-size:11pt"><tr><th>Parte</th><th>☺ Se entendió</th><th>◐ A medias</th><th>☹ No se entendió</th></tr>${PARTES_DISPOSITIVO.map(p => `<tr><td>${esc(p.nombre)}</td><td>☐</td><td>☐</td><td>☐</td></tr>`).join('')}</table>
        <p style="font-size:11pt;margin-top:.4cm"><b>Decisiones de diseño</b> (hallazgo → evidencia → decisión → cambio)</p>${campo('Hallazgo')}${campo('Evidencia: códigos de ficha o de marca')}${campo('Decisión')}${campo('Cambio y versión (V2 o V3)')}
        <p style="font-size:11pt;margin-top:.4cm"><b>Solo si es sesión piloto</b></p>${campo('Preguntas ambiguas (código y por qué)', 2)}${campo('Minutos por categoría')}${campo('Señales de fatiga')}${campo('Fallas del prototipo (qué pasó y en qué pantalla)', 2)}`)}
      ${mapasKit.map(m => `<div class="hoja pliego"><div style="display:flex;justify-content:space-between;border-bottom:2px solid #000;margin-bottom:.4cm"><b style="font-family:var(--serif);font-size:16pt">Mapa de la tesis: ${esc(m.titulo)} · DATO POR VERIFICAR</b><span style="font-size:9pt">Fronteras V1 · KIT-MT-${esc(m.id)} · <span class="cod-hoja">Sesión ${esc(sSel?.id || '________')}</span></span></div><p style="font-size:10pt"><b>Para la superposición, no para el dibujo.</b> ${esc(m.muestra)} ${m.aviso ? esc(m.aviso) : ''}<br>${esc(PROCEDENCIA_MAPAS_TESIS)}</p><img src="${esc(m.archivo)}" alt="${esc(m.titulo)}" style="width:100%;height:auto"></div>`).join('')}
      ${hoja('KIT-ACTA', 'Acta de sesión', `${campo('Sesión · lugar · fecha')}${campo('Acordamos', 4)}${campo('No estuvimos de acuerdo en (tal como se dijo)', 4)}${campo('Le pusimos nombre a', 2)}${campo('Pedimos cambiar del instrumento', 2)}${campo('Fecha de devolución')}`)}
      ${hoja('KIT-MAPA', S().planoOficial() ? 'Plano de trabajo y lámina normativa' : 'Mapa base y lámina normativa (EJEMPLO)', `<p style="font-size:9pt">Imprimir el mapa base en pliego y la lámina normativa en acetato, a la misma escala. Las marcas de registro de las esquinas coinciden.</p>${mapaSVG({ capas: { norma: {} } })}<div style="page-break-before:always"></div>${mapaSVG({ capas: { base: false, norma: { N1: true, N2: true, N3: true, N4: true } }, normativos: Object.values(S().estado.normativo) })}`)}`,
    montar(el) {
      $('#ks', el).onchange = e => { location.hash = e.target.value ? `#/kit/${e.target.value}` : '#/kit'; };
      $('#kimp', el).onclick = () => {
        if (sSel && !intentar(() => S().registrar('kit', { sesion: sSel.id, submapas: S().submapasSesion(sSel) }, A()), `Kit de ${sSel.id} registrado`)) return;
        print();
      };
    },
  };
}

// ---------- cuaderno de análisis (prompt 24) ----------
// Una nota guarda la vista, los filtros y el número de eventos de ese momento: se puede volver a lo que se miraba.
export function anotarAnalisis() {
  const vista = location.hash.replace(/^#\/?/, '') || 'inicio';
  dialogo(`<h2>Nota de análisis</h2><p class="suave">Queda ligada a esta vista (${esc(vista)}), con sus filtros y con el estado de los datos de hoy.</p><label for="na">¿Qué se ve y qué pregunta deja?</label><textarea id="na" rows="5"></textarea><button class="btn principal" id="nag" style="margin-top:.6rem">Guardar en el cuaderno</button>`, d => {
    $('#nag', d).onclick = () => { if (intentar(() => S().registrar('nota', { vista, filtros: { ...ctx.filtros }, texto: $('#na', d).value, nEventos: S().eventos.length }, A()), 'Nota guardada en el cuaderno')) d.close(); };
  });
}
export function vistaCuaderno() {
  if (!['investigador', 'director'].includes(ctx.rol)) return sinPermiso('El cuaderno de análisis es del investigador y del director.');
  const notas = Object.values(S().estado.nota).sort((a, b) => (b.creado?.ts || '').localeCompare(a.creado?.ts || ''));
  const comp = S().comparacionLocalidades(ctx.rol);
  return {
    html: `${tituloVista('¿Qué se ha ido leyendo en los datos?', 'Notas del investigador y del director, cada una ligada a la vista y a los filtros con que se escribió. No son datos de campo: son lectura.')}
      <button class="btn principal" id="nn">✎ Nueva nota sobre esta vista</button>
      <div style="margin-top:1rem">${notas.map(n => `<div class="tarjeta" style="margin-bottom:.6rem"><small>${fecha(n.creado?.ts)} · ${firma(n.creado?.por)} · con ${n.nEventos} eventos</small><p style="margin:.3rem 0">${esc(n.texto)}</p><a href="#/${esc(n.vista)}" data-volver="${esc(n.id)}">Volver a la vista «${esc(n.vista)}»${Object.values(n.filtros || {}).some(Boolean) ? ` con filtros ${esc(Object.entries(n.filtros).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join(', '))}` : ''} →</a></div>`).join('') || '<p class="suave">El cuaderno está vacío. Desde cualquier vista de análisis use «✎ Nota».</p>'}</div>
      <h2 style="margin-top:1.6rem">Comparación entre localidades</h2><p class="suave">Solo conteos. Cada cifra dice de cuántos registros sale; con menos de tres no es tendencia.</p>
      <div class="tabla-scroll"><table><thead><tr><th>Localidad</th><th>Sesiones</th><th>Marcas</th>${[...LECTURAS, SIN_LECTURA].map(l => `<th>${esc(l.corto)}</th>`).join('')}<th>Variables nombradas</th></tr></thead><tbody>${comp.map(c => `<tr><td>${locEtq(c.localidad)}</td><td>${c.sesiones.length}</td><td>${c.marcas.length}</td>${[...LECTURAS, SIN_LECTURA].map(l => `<td>${c.lecturas[l.id].length || ''}${c.lecturas[l.id].length && c.lecturas[l.id].length < 3 ? ' ⚠' : ''}</td>`).join('')}<td>${c.variables.length}</td></tr>`).join('')}</tbody></table></div>
      <button class="btn" id="cmp-csv" style="margin-top:.5rem">⬇ Tabla (CSV)</button>`,
    montar(el) {
      $('#nn', el).onclick = anotarAnalisis;
      $$('[data-volver]', el).forEach(a => a.onclick = () => { const n = S().estado.nota[a.dataset.volver]; ctx.filtros = { ...(n.filtros || {}) }; });
      $('#cmp-csv', el).onclick = () => descargar('comparacion-localidades.csv', aCSV(comp.map(c => ({ localidad: c.nombre, sesiones: c.sesiones.length, marcas: c.marcas.length, ...Object.fromEntries(Object.entries(c.lecturas).map(([k, v]) => [k, v.length])), variables: c.variables.length }))), 'text/csv');
    },
  };
}
