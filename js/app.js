// Armazón de la aplicación: rol, modo de pantalla, navegación y enrutador.
import { crearStore } from './store.js';
import { abrirAlmacen } from './almacen.js';
import { fijarPlano, fijarBase, fijarOficiales } from './mapa.js';
import { cargarEjemplo } from './ejemplo.js';
import { ROLES, LOCALIDADES } from './fuentes.js';
import { ctx, esc, $, $$, toast, dialogo, opcion, grupoOpciones, rolDe, huellaCodigo } from './ui.js';
import { vistaTaller, dialogoFalla, sesionActiva } from './taller.js';
import { vistaInicio, vistaMesa, vistaNormativo, vistaMatriz, vistaFicha, vistaVariables, vistaFronteras, vistaAccesibilidad, vistaTiempo, vistaSubmapas, vistaHitos, vistaGiga, vistaMapasTesis, vistaComponentes, vistaBase } from './vistas.js';
import { vistaMarco, vistaTrazabilidad, vistaEntrevistas, vistaCodigos, vistaExpertos, vistaHistoria, vistaHuella, vistaInstitucional, vistaAtlas, vistaDatos, vistaKit, vistaActores, vistaCuaderno, anotarAnalisis } from './analisis.js';

// Almacén del equipo (IndexedDB, cifrado opcional). Si está cifrado, nada se lee hasta escribir la clave.
const almacen = await abrirAlmacen({ alAvisar: m => setTimeout(() => toast(m, true), 600) });
if (almacen.bloqueado) await pantallaDesbloqueo(almacen); else await almacen.abrir();
const store = crearStore(almacen.adaptador);
// El EJEMPLO se carga si no hay ningún registro (las constancias de borrado no cuentan). Sin EJEMPLO, se prepara lo mínimo para trabajar.
if (!store.eventos.some(e => e.tipo) && !localStorage.getItem('fv1:sinEjemplo')) cargarEjemplo(store);
store.prepararBase();
// Mapa base descargado (mapas/base/): si está, queda disponible sin conexión. Si no, la mesa sigue con el plano de EJEMPLO.
try {
  const r = await fetch('./mapas/base/indice.json');
  if (r.ok) { const indice = await r.json(); const capas = {}; for (const c of indice.capas) capas[c.id] = (await (await fetch(`./mapas/base/${c.archivo}`)).json()).features; fijarBase({ indice, capas }); }
} catch (e) { console.warn('Sin mapa base descargado:', e.message); }
try {
  const r = await fetch('./mapas/oficiales/indice.json');
  if (r.ok) { const indice = await r.json(); const porRef = new Map(); for (const c of indice.conjuntos) for (const f of (await (await fetch(`./mapas/oficiales/${c.archivo}`)).json()).features) porRef.set(f.properties.ref, f.geometry); fijarOficiales({ indice, porRef }); }
} catch (e) { console.warn('Sin límites descargados:', e.message); }
fijarPlano(store.planoOficial());
store.suscribir(ev => { if (!ev.tipo || ev.tipo === 'normativo' || ev.tipo === 'config') fijarPlano(store.planoOficial()); });
ctx.store = store; ctx.almacen = almacen;
window.__fv1 = ctx;

function pantallaDesbloqueo(alm) {
  return new Promise(listo => {
    document.body.className = 'modo-analisis';
    document.body.innerHTML = `<main style="max-width:420px;margin:12vh auto;padding:1.5rem" class="tarjeta"><h1 style="font-size:1.5rem">Fronteras V1</h1>
      <p>Los datos de este equipo están cifrados. Escriba la clave del equipo para abrirlos.</p>
      <form id="f"><label for="clave">Clave del equipo</label><input id="clave" type="password" autocomplete="current-password" style="width:100%" required>
      <button class="btn principal" style="margin-top:.8rem;width:100%">Abrir</button></form>
      <p class="suave" id="msg" role="status" style="margin-top:.6rem"></p>
      <p class="suave" style="font-size:.85rem">Si nadie recuerda la clave, los datos de este equipo no se pueden abrir. Use la copia que se descargó al cerrar cada sesión.</p></main>`;
    const f = document.getElementById('f'), msg = document.getElementById('msg');
    f.onsubmit = async e => {
      e.preventDefault(); msg.textContent = 'Abriendo…';
      try { await alm.desbloquear(document.getElementById('clave').value); listo(); }
      catch (err) { msg.textContent = err.message; }
    };
    document.getElementById('clave').focus();
  });
}

