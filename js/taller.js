// Modo taller: flujo de una sesión en los 9 momentos de la Planeación (PL §8).
import { CATEGORIAS, MOMENTOS, PLAN_SESIONES, LOCALIDADES, TIPOS_MARCA, POSICIONES, VISIBILIDAD, LECTURAS, SIN_LECTURA,
  NOTA_ETICA_C10, TEXTO_PRESENTACION, HIPOTESIS, SUBMAPAS, ESCALA_COMPRENSIBILIDAD, PARTES_DISPOSITIVO } from './fuentes.js';
import { ctx, esc, $, $$, toast, intentar, actor, lectura, locEtq, cat, catEtq, tonoCat, opcion, grupoOpciones, dialogo,
  leerFoto, ejemplo, formaLectura, firma } from './ui.js';
import { mapaSVG, puntoSVG, celdaDe } from './mapa.js';
import { transformacion } from './geo.js';
import { posicionEn, PARECE_NOMBRE, huella } from './store.js';
import { descargarCopia } from './copias.js';

const S = () => ctx.store;
const A = () => ({ actor: actor() });

export function sesionActiva() { return localStorage.getItem('fv1:sesionActiva'); }
function fijarActiva(id) { id ? localStorage.setItem('fv1:sesionActiva', id) : localStorage.removeItem('fv1:sesionActiva'); }

// ---------------- lista y preparación ----------------
export function vistaTaller(id) {
  if (id) return flujo(id);
  const ses = Object.values(S().estado.sesion).sort((a, b) => b.fecha.localeCompare(a.fecha));
  return {
    html: `<header class="titulo-vista"><h1>Sesiones de taller</h1><p class="lectura-llana">Cada sesión trabaja una dimensión de cartografía. La comunidad dibuja en papel; el equipo registra aquí.</p></header>
      <div class="fila" style="margin-bottom:1rem"><button class="btn principal" id="nueva">＋ Preparar una sesión nueva</button></div>
      <div class="rejilla">${ses.map(s => `<a class="tarjeta firmada" style="--firma:${s.estado === 'cerrada' ? 'var(--ok)' : 'var(--r-facilitador)'};text-decoration:none;color:inherit" href="#/taller/${esc(s.id)}">
        <div class="renglon"><b style="font-family:var(--serif);font-size:1.3rem">${esc(s.id)}</b>${ejemplo(s)}</div>
        <div>${locEtq(s.localidad)} · ${esc(PLAN_SESIONES[s.tipo]?.nombre || s.tipo)}${s.piloto ? ' · <b>piloto</b>' : ''}</div>
        <div class="suave">${esc(s.lugar)} · ${esc(s.fecha)}</div>
        <div style="margin-top:.4rem">${s.estado === 'cerrada' ? '✔ Cerrada' : s.estado === 'abierta' ? `En curso · momento ${s.momento}: ${MOMENTOS[s.momento - 1].nombre}` : 'En preparación'}</div></a>`).join('')}</div>`,
    montar(el) { $('#nueva', el).onclick = () => { el.innerHTML = ''; const v = preparacion(); el.innerHTML = v.html; v.montar(el); }; },
  };
}

function preparacion() {
  const f = { localidad: '', tipo: 'A', grupos: 2, piloto: false };
  return {
    html: `${pasos(1, null)}<h1>1. Preparación</h1><p class="lectura-llana">Disponga el mapa base, las láminas y esta plataforma. Anote lo básico de la sesión.</p>
      <div class="tarjeta"><label>Localidad</label><div class="opciones" id="o-loc">${LOCALIDADES.map(l => opcion(l.id, `${l.simbolo} ${l.nombre}`, false)).join('')}</div>
      <div class="rejilla" style="margin-top:.5rem"><div><label for="lugar">Lugar</label><input id="lugar" placeholder="Ej.: salón comunal"></div><div><label for="fecha">Fecha</label><input id="fecha" type="date" value="${new Date().toISOString().slice(0, 10)}"></div></div>
      <label>Qué se trabaja</label><div class="opciones" id="o-tipo">${Object.entries(PLAN_SESIONES).map(([k, p]) => opcion(k, p.nombre, k === 'A', p.cats.length ? `Categorías ${p.cats.join(', ')}` : 'Lectura con instituciones')).join('')}</div>
      <div id="cats" style="margin-top:.6rem"></div>
      <div class="rejilla"><div><label for="fac">Facilitador (código)</label><input id="fac" value="EQ-FAC-1"></div><div><label for="rel">Relator (código)</label><input id="rel" value="${esc(ctx.codigo)}"></div><div><label for="car">Cartógrafo (código)</label><input id="car" value="EQ-CAR-1"></div></div>
      <label>Grupos de dibujo</label><div class="opciones" id="o-gr">${[1, 2, 3, 4].map(n => opcion(n, `${n} ${n === 1 ? 'grupo' : 'grupos'}`, n === 2)).join('')}</div>
      <label style="display:flex;gap:.6rem;align-items:center;margin-top:1rem"><input type="checkbox" id="piloto"> Es sesión piloto (prueba de instrumentos)</label></div>
      <div class="fila" style="margin-top:1rem"><button class="btn principal" id="guardar">Guardar y pasar a la presentación →</button></div>`,
    montar(el) {
      const pintarCats = () => {
        const p = PLAN_SESIONES[f.tipo];
        $('#cats', el).innerHTML = p.cats.length ? `<label>Categorías de esta sesión</label>${p.cats.map(n => `<label style="display:flex;gap:.5rem;font-weight:400;align-items:center"><input type="checkbox" class="cat" value="${n}" ${n === 10 ? '' : 'checked'}> ${catEtq(n)} ${cat(n).nucleo ? '<span class="etq">núcleo</span>' : ''}${n === 10 ? ' <span class="etq verificar">voluntaria: se abre solo si el grupo decide</span>' : ''}</label>`).join('')}
          <p class="suave" style="margin-top:.4rem">Submapas: ${p.vividos.join(', ')} · transversal ${p.transversal} · normativos ${p.normativos.join(', ')}${p.hitos.length ? ` · hitos ${p.hitos.join(', ')}` : ''}</p>` : '<p class="suave">La sesión institucional lee los vividos autorizados como públicos.</p>';
      };
      grupoOpciones($('#o-loc', el), v => f.localidad = v);
      grupoOpciones($('#o-tipo', el), v => { f.tipo = v; pintarCats(); });
      grupoOpciones($('#o-gr', el), v => f.grupos = Number(v));
      pintarCats();
      $('#guardar', el).onclick = () => {
        const cats = $$('.cat', el).filter(c => c.checked).map(c => Number(c.value));
        const s = intentar(() => S().registrar('sesion', {
          localidad: f.localidad, lugar: $('#lugar', el).value, fecha: $('#fecha', el).value, tipo: f.tipo, piloto: $('#piloto', el).checked || f.tipo === 'piloto',
          roles: { facilitador: $('#fac', el).value, relator: $('#rel', el).value, cartografo: $('#car', el).value },
          categorias: cats, c10Abierta: false, estado: 'preparacion', momento: 2, grupos: Array.from({ length: f.grupos }, (_, i) => `G${i + 1}`), tiempos: {},
        }, A()));
        if (s) { fijarActiva(s.id); location.hash = `#/taller/${s.id}`; }
      };
    },
  };
}

function pasos(actual, s) {
  const max = s?.momentoMax || s?.momento || actual;
  return `<nav class="momentos" aria-label="Momentos de la sesión">${MOMENTOS.map(m => `<button class="momento ${m.n === actual ? 'actual' : m.n < max || (s?.estado === 'cerrada') ? 'hecho' : ''}" data-momento="${m.n}" ${!s || m.n > Math.max(max, actual) ? 'disabled' : ''} aria-current="${m.n === actual ? 'step' : 'false'}"><b>${m.n}</b>${m.nombre}</button>`).join('')}</nav>`;
}

// ---------------- flujo de una sesión ----------------
function flujo(id) {
  return {
    html: '<div id="flujo"></div>',
    montar(el) {
      const raiz = $('#flujo', el);
      let ver = null;
      const pintar = () => {
        const s = S().estado.sesion[id];
        if (!s) { raiz.innerHTML = `<p>No existe la sesión ${esc(id)}.</p>`; return; }
        fijarActiva(s.estado === 'cerrada' ? null : s.id);
        const m = ver || s.momento;
        const vista = [null, preparada, presentacion, dibujo, superposicion, fichas, nombrar, decisiones, institucional, cierre][m];
        const cab = `<div class="fila" style="justify-content:space-between;margin-bottom:.4rem"><div class="fila"><a href="#/taller" class="btn chico">← Sesiones</a><b style="font-family:var(--serif);font-size:1.2rem">${esc(s.id)}</b>${locEtq(s.localidad)} <span class="suave">${esc(PLAN_SESIONES[s.tipo]?.nombre || '')}</span>${s.piloto ? '<span class="etq">piloto</span>' : ''}${ejemplo(s)}</div>
          <span class="suave">${s.estado === 'cerrada' ? 'Sesión cerrada: solo lectura' : 'Guardado continuo'}</span></div>`;
        raiz.innerHTML = cab + pasos(m, s) + (vista ? '<div id="momento"></div>' : '<p>Momento no disponible.</p>');
        $$('[data-momento]', raiz).forEach(b => b.onclick = () => { ver = Number(b.dataset.momento); pintar(); });
        if (vista) vista(s, $('#momento', raiz), avanzar);
      };
      const avanzar = (n, extra = {}) => {
        const s = S().estado.sesion[id];
        const r = intentar(() => S().cambiar('sesion', id, { momento: n, momentoMax: Math.max(n, s.momentoMax || s.momento), ...extra }, A()));
        if (r) { ver = null; pintar(); window.scrollTo(0, 0); }
      };
      pintar();
    },
  };
}

const soloLectura = s => s.estado === 'cerrada';

// 2. Presentación y consentimiento
function presentacion(s, el, avanzar) {
  const asistentes = Object.values(S().estado.participante).filter(p => p.sesiones?.includes(s.id));
  const volvieron = Object.values(S().estado.participante).filter(p => p.localidad === s.localidad && !p.sesiones?.includes(s.id));
  const consent = Object.values(S().estado.consentimiento).find(c => c.sesion === s.id);
  let nuevo = { posicion: 'no_declaro', generacion: '', grupo: s.grupos?.[0] || 'G1' };
  const sinAval = !s.ejemplo && !s.ensayo && !String(S().estado.config.general?.avalEtico || '').trim();
  el.innerHTML = `<h1>2. Presentación</h1>
    ${sinAval ? `<div class="aviso etico"><b>No hay aval ético registrado.</b> La planeación dice que V1 no se prueba con personas hasta tener el aval del comité de ética. Si esto es un ensayo del equipo, sin participantes, márquelo: <button class="btn chico" id="ensayo">Es un ensayo del equipo</button></div>` : s.ensayo ? '<div class="aviso">Sesión de <b>ensayo del equipo</b>: sin participantes de la comunidad.</div>' : ''}
    <div class="rejilla-2"><div>
      <div class="tarjeta" style="font-size:1.1rem"><div class="aviso no-imprimir" style="font-size:.85rem"><b>Texto en borrador.</b> Lo redactó el equipo a partir de PL §8 y §12; no viene de una fuente y debe aprobarlo el comité de ética antes del campo.</div><h3>Para qué estamos aquí</h3><p>${esc(TEXTO_PRESENTACION.objetivos)}</p>
      <h3>Cómo trabajamos</h3><p>${esc(TEXTO_PRESENTACION.reglas)}</p>
      <div class="aviso etico"><b>Lo que esta investigación no hace.</b> ${esc(TEXTO_PRESENTACION.alcance)}</div>
      <h3>Qué guarda la plataforma</h3><p>${esc(TEXTO_PRESENTACION.registro)}</p></div>
    </div><div>
      <div class="tarjeta"><h3>Asistentes por código</h3><p class="suave">Sin nombres. La posición la dice la persona, en cada sesión, y solo si quiere decirla. El equipo no la asigna.</p>
        <label>Posición frente al proceso</label><div class="opciones" id="o-pos">${POSICIONES.map(p => opcion(p.id, p.nombre, p.id === 'no_declaro')).join('')}</div>
        <label>Generación</label><div class="opciones" id="o-gen">${['vivió 1999 como adulto', 'creció después', ''].map(g => opcion(g, g || 'No dijo', g === '')).join('')}</div>
        <label>Grupo de dibujo</label><div class="opciones" id="o-grp">${(s.grupos || ['G1']).map(g => opcion(g, g, g === nuevo.grupo)).join('')}</div>
        <button class="btn" id="añadir" style="margin-top:.7rem" ${soloLectura(s) ? 'disabled' : ''}>＋ Añadir asistente nuevo</button>
        ${volvieron.length ? `<label for="volvio" style="margin-top:.9rem">¿Ya vino a otra sesión? Elija su código (la posición se declara de nuevo hoy)</label>
        <div class="fila"><select id="volvio" style="max-width:220px">${volvieron.map(p => `<option>${esc(p.id)}</option>`).join('')}</select><button class="btn" id="volver" ${soloLectura(s) ? 'disabled' : ''}>Registrar asistencia</button></div>` : ''}
        <ul style="margin-top:.7rem">${asistentes.map(p => `<li><b>${esc(p.id)}</b> · ${esc(p.grupo)} · posición ${posicionEn(p, s.id) === 'no_declaro' ? 'no dicha' : 'anotada'}</li>`).join('') || '<li class="suave">Todavía no hay asistentes.</li>'}</ul>
      </div>
      <div class="tarjeta" style="margin-top:1rem"><h3>Kit de mesa de esta sesión</h3>${Object.values(S().estado.kit).some(k => k.sesion === s.id) ? '<div class="aviso ok">Kit generado para esta sesión.</div>' : `<p class="suave">Submapas previstos: ${S().submapasSesion(s).join(', ') || '—'}.</p><a class="btn" href="#/kit/${esc(s.id)}">Generar el kit de esta sesión</a>`}</div>
      <div class="tarjeta" style="margin-top:1rem"><h3>Consentimiento</h3>
        ${consent ? `<div class="aviso ok">Registrado: ${esc(consent.forma)} · ${consent.participantes.length} asistentes · ${firma(consent.creado.por)}</div>` : `
        <label style="display:flex;gap:.6rem;align-items:center;font-weight:400"><input type="checkbox" id="leido"> Leímos el texto en voz alta</label>
        <label>Forma</label><div class="opciones" id="o-forma">${opcion('verbal', 'Verbal', true)}${opcion('firmado', 'Firmado', false)}</div>
        <label style="display:flex;gap:.6rem;align-items:center;font-weight:400"><input type="checkbox" id="grab"> Aceptan que se grabe audio</label>`}
      </div>
    </div></div>
    <div class="fila" style="margin-top:1rem">${consent ? `<button class="btn principal" id="seguir">${s.tipo === 'institucional' ? 'Ir a la prueba institucional →' : 'Ir al dibujo →'}</button>` : `<button class="btn principal" id="abrir" ${soloLectura(s) ? 'disabled' : ''}>Registrar consentimiento y abrir la sesión</button>`}</div>`;
  $('#ensayo', el)?.addEventListener('click', () => { if (intentar(() => S().cambiar('sesion', s.id, { ensayo: true }, A()), 'Marcada como ensayo')) presentacion(S().estado.sesion[s.id], el, avanzar); });
  grupoOpciones($('#o-pos', el), v => nuevo.posicion = v);
  grupoOpciones($('#o-gen', el), v => nuevo.generacion = v);
  grupoOpciones($('#o-grp', el), v => nuevo.grupo = v);
  let forma = 'verbal'; if ($('#o-forma', el)) grupoOpciones($('#o-forma', el), v => forma = v);
  $('#añadir', el).onclick = () => { const { posicion, ...resto } = nuevo;
    // Si el consentimiento ya se registró, la persona que llega tarde lo escucha y queda con un consentimiento propio.
    if (consent && !confirm('Esta persona llegó después del consentimiento. ¿Se le leyó el texto y aceptó participar?')) return;
    if (intentar(() => { const p = S().registrar('participante', { localidad: s.localidad, ...resto, sesiones: [s.id], asistencias: { [s.id]: { posicion } } }, { ...A(), sesion: s.id }); if (consent) S().registrar('consentimiento', { sesion: s.id, forma: consent.forma, textoLeido: true, participantes: [p.id], grabacion: false, tardio: true }, A()); return p; }, 'Asistente añadido')) presentacion(s, el, avanzar); };
  $('#volver', el)?.addEventListener('click', () => { const cod = $('#volvio', el).value;
    if (consent && !confirm('Esta persona llegó después del consentimiento. ¿Se le leyó el texto y aceptó participar?')) return;
    if (intentar(() => { S().asistir(cod, s.id, nuevo.posicion, A()); if (consent) S().registrar('consentimiento', { sesion: s.id, forma: consent.forma, textoLeido: true, participantes: [cod], grabacion: false, tardio: true }, A()); return true; }, 'Asistencia registrada')) presentacion(s, el, avanzar); });
  $('#abrir', el)?.addEventListener('click', () => {
    const ok = intentar(() => {
      S().registrar('consentimiento', { sesion: s.id, forma, textoLeido: $('#leido', el).checked, participantes: asistentes.map(p => p.id), grabacion: $('#grab', el).checked }, A());
      return true;
    });
    if (ok) avanzar(s.tipo === 'institucional' ? 8 : 3, { estado: 'abierta' });
  });
  $('#seguir', el)?.addEventListener('click', () => avanzar(s.tipo === 'institucional' ? 8 : Math.max(3, s.momento)));
}