const guardado = JSON.parse(localStorage.getItem('fv1:usuario') || 'null');
if (guardado) { ctx.rol = guardado.rol; ctx.codigo = guardado.codigo; }

// Rutas: [ruta, título, vista, roles que la ven, grupo de menú]
const EQUIPO_T = ['facilitador', 'relator'];
const RUTAS = [
  ['inicio', 'Tablero general', vistaInicio, ['facilitador', 'relator', 'investigador', 'director', 'comite'], 'General'],
  ['taller', 'Sesiones de taller', vistaTaller, [...EQUIPO_T, 'investigador'], 'Taller'],
  ['mesa', 'Mesa de capas', vistaMesa, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite', 'funcionario'], 'Taller'],
  ['submapas', 'Mapas y submapas', vistaSubmapas, [...EQUIPO_T, 'investigador', 'director'], 'Taller'],
  ['base', 'Mapa base real', vistaBase, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite', 'funcionario'], 'Taller'],
  ['mapas', 'Mapas de la tesis', vistaMapasTesis, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite', 'funcionario'], 'Taller'],
  ['kit', 'Kit de mesa imprimible', vistaKit, [...EQUIPO_T, 'investigador'], 'Taller'],
  ['matriz', 'Matriz de correspondencia', vistaMatriz, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite'], 'Contraste'],
  ['variables', 'Variables emergentes', vistaVariables, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite'], 'Contraste'],
  ['fronteras', 'Fronteras reconocidas', vistaFronteras, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite', 'funcionario'], 'Contraste'],
  ['accesibilidad', 'Accesibilidad (T4)', vistaAccesibilidad, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite', 'funcionario'], 'Contraste'],
  ['tiempo', 'Línea de tiempo (T1)', vistaTiempo, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite', 'funcionario'], 'Contraste'],
  ['hitos', 'Fichas de hito', vistaHitos, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite', 'funcionario'], 'Contraste'],
  ['giga', 'Giga-mapa base', vistaGiga, [...EQUIPO_T, 'investigador', 'director', 'participante', 'comite', 'funcionario'], 'Contraste'],
  ['normativo', 'Capa normativa', vistaNormativo, ['investigador', 'director', 'relator', 'facilitador'], 'Análisis'],
  ['marco', 'Marco lógico vivo', vistaMarco, ['investigador', 'director', ...EQUIPO_T], 'Análisis'],
  ['trazabilidad', 'Trazabilidad y versiones', vistaTrazabilidad, ['investigador', 'director'], 'Análisis'],
  ['entrevistas', 'Entrevistas y triangulación', vistaEntrevistas, ['investigador', 'director'], 'Análisis'],
  ['actores', 'Mapa de actores', vistaActores, ['investigador', 'director'], 'Análisis'],
  ['codigos', 'Libro de códigos y cruces', vistaCodigos, ['investigador', 'director'], 'Análisis'],
  ['cuaderno', 'Cuaderno y comparación', vistaCuaderno, ['investigador', 'director'], 'Análisis'],
  ['expertos', 'Juicio de expertos', vistaExpertos, ['investigador', 'director', 'experto'], 'Validación'],
  ['institucional', 'Lectura institucional', vistaInstitucional, ['funcionario', 'investigador', 'director'], 'Validación'],
  ['atlas', 'Atlas comunitario', vistaAtlas, ['participante', 'comite', ...EQUIPO_T, 'investigador', 'director'], 'Devolución'],
  ['huella', 'Mi huella', vistaHuella, ['participante'], 'Devolución'],
  ['historia', 'Historia y qué cambió', vistaHistoria, ['facilitador', 'relator', 'investigador', 'director', 'participante', 'comite', 'funcionario'], 'Devolución'],
  ['datos', 'Datos, ética y respaldo', vistaDatos, ['investigador', 'director', ...EQUIPO_T], 'Devolución'],
  ['componentes', 'Componentes (muestra)', vistaComponentes, ROLES.map(r => r.id).filter(r => r !== 'publico'), null],
  ['ficha', 'Ficha', vistaFicha, ROLES.map(r => r.id), null],
];
// Nombres llanos del menú para los modos taller y consulta. Los términos del método quedan para el modo análisis.
const NOMBRE_LLANO = { base: 'El mapa de la región', mesa: 'Mapa por capas', submapas: 'Las láminas de la sesión', matriz: 'Dónde coincide y dónde choca', variables: 'Lo que nombramos', fronteras: 'Hasta dónde llega el territorio',
  accesibilidad: 'Tiempos y costos de viaje', tiempo: 'Línea de tiempo', hitos: 'Lugares clave', giga: 'Cómo se conecta el territorio', normativo: 'Lo que dice la norma', marco: 'Cómo va el trabajo',
  institucional: 'Lectura de las instituciones', atlas: 'Nuestro atlas', huella: 'Lo que yo aporté', historia: 'Qué cambió', datos: 'Datos y copias', kit: 'Kit de mesa para imprimir' };
const GRUPO_LLANO = { Contraste: 'Lo que encontramos', Análisis: 'Para el equipo', Validación: 'Revisión', Devolución: 'Lo que se devuelve' };
const INICIO_ROL = { facilitador: 'taller', relator: 'taller', investigador: 'inicio', director: 'inicio', participante: 'atlas', comite: 'atlas', funcionario: 'institucional', experto: 'expertos', publico: 'publico' };

const marcaSVG = `<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="8" fill="#ffffff" stroke="#14161a" stroke-width="1.5"/><path d="M8 30 L8 10 L20 10 L20 30 Z" fill="none" stroke="#1f3a5c" stroke-width="2.6"/><path d="M20 30 C24 24 21 18 26 14 S33 12 32 9" fill="none" stroke="#94391d" stroke-width="2.8" stroke-linecap="round"/></svg>`;

function shell() {
  const hayEjemplo = store.eventos.some(e => e.despues?.ejemplo);
  document.body.innerHTML = `
    <header class="barra">
      <button class="btn chico" id="menu" aria-label="Abrir o cerrar el menú">☰<span>Menú</span></button>
      <a class="marca-proto" href="#/">${marcaSVG}<span>Fronteras V1</span></a>
      <span class="suave" style="font-size:.8rem">Prototipo de investigación-creación · Universidad de Caldas</span>
      <span class="espacio"></span>
      <span id="red" class="estado-red"></span>
      <button class="btn chico" id="contraste" aria-pressed="false">◐ Alto contraste</button>
      <button class="chip-rol" id="rol" style="color:${rolDe(ctx.rol).color};cursor:pointer;min-height:40px">${esc(rolDe(ctx.rol).nombre)} · ${esc(ctx.codigo)} ▾</button>
    </header>
    <div class="cuerpo"><nav class="navegacion" id="nav" aria-label="Secciones"></nav><main id="main" tabindex="-1"></main></div>
    <div class="pie-ejemplo${hayEjemplo ? '' : ' sin-ejemplo'}">${hayEjemplo ? 'Hay datos de EJEMPLO: no representan el territorio, sus límites, veredas ni cifras' : 'Sin datos de EJEMPLO en este equipo'} · ${ctx.almacen?.cifrado ? 'Datos cifrados en este equipo' : 'Datos sin cifrar en este equipo'} · Sin servidor (ver Datos y ética)</div>`;
  const modo = rolDe(ctx.rol).modo;
  document.body.className = `modo-${modo}` + (localStorage.getItem('fv1:contraste') === '1' ? ' alto-contraste' : '') + (hayEjemplo ? ' con-ejemplo' : '');
  $('#contraste').setAttribute('aria-pressed', localStorage.getItem('fv1:contraste') === '1');
  $('#contraste').onclick = () => { const on = document.body.classList.toggle('alto-contraste'); localStorage.setItem('fv1:contraste', on ? '1' : '0'); $('#contraste').setAttribute('aria-pressed', on); };
  $('#menu').onclick = () => document.body.classList.toggle('nav-abierta');
  $('#rol').onclick = elegirRol;
  if (['facilitador', 'relator', 'investigador'].includes(ctx.rol)) {
    const b = document.createElement('button'); b.className = 'btn boton-falla'; b.textContent = '⚑ Anotar falla'; b.onclick = dialogoFalla; document.body.appendChild(b);
  }
  if (['investigador', 'director'].includes(ctx.rol)) {
    const n = document.createElement('button'); n.className = 'btn boton-falla'; n.style.bottom = ctx.rol === 'investigador' ? '5.6rem' : ''; n.textContent = '✎ Nota'; n.title = 'Guardar una nota de análisis sobre esta vista'; n.onclick = anotarAnalisis; document.body.appendChild(n);
  }
  // Estado de red y de guardado: el equipo ve si algo está pendiente de escribirse en el disco.
  let pend = 0, fallo = null;
  const red = () => { const on = navigator.onLine; $('#red').textContent = `${on ? 'Con conexión' : 'Sin conexión: todo se guarda en este equipo'}${fallo ? ' · ⚠ no se pudo guardar' : pend ? ' · guardando…' : ' · guardado'}`; $('#red').classList.toggle('sin', !on || !!fallo); };
  addEventListener('online', red); addEventListener('offline', red); red();
  ctx.almacen?.suscribir?.(({ pendientes, error }) => { pend = pendientes; fallo = error; red(); });
  pintarNav();
}

function pintarNav() {
  const actual = location.hash.replace('#/', '').split('/')[0] || INICIO_ROL[ctx.rol];
  const grupos = {};
  for (const r of RUTAS) if (r[4] && r[3].includes(ctx.rol)) (grupos[r[4]] ||= []).push(r);
  const sa = sesionActiva();
  const llano = rolDe(ctx.rol).modo !== 'analisis'; // en taller y en consulta, el menú también habla en llano (regla 8)
  $('#nav').innerHTML = (sa ? `<a href="#/taller/${esc(sa)}" style="background:var(--tinta);color:#fff;font-weight:600;margin-bottom:.4rem">● Sesión en curso: ${esc(sa)}</a>` : '') +
    Object.entries(grupos).map(([g, rs]) => `<h4>${esc(llano ? GRUPO_LLANO[g] || g : g)}</h4>${rs.map(r => `<a href="#/${r[0]}" class="${actual === r[0] ? 'activo' : ''}">${esc((llano && NOMBRE_LLANO[r[0]]) || r[1])}</a>`).join('')}`).join('');
}

function elegirRol() {
  let rol = ctx.rol;
  dialogo(`<h2>¿Con qué rol entra?</h2>
    <p class="suave">Acceso de prueba para esta versión: no hay contraseñas ni servidor todavía. En V1 de campo el equipo entra con cuenta personal, los participantes con el código entregado en el taller (sin nombre ni correo), y funcionarios y expertos por invitación.</p>
    <div class="opciones" id="o-rol" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr))">${ROLES.map(r => opcion(r.id, `<span class="dim-dot" style="background:${r.color}"></span> ${r.nombre}`, r.id === rol, `${r.quien} · modo ${r.modo} · desde ${r.desde}`)).join('')}</div>
    <label for="cod">Código</label><input id="cod" value="${esc(ctx.codigo)}">
    <div id="caja-acc" hidden><label for="acc">Código de invitación</label><input id="acc" type="password" autocomplete="off"></div>
    <p class="suave" id="ayuda-cod"></p>
    <button class="btn principal" id="entrar" style="margin-top:.8rem">Entrar</button>`, d => {
    const ayuda = () => {
      const ps = Object.keys(ctx.store.estado.participante);
      const invs = (ctx.store.estado.config.general?.invitaciones || []).filter(i => i.rol === rol && !i.revocada);
      $('#caja-acc', d).hidden = rol === 'participante' || !invs.length;
      $('#ayuda-cod', d).textContent = rol === 'participante' ? (() => { const ej = ps.filter(c => ctx.store.estado.participante[c].ejemplo); return ej.length ? `Para ensayar, códigos del EJEMPLO: ${ej.slice(0, 4).join(', ')}…` : 'Escriba el código que recibió en el taller.'; })() : invs.length ? 'Este rol entra con el código de invitación que le entregó el investigador.' : 'Sin invitaciones creadas para este rol: entrada libre de prueba. En campo, el investigador crea las invitaciones (Datos → Accesos).';
    };
    const sugerido = { facilitador: 'EQ-FAC-1', relator: 'EQ-REL-1', investigador: 'EQ-INV', director: 'EQ-DIR', participante: 'P-SD-001', comite: 'CP-01', funcionario: 'FUN-01', experto: 'EXP-01', publico: 'PUB' };
    grupoOpciones($('#o-rol', d), v => { rol = v; $('#cod', d).value = sugerido[v]; ayuda(); });
    ayuda();
    $('#entrar', d).onclick = async () => {
      const codigo = $('#cod', d).value.trim();
      if (rol === 'participante' && !ctx.store.estado.participante[codigo]) return toast('Ese código de participante no existe o fue retirado.', true);
      // Acceso por invitación (prompt 17): si el investigador creó invitaciones para este rol, se pide un código válido.
      const invs = (ctx.store.estado.config.general?.invitaciones || []).filter(i => i.rol === rol && !i.revocada);
      if (rol !== 'participante' && invs.length) {
        const h = await huellaCodigo($('#acc', d).value || '');
        const inv = invs.find(i => i.huella === h);
        if (!inv) return toast('El código de invitación no es válido para este rol.', true);
      }
      ctx.rol = rol; ctx.codigo = codigo; ctx.filtros = {};
      localStorage.setItem('fv1:usuario', JSON.stringify({ rol, codigo }));
      d.close(); shell(); location.hash = `#/${INICIO_ROL[rol]}`; router();
    };
  });
}

function vistaPublico() {
  return { html: `<h1>Acceso público</h1><div class="aviso">El acceso público llega en V3. En V1 solo entran el equipo, los participantes con su código, funcionarios, expertos y el comité.</div>` };
}

function router() {
  const [ruta, ...params] = location.hash.replace(/^#\/?/, '').split('/');
  const nombre = ruta || INICIO_ROL[ctx.rol];
  const main = $('#main');
  let vista;
  if (nombre === 'publico') vista = vistaPublico();
  else if (nombre === 'historia' && params.length === 2) vista = vistaHistoria(params[0], decodeURIComponent(params[1]));
  else {
    const r = RUTAS.find(x => x[0] === nombre);
    if (!r) vista = { html: '<p>No encontrada.</p>' };
    else if (!r[3].includes(ctx.rol)) vista = { html: `<div class="aviso">La vista «${esc(r[1])}» no está disponible para el rol ${esc(rolDe(ctx.rol).nombre)}.</div>` };
    // Durante el dibujo, la pantalla del taller no muestra la norma ni el tablero: primero dibuja el grupo (regla 1; hipótesis 1).
    else if (EQUIPO_T.includes(ctx.rol) && ['normativo', 'marco'].includes(nombre) && (() => { const sa = sesionActiva(); const x = sa && store.estado.sesion[sa]; return x?.estado === 'abierta' && x.momento === 3; })())
      vista = { html: `<div class="aviso">Hay una sesión en el momento de dibujo. «${esc(r[1])}» no se abre en la pantalla del taller hasta la superposición.</div>` };
    else vista = r[2](...params.map(decodeURIComponent));
  }
  main.innerHTML = vista.html;
  try { vista.montar?.(main); } catch (e) { console.error(e); toast(`Error en la vista: ${e.message}`, true); }
  store.anotarUso(ctx.rol, nombre);
  pintarNav();
  document.body.classList.remove('nav-abierta');
}

shell();
addEventListener('hashchange', router);
if (!location.hash) location.hash = `#/${INICIO_ROL[ctx.rol]}`;
router();
if (!guardado) setTimeout(elegirRol, 300);

// Cierre automático por inactividad (prompt 5): con el cifrado activo, la clave sale de la memoria y se vuelve a pedir.
// 15 minutos sin tocar la pantalla; 60 si hay una sesión de taller en curso, para no cortar la conversación.
if (almacen.cifrado) {
  let t = 0;
  const reiniciar = () => { clearTimeout(t); t = setTimeout(() => almacen.esperar().then(() => location.reload()), (sesionActiva() ? 60 : 15) * 60000); };
  for (const ev of ['pointerdown', 'keydown', 'wheel', 'touchstart']) addEventListener(ev, reiniciar, { passive: true });
  reiniciar();
}

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js').catch(() => {});