// 1. Preparación (ya hecha): lo que se dispuso para la sesión, con su lista de chequeo.
function preparada(s, el, avanzar) {
  const sm = S().submapasSesion(s); const kit = Object.values(S().estado.kit).some(k => k.sesion === s.id);
  const lam = Object.values(S().estado.lamina).filter(l => l.sesion === s.id);
  el.innerHTML = `<h1>1. Preparación</h1><p class="lectura-llana">Lo que el equipo dispuso antes de que llegue la comunidad.</p>
    <div class="rejilla-2"><div class="tarjeta"><h3>La sesión</h3>
      <div class="renglon"><span>Localidad</span><b>${locEtq(s.localidad)}</b></div><div class="renglon"><span>Lugar</span><b>${esc(s.lugar)}</b></div><div class="renglon"><span>Fecha</span><b>${esc(s.fecha)}</b></div>
      <div class="renglon"><span>Tipo</span><b>${esc(PLAN_SESIONES[s.tipo]?.nombre || s.tipo)}${s.piloto ? ' · piloto' : ''}</b></div>
      <div class="renglon"><span>Equipo</span><b>${esc(Object.entries(s.roles || {}).map(([k, v]) => `${k}: ${v}`).join(' · ') || '—')}</b></div>
      <div class="renglon"><span>Grupos de dibujo</span><b>${esc((s.grupos || []).join(', '))}</b></div>
      <div class="renglon"><span>Categorías</span><b>${esc((s.categorias || []).join(', '))}</b></div></div>
    <div class="tarjeta"><h3>Sobre la mesa</h3>
      <p>${kit ? '✔ Kit de mesa generado' : '☐ Falta generar el kit de mesa'} · <a href="#/kit/${esc(s.id)}">Abrir el kit</a></p>
      <p>Submapas previstos: ${sm.map(esc).join(', ') || '—'}</p>
      <p>${lam.filter(l => l.foto).length} de ${lam.length} láminas con foto</p>
      <p class="suave">La capa normativa permanece apagada hasta la superposición.</p></div></div>
    <div class="fila" style="margin-top:1rem"><button class="btn principal" id="ir2">Ir a la presentación →</button></div>`;
  // Si la presentación ya se hizo, solo se navega (ver no deja evento); si no, la sesión avanza al momento 2.
  $('#ir2', el).onclick = () => { const b = document.querySelector('[data-momento="2"]'); if (b && !b.disabled) b.click(); else avanzar(2); };
}

// 3. Dibujo por categoría
const reloj = { cat: null, desde: 0, acum: {} };
function anotarTiempo() { if (reloj.cat != null && reloj.desde) reloj.acum[reloj.cat] = (reloj.acum[reloj.cat] || 0) + (Date.now() - reloj.desde) / 60000; reloj.desde = Date.now(); }

function dibujo(s, el, avanzar) {
  const cats = s.categorias?.length ? s.categorias : PLAN_SESIONES[s.tipo]?.cats || [];
  let catSel = Number(sessionStorage.getItem(`fv1:cat:${s.id}`)) || cats[0];
  let preg = Number(sessionStorage.getItem(`fv1:preg:${s.id}`)) || 1;
  // El borrador de la marca se guarda en el almacén del equipo (cifrado si lo está): una pausa o un cierre no lo pierden.
  // Al empezar la siguiente marca se conservan el trazo, el grupo y la visibilidad: marca en tres toques (prompt 6).
  const KB = `fv1:borrador:${s.id}`;
  const nuevoBorrador = prev => ({ tipoMarca: prev?.tipoMarca || null, grupo: prev?.grupo || null, relato: '', zona: null, geometria: null, visibilidad: prev?.visibilidad || 'grupo', aportantes: [], otra: false, audio: null });
  let borrador = JSON.parse(S().storage.get(KB) || 'null') || nuevoBorrador();
  const persistir = () => S().storage.set(KB, JSON.stringify(borrador));
  const KR = `fv1:reloj:${s.id}`; reloj.acum = { ...JSON.parse(S().storage.get(KR) || '{}'), ...reloj.acum };
  if (reloj.cat !== catSel) { anotarTiempo(); reloj.cat = catSel; }
  S().storage.set(KR, JSON.stringify(reloj.acum));

  const pintar = () => {
    const c = cat(catSel); const sensible = c?.sensible;
    const bloqueada = sensible && !s.c10Abierta;
    const marcas = Object.values(S().estado.marca).filter(m => m.sesion === s.id && (m.categoria === catSel || (borrador.otra && m.categoria === 'otra')));
    const tipos = sensible ? TIPOS_MARCA.filter(t => ['difusa', 'relato'].includes(t.id)) : TIPOS_MARCA;
    el.innerHTML = `<div class="pestanas" role="tablist">${cats.map(n => `<button role="tab" data-cat="${n}" aria-selected="${n === catSel}"><span class="dim-dot" style="background:${tonoCat(n)}"></span> ${n}. ${esc(cat(n).nombre.split(',')[0])}${cat(n).sensible ? ' 🔒' : ''}</button>`).join('')}</div>
    ${bloqueada ? `<div class="aviso etico" style="font-size:1.1rem"><h2>Categoría 10: seguridad, conflicto y protección</h2><p><b>Nota ética de la fuente.</b> ${esc(NOTA_ETICA_C10)}</p><p>Solo se abre si el grupo lo decide. Sus marcas no guardan ubicación exacta, no llevan nombres de personas ni de responsables y no salen en ninguna lectura institucional.</p>
      <button class="btn principal" id="abrir10" ${soloLectura(s) ? 'disabled' : ''}>El grupo decidió abrirla</button> <button class="btn" id="saltar10">No se abre</button></div>` : `
    <div class="rejilla-2"><div>
      <div class="pregunta-grande" style="--tono:${tonoCat(catSel)}">
        <div class="renglon"><span>${catEtq(catSel)}</span><b>Pregunta ${preg} de 5</b></div>
        <p class="texto">${esc(S().textoVigente(`C${c.n}-P${preg}`) || c.preguntas[preg - 1])}</p>
        <div class="fila"><button class="btn" id="ant" ${preg === 1 ? 'disabled' : ''}>← Anterior</button><button class="btn" id="sig" ${preg === 5 ? 'disabled' : ''}>Siguiente →</button>
        <span class="suave">Submapa ${esc(c.submapa)} · ${esc(SUBMAPAS.find(x => x.cod === c.submapa)?.trazo || '')}</span></div>
      </div>
      <div class="fila" style="margin-top:.8rem">
        <label class="btn" style="margin:0">📷 Foto de la lámina<input type="file" accept="image/*" capture="environment" id="foto" hidden></label>
        <span class="suave" style="align-self:center">${(() => { const l = Object.values(S().estado.lamina).filter(x => x.sesion === s.id && x.submapa === c.submapa && x.foto); return l.length ? `✔ ${l.length} ${l.length === 1 ? 'foto' : 'fotos'} de ${esc(c.submapa)}` : 'Sin foto de esta lámina'; })()}</span>
        <button class="btn" id="anadida">＋ El grupo añadió una pregunta</button>
        <button class="btn" id="otra" aria-pressed="${borrador.otra}">${borrador.otra ? '✔ ' : ''}Otra: tema sin categoría</button>
      </div>
      <h3 style="margin-top:1.2rem">Marcas de esta categoría (${marcas.length})</h3>
      <div class="rejilla">${marcas.map(m => `<div class="tarjeta firmada" style="--firma:var(--${m.grupo?.toLowerCase()}, var(--vivida))"><b>${esc(m.id)}</b> ${ejemplo(m)}<div>${esc(m.grupo)} · ${esc(TIPOS_MARCA.find(t => t.id === m.tipoMarca)?.nombre)} · P${esc(m.pregunta)}</div><p style="font-family:var(--mano);font-size:1.05rem;margin:.3rem 0">${esc(m.relato)}</p><small>${esc(m.zona?.valor || 'sin lugar')} · visible: ${esc(m.visibilidad)}</small></div>`).join('') || '<p class="suave">Aún no hay marcas.</p>'}</div>
    </div>
    <div><div class="tarjeta" id="form-marca"><h2>Registrar una marca</h2>
      ${sensible ? '<div class="aviso etico">No escriba nombres de personas ni de responsables. La marca queda como zona difusa.</div>' : ''}
      <label>1. ¿Qué trazo es?</label><div class="opciones" id="o-tipo">${tipos.map(t => opcion(t.id, t.nombre, borrador.tipoMarca === t.id, t.ayuda)).join('')}</div>
      <label>2. ¿Qué grupo lo dibujó?</label><div class="opciones" id="o-grupo">${(s.grupos || ['G1']).map(g => opcion(g, g, borrador.grupo === g)).join('')}</div>
      <label for="relato">3. ¿Qué dijo el grupo? (con sus palabras)</label><textarea id="relato">${esc(borrador.relato)}</textarea>
      <div class="fila" style="margin-top:.4rem"><button class="btn" id="grabar" type="button">${borrador.audio ? '✔ Relato grabado · grabar de nuevo' : '🎙 Grabar el relato (máx. 3 min)'}</button><label class="btn" style="margin:0">Subir audio<input type="file" accept="audio/*" capture id="audio-arch" hidden></label></div>
      <details style="margin-top:.6rem"><summary style="cursor:pointer;font-weight:600">Lugar, quién la ve y quiénes aportaron</summary>
        <label for="lugar">Lugar nombrado por el grupo o celda (ej. C4)</label><input id="lugar" value="${esc(borrador.zona?.valor || '')}">
        ${sensible ? '' : `<button class="btn chico" id="ubicar" style="margin-top:.4rem">🗺 Ubicar en el mapa ${borrador.geometria ? '(✔ ubicada)' : ''}</button>`}
        <label>¿Quién puede verla?</label><div class="opciones" id="o-vis">${VISIBILIDAD.map(v => opcion(v.id, v.nombre, borrador.visibilidad === v.id)).join('')}</div>
        <label>Aportantes (opcional)</label><div>${Object.values(S().estado.participante).filter(p => p.sesiones?.includes(s.id)).map(p => `<label style="display:inline-flex;gap:.3rem;font-weight:400;margin-right:.8rem"><input type="checkbox" class="aport" value="${esc(p.id)}" ${borrador.aportantes.includes(p.id) ? 'checked' : ''}>${esc(p.id)}</label>`).join('')}</div>
      </details>
      <button class="btn principal" id="leer" style="margin-top:1rem;width:100%" ${soloLectura(s) ? 'disabled' : ''}>Leer en voz alta antes de guardar</button>
    </div></div></div>`}
    <div class="fila" style="margin-top:1.2rem;justify-content:space-between"><span class="suave">La capa normativa está apagada durante el dibujo.</span><button class="btn" id="pasar">Pasar a la superposición →</button></div>`;

    $$('[data-cat]', el).forEach(b => b.onclick = () => { anotarTiempo(); S().storage.set(KR, JSON.stringify(reloj.acum)); catSel = Number(b.dataset.cat); reloj.cat = catSel; preg = 1; sessionStorage.setItem(`fv1:cat:${s.id}`, catSel); sessionStorage.setItem(`fv1:preg:${s.id}`, 1); pintar(); });
    $('#pasar', el).onclick = () => { anotarTiempo(); const t = { ...(s.tiempos || {}) }; for (const [k, v] of Object.entries(reloj.acum)) t[k] = Math.round(((t[k] || 0) + v) * 10) / 10; reloj.acum = {}; S().storage.set(KR, '{}'); avanzar(4, { tiempos: t }); };
    if (bloqueada) {
      $('#abrir10', el).onclick = () => { if (confirm('¿El grupo decidió abrir la categoría 10? Queda registrado.')) { s = intentar(() => S().cambiar('sesion', s.id, { c10Abierta: true }, A())) || s; pintar(); } };
      $('#saltar10', el).onclick = () => { const otro = cats.find(n => n !== 10); if (otro) { catSel = otro; pintar(); } };
      return;
    }
    $('#ant', el).onclick = () => { preg--; sessionStorage.setItem(`fv1:preg:${s.id}`, preg); pintar(); };
    $('#sig', el).onclick = () => { preg++; sessionStorage.setItem(`fv1:preg:${s.id}`, preg); pintar(); };
    const guardarBorrador = () => {
      borrador.relato = $('#relato', el).value;
      const lugar = $('#lugar', el)?.value.trim();
      borrador.zona = lugar ? { tipo: /^[A-H][1-7]$/i.test(lugar) ? 'celda' : lugar.includes('→') ? 'relacion' : 'lugar', valor: /^[A-H][1-7]$/i.test(lugar) ? lugar.toUpperCase() : lugar } : null;
      borrador.aportantes = $$('.aport', el).filter(x => x.checked).map(x => x.value);
      persistir();
    };
    grupoOpciones($('#o-tipo', el), v => { borrador.tipoMarca = v; persistir(); });
    grupoOpciones($('#o-grupo', el), v => { borrador.grupo = v; persistir(); });
    grupoOpciones($('#o-vis', el), v => { borrador.visibilidad = v; persistir(); });
    $('#relato', el).addEventListener('input', () => { borrador.relato = $('#relato', el).value; persistir(); });
    // Audio del relato (docs/decisiones/0009): MediaRecorder con el formato que el equipo soporte, máximo 3 minutos.
    const guardarAudio = dato => { const id = `${s.id}-audio-${Date.now().toString(36)}`; S().storage.set(`fv1:media:${id}`, dato); borrador.audio = id; borrador.audioHuella = huella(dato); persistir(); pintar(); toast('Relato en audio guardado en el borrador'); };
    const aDataURL = blob => new Promise((ok, mal) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = mal; r.readAsDataURL(blob); });
    $('#grabar', el).onclick = async () => {
      if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) return toast('Este equipo no graba audio desde la plataforma: use «Subir audio».', true);
      try {
        const flujo = await navigator.mediaDevices.getUserMedia({ audio: true });
        const tipo = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t));
        const rec = new MediaRecorder(flujo, tipo ? { mimeType: tipo } : undefined); const partes = [];
        rec.ondataavailable = e => partes.push(e.data);
        rec.onstop = async () => { flujo.getTracks().forEach(t => t.stop()); guardarAudio(await aDataURL(new Blob(partes, { type: rec.mimeType }))); };
        const corte = setTimeout(() => rec.state === 'recording' && rec.stop(), 180000);
        rec.start();
        dialogo('<h2>Grabando el relato…</h2><p>Máximo 3 minutos. Se detiene solo.</p><button class="btn principal" id="parar">Detener</button>', d => { $('#parar', d).onclick = () => { clearTimeout(corte); if (rec.state === 'recording') rec.stop(); d.close(); }; });
      } catch (e) { toast(`No se pudo grabar: ${e.message}`, true); }
    };
    $('#audio-arch', el).onchange = async e => { const f = e.target.files[0]; if (!f) return; if (f.size > 5 * 1048576) return toast('El audio pesa más de 5 MB: grabe uno más corto.', true); guardarAudio(await aDataURL(f)); };
    $('#otra', el).onclick = () => { guardarBorrador(); borrador.otra = !borrador.otra; pintar(); };
    $('#anadida', el).onclick = () => {
      const t = prompt('Escriba la pregunta que añadió el grupo, con sus palabras:');
      if (t) intentar(() => S().registrar('aporteInstrumento', { sesion: s.id, tipoAporte: 'pregunta añadida', texto: t, categoria: catSel, hipotesis: 3 }, A()), 'Queda registrada como aporte al instrumento');
    };
    $('#foto', el).onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      const grupo = borrador.grupo || prompt('¿De qué grupo es la lámina? (G1, G2…)', s.grupos?.[0] || 'G1'); if (!grupo) return;
      const dato = await leerFoto(file);
      const lamId = `${s.id}-${c.submapa}-${grupo}`;
      const mediaId = `${lamId}-foto`;
      try { S().storage.set(`fv1:media:${mediaId}`, dato); } catch { toast('No hay espacio para la foto en este equipo. Descargue una copia y libere espacio.', true); return; }
      const existe = S().estado.lamina[lamId];
      const fotoHuella = huella(dato); // la foto vive fuera del registro: su huella queda en el evento (prompt 18)
      intentar(() => existe ? S().cambiar('lamina', lamId, { foto: mediaId, fotoHuella }, A()) : S().registrar('lamina', { sesion: s.id, submapa: c.submapa, grupo, foto: mediaId, fotoHuella, visibilidad: sensible ? 'grupo' : 'comunidad' }, A()), `Foto guardada en la lámina ${lamId}`);
      pintar();
    };
    $('#ubicar', el)?.addEventListener('click', () => { guardarBorrador(); ubicar(s, borrador, geo => { borrador.geometria = geo; if (!borrador.zona && geo?.puntos?.length) borrador.zona = { tipo: 'celda', valor: celdaDe(...geo.puntos[0]) }; persistir(); pintar(); }); });
    $('#leer', el).onclick = () => {
      guardarBorrador();
      if (!borrador.tipoMarca || !borrador.grupo) return toast('Elija el trazo y el grupo.', true);
      if (sensible && PARECE_NOMBRE.test(borrador.relato.slice(1))) {
        if (!confirm('El relato parece tener un nombre propio. En esta categoría no se registran nombres de personas ni de responsables. ¿Seguro que no es un nombre de persona?')) return;
        borrador.revisionNombres = 'sin nombres de personas';
      }
      const tipoTxt = TIPOS_MARCA.find(t => t.id === borrador.tipoMarca).nombre;
      dialogo(`<h2>Leer en voz alta</h2><p class="suave">Lea al grupo lo que quedó escrito. El grupo corrige antes de guardar.</p>
        <div class="lectura-voz">Grupo <b>${esc(borrador.grupo)}</b> dibujó: <b>${esc(tipoTxt.toLowerCase())}</b>${borrador.zona ? `, en <b>${esc(borrador.zona.valor)}</b>` : ''}.<br>Dijeron: «${esc(borrador.relato)}»</div>
        <p class="suave">Categoría ${borrador.otra ? 'otra' : catSel}, pregunta ${preg} · visible para: ${esc(VISIBILIDAD.find(v => v.id === borrador.visibilidad).nombre)}</p>
        <div class="fila"><button class="btn principal" id="ok">Así está bien: guardar</button><button class="btn" id="corr">Corregir</button></div>`, d => {
        $('#corr', d).onclick = () => d.close();
        $('#ok', d).onclick = () => {
          const geom = sensible ? (borrador.zona?.tipo === 'celda' ? { tipo: 'difusa', celda: borrador.zona.valor } : null) : borrador.geometria;
          const m = intentar(() => S().registrar('marca', {
            sesion: s.id, submapa: borrador.otra ? 'otra' : c.submapa, categoria: borrador.otra ? 'otra' : catSel, pregunta: preg, grupo: borrador.grupo, tipoMarca: borrador.tipoMarca,
            relato: borrador.relato, zona: borrador.zona, geometria: geom, visibilidad: borrador.visibilidad, aportantes: borrador.aportantes,
            dimension: c.proto[0], leidaEnVozAlta: true, audio: borrador.audio || undefined, audioHuella: borrador.audioHuella || undefined, revisionNombres: borrador.revisionNombres,
          }, { ...A(), sesion: s.id }), 'Marca guardada');
          if (m) {
            if (!S().estado.lamina[`${s.id}-${m.submapa}-${m.grupo}`]) S().registrar('lamina', { sesion: s.id, submapa: m.submapa, grupo: m.grupo, foto: null, visibilidad: m.visibilidad }, A());
            borrador = nuevoBorrador(borrador); persistir();
            d.close(); pintar();
          }
        };
      });
    };
  };
  pintar();
}

function ubicar(s, borrador, listo) {
  const puntos = [];
  const tipoGeo = { punto: 'punto', linea: 'linea', libre: 'linea', area: 'area', frontera: 'area' }[borrador.tipoMarca] || 'linea';
  const marcas = Object.values(S().estado.marca).filter(m => m.sesion === s.id);
  dialogo(`<h2>Ubicar en el mapa</h2><p class="suave">Toque el mapa para ${tipoGeo === 'punto' ? 'marcar el lugar' : 'poner los puntos del trazo'}. Es opcional: la marca vale aunque no tenga lugar.</p>
    <div class="mapa-marco" id="m"></div><div class="fila" style="margin-top:.6rem"><button class="btn" id="des">Deshacer</button><button class="btn principal" id="listo">Listo</button></div>`, d => {
    const pinta = () => { $('#m', d).innerHTML = mapaSVG({ marcas, capas: { norma: {} }, dibujo: puntos, opVivida: .5 }); $('svg', d).onclick = e => { const p = puntoSVG($('svg', d), e); if (tipoGeo === 'punto') puntos.splice(0); puntos.push(p); pinta(); }; };
    pinta();
    $('#des', d).onclick = () => { puntos.pop(); pinta(); };
    $('#listo', d).onclick = () => { const pl = S().planoOficial();
      // Sobre el plano oficial la marca guarda coordenadas reales, en el sistema de los archivos: si el encuadre cambia, la marca no se mueve.
      listo(puntos.length ? (pl ? { tipo: tipoGeo, puntos: [...puntos], plano: 'oficial', crs: pl.crs, real: puntos.map(transformacion(pl.caja).aReal) } : { tipo: tipoGeo, puntos: [...puntos] }) : null); d.close(); };
  });
}

// 4. Superposición
function superposicion(s, el, avanzar) {
  const plan = PLAN_SESIONES[s.tipo] || PLAN_SESIONES.A;
  const capas = { norma: Object.fromEntries(plan.normativos.map(n => [n, true])) };
  let op = 0.9; let sel = { zona: null, normativo: null, marca: null, lectura: null };
  const pintar = () => {
    const marcas = Object.values(S().estado.marca).filter(m => m.sesion === s.id);
    const fichasS = Object.values(S().estado.ficha).filter(f => f.sesion === s.id);
    el.innerHTML = `<h1>4. Superposición</h1><p class="lectura-llana">Ahora sí se enciende la capa oficial encima de lo que dibujó el grupo. Toquen dónde coincide, dónde falta algo y dónde choca.</p>
    <div class="rejilla-2"><div class="mapa-marco" id="mapa">${mapaSVG({ normativos: Object.values(S().estado.normativo), marcas, fichas: fichasS, capas, opNorma: op })}</div>
    <div>
      <div class="tarjeta"><h3>Capa oficial</h3>${plan.normativos.map(n => `<label style="display:flex;gap:.5rem;font-weight:400;align-items:center"><input type="checkbox" class="cn" value="${n}" ${capas.norma[n] ? 'checked' : ''}> <span class="lin-norma"></span> ${n} · ${esc(SUBMAPAS.find(x => x.cod === n).nombre)}</label>`).join('')}
        <label for="op">Transparencia de la capa oficial</label><input type="range" id="op" min="0.1" max="1" step="0.1" value="${op}"></div>
      <div class="tarjeta" style="margin-top:1rem"><h3>Señalar un punto de encuentro o de choque</h3>
        <p>Lugar: <b>${esc(sel.zona?.valor || 'toque el mapa')}</b><br>Norma: <b>${esc(sel.normativo || '—')}</b> · Marca: <b>${esc(sel.marca || '—')}</b></p>
        ${(() => { const n = sel.normativo && S().estado.normativo[sel.normativo]; return n ? `<div class="aviso" style="border-left:4px solid var(--norma)"><b>${esc(n.nombre || n.id)}</b> ${ejemplo(n)}<br>Lo dice: <b>${esc(n.autoridad)}</b> · ${esc(n.fecha)}<br>Documento: ${esc(n.documento)} · ${esc(n.articulo)}<br>${n.dice ? `«${esc(n.dice)}»` : ''}</div>` : ''; })()}
        <div class="opciones" id="o-lec">${[...LECTURAS, SIN_LECTURA].map(l => opcion(l.id, `<svg viewBox="0 0 20 20" width="28" height="28" aria-hidden="true">${formaLectura(l.forma)}</svg> «${l.llano}»`, sel.lectura === l.id)).join('')}</div>
        <button class="btn principal" id="señalar" style="margin-top:.7rem;width:100%" ${soloLectura(s) ? 'disabled' : ''}>Señalar este punto</button>
      </div>
      <p class="suave" style="margin-top:.6rem">${fichasS.length} puntos señalados en esta sesión.</p>
      ${(() => { const ms = S().mapasVisibles('participante'); return `<div class="tarjeta" style="margin-top:.6rem"><h3>Mapas de la tesis</h3>${ms.length ? `<div class="fila">${ms.map(m => `<button class="btn chico" data-mt="${esc(m.id)}">Ver ${esc(m.titulo)}</button>`).join('')}</div><p class="suave">Se muestran rotulados como dato por verificar.</p>` : '<p class="suave">Ninguno está autorizado para mostrarse a la comunidad. Lo decide el investigador en «Mapas de la tesis».</p>'}</div>`; })()}
    </div></div>
    <div class="fila" style="margin-top:1rem;justify-content:flex-end"><button class="btn" id="pasar">Pasar a las fichas →</button></div>`;
    $$('.cn', el).forEach(c => c.onchange = () => { capas.norma[c.value] = c.checked; pintar(); });
    $('#op', el).oninput = e => { op = Number(e.target.value); $$('.el-norma', el).forEach(g => g.setAttribute('opacity', op)); };
    grupoOpciones($('#o-lec', el), v => sel.lectura = v);
    $$('[data-mt]', el).forEach(b => b.onclick = () => import('./vistas.js').then(v => v.verMapaGrande(S().mapasVisibles('participante').find(m => m.id === b.dataset.mt))));
    const svg = $('svg', el);
    svg.onclick = e => {
      const n = e.target.closest('[data-norma]'); const m = e.target.closest('[data-marca]');
      if (n) sel.normativo = n.dataset.norma; else if (m) sel.marca = m.dataset.marca;
      const p = puntoSVG(svg, e); sel.zona = { tipo: 'celda', valor: celdaDe(...p) };
      pintar();
    };
    $('#señalar', el).onclick = () => {
      if (!sel.lectura) return toast('Elija qué pasa en ese lugar.', true);
      const m = sel.marca && S().estado.marca[sel.marca];
      const f = intentar(() => S().registrar('ficha', {
        sesion: s.id, fecha: s.fecha, lugar: s.lugar, actores: (s.grupos || []).join(', '), normativo: sel.normativo, marcas: m ? [m.id] : [], vivido: m ? m.relato : 'Señalado por el grupo en la superposición',
        lectura: sel.lectura, descripcion: '', intensidad: '', alcance: '', decisionDiseno: '', version: 'V2', zona: sel.zona, categorias: m && m.categoria !== 'otra' ? [m.categoria] : [], dimensiones: m ? [m.dimension] : [], lecturaDe: 'comunitaria', borrador: true,
      plano: S().planoOficial() ? 'oficial' : undefined,
      }, A()), 'Punto señalado. Complételo en las fichas.');
      if (f) { sel = { zona: null, normativo: null, marca: null, lectura: null }; pintar(); }
    };
    $('#pasar', el).onclick = () => avanzar(5);
  };
  pintar();
}

// 5. Fichas y matriz
function fichas(s, el, avanzar) {
  const lista = () => Object.values(S().estado.ficha).filter(f => f.sesion === s.id);
  let actual = lista()[0]?.id;
  const pintar = () => {
    const fs = lista(); const f = S().estado.ficha[actual];
    const marcas = Object.values(S().estado.marca).filter(m => m.sesion === s.id);
    el.innerHTML = `<h1>5. Fichas y matriz</h1><p class="lectura-llana">El grupo describe cada punto que señaló. El cuadro se arma solo.</p>
    <div class="rejilla-2"><div>
      <div class="pestanas">${fs.map(x => `<button data-f="${esc(x.id)}" aria-selected="${x.id === actual}">${esc(x.id.split('-').pop())} ${x.borrador ? '•' : '✔'}</button>`).join('') || '<p class="suave">Todavía no hay puntos señalados. Vuelva a la superposición.</p>'}</div>
      ${f ? `<div class="tarjeta"><h2>Ficha ${esc(f.id)} ${ejemplo(f)}</h2>
        <p class="suave">Identificación: ${esc(f.fecha)} · ${esc(f.lugar)} · actores presentes: ${esc(f.actores)}</p>
        <label>Lo que dice la norma (con su fuente)</label><select id="normativo"><option value="">— Ninguno (la norma no lo dice) —</option>${Object.values(S().estado.normativo).map(n => `<option value="${esc(n.id)}" ${f.normativo === n.id ? 'selected' : ''}>${esc(n.id)} · ${esc(n.nombre)} — ${esc(n.documento)}</option>`).join('')}</select>
        <label>Elemento vivido con su evidencia</label><div>${marcas.map(m => `<label style="display:flex;gap:.4rem;font-weight:400"><input type="checkbox" class="fm" value="${esc(m.id)}" ${(f.marcas || []).includes(m.id) ? 'checked' : ''}> ${esc(m.id)} — <i>${esc(m.relato.slice(0, 70))}</i></label>`).join('')}</div>
        <textarea id="vivido" placeholder="Qué muestra la comunidad">${esc(f.vivido)}</textarea>
        <label>¿Qué pasa aquí?</label><div class="opciones" id="o-lec">${[...LECTURAS, SIN_LECTURA].map(l => opcion(l.id, `<svg viewBox="0 0 20 20" width="24" height="24">${formaLectura(l.forma)}</svg> «${l.llano}»`, f.lectura === l.id)).join('')}</div>
        <label for="desc">¿Qué pasa aquí, con las palabras del grupo?</label><textarea id="desc">${esc(f.descripcion)}</textarea>
        <div class="rejilla"><div><label>Intensidad</label><div class="opciones" id="o-int">${['alta', 'media', 'baja'].map(v => opcion(v, v, f.intensidad === v)).join('')}</div></div>
        <div><label>Alcance</label><div class="opciones" id="o-alc">${['localizado', 'extendido'].map(v => opcion(v, v, f.alcance === v)).join('')}</div></div></div>
        <label for="dec">Decisión de diseño (ajuste para el prototipo)</label><input id="dec" value="${esc(f.decisionDiseno)}">
        <label>¿En qué versión del prototipo se cambia?</label><div class="opciones" id="o-ver">${['V1', 'V2', 'V3'].map(v => opcion(v, v, f.version === v)).join('')}</div>
        <button class="btn principal" id="guardar" style="margin-top:1rem" ${soloLectura(s) ? 'disabled' : ''}>Guardar ficha</button></div>` : ''}
    </div><div><div class="tarjeta"><h3>Matriz de esta sesión</h3>${miniMatriz(s.id)}</div></div></div>
    <div class="fila" style="margin-top:1rem;justify-content:flex-end"><button class="btn" id="pasar">Pasar a nombrar →</button></div>`;
    $$('[data-f]', el).forEach(b => b.onclick = () => { actual = b.dataset.f; pintar(); });
    $('#pasar', el).onclick = () => avanzar(6);
    if (!f) return;
    const v = { lectura: f.lectura, intensidad: f.intensidad, alcance: f.alcance, version: f.version };
    grupoOpciones($('#o-lec', el), x => v.lectura = x); grupoOpciones($('#o-int', el), x => v.intensidad = x);
    grupoOpciones($('#o-alc', el), x => v.alcance = x); grupoOpciones($('#o-ver', el), x => v.version = x);
    $('#guardar', el).onclick = () => {
      const ms = $$('.fm', el).filter(x => x.checked).map(x => x.value);
      const cats = [...new Set(ms.map(id => S().estado.marca[id]?.categoria).filter(c => typeof c === 'number'))];
      const dims = [...new Set(ms.map(id => S().estado.marca[id]?.dimension).filter(Boolean))];
      if (intentar(() => S().cambiar('ficha', f.id, { normativo: $('#normativo', el).value || null, marcas: ms, vivido: $('#vivido', el).value, descripcion: $('#desc', el).value, decisionDiseno: $('#dec', el).value, ...v, categorias: cats.length ? cats : f.categorias, dimensiones: dims.length ? dims : f.dimensiones, borrador: false }, A()), 'Ficha guardada')) pintar();
    };
  };
  pintar();
}

export function miniMatriz(sesionId) {
  const filas = S().matriz({}).filter(r => Object.values(r.celdas).flat().some(f => !sesionId || f.sesion === sesionId));
  const cols = [...LECTURAS, SIN_LECTURA];
  return `<div class="tabla-scroll"><table class="matriz"><thead><tr><th>Zona</th>${cols.map(l => `<th>${lectura(l.id)}</th>`).join('')}</tr></thead><tbody>
    ${filas.map(r => `<tr><td>${esc(r.zona?.valor)}</td>${cols.map(l => { const fs = (r.celdas[l.id] || []).filter(f => !sesionId || f.sesion === sesionId); return `<td class="celda">${fs.length ? `<a href="#/ficha/${esc(fs[0].id)}">${fs.length}</a>` : ''}</td>`; }).join('')}</tr>`).join('') || `<tr><td colspan="6" class="suave">Vacía</td></tr>`}</tbody></table></div>`;
}

// 6. Nombrar
function nombrar(s, el, avanzar) {
  const fs = Object.values(S().estado.ficha).filter(f => f.sesion === s.id);
  const vs = Object.values(S().estado.variable).filter(v => v.sesionOrigen === s.id);
  el.innerHTML = `<h1>6. Ponerle nombre</h1><p class="lectura-llana">¿Cómo le dirían ustedes a lo que apareció? ¿Cómo lo reconocerían en otra parte del territorio? Se escribe con sus palabras.</p>
    <div class="rejilla-2"><div class="tarjeta">
      <label>¿De cuáles de los puntos señalados sale? (al menos uno)</label>${fs.map(f => `<label style="display:flex;gap:.5rem;font-weight:400;align-items:flex-start"><input type="checkbox" class="vf" value="${esc(f.id)}"> <span><b>${esc(f.id)}</b> ${lectura(f.lectura)}<br><small>${esc(f.descripcion || f.vivido)}</small></span></label>`).join('') || '<p class="suave">No hay fichas en esta sesión.</p>'}
      <label for="nombre">Nombre que le da el grupo</label><input id="nombre" style="font-size:1.4rem;font-family:var(--mano)">
      <label for="reconocer">Cómo lo reconocerían en el resto del territorio</label><textarea id="reconocer"></textarea>
      <div class="fila" style="margin-top:.8rem"><button class="btn principal" id="guardar" ${soloLectura(s) ? 'disabled' : ''}>Guardar con el nombre del grupo</button>
      <button class="btn" id="nonombra">El grupo describe pero no nombra</button></div>
      <p class="suave" style="margin-top:.5rem">La plataforma no sugiere nombres.</p>
    </div><div><h3>Nombradas en esta sesión</h3>${vs.map(v => `<div class="tarjeta" style="margin-bottom:.6rem"><b style="font-family:var(--mano);font-size:1.3rem">${esc(v.nombreComunitario)}</b><br><small>${esc(v.id)} · ${v.fichas.length} fichas · ${esc(S().estadoVariable(v).estado)}</small></div>`).join('') || '<p class="suave">Ninguna todavía.</p>'}</div></div>
    <div class="fila" style="margin-top:1rem;justify-content:flex-end"><button class="btn" id="pasar">Pasar a decisiones →</button></div>`;
  $('#guardar', el).onclick = () => {
    const fichasSel = $$('.vf', el).filter(x => x.checked).map(x => x.value);
    const f0 = S().estado.ficha[fichasSel[0]];
    if (intentar(() => S().registrar('variable', { nombreComunitario: $('#nombre', el).value, comoReconocer: $('#reconocer', el).value, fichas: fichasSel, lectura: f0?.lectura, sesionOrigen: s.id, codigoInvestigador: '', dimension: f0?.dimensiones?.[0], categoria: f0?.categorias?.[0], linaje: [] }, A()), 'Variable guardada con el nombre del grupo')) nombrar(s, el, avanzar);
  };
  $('#nonombra', el).onclick = () => intentar(() => S().registrar('falla', { sesion: s.id, tipoFalla: 'no nombra', que: 'El grupo describe pero no nombra, o delega el nombre en el equipo.', pantalla: 'Nombrar', hipotesis: 5 }, A()), 'Anotado como evidencia para la hipótesis 5');
  $('#pasar', el).onclick = () => avanzar(7);
}

// 7. Decisiones
function decisiones(s, el, avanzar) {
  const fs = Object.values(S().estado.ficha).filter(f => f.sesion === s.id);
  const ms = Object.values(S().estado.marca).filter(m => m.sesion === s.id);
  const fallas = Object.values(S().estado.falla).filter(f => f.sesion === s.id);
  const decs = Object.values(S().estado.decision).filter(d => d.sesion === s.id);
  const aportes = Object.values(S().estado.aporteInstrumento).filter(a => a.sesion === s.id);
  el.innerHTML = `<h1>7. ¿Qué cambiarían del instrumento?</h1>
    <div class="rejilla-2"><div class="tarjeta"><h3>Hallazgo → evidencia → decisión → cambio</h3>
      <label for="hall">Hallazgo</label><textarea id="hall"></textarea>
      <label>Evidencia</label><div style="max-height:180px;overflow:auto">${[...fs, ...ms].map(x => `<label style="display:flex;gap:.4rem;font-weight:400"><input type="checkbox" class="ev" value="${esc(x.id)}"> ${esc(x.id)}</label>`).join('')}</div>
      <label for="dec">Decisión</label><input id="dec"><label for="cam">Cambio en el prototipo</label><input id="cam">
      <div class="rejilla"><div><label for="ver">Versión</label><select id="ver"><option>V2</option><option>V1</option><option>V3</option></select></div>
      <div><label for="hip">Supuesto del diseño que toca</label><select id="hip"><option value="">Ninguna</option>${HIPOTESIS.map(h => `<option value="${h.n}">${h.n}. ${esc(h.conjetura)}</option>`).join('')}</select></div></div>
      <button class="btn principal" id="guardar" style="margin-top:.8rem" ${soloLectura(s) ? 'disabled' : ''}>Guardar decisión</button></div>
    <div><h3>Lo que pidió o cambió el grupo</h3>
      ${aportes.map(a => `<div class="tarjeta" style="margin-bottom:.5rem"><span class="etq">${esc(a.tipoAporte)}</span> ${esc(a.texto)}</div>`).join('')}
      <h3 style="margin-top:1rem">Fallas del prototipo (${fallas.length})</h3>${fallas.map(f => `<div class="tarjeta" style="margin-bottom:.5rem"><b>${esc(f.tipoFalla)}</b> · H${esc(f.hipotesis || '—')}<br>${esc(f.que)}</div>`).join('') || '<p class="suave">Ninguna.</p>'}
      <h3 style="margin-top:1rem">Decisiones (${decs.length})</h3>${decs.map(d => `<div class="tarjeta" style="margin-bottom:.5rem"><b>${esc(d.decision)}</b><br><small>${esc(d.hallazgo)} → ${esc(d.cambio)} (${esc(d.version)})</small></div>`).join('')}
    </div></div>
    <div class="fila" style="margin-top:1rem;justify-content:flex-end"><button class="btn" id="saltar8">Esta sesión no tiene prueba institucional</button><button class="btn" id="pasar">Pasar a la prueba institucional →</button></div>`;
  $('#guardar', el).onclick = () => {
    if (intentar(() => S().registrar('decision', { sesion: s.id, hallazgo: $('#hall', el).value, evidencia: $$('.ev', el).filter(x => x.checked).map(x => x.value), decision: $('#dec', el).value, cambio: $('#cam', el).value, version: $('#ver', el).value, hipotesis: $('#hip', el).value ? Number($('#hip', el).value) : null }, A()), 'Decisión guardada')) decisiones(s, el, avanzar);
  };
  $('#pasar', el).onclick = () => avanzar(8);
  $('#saltar8', el).onclick = () => avanzar(9);
}

// 8. Prueba institucional: lectura separada que no modifica la comunitaria
function institucional(s, el, avanzar) {
  const publicas = S().lista('ficha', 'funcionario').filter(f => (f.lecturaDe || 'comunitaria') === 'comunitaria');
  el.innerHTML = `<h1>8. Prueba institucional</h1><p class="lectura-llana">Las instituciones leen los puntos que la comunidad autorizó como públicos. Se registra una valoración corta por cada punto, aparte de la lectura de la comunidad, que no cambia.</p>
    ${formValoracionInst(publicas)}
    <div class="fila" style="margin-top:1rem;justify-content:space-between"><button class="btn principal" id="guardar" ${soloLectura(s) ? 'disabled' : ''}>Guardar valoraciones</button><button class="btn" id="pasar">Pasar al cierre →</button></div>`;
  const leer = montarValoracionInst(el);
  $('#guardar', el).onclick = () => guardarValoracionInst(el, leer, s.id);
  $('#pasar', el).onclick = () => avanzar(9);
}

// Valoración institucional corta por quiebre (requisitos RF-44): entidad, quiebre, reconoce (sí, no, en parte), aplicabilidad y comentario.
export const RECONOCE = [['si', 'Sí lo reconoce'], ['en_parte', 'En parte'], ['no', 'No lo reconoce']];
export function formValoracionInst(fichas) {
  const previas = Object.values(S().estado.lecturaInst);
  return `<label for="ent">Entidad</label><input id="ent" placeholder="Ej.: secretaría de planeación (sin nombres de personas)" style="max-width:520px">
    <div class="rejilla" style="margin-top:1rem">${fichas.map(f => {
      const n = S().estado.normativo[f.normativo]; const prev = previas.filter(l => l.ficha === f.id);
      return `<div class="tarjeta"><b>${esc(f.id)}</b> ${ejemplo(f)}<div>${lectura(f.lectura)}</div><p style="margin:.3rem 0">${esc(f.descripcion || f.vivido)}</p>
        <small>Referencia normativa: ${n ? `${esc(n.documento)}, ${esc(n.articulo)} (${esc(n.autoridad)}, ${esc(n.fecha)})` : 'la norma no lo dice'}</small>
        <label style="margin-top:.5rem">¿La entidad reconoce esto que señala la comunidad?</label><div class="opciones" data-ficha="${esc(f.id)}">${RECONOCE.map(([id, t]) => opcion(id, t, false)).join('')}</div>
        <label for="ap-${esc(f.id)}">Aplicabilidad: ¿le sirve en su trabajo? (con sus palabras)</label><input id="ap-${esc(f.id)}" class="apl" data-ficha="${esc(f.id)}">
        <label for="co-${esc(f.id)}">Comentario</label><input id="co-${esc(f.id)}" class="com" data-ficha="${esc(f.id)}">
        ${prev.length ? `<p class="suave" style="margin-top:.4rem">${prev.length} valoraciones institucionales previas</p>` : ''}</div>`;
    }).join('') || '<p class="suave">No hay puntos públicos todavía.</p>'}</div>`;
}
export function montarValoracionInst(el) {
  const val = {};
  $$('.opciones[data-ficha]', el).forEach(o => grupoOpciones(o, v => val[o.dataset.ficha] = v));
  return () => val;
}
export function guardarValoracionInst(el, leer, sesion = null) {
  const ent = $('#ent', el).value.trim(); if (!ent) return toast('Escriba la entidad.', true);
  const val = leer(); let n = 0;
  for (const [ficha, reconoce] of Object.entries(val)) {
    const r = intentar(() => S().registrar('lecturaInst', { sesion, ficha, entidad: ent, reconoce, aplicabilidad: $(`.apl[data-ficha="${ficha}"]`, el).value, comentario: $(`.com[data-ficha="${ficha}"]`, el).value }, A()));
    if (r) n++;
  }
  if (!n) return toast('Marque al menos un punto.', true);
  toast(`${n} valoraciones institucionales guardadas`);
  if (Object.values(val).some(v => v !== 'si')) S().registrar('falla', { sesion, tipoFalla: 'lectura institucional', que: 'Una institución no reconoció un punto señalado por la comunidad, o lo reconoció solo en parte.', hipotesis: 7 }, A());
}

// 9. Cierre
function cierre(s, el) {
  const acta = Object.values(S().estado.acta).find(a => a.sesion === s.id);
  const vs = Object.values(S().estado.variable).filter(v => v.sesionOrigen === s.id);
  const aportes = Object.values(S().estado.aporteInstrumento).filter(a => a.sesion === s.id);
  const decs = Object.values(S().estado.decision).filter(d => d.sesion === s.id);
  const cambiosAuto = [...aportes.map(a => a.texto), ...decs.map(d => d.cambio)].filter(Boolean).join('\n');
  const tiempos = Object.entries(s.tiempos || {});
  el.innerHTML = `<h1>9. Cierre</h1><p class="lectura-llana">Se lee el acta en voz alta, se corrige con el grupo y se acuerda la fecha de devolución.</p>
    <div class="rejilla-2"><div class="tarjeta">
      <label for="acu">Acuerdos</label><textarea id="acu">${esc(acta?.acuerdos || '')}</textarea>
      <label for="des">Desacuerdos, tal como se dijeron</label><textarea id="des">${esc(acta?.desacuerdos || '')}</textarea>
      <label>Variables nombradas</label><ul>${vs.map(v => `<li style="font-family:var(--mano);font-size:1.1rem">${esc(v.nombreComunitario)}</li>`).join('') || '<li class="suave">Ninguna</li>'}</ul>
      <label for="cam">Cambios pedidos al instrumento</label><textarea id="cam">${esc(acta?.cambiosInstrumento ?? cambiosAuto)}</textarea>
      <label for="dev">Fecha de devolución (obligatoria)</label><input type="date" id="dev" value="${esc(acta?.fechaDevolucion || '')}">
      <label style="display:flex;gap:.6rem;align-items:center;font-weight:400;margin-top:.6rem"><input type="checkbox" id="leida" ${acta?.leida ? 'checked' : ''}> Leímos el acta en voz alta y el grupo la corrigió</label>
      ${s.piloto ? `<h3 style="margin-top:1rem">Registro del piloto</h3>
        <p class="suave">Tiempo por categoría: ${tiempos.map(([k, v]) => `cat. ${k}: ${v} min`).join(' · ') || 'sin datos'}</p>
        <label for="amb">Preguntas ambiguas</label><textarea id="amb">${esc(acta?.piloto?.ambiguas || '')}</textarea>
        <label for="fat">Señales de fatiga</label><textarea id="fat">${esc(acta?.piloto?.fatiga || '')}</textarea>` : ''}
      <h3 style="margin-top:1rem">¿Se entendió? (el grupo dice y señala)</h3><p class="suave">Una valoración por cada parte. Si el grupo no se pone de acuerdo, marque todo lo que se dijo: queda «sin acuerdo».</p>
      ${PARTES_DISPOSITIVO.map(p => `<label>${esc(p.nombre)}</label><div class="opciones" data-parte="${p.id}">${ESCALA_COMPRENSIBILIDAD.map(e => opcion(e.id, `<span style="font-size:2rem">${e.simbolo}</span> ${esc(e.nombre)}`, false)).join('')}</div>`).join('')}
      <div class="fila" style="margin-top:1rem"><button class="btn" id="leer">Leer el acta en voz alta</button><button class="btn principal" id="cerrar" ${soloLectura(s) ? 'disabled' : ''}>Cerrar la sesión y guardar copia</button></div>
    </div><div><div class="tarjeta"><h3>Respaldo</h3><p>Al cerrar se guarda una copia en este equipo. Descargue además una copia para el disco del proyecto.</p><button class="btn" id="bajar">⬇ Descargar copia de la sesión</button></div>
      ${s.estado === 'cerrada' ? '<div class="aviso ok" style="margin-top:1rem">Sesión cerrada.</div>' : ''}</div></div>`;
  // Selección múltiple: el desacuerdo se conserva marcando varios niveles.
  $$('.opciones[data-parte]', el).forEach(g => g.addEventListener('click', e => { const b = e.target.closest('.opcion'); if (b) b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); }));
  const leerVal = () => Object.fromEntries(PARTES_DISPOSITIVO.map(p => [p.id, $$(`.opciones[data-parte="${p.id}"] .opcion[aria-pressed="true"]`, el).map(b => b.dataset.val)]).filter(([, v]) => v.length));
  const datos = () => ({ sesion: s.id, acuerdos: $('#acu', el).value, desacuerdos: $('#des', el).value, cambiosInstrumento: $('#cam', el).value, fechaDevolucion: $('#dev', el).value, variables: vs.map(v => v.id), leida: $('#leida', el).checked, piloto: s.piloto ? { ambiguas: $('#amb', el).value, fatiga: $('#fat', el).value, tiempos: s.tiempos } : null });
  $('#leer', el).onclick = () => {
    const d = datos();
    dialogo(`<h2>Acta de la sesión ${esc(s.id)}</h2><div class="lectura-voz"><p><b>Acordamos:</b> ${esc(d.acuerdos || '—')}</p><p><b>No estuvimos de acuerdo en:</b> ${esc(d.desacuerdos || '—')}</p><p><b>Le pusimos nombre a:</b> ${vs.map(v => esc(v.nombreComunitario)).join('; ') || '—'}</p><p><b>Pedimos cambiar del instrumento:</b> ${esc(d.cambiosInstrumento || '—')}</p><p><b>El equipo vuelve a devolver lo recogido el:</b> ${esc(d.fechaDevolucion || 'por acordar')}</p></div>`);
  };
  $('#cerrar', el).onclick = () => {
    const ok = intentar(() => {
      const d = datos();
      if (!d.fechaDevolucion) throw new Error('Toda sesión termina con una fecha de devolución.');
      acta ? S().cambiar('acta', acta.id, d, A()) : S().registrar('acta', d, A());
      const partes = leerVal(); if (Object.keys(partes).length) S().registrar('valoracion', { sesion: s.id, partes, forma: 'oral y visual' }, A());
      if (s.piloto && (String(d.piloto.ambiguas || '').trim() || String(d.piloto.fatiga || '').trim())) S().registrar('falla', { sesion: s.id, tipoFalla: 'registro del piloto', que: `Ambiguas: ${d.piloto.ambiguas || '—'} · Fatiga: ${d.piloto.fatiga || '—'}`, hipotesis: 4 }, A());
      S().cambiar('sesion', s.id, { estado: 'cerrada', momento: 9, momentoMax: 9 }, A());
      S().respaldar(s.id, true);
      return true;
    }, 'Sesión cerrada. Copia guardada en este equipo.');
    // Copia fuera del equipo: se descarga sola al cerrar (RNF-04). Lleve el archivo a otro equipo del proyecto.
    if (ok) { descargarCopia(s.id).then(r => toast(`Copia de la sesión descargada (${r.n} eventos${r.cifrada ? ', cifrada' : ''}). Llévela a otro equipo del proyecto.`)).catch(e => toast(`No se pudo descargar la copia: ${e.message}`, true)); fijarActiva(null); location.hash = '#/taller/' + s.id; }
  };
  $('#bajar', el).onclick = async () => { const { descargar } = await import('./ui.js'); descargar(`fronteras-${s.id}-${new Date().toISOString().slice(0, 10)}.json`, { sesion: s.id, eventos: S().eventos.filter(e => e.sesion === s.id || e.despues?.sesion === s.id) }); };
}

// Bitácora de fallas: entrada rápida durante la sesión
export function dialogoFalla() {
  const sid = sesionActiva();
  const tipos = [['no se entendió', 'No se entendió algo', null], ['pidió', 'El grupo pidió algo', null], ['cambió', 'El grupo cambió algo', null], ['pidió mapa oficial', 'Pidió ver el mapa oficial para empezar', 1], ['pidió pantalla', 'Pidió dibujar en la pantalla', 6], ['fatiga', 'Se cansaron o se fueron', 4], ['toma de partido', 'Alguien leyó el dispositivo como de una parte', 8], ['bloqueo', 'La plataforma se trabó', null]];
  let sel = null;
  dialogo(`<h2>Anotar una falla del prototipo</h2><p class="suave">${sid ? `Sesión ${esc(sid)}` : 'Sin sesión activa'} · Las fallas son hallazgos.</p>
    <div class="opciones" id="o-f">${tipos.map(([id, t, h]) => opcion(id, t, false, h ? `Hipótesis ${h}` : '')).join('')}</div>
    <label for="q">¿Qué pasó? (con palabras del grupo si es posible)</label><textarea id="q"></textarea><label for="p">Pantalla</label><input id="p" value="${esc(location.hash.replace('#/', ''))}">
    <button class="btn principal" id="g" style="margin-top:.8rem">Anotar</button>`, d => {
    grupoOpciones($('#o-f', d), v => sel = v);
    $('#g', d).onclick = () => {
      if (!sel) return toast('Elija qué pasó.', true);
      const h = tipos.find(t => t[0] === sel)[2];
      if (intentar(() => S().registrar('falla', { sesion: sid, tipoFalla: sel, que: $('#q', d).value, pantalla: $('#p', d).value, hipotesis: h }, A()), 'Falla anotada')) d.close();
    };
  });
}
