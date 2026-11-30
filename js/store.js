// Núcleo de datos de Fronteras V1.
// Cada acción es un evento firmado que solo se añade; el estado actual se calcula desde los eventos.
// Sin DOM: se puede probar con node (tests/run.mjs).
import { CATEGORIAS, LECTURAS, HIPOTESIS, LOCALIDADES, ESTADOS_VARIABLE, PLAN_SESIONES, SUBMAPAS, itemsExpertos, ESCALA_COMPRENSIBILIDAD, PARTES_DISPOSITIVO, REGLA_VALIDEZ, METAS_FIJADAS, CAPAS_GIGA, MAPAS_TESIS, FAMILIAS } from './fuentes.js';
import { cajaDe } from './geo.js';

// Posición frente al proceso: la declara la persona y se guarda en cada sesión (requisitos, RF-08).
// Los registros anteriores guardaban una sola posición en el participante; se leen como respaldo.
export function posicionEn(p, sesionId) { return p?.asistencias?.[sesionId]?.posicion ?? p?.posicion ?? 'no_declaro'; }
export const POS_PLURALIDAD = ['favorable', 'critica', 'no_definida'];

// Diccionario de datos de las salidas abiertas (prompt 14).
export const DICCIONARIO = {
  marca: { que: 'Trazo transcrito de una lámina de papel', campos: { id: 'SESION-SUBMAPA-GRUPO-Mnn', sesion: 'Código de la sesión', submapa: 'Submapa de PL Mapas', categoria: 'Categoría de CC (1 a 10, u «otra»)', pregunta: 'Pregunta de la categoría (1 a 5)', grupo: 'Grupo autor (el trazo pertenece a quien dibuja)', tipoMarca: 'punto, línea, área, frontera, trazo libre, zona difusa o relato sin lugar', relato: 'Lo que dijo el grupo, con sus palabras', zona: 'Celda, lugar nombrado o relación', geometria: 'Coordenadas en el plano del mapa base (sin georreferencia mientras falten archivos oficiales)', visibilidad: 'Solo lo «público» entra aquí', fecha_registro: 'Día del registro' } },
  ficha: { que: 'Ficha de contraste: un quiebre entre norma y territorio (ML §4.1)', campos: { normativo: 'Elemento normativo con su fuente', vivido: 'Elemento vivido', marcas: 'Marcas que son su evidencia', lectura: 'correspondencia, tensión, omisión, apropiación o sin lectura', descripcion: 'Relato del quiebre', intensidad: 'alta, media o baja', alcance: 'localizado o extendido', decisionDiseno: 'Ajuste que se deriva para el prototipo', version: 'Versión afectada (V1, V2, V3)' } },
  variable: { que: 'Variable que el grupo nombró con sus palabras', campos: { nombreComunitario: 'Nombre dado por el grupo; no se edita', comoReconocer: 'Cómo la reconoce el grupo', fichas: 'Fichas públicas que la respaldan', estado: 'nombrada, respaldada, triangulada, en disputa o retirada (calculado desde la evidencia)' } },
  accesibilidad: { que: 'Planilla T4: tiempos y costos por servicio y destino', campos: { servicio: 'Salud, educación, trámites, mercado, justicia o emergencias', destino: 'Lugar al que se va', minutos: 'Tiempo declarado o medido', costo: 'Pesos colombianos por trayecto', medio: 'Medio de transporte', frecuencia: 'Viajes por mes', epoca: 'seca o lluvias', origenDato: 'declarado o medido' } },
  normativo: { que: 'Elemento de la norma como capa con autor, fecha y fuente', campos: { documento: 'Documento oficial', autoridad: 'Quién lo expidió', fecha: 'Fecha de expedición', articulo: 'Artículo o folio', archivo: 'Archivo de respaldo' } },
  notas: ['La categoría 10 nunca aparece en salidas abiertas ni institucionales.', 'Los participantes no aparecen ni por código.', 'Si un registro lleva "ejemplo": true, es dato de EJEMPLO.'],
};

export const TIPOS = ['sesion', 'participante', 'consentimiento', 'lamina', 'marca', 'normativo', 'ficha', 'variable',
  'accesibilidad', 'hipotesis', 'decision', 'falla', 'acta', 'entrevista', 'segmento', 'diario', 'lecturaInst',
  'relacion', 'hechoT1', 'evaluacion', 'familia', 'comentario', 'verificacion', 'config', 'aporteInstrumento', 'valoracion', 'nota', 'instantanea',
  'actor', 'actividad', 'kit', 'validacion', 'ajusteItem', 'codigo', 'perfil'];

// Matriz de permisos de escritura (prompt 17; docs/12-roles.md). Se verifica en el núcleo, en cada registrar y cambiar:
// ninguna pantalla ni la consola del navegador la saltan. En V2 el servidor la vuelve a verificar.
const CAMPO = ['facilitador', 'relator', 'investigador'];
export const PERMISOS = {
  sesion: CAMPO, participante: CAMPO, consentimiento: CAMPO, lamina: CAMPO, marca: CAMPO, ficha: CAMPO, variable: CAMPO,
  accesibilidad: CAMPO, falla: [...CAMPO, 'director'], acta: CAMPO, valoracion: CAMPO, aporteInstrumento: CAMPO, hechoT1: CAMPO, kit: CAMPO, relacion: CAMPO,
  decision: [...CAMPO, 'director'], hipotesis: ['investigador', 'director'], normativo: ['investigador', 'relator'],
  entrevista: ['investigador'], segmento: ['investigador'], diario: ['investigador'], familia: ['investigador'], codigo: ['investigador'],
  evaluacion: ['experto'], ajusteItem: ['investigador'], config: ['investigador', 'director'], actividad: ['investigador', 'director'], actor: ['investigador', 'director'],
  validacion: ['investigador', 'director'], instantanea: ['investigador', 'director'], nota: ['investigador', 'director'], sugerencia: ['investigador'],
  lecturaInst: ['funcionario', 'investigador', 'relator', 'facilitador'], comentario: ['facilitador', 'relator', 'investigador', 'director', 'participante', 'comite', 'funcionario'],
  verificacion: ['participante', 'investigador'], perfil: ['investigador'],
};
export const EXTERNOS = ['participante', 'comite', 'funcionario', 'experto', 'publico'];
export function puedeEscribir(actor, tipo, antes = null) {
  const rol = actor?.rol || 'sistema';
  if (rol === 'sistema') return true;
  if (!(PERMISOS[tipo] || []).includes(rol)) return false;
  // Ningún rol externo reescribe el aporte de otro.
  if (antes && EXTERNOS.includes(rol) && antes.creado?.por?.codigo !== actor.codigo) return false;
  return true;
}

const NIVEL = { grupo: 0, comunidad: 1, publico: 2 };
export const EQUIPO = ['facilitador', 'relator', 'investigador', 'director'];
// Nivel máximo de visibilidad que cada rol puede ver (0 = ve todo, incluso «solo el grupo»).
const MIN_NIVEL_ROL = { facilitador: 0, relator: 0, investigador: 0, director: 0, participante: 1, comite: 1, funcionario: 2, experto: 3, publico: 2 };

export const relojControl = { fijo: null };
export const RETIRADO = '[retirado a pedido de quien lo aportó]';
// Nombre único para los sistemas de referencia en grados que, para la mesa, son el mismo: WGS 84 (EPSG:4326, CRS84, o GeoJSON sin
// declarar, que por norma es WGS 84) y MAGNA-SIRGAS geográfico (EPSG:4686), que difiere de WGS 84 en menos de un metro.
export function sistema(nombre) { const n = String(nombre || 'sin declarar'); return /4326|CRS84|WGS ?84|sin declarar|4686|MAGNA/i.test(n) && !/origen|3116|9377|CTM/i.test(n) ? 'WGS 84 / MAGNA-SIRGAS (grados)' : n; }
// Dos palabras seguidas con mayúscula inicial: puede ser un nombre de persona (o un lugar, que sí se admite).
export const PARECE_NOMBRE = /\b[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+/;

export class ErrorRegla extends Error { constructor(msg) { super(msg); this.name = 'ErrorRegla'; } }

export function memoriaStorage() {
  const m = new Map();
  return { get: k => (m.has(k) ? m.get(k) : null), set: (k, v) => m.set(k, v), remove: k => m.delete(k), keys: () => [...m.keys()] };
}
export function localStorageAdapter(ls) {
  return { get: k => ls.getItem(k), set: (k, v) => ls.setItem(k, v), remove: k => ls.removeItem(k), keys: () => Object.keys(ls) };
}

const vacio = () => Object.fromEntries(TIPOS.map(t => [t, {}]));

export function reducir(eventos, hasta = Infinity) {
  const e = vacio();
  for (const ev of eventos) {
    if (ev.ts > hasta) break;
    if (!ev.tipo || !e[ev.tipo]) continue;
    if (ev.op === 'crear' || ev.op === 'cambiar') e[ev.tipo][ev.objId] = ev.despues;
  }
  return e;
}

export function crearStore(storage, opciones = {}) {
  const K = 'fv1:eventos';
  const reloj = opciones.reloj || (() => relojControl.fijo || new Date().toISOString());
  let eventos = JSON.parse(storage.get(K) || '[]');
  let estado = reducir(eventos);
  const oyentes = new Set();
  let seq = eventos.length;
  // Cada equipo tiene un identificador propio: los eventos de dos tabletas nunca chocan al juntarse (prompt 4).
  let dispositivo = storage.get('fv1:dispositivo');
  if (!dispositivo) { dispositivo = `D${Math.random().toString(36).slice(2, 8)}`; storage.set('fv1:dispositivo', dispositivo); }

  const guardar = () => storage.set(K, JSON.stringify(eventos));
  const avisar = ev => oyentes.forEach(f => f(ev));
  const nuevoId = () => `ev-${dispositivo}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

  function añadirEvento(ev) {
    const completo = { id: nuevoId(), ts: reloj(), dispositivo, ...ev };
    eventos.push(completo);
    if (completo.tipo && estado[completo.tipo] && (completo.op === 'crear' || completo.op === 'cambiar')) {
      estado[completo.tipo][completo.objId] = completo.despues;
    }
    guardar();
    avisar(completo);
    return completo;
  }

  // ---------- códigos (PL Mapas §6) ----------
  function consecutivo(lista, prefijo) {
    let max = 0;
    for (const id of lista) if (id.startsWith(prefijo)) { const n = parseInt(id.slice(prefijo.length), 10); if (n > max) max = n; }
    return max + 1;
  }
  const pad = (n, w = 2) => String(n).padStart(w, '0');
  function codigoPara(tipo, obj) {
    const ids = Object.keys(estado[tipo]);
    switch (tipo) {
      case 'sesion': return `${obj.localidad}-S${pad(consecutivo(ids, `${obj.localidad}-S`))}`;
      case 'participante': return `P-${obj.localidad}-${pad(consecutivo(ids, `P-${obj.localidad}-`), 3)}`;
      case 'lamina': return `${obj.sesion}-${obj.submapa}-${obj.grupo}`;
      case 'marca': { const lam = `${obj.sesion}-${obj.submapa}-${obj.grupo}`; return `${lam}-M${pad(consecutivo(ids, `${lam}-M`))}`; }
      case 'ficha': return `${obj.sesion}-F${pad(consecutivo(ids, `${obj.sesion}-F`))}`;
      case 'variable': return `VAR-${pad(consecutivo(ids, 'VAR-'))}`;
      case 'entrevista': return `${obj.tipoEntrevista}-${obj.localidad}-${pad(consecutivo(ids, `${obj.tipoEntrevista}-${obj.localidad}-`), 3)}`;
      case 'normativo': return `${obj.submapa}-${pad(consecutivo(ids, `${obj.submapa}-`), 3)}`;
      case 'hipotesis': return `H${obj.n}`;
      default: return `${tipo.slice(0, 3).toUpperCase()}-${pad(consecutivo(ids, `${tipo.slice(0, 3).toUpperCase()}-`), 3)}`;
    }
  }

  // ---------- reglas ----------
  const exigir = (cond, msg) => { if (!cond) throw new ErrorRegla(msg); };
  const texto = v => typeof v === 'string' && v.trim().length > 0;

  const validar = {
    normativo(o) {
      for (const [campo, nombre] of [['documento', 'documento'], ['autoridad', 'autoridad que lo expidió'], ['fecha', 'fecha'], ['articulo', 'artículo o folio'], ['archivo', 'archivo de respaldo']]) {
        exigir(texto(o[campo]), `Falta ${nombre}. Un elemento normativo no se guarda sin su fuente completa.`);
      }
      exigir(o.submapa && /^N[1-4]$/.test(o.submapa), 'Indique el submapa normativo (N1 a N4).');
    },
    sesion(o, antes) {
      exigir(LOCALIDADES.some(l => l.id === o.localidad), 'Elija la localidad.');
      exigir(texto(o.lugar), 'Escriba el lugar de la sesión.');
      exigir(texto(o.fecha), 'Escriba la fecha.');
      if (o.estado === 'abierta' && (!antes || antes.estado !== 'abierta')) {
        exigir(tieneConsentimiento(o.id), 'No se puede abrir la sesión sin consentimiento registrado.');
        exigir(o.ejemplo || o.ensayo || avalVigente().ok, 'No se abre una sesión con personas sin aval ético vigente (PL §12). Si es un ensayo del equipo, sin participantes de la comunidad, márquela como ensayo.');
      }
      if (o.momento >= 3) exigir(o.estado === 'abierta' || o.estado === 'cerrada', 'Primero registre el consentimiento y abra la sesión.');
      if (o.estado === 'cerrada' && antes && antes.estado !== 'cerrada') {
        const acta = Object.values(estado.acta).find(a => a.sesion === o.id);
        exigir(acta && texto(acta.fechaDevolucion), 'Toda sesión termina con acta y fecha de devolución.');
        exigir(acta.leida === true, 'Lea el acta en voz alta al grupo antes de cerrar la sesión.');
      }
    },
    consentimiento(o) {
      exigir(estado.sesion[o.sesion], 'El consentimiento debe ir ligado a una sesión.');
      exigir(['verbal', 'firmado'].includes(o.forma), 'Indique si el consentimiento fue verbal o firmado.');
      exigir(o.textoLeido === true, 'El texto del consentimiento debe leerse en voz alta.');
    },
    participante(o) {
      exigir(!o.nombre, 'Los participantes se registran por código, nunca por nombre.');
      for (const sid of o.sesiones || []) exigir(estado.sesion[sid], `No existe la sesión ${sid}.`);
    },
    lecturaInst(o) {
      exigir(texto(o.entidad), 'Escriba la entidad (sin nombres de personas).');
      exigir(o.ficha, 'La valoración va ligada a un quiebre.');
      exigir(['si', 'no', 'en_parte'].includes(o.reconoce), 'Indique si la entidad reconoce el quiebre: sí, no o en parte.');
    },
    actor(o) {
      exigir(texto(o.tipo), 'Indique el tipo de actor.');
      exigir(texto(o.descripcion), 'Describa el actor por su función o colectivo, sin nombres de personas.');
      exigir(LOCALIDADES.some(l => l.id === o.localidad), 'Elija la localidad.');
    },
    actividad(o) {
      exigir(texto(o.nombre), 'Escriba la actividad.');
      exigir(/^\d{4}-\d{2}$/.test(o.mesPrevisto || ''), 'Indique el mes previsto (año y mes).');
    },
    kit(o) { exigir(estado.sesion[o.sesion], 'El kit se genera para una sesión.'); },
    ajusteItem(o) {
      exigir(itemsExpertos().some(i => i.id === o.item), `Ítem desconocido: ${o.item}.`);
      exigir(texto(o.versionCorregida), 'Escriba la versión corregida del ítem.');
      exigir(texto(o.motivo), 'Escriba por qué se ajusta (comentario de los expertos o resultado).');
      exigir(o.versionCorregida.trim() !== String(o.versionAnterior || '').trim(), 'La versión corregida es igual a la anterior.');
    },
    valoracion(o) {
      exigir(estado.sesion[o.sesion], 'La valoración va ligada a una sesión.');
      if (o.partes) {
        const niveles = ESCALA_COMPRENSIBILIDAD.map(e => e.id), partes = PARTES_DISPOSITIVO.map(p => p.id);
        for (const [k, v] of Object.entries(o.partes)) {
          exigir(partes.includes(k), `Parte desconocida: ${k}.`);
          exigir(Array.isArray(v) && v.length && v.every(x => niveles.includes(x)), 'Use los tres niveles de la escala: se entendió, a medias, no se entendió.');
        }
      }
    },
    validacion(o) {
      exigir(['comunidad', 'instituciones', 'pares'].includes(o.dimension), 'Indique la dimensión de la validación.');
      exigir(texto(o.instrumento) && texto(o.resultado), 'Indique el instrumento y el resultado.');
    },
    marca(o) {
      exigir(estado.sesion[o.sesion], 'La marca debe pertenecer a una sesión.');
      const s = estado.sesion[o.sesion];
      exigir(texto(o.grupo), 'Toda marca tiene un grupo autor.');
      exigir(tieneConsentimiento(o.sesion), 'No se registran marcas en una sesión sin consentimiento.');
      exigir(texto(o.relato) || texto(o.media) || o.audio, 'Toda marca lleva evidencia: relato, foto o audio.');
      exigir(o.categoria >= 1 && o.categoria <= 10 || o.categoria === 'otra', 'Elija la categoría.');
      if (o.categoria === 10) {
        exigir(s.c10Abierta, 'La categoría 10 solo se abre si el grupo lo decide.');
        exigir(!o.geometria || o.geometria.tipo === 'difusa', 'Las marcas de la categoría 10 no guardan ubicación exacta.');
        // Nombres de personas: si el relato tiene dos palabras seguidas con mayúscula, alguien del equipo debe confirmar
        // que es un lugar y no una persona. La confirmación queda en el registro (prompt 5; CC, nota ética de la categoría 10).
        exigir(!PARECE_NOMBRE.test(String(o.relato || '').slice(1)) || o.revisionNombres === 'sin nombres de personas', 'En la categoría 10 no se registran nombres de personas ni de responsables. Confirme que el relato no los tiene.');
      }
      exigir(['grupo', 'comunidad', 'publico'].includes(o.visibilidad), 'Indique quién puede ver esta marca.');
    },
    ficha(o) {
      exigir(estado.sesion[o.sesion], 'La ficha debe pertenecer a una sesión.');
      exigir(texto(o.vivido) || o.marcas?.length, 'Falta el elemento vivido con su evidencia.');
      exigir([...LECTURAS.map(l => l.id), 'sin_lectura'].includes(o.lectura), 'Indique el tipo de quiebre.');
      exigir(o.zona && texto(o.zona.valor), 'Indique la zona: celda, lugar nombrado o relación.');
    },
    variable(o, antes) {
      exigir(texto(o.nombreComunitario), 'La variable necesita el nombre que le dio el grupo.');
      exigir(Array.isArray(o.fichas) && o.fichas.length >= 1, 'Ninguna variable existe sin al menos una ficha que la respalde.');
      if (antes) exigir(antes.nombreComunitario === o.nombreComunitario, 'El nombre comunitario no se edita.');
      if (o.validada) throw new ErrorRegla('El estado «validada» llega en V2 (verificación con participantes).');
    },
    decision(o) {
      exigir(texto(o.hallazgo) && texto(o.decision), 'Una decisión de diseño necesita hallazgo y decisión.');
    },
    accesibilidad(o) {
      exigir(texto(o.servicio) && texto(o.destino) && texto(o.epoca) && texto(o.origenDato), 'Faltan servicio, destino, época u origen del dato.');
      exigir(o.minutos === null || o.minutos === '' || Number(o.minutos) >= 0, 'El tiempo debe ser un número.');
    },
    entrevista(o) {
      exigir(!o.nombre, 'Las entrevistas se registran por código, sin nombre.');
    },
    hechoT1(o) { exigir(texto(o.hecho), 'Escriba el hecho.'); },
    // Libro de códigos (prompt 22): cada código lleva definición, ejemplo y criterios; pertenece a una familia.
    codigo(o) {
      for (const [campo, nombre] of [['codigo', 'el código'], ['definicion', 'la definición'], ['ejemplo', 'un ejemplo'], ['incluye', 'cuándo se aplica'], ['excluye', 'cuándo no se aplica']]) exigir(texto(o[campo]), `Falta ${nombre}.`);
      exigir(FAMILIAS.some(f => f.id === o.familia), 'Elija la familia del código.');
    },
    nota(o) { exigir(texto(o.texto), 'Escriba la nota.'); exigir(texto(o.vista), 'La nota va ligada a una vista.'); },
    perfil(o) { exigir(texto(o.perfil) && LOCALIDADES.some(l => l.id === o.localidad), 'Indique el perfil y la localidad.'); },
    relacion(o) { exigir(texto(o.origen?.nombre) && texto(o.destino?.nombre), 'Indique los dos extremos de la relación.'); exigir(CAPAS_GIGA.some(c => c.id === o.capa), 'Elija una de las seis capas del giga-mapa.'); },
  };

  // Lo mínimo para trabajar sin el EJEMPLO: configuración, las ocho hipótesis y el registro de familias (auditoría, brecha 1).
  const SISTEMA = { actor: { codigo: 'sistema', rol: 'sistema' } };
  function prepararBase() {
    let n = 0;
    if (!estado.config.general) { registrar('config', { id: 'general', avalEtico: '', actaFormacion: '', pruebaSinConexion: '', custodio: '', conservacion: '' }, SISTEMA); n++; }
    for (const h of HIPOTESIS) if (!estado.hipotesis[`H${h.n}`]) { registrar('hipotesis', { n: h.n, estado: 'abierta', nota: '' }, SISTEMA); n++; }
    if (!estado.familia.familias) { registrar('familia', { id: 'familias', aprobadas: [] }, SISTEMA); n++; }
    return n;
  }
  const fechaISO = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  // El aval ético cuenta si tiene número y una fecha de vigencia que no ha pasado.
  function avalVigente() {
    const cfg = estado.config.general || {}; const hoy = reloj().slice(0, 10);
    if (!texto(cfg.avalEtico)) return { ok: false, razon: 'Aval ético no registrado' };
    if (!fechaISO(cfg.avalHasta)) return { ok: false, razon: `Aval ${cfg.avalEtico}: falta la fecha hasta la que está vigente` };
    return cfg.avalHasta >= hoy ? { ok: true, razon: `Aval ${cfg.avalEtico}, vigente hasta ${cfg.avalHasta}` } : { ok: false, razon: `Aval ${cfg.avalEtico}: venció el ${cfg.avalHasta}` };
  }
  // Plano de trabajo armado con las geometrías oficiales cargadas (docs/13-mapas.md §5). Sin geometrías oficiales no hay plano real.
  // Todas deben venir en el mismo sistema de referencia: nada se reproyecta. El investigador fija el encuadre antes del campo.
  function planoOficial() {
    const con = Object.values(estado.normativo).filter(n => n.geoOficial?.geometry || n.geoOficial?.ref);
    const fijo = estado.config.general?.planoOficial;
    if (!con.length && !fijo) return null;
    const crs = sistema(fijo?.crs || con[0].geoOficial.crs);
    const mismos = con.filter(n => sistema(n.geoOficial.crs) === crs);
    if (fijo) return { crs, caja: fijo.caja, fijo: true, base: !!fijo.base, elementos: mismos.map(n => n.id), otroSistema: con.filter(n => sistema(n.geoOficial.crs) !== crs).map(n => n.id) };
    const caja = fijo?.caja || cajaDe(mismos.map(n => n.geoOficial.geometry).filter(Boolean));
    return caja ? { crs, caja, fijo: false, base: false, elementos: mismos.map(n => n.id), otroSistema: con.filter(n => sistema(n.geoOficial.crs) !== crs).map(n => n.id) } : null;
  }

  function tieneConsentimiento(sesionId) {
    return Object.values(estado.consentimiento).some(c => c.sesion === sesionId && c.textoLeido);
  }

  // ---------- operaciones ----------
  function registrar(tipo, obj, ctx = {}) {
    exigir(estado[tipo], `Tipo desconocido: ${tipo}`);
    exigir(texto(ctx.actor?.codigo) && texto(ctx.actor?.rol), 'Falta quién firma el registro.'); // nadie firma como «sistema» por descuido (auditoría, brecha 8)
    const o = { ...obj };
    if (typeof o.categoria === 'string' && /^\d+$/.test(o.categoria)) o.categoria = Number(o.categoria); // «10» como texto no esquiva las reglas de la categoría 10
    if (tipo === 'marca' && estado.sesion[o.sesion]?.estado === 'cerrada') o.despuesDelCierre = true; // digitada del papel después de cerrar: queda dicho
    o.id = o.id || codigoPara(tipo, o);
    exigir(!estado[tipo][o.id], `Ya existe ${o.id}.`);
    o.creado = { por: ctx.actor, ts: reloj(), sesion: ctx.sesion || o.sesion || null };
    exigir(puedeEscribir(o.creado.por, tipo), `El rol ${o.creado.por.rol} no puede registrar «${tipo}».`);
    validar[tipo]?.(o, null);
    añadirEvento({ op: 'crear', tipo, objId: o.id, actor: o.creado.por, sesion: o.creado.sesion, antes: null, despues: o });
    efectos(tipo, o, null, ctx);
    return o;
  }

  function cambiar(tipo, id, cambios, ctx = {}) {
    const antes = estado[tipo][id];
    exigir(antes, `No existe ${id}.`);
    exigir(texto(ctx.actor?.codigo) && texto(ctx.actor?.rol), 'Falta quién firma el cambio.');
    exigir(puedeEscribir(ctx.actor, tipo, antes), `El rol ${ctx.actor?.rol} no puede cambiar este registro de «${tipo}».`);
    const despues = { ...antes, ...cambios };
    validar[tipo]?.(despues, antes);
    añadirEvento({ op: 'cambiar', tipo, objId: id, actor: ctx.actor, sesion: ctx.sesion || antes.sesion || null, antes, despues });
    efectos(tipo, despues, antes, ctx);
    return despues;
  }

  function efectos(tipo, o, antes, ctx) {
    // Un quiebre sin lectura es evidencia para la hipótesis 2 (PL §9)
    if (tipo === 'ficha' && o.lectura === 'sin_lectura' && (!antes || antes.lectura !== 'sin_lectura')) {
      registrar('falla', { sesion: o.sesion, tipoFalla: 'sin lectura', que: `El grupo no logró ubicar el quiebre ${o.id} en ninguna de las cuatro lecturas.`, hipotesis: 2, ficha: o.id }, ctx);
    }
    if (tipo === 'marca' && o.categoria === 'otra' && !antes) {
      registrar('aporteInstrumento', { sesion: o.sesion, tipoAporte: 'otra', texto: o.relato, marca: o.id, hipotesis: 3 }, ctx);
    }
  }

  // Eventos que no cambian datos pero son evidencia
  function anotarUso(rol, vista) {
    const u = JSON.parse(storage.get('fv1:usos') || '{}');
    const k = `${rol}|${vista}`; u[k] = (u[k] || 0) + 1;
    storage.set('fv1:usos', JSON.stringify(u));
  }
  const usos = () => JSON.parse(storage.get('fv1:usos') || '{}');

  // ---------- retiro de consentimiento (borrado real y verificable) ----------
  function referencia(obj, codigo) {
    if (!obj) return false;
    return obj.participante === codigo || obj.creado?.por?.codigo === codigo || (Array.isArray(obj.aportantes) && obj.aportantes.length === 1 && obj.aportantes[0] === codigo);
  }
  // Qué borra un retiro: el participante, lo que solo él aportó o creó, y su código en cualquier lista.
  function planRetiro(est, codigo) {
    const borrar = new Set(), medios = new Set(), relatos = new Set();
    for (const t of TIPOS) for (const [id, o] of Object.entries(est[t])) if ((t === 'participante' && id === codigo) || referencia(o, codigo)) {
      borrar.add(`${t}|${id}`); medios.add(id);
      if (t === 'marca' && texto(o.relato)) relatos.add(o.relato);
      for (const campo of ['foto', 'media', 'audio']) if (typeof o?.[campo] === 'string') medios.add(o[campo]);
    }
    const limpiar = ev => {
      if (ev.actor?.codigo === codigo) return null;
      if (ev.tipo && borrar.has(`${ev.tipo}|${ev.objId}`)) return null;
      const quitar = o => {
        if (!o || typeof o !== 'object') return o;
        let c = o;
        for (const [k, v] of Object.entries(o)) if (Array.isArray(v) && v.includes(codigo)) { c = c === o ? { ...o } : c; c[k] = v.filter(x => x !== codigo); }
        // El relato de una marca retirada suele estar copiado en la ficha (elemento vivido): también se va.
        for (const k of ['vivido', 'texto', 'etiqueta']) if (typeof o[k] === 'string' && relatos.has(o[k])) { c = c === o ? { ...o } : c; c[k] = RETIRADO; }
        if (Array.isArray(o.marcas) && o.marcas.some(m => borrar.has(`marca|${m}`))) { c = c === o ? { ...o } : c; c.marcas = o.marcas.filter(m => !borrar.has(`marca|${m}`)); }
        return c;
      };
      return { ...ev, antes: quitar(ev.antes), despues: quitar(ev.despues) };
    };
    return { borrar, medios, limpiar };
  }
  // Respaldos locales, fotos y audio: el retiro los alcanza también (se recalcula la huella de cada respaldo).
  function limpiarFueraDelRegistro({ medios, limpiar }) {
    for (const k of storage.keys()) if (k.startsWith('fv1:respaldo:')) {
      const r = JSON.parse(storage.get(k));
      r.eventos = r.eventos.map(limpiar).filter(Boolean);
      r.n = r.eventos.length; r.huella = huella(JSON.stringify(r.eventos));
      storage.set(k, JSON.stringify(r));
    }
    for (const id of medios) storage.remove(`fv1:media:${id}`);
  }
  function retirarParticipante(codigo, ctx = {}) {
    exigir(estado.participante[codigo], `No existe el participante ${codigo}.`);
    const quien = ctx.actor || { rol: 'sistema' };
    exigir(['sistema', 'investigador', 'director'].includes(quien.rol) || (quien.rol === 'participante' && quien.codigo === codigo), 'El retiro lo pide la persona o lo hace el investigador.');
    const plan = planRetiro(estado, codigo);
    const { borrar } = plan;
    eventos = eventos.map(plan.limpiar).filter(Boolean);
    limpiarFueraDelRegistro(plan);
    estado = reducir(eventos);
    // constancia del retiro: solo código, fecha y alcance
    añadirEvento({ op: 'retiro', tipo: null, objId: codigo, actor: ctx.actor || { codigo: 'sistema', rol: 'sistema' }, despues: { codigo, fecha: reloj(), alcance: `${borrar.size} registros borrados` } });
    return borrar.size;
  }

  // Retiro de un solo aporte (prompt 17): la persona quita su código de una marca. Si era la única que la aportó,
  // la marca se borra de verdad y queda solo la constancia, como en el retiro completo.
  function retirarAporte(marcaId, codigo, ctx = {}) {
    const m = estado.marca[marcaId];
    exigir(m, `No existe la marca ${marcaId}.`);
    exigir((m.aportantes || []).includes(codigo), `${codigo} no aparece entre quienes aportaron ${marcaId}.`);
    const quien = ctx.actor || { rol: 'sistema' };
    exigir(['sistema', 'investigador'].includes(quien.rol) || (quien.rol === 'participante' && quien.codigo === codigo), 'Cada persona retira solo sus aportes.');
    const sola = m.aportantes.length === 1;
    const quitar = o => (o && Array.isArray(o.aportantes) ? { ...o, aportantes: o.aportantes.filter(x => x !== codigo) } : o);
    const sinMarca = o => { if (!o) return o; let c = o;
      if (Array.isArray(o.marcas) && o.marcas.includes(marcaId)) c = { ...c, marcas: o.marcas.filter(x => x !== marcaId) };
      if (texto(m.relato)) for (const k of ['vivido', 'texto', 'etiqueta']) if (o[k] === m.relato) c = { ...c, [k]: RETIRADO };
      return c; };
    eventos = eventos.map(ev => {
      if (ev.tipo === 'marca' && ev.objId === marcaId) return sola ? null : { ...ev, antes: quitar(ev.antes), despues: quitar(ev.despues) };
      return sola && ['ficha', 'relacion', 'aporteInstrumento'].includes(ev.tipo) ? { ...ev, antes: sinMarca(ev.antes), despues: sinMarca(ev.despues) } : ev;
    }).filter(Boolean);
    if (sola) for (const campo of ['media', 'audio']) if (m[campo]) storage.remove(`fv1:media:${m[campo]}`);
    estado = reducir(eventos);
    añadirEvento({ op: 'retiro', tipo: null, objId: `${codigo}@${marcaId}`, actor: quien, despues: { codigo, fecha: reloj(), alcance: sola ? `marca ${marcaId} borrada` : `código quitado de ${marcaId}` } });
    return sola ? 'borrada' : 'código quitado';
  }

  // ---------- respaldo (RNF-04: automático al cerrar cada sesión y restauración verificada) ----------
  // Cada respaldo guarda una huella del registro. Restaurar comprueba la huella antes y después.
  const MAX_AUTOMATICOS = 12;
  function respaldar(etiqueta, automatico = false) {
    const k = `fv1:respaldo:${automatico ? 'auto:' : ''}${etiqueta}:${reloj()}`;
    const texto = JSON.stringify(eventos);
    storage.set(k, JSON.stringify({ creado: reloj(), dispositivo, n: eventos.length, huella: huella(texto), eventos }));
    // Los automáticos rotan (quedan los últimos 12); los manuales y las instantáneas no se borran solos.
    const autos = storage.keys().filter(x => x.startsWith('fv1:respaldo:auto:')).sort((a, b) => a.split(':').pop().localeCompare(b.split(':').pop()));
    for (const viejo of autos.slice(0, Math.max(0, autos.length - MAX_AUTOMATICOS))) storage.remove(viejo);
    return k;
  }
  function respaldos() { return storage.keys().filter(k => k.startsWith('fv1:respaldo:')).sort(); }
  function verificarRespaldo(clave) {
    const r = JSON.parse(storage.get(clave) || 'null');
    if (!r || !Array.isArray(r.eventos)) return { ok: false, razon: 'La copia no existe o está dañada.' };
    if (r.huella && huella(JSON.stringify(r.eventos)) !== r.huella) return { ok: false, razon: 'La huella no coincide: la copia está dañada.' };
    return { ok: true, n: r.eventos.length, huella: r.huella || huella(JSON.stringify(r.eventos)), creado: r.creado };
  }
  function restaurar(clave) {
    const v = verificarRespaldo(clave);
    exigir(v.ok, v.razon);
    const r = JSON.parse(storage.get(clave));
    eventos = r.eventos; estado = reducir(eventos); guardar();
    const despues = huella(JSON.stringify(eventos));
    exigir(despues === v.huella, 'La restauración no reprodujo la copia. No siga registrando y consulte al investigador.');
    // Constancia: la restauración también es un evento (prompt 18). No cambia datos.
    añadirEvento({ op: 'restaurar', tipo: null, objId: clave, actor: ctxActual.actor || { codigo: 'sistema', rol: 'sistema' }, despues: { n: v.n, huella: v.huella, copiaDel: v.creado } });
    return { ...v, verificado: true };
  }
  let ctxActual = {};
  const conActor = (f) => (arg, c = {}) => { ctxActual = c; try { return f(arg); } finally { ctxActual = {}; } };
  function importar(lista, c = {}) { eventos = lista; estado = reducir(eventos); guardar(); añadirEvento({ op: 'importar', tipo: null, objId: 'importacion', actor: c.actor || { codigo: 'sistema', rol: 'sistema' }, despues: { n: lista.length } }); avisar({ op: 'importar' }); }

  // ---------- copia para otro equipo y fusión (sincronización por archivo, sin servidor) ----------
  function copia() {
    const medios = Object.fromEntries(storage.keys().filter(k => k.startsWith('fv1:media:')).map(k => [k.slice(9), storage.get(k)]));
    return { formato: 'fronteras-v1-copia', version: 1, generado: reloj(), dispositivo, n: eventos.length, huella: huella(JSON.stringify(eventos)), eventos, medios };
  }
  // Junta los eventos de otro equipo con los de este. Nunca descarta un registro de campo:
  // - los eventos se suman y se ordenan por hora; los idénticos (mismo contenido) se cuentan una vez;
  // - dos cambios hechos sobre el mismo objeto sin que uno viera al otro quedan como conflicto para que una persona decida;
  // - los retiros de consentimiento de cualquiera de los dos equipos se aplican a todo lo juntado.
  function fusionar(externo) {
    const lista = Array.isArray(externo) ? externo : externo?.eventos;
    exigir(Array.isArray(lista), 'El archivo no trae eventos.');
    const contenido = ev => `${ev.op}|${ev.tipo}|${ev.objId}|${ev.ts}|${JSON.stringify(ev.despues)}`;
    const ids = new Set(eventos.map(e => e.id)), vistos = new Set(eventos.map(contenido));
    let nuevos = 0, repetidos = 0;
    const union = [...eventos];
    for (const ev of lista) {
      if (ids.has(ev.id) || vistos.has(contenido(ev))) { repetidos++; continue; }
      union.push(ev); ids.add(ev.id); vistos.add(contenido(ev)); nuevos++;
    }
    union.sort((a, b) => (a.ts || '').localeCompare(b.ts || ''));
    let resultado = union; const planes = [];
    for (const r of union.filter(e => e.op === 'retiro')) {
      const plan = planRetiro(reducir(resultado.filter(e => e !== r)), r.objId); planes.push(plan);
      resultado = resultado.map(e => (e === r ? e : plan.limpiar(e))).filter(Boolean);
    }
    eventos = resultado; estado = reducir(eventos); guardar();
    if (externo?.medios) for (const [k, v] of Object.entries(externo.medios)) if (!storage.get(`fv1:media:${k}`) && eventos.some(e => JSON.stringify(e.despues || '').includes(k))) storage.set(`fv1:media:${k}`, v);
    for (const plan of planes) limpiarFueraDelRegistro(plan);
    const cs = conflictos();
    añadirEvento({ op: 'fusionar', tipo: null, objId: externo?.dispositivo || 'copia', actor: ctxActual.actor || { codigo: 'sistema', rol: 'sistema' }, despues: { de: externo?.dispositivo || null, nuevos, repetidos, conflictos: cs.length } });
    avisar({ op: 'fusionar' });
    return { nuevos, repetidos, conflictos: cs, total: eventos.length };
  }
  // Un cambio es concurrente si su «antes» no es lo que había justo antes en el registro: alguien cambió sin ver al otro.
  function conflictos() {
    const ultimo = new Map(), out = [];
    for (const ev of eventos) {
      if (!ev.tipo || (ev.op !== 'crear' && ev.op !== 'cambiar')) continue;
      const k = `${ev.tipo}|${ev.objId}`, prev = ultimo.get(k);
      const otroEquipo = prev && ev.dispositivo !== prev.dispositivo;
      if (ev.op === 'cambiar' && otroEquipo && JSON.stringify(ev.antes) !== JSON.stringify(prev.despues))
        out.push({ clase: 'cambio simultáneo', tipo: ev.tipo, objId: ev.objId, eventos: [prev.id, ev.id], versiones: [prev.despues, ev.despues], vigente: ev.id });
      // Dos equipos crearon registros distintos con el mismo código (p. ej., dos sesiones SD-S01): los dos eventos se conservan.
      const sinFirma = o => { const { creado, ...r } = o || {}; return JSON.stringify(r); };
      if (ev.op === 'crear' && otroEquipo && sinFirma(ev.despues) !== sinFirma(prev.despues))
        out.push({ clase: 'mismo código', tipo: ev.tipo, objId: ev.objId, eventos: [prev.id, ev.id], versiones: [prev.despues, ev.despues], vigente: ev.id });
      ultimo.set(k, ev);
    }
    return out;
  }
  function reiniciar(c = {}) {
    exigir(['investigador', 'sistema'].includes(c.actor?.rol || 'sistema'), 'Solo el investigador borra los datos de un equipo.');
    const antes = eventos.length;
    eventos = []; estado = vacio(); for (const k of storage.keys()) if (k.startsWith('fv1:') && k !== 'fv1:dispositivo') storage.remove(k);
    añadirEvento({ op: 'reiniciar', tipo: null, objId: dispositivo, actor: c.actor || { codigo: 'sistema', rol: 'sistema' }, despues: { eventosBorrados: antes } });
    avisar({ op: 'reiniciar' });
  }
  // Bloqueos de uso (prompt 18): cuántas veces una regla detuvo una acción, por rol y regla. No guarda datos de nadie.
  function anotarBloqueo(rol, mensaje) {
    const u = JSON.parse(storage.get('fv1:bloqueos') || '{}');
    const k = `${rol}|${String(mensaje).slice(0, 90)}`; u[k] = (u[k] || 0) + 1;
    storage.set('fv1:bloqueos', JSON.stringify(u));
  }
  const bloqueos = () => JSON.parse(storage.get('fv1:bloqueos') || '{}');

  // ---------- visibilidad y permisos ----------
  function puedeVer(rol, tipo, o) {
    if (!o) return false;
    if (['entrevista', 'segmento', 'diario'].includes(tipo)) return ['investigador', 'director'].includes(rol);
    if (rol === 'experto') return ['evaluacion'].includes(tipo);
    // Fuera del equipo solo se ve lo que está en esta lista: participantes, consentimientos, valoraciones y lo demás quedan dentro (auditoría, brecha 3).
    if (!EQUIPO.includes(rol) && !['marca', 'lamina', 'ficha', 'variable', 'normativo', 'accesibilidad', 'relacion', 'hechoT1', 'sesion', 'comentario', 'verificacion', 'lecturaInst', 'acta'].includes(tipo)) return false;
    if (tipo === 'acta') return EQUIPO.includes(rol) || ['participante', 'comite'].includes(rol);
    if (tipo === 'relacion' && !EQUIPO.includes(rol)) return o.marca ? puedeVer(rol, 'marca', estado.marca[o.marca]) : NIVEL[o.visibilidad || 'comunidad'] >= MIN_NIVEL_ROL[rol];
    if (tipo === 'hechoT1' && !EQUIPO.includes(rol)) return NIVEL[o.visibilidad || 'comunidad'] >= MIN_NIVEL_ROL[rol];
    const esC10 = Number(o.categoria) === 10 || o.submapa === 'S10' || (o.categorias || []).includes(10) || (tipo === 'ficha' && (o.marcas || []).some(m => estado.marca[m]?.categoria === 10));
    if (esC10 && ['funcionario', 'publico'].includes(rol)) return false;
    if (tipo === 'marca' || tipo === 'lamina' || tipo === 'ficha') {
      const vis = tipo === 'ficha' ? visibilidadFicha(o) : (o.visibilidad || 'grupo');
      return NIVEL[vis] >= MIN_NIVEL_ROL[rol];
    }
    if (['falla', 'decision', 'hipotesis', 'evaluacion', 'familia'].includes(tipo)) return EQUIPO.includes(rol);
    // Una variable se ve si se ve al menos una de las fichas que la respaldan (prompt 17).
    if (tipo === 'variable') return EQUIPO.includes(rol) || (o.fichas || []).some(id => puedeVer(rol, 'ficha', estado.ficha[id]));
    return true;
  }
  function visibilidadFicha(f) {
    if (f.visibilidad) return f.visibilidad;
    const vs = (f.marcas || []).map(m => estado.marca[m]?.visibilidad || 'grupo');
    if (!vs.length) return 'grupo';
    return Object.keys(NIVEL).find(k => NIVEL[k] === Math.min(...vs.map(v => NIVEL[v])));
  }
  // Mapas de la tesis que puede ver cada rol. Por defecto, solo el equipo (decisión del investigador en config).
  function nivelMapa(id) { return estado.config.general?.mapasTesis?.[id] || 'equipo'; }
  function mapasVisibles(rol) {
    const pide = EQUIPO.includes(rol) ? 0 : ['participante', 'comite'].includes(rol) ? 1 : rol === 'funcionario' ? 2 : 9;
    const da = { equipo: 0, comunidad: 1, publico: 2 };
    return MAPAS_TESIS.filter(m => da[nivelMapa(m.id)] >= pide).map(m => ({ ...m, nivel: nivelMapa(m.id) }));
  }
  function lista(tipo, rol = 'investigador') {
    return Object.values(estado[tipo]).filter(o => puedeVer(rol, tipo, o));
  }

  // ---------- cálculos ----------
  function zonaClave(z) { return z ? `${z.tipo}:${z.valor}` : 'sin zona'; }
  function matriz(filtros = {}, rol = 'investigador') {
    const fichas = lista('ficha', rol).filter(f => pasaFiltros(f, filtros));
    const filas = new Map();
    for (const f of fichas) {
      const k = zonaClave(f.zona);
      if (!filas.has(k)) filas.set(k, { zona: f.zona, celdas: {} });
      const fila = filas.get(k);
      (fila.celdas[f.lectura] ||= []).push(f);
    }
    return [...filas.values()].sort((a, b) => zonaClave(a.zona).localeCompare(zonaClave(b.zona)));
  }
  function pasaFiltros(f, flt) {
    const s = estado.sesion[f.sesion];
    if (flt.localidad && s?.localidad !== flt.localidad) return false;
    if (flt.lectura && f.lectura !== flt.lectura) return false;
    if (flt.categoria && !(f.categorias || []).includes(Number(flt.categoria))) return false;
    if (flt.dimension && !(f.dimensiones || []).includes(flt.dimension)) return false;
    if (flt.posicion) {
      const ps = Object.values(estado.participante).filter(p => p.sesiones?.includes(f.sesion));
      if (!ps.some(p => posicionEn(p, f.sesion) === flt.posicion)) return false;
    }
    if (flt.lecturaDe && (f.lecturaDe || 'comunitaria') !== flt.lecturaDe) return false;
    return true;
  }

  function triangulacion(fichaId) {
    const f = estado.ficha[fichaId];
    if (!f) return null;
    const fuentes = { cartografia: [], entrevista: [], documento: [], observacion: [] };
    let disputa = false;
    for (const m of f.marcas || []) if (estado.marca[m]) fuentes.cartografia.push(m);
    if (!f.marcas?.length && f.vivido) fuentes.cartografia.push('relato de taller');
    if (f.normativo && estado.normativo[f.normativo]) fuentes.documento.push(f.normativo);
    for (const s of Object.values(estado.segmento)) if ((s.fichas || []).includes(fichaId)) {
      fuentes.entrevista.push(s.id);
      if (s.relacion === 'contradice') disputa = true;
    }
    for (const d of Object.values(estado.diario)) if ((d.fichas || []).includes(fichaId)) {
      fuentes.observacion.push(d.id);
      if (d.relacion === 'contradice') disputa = true;
    }
    if (Object.values(estado.verificacion).some(v => v.ficha === fichaId && v.veredicto === 'rechaza')) disputa = true;
    const tipos = Object.entries(fuentes).filter(([, v]) => v.length).map(([k]) => k);
    const estadoT = disputa ? 'en disputa' : tipos.length >= 2 ? 'triangulado' : 'una fuente';
    return { fuentes, tipos, estado: estadoT };
  }

  function estadoVariable(v) {
    if (v.retirada) return { estado: 'retirada', razon: v.motivoRetiro || 'Retirada por el grupo o el investigador' };
    const fichas = (v.fichas || []).map(id => estado.ficha[id]).filter(Boolean);
    if (!fichas.length) return { estado: 'retirada', razon: 'Quedó sin evidencia' };
    const tri = fichas.map(f => triangulacion(f.id));
    if (tri.some(t => t.estado === 'en disputa') || v.disputa) return { estado: 'en disputa', razon: 'Una fuente o un grupo la contradice' };
    const porZona = {}; for (const f of fichas) (porZona[zonaClave(f.zona)] ||= new Set()).add(f.lectura);
    if (Object.values(porZona).some(l => l.size > 1)) return { estado: 'en disputa', razon: 'Sus fichas leen distinto la misma zona: el desacuerdo se conserva' };
    const tipos = new Set(tri.flatMap(t => t.tipos));
    if (tipos.size >= 2) return { estado: 'triangulada', razon: `La sostienen ${tipos.size} tipos de fuente: ${[...tipos].join(', ')}` };
    const ses = new Set(fichas.map(f => f.sesion));
    const locs = new Set(fichas.map(f => estado.sesion[f.sesion]?.localidad));
    if (ses.size > 1 || locs.size > 1) return { estado: 'respaldada', razon: `Fichas de ${ses.size} sesiones y ${locs.size} localidades` };
    return { estado: 'nombrada', razon: 'Tiene una ficha y su nombre comunitario' };
  }

  // Asistencias: una declaración de posición por participante y sesión (RF-08).
  function declaraciones() {
    const out = [];
    for (const p of Object.values(estado.participante)) for (const sid of p.sesiones || []) {
      out.push({ participante: p.id, sesion: sid, localidad: estado.sesion[sid]?.localidad || p.localidad, posicion: posicionEn(p, sid) });
    }
    return out;
  }
  function asistir(codigo, sesionId, posicion, c = {}) {
    const p = estado.participante[codigo];
    exigir(p, `No existe el participante ${codigo}.`);
    exigir(estado.sesion[sesionId], `No existe la sesión ${sesionId}.`);
    exigir(!(p.sesiones || []).includes(sesionId), `${codigo} ya está en esta sesión.`);
    return cambiar('participante', codigo, { sesiones: [...(p.sesiones || []), sesionId], asistencias: { ...(p.asistencias || {}), [sesionId]: { posicion } } }, { ...c, sesion: sesionId });
  }

  // Submapas previstos para una sesión según su plan (PL Mapas §7).
  function submapasSesion(s) {
    const plan = PLAN_SESIONES[s.piloto ? 'piloto' : s.tipo];
    if (!plan) return [];
    return [...plan.vividos, plan.transversal, ...plan.normativos, ...plan.hitos].filter(Boolean);
  }

  // Campos de la ficha de contraste (ML §4.1). En una omisión la norma «no lo dice»: no se exige elemento normativo.
  function fichaCompleta(f) {
    const t = v => typeof v === 'string' ? v.trim().length > 0 : v != null;
    return t(f.fecha) && t(f.lugar) && t(f.actores) && (t(f.normativo) || f.lectura === 'omision') && (t(f.vivido) || f.marcas?.length > 0)
      && t(f.lectura) && t(f.descripcion) && t(f.intensidad) && t(f.alcance) && t(f.decisionDiseno) && t(f.version);
  }

  // Los 12 indicadores metodológicos de PL Marco lógico §7 (IM-10 dividido en 10a y 10b; requisitos §1 y §6.1).
  // Ninguno se digita: cada cifra sale de los registros y lleva la lista de registros que la sostienen.
  function indicadores() {
    // Mientras todo sea EJEMPLO, se cuenta el EJEMPLO y se dice. Desde la primera sesión real, el EJEMPLO deja de contar.
    const hayReales = Object.values(estado.sesion).some(s => !s.ejemplo && !s.ensayo);
    const vale = o => !(hayReales && o?.ejemplo);
    const ses = Object.values(estado.sesion).filter(s => vale(s) && !s.ensayo); // un ensayo del equipo no es avance
    const cerradas = ses.filter(s => s.estado === 'cerrada');
    const conActa = s => Object.values(estado.acta).some(a => a.sesion === s.id);
    const conFicha = s => Object.values(estado.ficha).some(f => f.sesion === s.id);
    const cfg = estado.config.general || {};
    const I = (id, nivel, nombre, num, den, meta, registros, mv, nota = '') => ({ id, nivel, nombre, num, den, meta, registros, mv, nota, valor: num == null ? null : den == null ? num : `${num} de ${den}` });

    // IM-01: localidades con al menos una sesión cerrada con acta
    const s01 = cerradas.filter(conActa);
    const loc01 = [...new Set(s01.map(s => s.localidad))];
    // IM-02: sesiones cerradas con al menos una ficha
    const s02 = cerradas.filter(conFicha);
    // IM-03: elementos normativos con fuente completa
    const norm = Object.values(estado.normativo).filter(vale);
    const n03 = norm.filter(n => [n.documento, n.autoridad, n.fecha, n.articulo, n.archivo].every(v => typeof v === 'string' && v.trim()));
    // IM-04: ítems sobre el umbral de validez de contenido (regla de docs/08-validez.md)
    const vc = validezContenido();
    const items = vc.items;
    const i04 = items.filter(i => i.estado === 'supera');
    // IM-05: submapas cargados (existen en la plataforma para la sesión) e impresos (kit de mesa generado para la sesión)
    const cods = new Set(SUBMAPAS.map(x => x.cod));
    let prev05 = 0; const ok05 = [];
    for (const s of ses) {
      const sm = submapasSesion(s); prev05 += sm.length;
      const impreso = Object.values(estado.kit).some(k => k.sesion === s.id);
      if (impreso) for (const c of sm) if (cods.has(c)) ok05.push(`${s.id}:${c}`);
    }
    // IM-06: sesión piloto cerrada con fallas enlazadas
    const s06 = cerradas.filter(s => (s.piloto || s.tipo === 'piloto') && Object.values(estado.falla).some(f => f.sesion === s.id));
    // IM-07: fichas con todos los campos de ML §4.1
    const fichas = Object.values(estado.ficha).filter(f => ses.some(s => s.id === f.sesion));
    const f07 = fichas.filter(fichaCompleta);
    // IM-08: decisiones con hallazgo y evidencia enlazados
    const decs = Object.values(estado.decision).filter(d => vale(d) && (!d.sesion || ses.some(s => s.id === d.sesion)));
    const d08 = decs.filter(d => d.hallazgo && d.evidencia?.length && d.decision && d.cambio && d.version);
    // IM-09: hipótesis con estado distinto de «abierta»
    const h09 = hipotesisEstado().filter(h => h.estado !== 'abierta');
    // IM-10a / IM-10b: consentimientos
    const s10 = ses.filter(s => tieneConsentimiento(s.id));
    const ents = Object.values(estado.entrevista).filter(vale);
    const e10 = ents.filter(e => e.consentimiento && ['verbal', 'firmado'].includes(e.consentimiento.forma));
    // IM-11: localidades con las tres posiciones declaradas
    const decl = declaraciones().filter(d => ses.some(s => s.id === d.sesion));
    const loc11 = LOCALIDADES.filter(l => POS_PLURALIDAD.every(p => decl.some(d => d.localidad === l.id && d.posicion === p))).map(l => l.id);
    // IM-12: actividades terminadas en su mes
    const acts = Object.values(estado.actividad);
    const a12 = acts.filter(a => a.fechaCierre && a.fechaCierre.slice(0, 7) <= a.mesPrevisto);

    const doce = [
      I('IM-01', 'Propósito', 'Localidades con V1 usada', loc01.length, LOCALIDADES.length, '4 de 4', s01.map(s => s.id), 'Actas de sesión'),
      I('IM-02', 'Propósito', 'Sesiones con contraste registrado', s02.length, cerradas.length, 'Todas', s02.map(s => s.id), 'Fichas y matriz'),
      I('IM-03', 'C1', 'Elementos normativos con fuente completa', n03.length, norm.length, '100 %', n03.map(n => n.id), 'Expediente normativo', norm.some(n => n.ejemplo) ? 'Hay elementos de EJEMPLO: no son fuentes oficiales.' : ''),
      I('IM-04', 'C2', 'Preguntas validadas', i04.length, items.length, METAS_FIJADAS['IM-04'].meta, i04.map(i => i.id), 'Informe de validez de contenido', `${vc.manual ? 'Umbral fijado a mano por el investigador.' : 'Umbral: CVR mínimo según el número de expertos (Lawshe) e I-CVI de Lynn.'} ${vc.expertos} expertos han evaluado.`),
      I('IM-05', 'C2', 'Submapas disponibles', ok05.length, prev05, 'Todos los de la sesión', ok05, 'Kit de mesa por sesión', 'Cargado: el submapa existe en la plataforma. Impreso: se generó el kit de mesa de esa sesión.'),
      I('IM-06', 'C3', 'Piloto realizado', s06.length, null, '1', s06.map(s => s.id), 'Registro del piloto y fallas'),
      I('IM-07', 'C3', 'Fichas completas', f07.length, fichas.length, 'Todas', f07.map(f => f.id), 'Fichas de contraste'),
      I('IM-08', 'C4', 'Hallazgos trazables', d08.length, decs.length, '100 %', d08.map(d => d.id), 'Registro de decisiones de diseño'),
      I('IM-09', 'C4', 'Hipótesis con estado', h09.length, HIPOTESIS.length, '8 de 8', h09.map(h => `H${h.n}`), 'Registro de hipótesis'),
      I('IM-10a', 'C5', 'Consentimientos en sesiones', s10.length, ses.length, '100 %', s10.map(s => s.id), 'Consentimientos'),
      I('IM-10b', 'C5', 'Consentimientos en entrevistas', e10.length, ents.length, '100 %', e10.map(e => e.id), 'Consentimientos de entrevista'),
      I('IM-11', 'C5', 'Pluralidad de posiciones', loc11.length, LOCALIDADES.length, '4 de 4', decl.filter(d => loc11.includes(d.localidad)).map(d => `${d.sesion}:${d.participante}`), 'Asistencia por sesión', 'Cuenta favorable, crítica y no definida declaradas por las personas en cada sesión.'),
      I('IM-12', 'Actividades', 'Cumplimiento del cronograma', a12.length, acts.length, METAS_FIJADAS['IM-12'].meta, a12.map(a => a.id), 'Cronograma', 'Una actividad cerrada después de su mes cuenta como tarde; no se borra.'),
    ];
    const soloEjemplo = !hayReales && Object.values(estado.sesion).length > 0;
    return doce.map(x => ({ ...x, soloEjemplo, nota: soloEjemplo ? `Cuenta datos de EJEMPLO: no es avance real. ${x.nota}`.trim() : x.nota }));
  }

  // Conteo por parte y nivel. Una valoración con varios niveles cuenta como «sin acuerdo», no se reparte ni se promedia.
  // Las valoraciones anteriores a la escala (un solo nivel para todo) se leen como «dispositivo completo».
  function comprensibilidadPorParte(vals) {
    const filas = [...PARTES_DISPOSITIVO, { id: 'todo', nombre: 'Dispositivo completo (registro anterior a la escala)' }];
    const out = filas.map(p => ({ ...p, niveles: Object.fromEntries(ESCALA_COMPRENSIBILIDAD.map(e => [e.id, 0])), sinAcuerdo: 0, sesiones: [] }));
    for (const v of vals) {
      const partes = v.partes || (v.comprensibilidad ? { todo: [v.comprensibilidad] } : {});
      for (const [k, niv] of Object.entries(partes)) {
        const f = out.find(x => x.id === k); if (!f) continue;
        f.sesiones.push(v.sesion);
        if (niv.length > 1) f.sinAcuerdo++; else if (f.niveles[niv[0]] != null) f.niveles[niv[0]]++;
      }
    }
    return out.filter(f => f.id !== 'todo' || f.sesiones.length);
  }

  // ---------- validez de contenido y ajustes de ítems (prompt 12; docs/08-validez.md) ----------
  // Historia de versiones de un ítem: la versión 0 es el texto de la fuente; cada ajuste añade una versión.
  function versionesItem(itemId) {
    const it = itemsExpertos().find(i => i.id === itemId);
    if (!it) return [];
    const ajustes = Object.values(estado.ajusteItem).filter(a => a.item === itemId).sort((a, b) => (a.creado?.ts || '').localeCompare(b.creado?.ts || ''));
    return [{ n: 0, texto: it.texto, motivo: 'Texto de la fuente', fecha: null, por: null }, ...ajustes.map((a, i) => ({ n: i + 1, texto: a.versionCorregida, motivo: a.motivo, fecha: a.creado?.ts, por: a.creado?.por?.codigo, id: a.id }))];
  }
  const textoVigente = itemId => { const v = versionesItem(itemId); return v.length ? v[v.length - 1].texto : null; };
  function ajustarItem(itemId, versionCorregida, motivo, c = {}) {
    const v = versionesItem(itemId);
    exigir(v.length, `Ítem desconocido: ${itemId}.`);
    return registrar('ajusteItem', { item: itemId, n: v.length, versionAnterior: v[v.length - 1].texto, versionCorregida, motivo }, c);
  }
  // Solo cuentan las calificaciones hechas sobre la versión vigente: un ítem ajustado se vuelve a evaluar.
  function validezContenido() {
    const cfg = estado.config.general || {};
    const evals = Object.values(estado.evaluacion);
    const items = itemsExpertos().map(it => {
      const vs = versionesItem(it.id), vigente = vs.length - 1;
      const es = evals.filter(e => e.item === it.id && Number(e.version ?? 0) === vigente);
      const otras = Object.fromEntries(['suficiencia', 'claridad', 'coherencia'].map(k => { const r = es.map(e => Number(e[k])).filter(Boolean); return [k, { respondieron: r.length, con3o4: r.filter(v => v >= 3).length }]; }));
      return { ...it, otras, texto: vs[vigente].texto, version: vigente, comentarios: es.filter(e => texto(e.comentario)).map(e => ({ experto: e.experto, comentario: e.comentario })), ...validezItem(es, cfg) };
    });
    const evaluados = items.filter(i => i.n);
    const scviAve = evaluados.length ? evaluados.reduce((s, i) => s + i.icvi, 0) / evaluados.length : null;
    const manual = [cfg.umbralCVR, cfg.umbralICVI].some(v => String(v ?? '').trim() !== '');
    return { items, expertos: new Set(evals.map(e => e.experto)).size, scviAve, manual, regla: REGLA_VALIDEZ };
  }

  // Cadena de trazabilidad (PL §13) desde una decisión de diseño: hallazgo, evidencia, decisión, cambio y nueva prueba.
  // La evidencia se sigue hasta la marca, la lámina y la sesión. Lo retirado por consentimiento aparece como «no existe».
  function cadena(decisionId) {
    const d = estado.decision[decisionId];
    if (!d) return null;
    const buscar = id => { for (const t of ['ficha', 'marca', 'segmento', 'diario', 'falla', 'normativo', 'aporteInstrumento', 'entrevista', 'lamina', 'acta']) if (estado[t][id]) return [t, estado[t][id]]; return [null, null]; };
    const lam = m => estado.lamina[`${m.sesion}-${m.submapa}-${m.grupo}`]?.id || null;
    const evidencia = (d.evidencia || []).map(id => {
      const [tipo, o] = buscar(id);
      const e = { id, tipo, existe: !!o, sesion: o?.sesion || o?.entrevista || null };
      if (tipo === 'ficha') { e.marcas = (o.marcas || []).filter(m => estado.marca[m]).map(m => ({ id: m, lamina: lam(estado.marca[m]), sesion: estado.marca[m].sesion })); e.normativo = o.normativo || null; e.lectura = o.lectura; }
      if (tipo === 'marca') e.lamina = lam(o);
      return e;
    });
    return {
      decision: d.id, sesion: d.sesion || null, hipotesis: d.hipotesis || null,
      hallazgo: d.hallazgo, evidencia, decisionTomada: d.decision, cambio: d.cambio || null, version: d.version || null, nuevaPrueba: d.nuevaPrueba || null,
      completa: !!(texto(d.hallazgo) && evidencia.length && evidencia.every(e => e.existe) && texto(d.decision) && texto(d.cambio) && texto(d.version)),
    };
  }

  // Registro común de validación de instrumentos en las tres dimensiones (RF-45).
  function validacionInstrumentos() {
    const val = Object.values(estado.valoracion);
    const inst = Object.values(estado.lecturaInst);
    const evals = Object.values(estado.evaluacion);
    const manual = Object.values(estado.validacion);
    return {
      comunidad: { registros: val, resumen: `${val.length} valoraciones de comprensibilidad al cierre`, porParte: comprensibilidadPorParte(val) },
      instituciones: { registros: inst, resumen: `${inst.length} valoraciones cortas de quiebres en la prueba institucional` },
      pares: { registros: evals, resumen: `${new Set(evals.map(e => e.experto)).size} expertos · ${evals.length} calificaciones de ítems` },
      manual,
    };
  }

  function hipotesisEstado() {
    return HIPOTESIS.map(h => {
      const reg = estado.hipotesis[`H${h.n}`] || {};
      const evid = [
        ...Object.values(estado.falla).filter(f => Number(f.hipotesis) === h.n).map(f => f.id),
        ...Object.values(estado.decision).filter(d => Number(d.hipotesis) === h.n).map(d => d.id),
        ...Object.values(estado.aporteInstrumento).filter(a => Number(a.hipotesis) === h.n).map(a => a.id),
      ];
      return { ...h, estado: reg.estado || 'abierta', nota: reg.nota || '', evidencias: evid };
    });
  }

  function criterios() {
    const norm = Object.values(estado.normativo);
    const ses = Object.values(estado.sesion).filter(s => !s.ejemplo && !s.ensayo); // el EJEMPLO y los ensayos no cumplen criterios
    const cfg = estado.config.general || {};
    const evals = Object.values(estado.evaluacion);
    const campo = {
      c_norma: { ok: norm.length > 0 && norm.every(n => n.documento && n.autoridad && n.fecha && !n.ejemplo), razon: norm.some(n => n.ejemplo) ? `${norm.filter(n => n.ejemplo).length} elementos son de EJEMPLO; faltan los archivos oficiales` : `${norm.length} elementos` },
      c_expertos: (() => { const vc = validezContenido(); const ok = vc.items.filter(i => i.estado === 'supera').length; return { ok: ok === vc.items.length, razon: `${ok} de ${vc.items.length} ítems sobre el umbral · ${vc.expertos} expertos · ${evals.length} calificaciones` }; })(),
      c_piloto: { ok: ses.some(s => (s.piloto || s.tipo === 'piloto') && s.estado === 'cerrada' && Object.values(estado.falla).some(f => f.sesion === s.id)), razon: `${ses.filter(s => s.piloto || s.tipo === 'piloto').length} sesiones piloto; cuenta la cerrada con sus fallas registradas` },
      c_offline: { ok: fechaISO(cfg.pruebaSinConexionFecha) && cfg.pruebaSinConexionResultado === 'cero eventos perdidos', razon: fechaISO(cfg.pruebaSinConexionFecha) ? `Jornada del ${cfg.pruebaSinConexionFecha}: ${cfg.pruebaSinConexionResultado || 'sin resultado anotado'}${cfg.pruebaSinConexion ? ` · ${cfg.pruebaSinConexion}` : ''}` : 'Falta la jornada de ocho horas sin conexión en el equipo real, con fecha y resultado (docs/03 §6)' },
      c_hipotesis: (() => { const reg = HIPOTESIS.filter(h => estado.hipotesis[`H${h.n}`] && h.refutacion); return { ok: reg.length === 8, razon: `${reg.length} de 8 hipótesis registradas con su señal de refutación` }; })(),
      c_protocolo: { ok: texto(cfg.actaFormacion) && fechaISO(cfg.actaFormacionFecha), razon: texto(cfg.actaFormacion) && fechaISO(cfg.actaFormacionFecha) ? `Acta de formación ${cfg.actaFormacion} del ${cfg.actaFormacionFecha}` : 'Falta el acta de formación del equipo, con su fecha' },
      c_etica: avalVigente(),
    };
    const locs = new Set(ses.filter(s => s.estado === 'cerrada').map(s => s.localidad));
    const comunitarias = ses.filter(s => s.estado === 'cerrada' && s.tipo !== 'institucional');
    const completas = comunitarias.filter(s => Object.values(estado.acta).some(a => a.sesion === s.id) && Object.values(estado.ficha).some(f => f.sesion === s.id));
    const hip = hipotesisEstado();
    const ordenadas = [...ses].sort((a, b) => a.fecha.localeCompare(b.fecha));
    const tiposFalla = s => new Set(Object.values(estado.falla).filter(f => f.sesion === s.id).map(f => f.tipoFalla));
    let fallasNuevas = null;
    if (ordenadas.length >= 3) {
      const previas = new Set(ordenadas.slice(0, -2).flatMap(s => [...tiposFalla(s)]));
      const recientes = ordenadas.slice(-2).flatMap(s => [...tiposFalla(s)]);
      fallasNuevas = recientes.filter(t => !previas.has(t));
    }
    const cierre = {
      k_localidades: { ok: locs.size === 4 && ses.some(s => s.tipo === 'institucional' && s.estado === 'cerrada'), razon: `${locs.size} de 4 localidades; prueba institucional ${ses.some(s => s.tipo === 'institucional' && s.estado === 'cerrada') ? 'hecha' : 'pendiente'}` },
      k_sesiones: { ok: comunitarias.length > 0 && completas.length === comunitarias.length, razon: `${completas.length} de ${comunitarias.length} sesiones cerradas con acta y fichas` },
      k_hipotesis: { ok: hip.every(h => h.estado !== 'abierta'), razon: `${hip.filter(h => h.estado !== 'abierta').length} de 8 con estado` },
      k_fallas: { ok: fallasNuevas !== null && fallasNuevas.length === 0, razon: fallasNuevas === null ? 'Se necesitan al menos tres sesiones' : `${fallasNuevas.length} tipos nuevos de falla en las dos últimas sesiones` },
      k_valoracion: (() => { const n = Object.values(estado.valoracion).filter(v => ses.some(s => s.id === v.sesion)).length; return { ok: n > 0, razon: `${n} valoraciones de comprensibilidad en sesiones reales` }; })(),
    };
    return { campo, cierre };
  }

  function saturacion() {
    const ents = Object.values(estado.entrevista);
    const grupos = {};
    for (const e of ents) {
      const k = `${e.perfil}|${e.localidad}`;
      (grupos[k] ||= { perfil: e.perfil, localidad: e.localidad, entrevistas: [], posiciones: new Set(), serie: [] });
      grupos[k].entrevistas.push(e.id);
      grupos[k].posiciones.add(e.posicion);
      grupos[k].serie.push(e.codigosNuevos ? 1 : 0);
    }
    return Object.values(grupos).map(g => { const pos = [...g.posiciones]; return { ...g, posiciones: pos, puedeCerrar: pos.filter(p => p !== 'no_declaro').length >= 2, cerrado: Object.values(estado.perfil).some(x => x.perfil === g.perfil && x.localidad === g.localidad && x.cerrado) }; });
  }
  // Un perfil no se cierra con una sola posición registrada (PL Entrevistas; prompt 21).
  function cerrarPerfil(perfil, localidad, c = {}) {
    const g = saturacion().find(x => x.perfil === perfil && x.localidad === localidad);
    exigir(g, 'No hay entrevistas de ese perfil en esa localidad.');
    exigir(g.puedeCerrar, 'Este perfil no se puede cerrar: solo se ha oído una posición.');
    exigir(!g.cerrado, 'Ese perfil ya está cerrado.');
    return registrar('perfil', { perfil, localidad, cerrado: true, entrevistas: g.entrevistas, posiciones: g.posiciones }, c);
  }

  // Cruces de análisis sobre las fichas (prompt 22). Cada celda lleva los códigos de las fichas que la componen.
  const EJES = {
    lectura: { nombre: 'Lectura', de: f => f.lectura },
    categoria: { nombre: 'Categoría', de: f => f.categorias },
    localidad: { nombre: 'Localidad', de: f => estado.sesion[f.sesion]?.localidad },
    dimension: { nombre: 'Dimensión del prototipo', de: f => f.dimensiones },
    intensidad: { nombre: 'Intensidad', de: f => f.intensidad },
    alcance: { nombre: 'Alcance', de: f => f.alcance },
    escala: { nombre: 'Escala de la norma', de: f => estado.normativo[f.normativo]?.escala },
    lecturaDe: { nombre: 'Quién lee (comunidad o institución)', de: f => f.lecturaDe || 'comunitaria' },
    version: { nombre: 'Versión afectada', de: f => f.version },
    posicion: { nombre: 'Posiciones presentes en la sesión', de: f => [...new Set(Object.values(estado.participante).filter(p => p.sesiones?.includes(f.sesion)).map(p => posicionEn(p, f.sesion)))] },
    generacion: { nombre: 'Generaciones presentes en la sesión', de: f => [...new Set(Object.values(estado.participante).filter(p => p.sesiones?.includes(f.sesion)).map(p => p.generacion || 'no dijo'))] },
  };
  function cruce(ejeFila, ejeCol, rol = 'investigador') {
    exigir(EJES[ejeFila] && EJES[ejeCol], 'Eje de cruce desconocido.');
    const celdas = {}, filas = new Set(), cols = new Set();
    for (const f of lista('ficha', rol)) for (const r of [].concat(EJES[ejeFila].de(f) ?? [])) for (const c of [].concat(EJES[ejeCol].de(f) ?? [])) {
      if (r === '' || c === '' || r == null || c == null) continue;
      filas.add(String(r)); cols.add(String(c)); ((celdas[r] ||= {})[c] ||= []).push(f.id);
    }
    return { ejeFila: EJES[ejeFila].nombre, ejeCol: EJES[ejeCol].nombre, filas: [...filas].sort(), cols: [...cols].sort(), celdas };
  }
  const ejesCruce = () => Object.entries(EJES).map(([id, e]) => [id, e.nombre]);
  // Índice de asimetría de accesibilidad (docs/07-accesibilidad.md, fórmula fijada el 2026-11-30):
  // A_t = mediana de minutos hacia la cabecera de Samaná / mediana hacia Norcasia; igual para el costo.
  // Por localidad, servicio, época y origen del dato (declarado y medido no se mezclan). Sin los dos destinos no hay índice.
  function asimetria() {
    const med = v => { const o = v.filter(x => Number.isFinite(x)).sort((a, b) => a - b); if (!o.length) return null; const m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
    const num = v => (v === '' || v == null ? NaN : Number(v));
    const g = {};
    for (const r of Object.values(estado.accesibilidad)) {
      const dest = /saman[aá]/i.test(r.destino) ? 'Sa' : /norcasia/i.test(r.destino) ? 'No' : null; if (!dest) continue;
      const grupo = r.grupo || 'sin grupo'; // cada grupo tiene su índice: lo que dijo uno no se funde con lo que dijo otro (regla 3)
      const k = [r.localidad, r.sesion, grupo, r.servicio, r.epoca, r.origenDato].join('|');
      ((g[k] ||= { localidad: r.localidad, sesion: r.sesion || null, grupo, servicio: r.servicio, epoca: r.epoca, origenDato: r.origenDato, Sa: [], No: [] })[dest]).push(r);
    }
    return Object.values(g).map(x => {
      const tSa = med(x.Sa.map(r => num(r.minutos))), tNo = med(x.No.map(r => num(r.minutos))), cSa = med(x.Sa.map(r => num(r.costo))), cNo = med(x.No.map(r => num(r.costo)));
      return { localidad: x.localidad, sesion: x.sesion, grupo: x.grupo, ejemplo: [...x.Sa, ...x.No].every(r => r.ejemplo), servicio: x.servicio, epoca: x.epoca, origenDato: x.origenDato, tSamana: tSa, tNorcasia: tNo, cSamana: cSa, cNorcasia: cNo,
        asimetriaTiempo: tSa != null && tNo ? tSa / tNo : null, asimetriaCosto: cSa != null && cNo ? cSa / cNo : null,
        registros: [...x.Sa, ...x.No].map(r => r.id), nSamana: x.Sa.length, nNorcasia: x.No.length };
    }).sort((a, b) => `${a.localidad}${a.servicio}${a.epoca}${a.grupo}`.localeCompare(`${b.localidad}${b.servicio}${b.epoca}${b.grupo}`));
  }
  // Comparación entre localidades (prompt 23): solo conteos, cada uno con sus registros.
  function comparacionLocalidades(rol = 'investigador') {
    return LOCALIDADES.map(l => {
      const ses = Object.values(estado.sesion).filter(s => s.localidad === l.id);
      const en = o => ses.some(s => s.id === o.sesion);
      const fichas = lista('ficha', rol).filter(en);
      return { localidad: l.id, nombre: l.nombre, sesiones: ses.map(s => s.id), marcas: lista('marca', rol).filter(en).map(m => m.id),
        lecturas: Object.fromEntries([...LECTURAS.map(x => x.id), 'sin_lectura'].map(k => [k, fichas.filter(f => f.lectura === k).map(f => f.id)])),
        variables: lista('variable', rol).filter(v => ses.some(s => s.id === v.sesionOrigen)).map(v => v.id) };
    });
  }

  // Alertas de calidad y de equilibrio (PL Plataforma §8)
  function alertas() {
    const a = [];
    for (const f of Object.values(estado.ficha)) if (!f.marcas?.length && !f.vivido) a.push({ tipo: 'calidad', texto: `Ficha ${f.id} sin evidencia`, id: f.id });
    for (const m of Object.values(estado.marca)) if (!m.grupo) a.push({ tipo: 'calidad', texto: `Marca ${m.id} sin autoría`, id: m.id });
    for (const n of Object.values(estado.normativo)) if (!n.documento || !n.autoridad || !n.fecha) a.push({ tipo: 'calidad', texto: `Elemento normativo ${n.id} sin fuente`, id: n.id });
    for (const s of Object.values(estado.sesion)) if (s.estado === 'cerrada' && !Object.values(estado.acta).some(x => x.sesion === s.id)) a.push({ tipo: 'calidad', texto: `Sesión ${s.id} sin acta`, id: s.id });
    // V1 no se prueba con personas hasta tener el aval del comité de ética (PL §12).
    if (!texto(estado.config.general?.avalEtico)) for (const s of Object.values(estado.sesion)) if (!s.ejemplo && !s.ensayo) a.push({ tipo: 'ética', texto: `La sesión ${s.id} no es de EJEMPLO y no hay aval ético registrado. Si es un ensayo del equipo, márquela como ensayo`, id: s.id });
    // Nadie participa sin su consentimiento: quien llegó tarde necesita uno propio (prompt 5).
    for (const p of Object.values(estado.participante)) for (const sid of p.sesiones || []) {
      const cs = Object.values(estado.consentimiento).filter(c => c.sesion === sid);
      if (cs.length && !cs.some(c => (c.participantes || []).includes(p.id))) a.push({ tipo: 'ética', texto: `${p.id} participa en ${sid} sin consentimiento registrado a su nombre`, id: p.id });
    }
    const ses = Object.values(estado.sesion);
    for (const l of LOCALIDADES) if (!ses.some(s => s.localidad === l.id)) a.push({ tipo: 'equilibrio', texto: `${l.nombre} no tiene sesiones todavía`, id: l.id });
    const decl = declaraciones();
    for (const l of LOCALIDADES) {
      const ds = decl.filter(d => d.localidad === l.id);
      if (!ds.length) continue;
      for (const pos of POS_PLURALIDAD) if (!ds.some(d => d.posicion === pos)) a.push({ tipo: 'equilibrio', texto: `En ${l.nombre} no hay participantes con posición «${pos.replace('_', ' ')}»`, id: l.id });
    }
    return a;
  }

  // ---------- exportaciones ----------
  function exportarInstitucional() {
    // Solo material público, sin categoría 10, sin entrevistas ni codificación del investigador.
    const marcas = lista('marca', 'funcionario');
    const fichas = lista('ficha', 'funcionario');
    return {
      tipo: 'Lectura institucional — solo material autorizado como público',
      generado: reloj(),
      normativo: Object.values(estado.normativo),
      // Sin códigos de participantes ni codificación del investigador (prueba «Ninguna salida filtra…»).
      marcas: marcas.map(sinCodigos),
      fichas: fichas.map(sinCodigos),
      variables: lista('variable', 'funcionario').map(v => ({ ...sinCodigos(v), fichas: v.fichas.filter(id => fichas.some(f => f.id === id)) })),
    };
  }
  // ---------- salidas de V1 (prompt 14): cada una dice para qué nivel de visibilidad es ----------
  const sinCodigos = ({ aportantes, codigoInvestigador, creado, ...o }) => ({ ...o, fecha_registro: creado?.ts?.slice(0, 10) });
  // Expediente de evidencias: para el equipo y los pares (nivel «grupo»). Lleva la cadena de cada decisión.
  function exportarExpediente(rol = 'investigador') {
    const limpia = EQUIPO.includes(rol) ? (x => x) : sinCodigos; // fuera del equipo, sin códigos de personas ni codificación
    const fichas = lista('ficha', rol).map(limpia);
    return {
      tipo: 'Expediente de evidencias', nivel: rol, generado: reloj(),
      fichas, matriz: matriz({}, rol).map(r => ({ ...r, celdas: Object.fromEntries(Object.entries(r.celdas).map(([k, fs]) => [k, fs.map(limpia)])) })),
      variables: lista('variable', rol).map(v => ({ ...limpia(v), estado: estadoVariable(v) })),
      hipotesis: EQUIPO.includes(rol) ? hipotesisEstado() : [],
      decisiones: lista('decision', rol).map(d => ({ ...d, cadena: cadena(d.id) })),
      fallas: lista('falla', rol),
    };
  }
  // Datos abiertos: solo lo marcado como público, sin códigos de participantes ni codificación del investigador.
  function exportarAbiertos() {
    const fichas = lista('ficha', 'publico');
    return {
      tipo: 'Datos abiertos de Fronteras V1', licencia: 'POR DEFINIR por el investigador y el comité de ética', generado: reloj(),
      diccionario: DICCIONARIO,
      datos: {
        marcas: lista('marca', 'publico').filter(m => m.visibilidad === 'publico').map(sinCodigos),
        fichas: fichas.map(sinCodigos),
        variables: lista('variable', 'publico').map(v => ({ ...sinCodigos(v), fichas: v.fichas.filter(id => fichas.some(f => f.id === id)), estado: estadoVariable(v).estado })),
        accesibilidad: Object.values(estado.accesibilidad).map(sinCodigos),
        normativo: Object.values(estado.normativo).map(sinCodigos),
      },
    };
  }
  // Traspaso a V2 (PL §13, «Lo que V1 entrega a V2»), en el orden de la tabla.
  function exportarV2() {
    const marcas = Object.values(estado.marca);
    const porLocCat = {};
    for (const m of marcas) { const l = estado.sesion[m.sesion]?.localidad || 'sin localidad'; ((porLocCat[l] ||= {})[m.categoria] ||= []).push(m.id); }
    return {
      tipo: 'Traspaso de V1 a V2 (PL §13)', generado: reloj(),
      capasVividas: { uso: 'Se incorporan al prototipo', porLocalidadYCategoria: porLocCat, marcas },
      fichasYMatriz: { uso: 'Base del diagnóstico y del contraste', fichas: Object.values(estado.ficha), matriz: matriz() },
      variablesEmergentes: { uso: 'Variables e indicadores analíticos', variables: Object.values(estado.variable).map(v => ({ id: v.id, nombre: v.nombreComunitario, definicion: v.comoReconocer, evidencias: v.fichas, estado: estadoVariable(v) })) },
      estadoHipotesis: { uso: 'Decisiones de rediseño', hipotesis: hipotesisEstado() },
      bitacoraFallas: { uso: 'Lista de cambios trazables', fallas: Object.values(estado.falla), pedidosDelGrupo: Object.values(estado.aporteInstrumento), cambiosAlInstrumento: Object.values(estado.acta).map(a => ({ sesion: a.sesion, cambios: a.cambiosInstrumento })).filter(x => x.cambios) },
      indiceDeAsimetria: { uso: 'Variable cuantitativa del diagnóstico', formula: 'Mediana hacia la cabecera de Samaná dividida por la mediana hacia Norcasia, por localidad, servicio, época y origen del dato (docs/07-accesibilidad.md)', indice: asimetria(), registros: Object.values(estado.accesibilidad) },
      cadenas: Object.values(estado.decision).map(d => cadena(d.id)),
    };
  }
  // Atlas comunitario: circula impreso en la comunidad, así que no lleva la categoría 10 (decisión del 2026-11-30,
  // por la nota ética de CC: no revictimizar ni señalar lugares de riesgo) ni códigos de participantes.
  function exportarAtlas(localidad) {
    const c10 = o => o.categoria === 10 || (o.categorias || []).includes(10) || (o.marcas || []).some(m => estado.marca[m]?.categoria === 10);
    const marcas = lista('marca', 'participante').filter(m => estado.sesion[m.sesion]?.localidad === localidad && !c10(m)).map(sinCodigos);
    const fichas = lista('ficha', 'participante').filter(f => estado.sesion[f.sesion]?.localidad === localidad && !c10(f)).map(sinCodigos);
    return { tipo: 'Atlas comunitario', localidad, generado: reloj(), leyenda: { lecturas: LECTURAS.map(l => `${l.forma}: ${l.llano}`), visibilidad: 'Incluye lo que el grupo dejó ver a la comunidad', nota: 'Sin la categoría 10 y sin códigos de participantes' }, sesiones: Object.values(estado.sesion).filter(x => x.localidad === localidad).map(x => ({ id: x.id, fecha: x.fecha, lugar: x.lugar, tipo: x.tipo })), marcas, fichas };
  }
  function exportarGeoJSON(rol = 'investigador') {
    const features = [];
    for (const m of lista('marca', rol)) if (m.geometria?.puntos?.length && m.geometria.plano !== 'oficial' && Number(m.categoria) !== 10) {
      const pts = m.geometria.puntos.map(p => [p[0], p[1]]);
      const g = m.geometria.tipo === 'punto' ? { type: 'Point', coordinates: pts[0] } : m.geometria.tipo === 'area' ? { type: 'Polygon', coordinates: [[...pts, pts[0]]] } : { type: 'LineString', coordinates: pts };
      features.push({ type: 'Feature', geometry: g, properties: { codigo: m.id, sesion: m.sesion, grupo: m.grupo, categoria: m.categoria, relato: m.relato, voz: 'vivida', ejemplo: !!m.ejemplo, nota: 'Coordenadas en el plano del mapa base de EJEMPLO (sin georreferencia)' } });
    }
    for (const n of Object.values(estado.normativo)) if (n.geometria?.puntos?.length) {
      const pts = n.geometria.puntos;
      const g = n.geometria.tipo === 'area' ? { type: 'Polygon', coordinates: [[...pts, pts[0]]] } : n.geometria.tipo === 'punto' ? { type: 'Point', coordinates: pts[0] } : { type: 'LineString', coordinates: pts };
      features.push({ type: 'Feature', geometry: g, properties: { codigo: n.id, voz: 'normativa', documento: n.documento, autoridad: n.autoridad, fecha: n.fecha, articulo: n.articulo, ejemplo: !!n.ejemplo } });
    }
    for (const m of lista('marca', rol)) if (m.geometria?.plano === 'oficial' && m.geometria.real?.length && Number(m.categoria) !== 10) {
      const r = m.geometria.real; const g = m.geometria.tipo === 'punto' ? { type: 'Point', coordinates: r[0] } : m.geometria.tipo === 'area' ? { type: 'Polygon', coordinates: [[...r, r[0]]] } : { type: 'LineString', coordinates: r };
      features.push({ type: 'Feature', geometry: g, properties: { codigo: m.id, sesion: m.sesion, grupo: m.grupo, categoria: m.categoria, relato: m.relato, voz: 'vivida', crs: m.geometria.crs, origen: 'ubicada por el equipo sobre el plano oficial', ejemplo: !!m.ejemplo } });
    }
    // Geometrías oficiales tal como llegaron (con su sistema de referencia): no pasan por el plano de EJEMPLO.
    for (const n of Object.values(estado.normativo)) if (n.geoOficial?.geometry) features.push({ type: 'Feature', geometry: n.geoOficial.geometry, properties: { codigo: n.id, voz: 'normativa', documento: n.documento, autoridad: n.autoridad, fecha: n.fecha, articulo: n.articulo, crs: n.geoOficial.crs, origen: 'archivo oficial', ejemplo: !!n.ejemplo } });
    return { type: 'FeatureCollection', features };
  }

  return {
    get eventos() { return eventos; }, get estado() { return estado; }, get dispositivo() { return dispositivo; },
    registrar, cambiar, prepararBase, avalVigente, planoOficial, retirarParticipante, retirarAporte, respaldar, respaldos, verificarRespaldo, restaurar: conActor(restaurar), importar, reiniciar, copia, fusionar: conActor(fusionar), conflictos, anotarBloqueo, bloqueos,
    estadoEn: ts => reducir(eventos, ts), suscribir: f => { oyentes.add(f); return () => oyentes.delete(f); },
    tieneConsentimiento, puedeVer, lista, mapasVisibles, nivelMapa, declaraciones, asistir, submapasSesion, fichaCompleta, validacionInstrumentos, validezContenido, versionesItem, textoVigente, ajustarItem, cadena, matriz, triangulacion, estadoVariable, indicadores, hipotesisEstado, criterios,
    saturacion, cerrarPerfil, cruce, ejesCruce, comparacionLocalidades, asimetria, alertas, exportarInstitucional, exportarAtlas, exportarGeoJSON, exportarExpediente, exportarAbiertos, exportarV2, anotarUso, usos, visibilidadFicha, zonaClave,
    storage,
  };
}

// Razón de validez de contenido (Lawshe, 1975) e índice de validez de contenido por ítem (Polit y Beck, 2006).
// Fórmulas y umbrales en docs/08-validez.md, con ejemplos hechos a mano. No se interpretan: se muestran.
export function cvr(nEsencial, N) { return N ? (nEsencial - N / 2) / (N / 2) : null; }
export function icvi(nRelevante34, N) { return N ? nRelevante34 / N : null; }

// Umbral de Lawshe para N expertos: el menor nₑ con P(X ≥ nₑ) ≤ α, X ~ Binomial(N, 0,5), una cola (Ayre y Scally, 2014).
// Devuelve null cuando ningún nₑ alcanza: con N < 5 ningún ítem puede superar el umbral.
export function umbralCVR(N, alfa = REGLA_VALIDEZ.alfa) {
  if (!N) return null;
  let cola = 0, coef = 1; // coef = C(N, k), de k = N hacia abajo
  for (let k = N; k >= 0; k--) {
    if (k < N) coef = coef * (k + 1) / (N - k);
    cola += coef / 2 ** N;
    if (cola > alfa + 1e-12) { const ne = k + 1; return ne > N ? null : { neMin: ne, cvrMin: cvr(ne, N) }; }
  }
  return null;
}
// I-CVI mínimo según Lynn (1986), retomado por Polit y Beck (2006): 1,00 con 3 a 5 expertos; 0,78 con 6 o más.
export function umbralICVI(N) { return !N || N < 3 ? null : N <= 5 ? 1 : REGLA_VALIDEZ.icviMinPanelGrande; }

// Resultado de un ítem con sus calificaciones. Si el investigador escribió umbrales a mano, mandan esos.
export function validezItem(es, cfg = {}) {
  const num = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(x) ? x : null; };
  const n = es.length, nE = es.filter(e => e.esencial === 'esencial').length, nR = es.filter(e => Number(e.relevancia) >= 3).length;
  const mC = num(cfg.umbralCVR), mI = num(cfg.umbralICVI), L = umbralCVR(n);
  const r = { n, nEsencial: nE, nRelevante: nR, cvr: cvr(nE, n), icvi: icvi(nR, n), neMin: mC == null ? L?.neMin ?? null : null, cvrMin: mC ?? L?.cvrMin ?? null, icviMin: mI ?? umbralICVI(n) };
  if (!n) return { ...r, estado: 'sin evaluar', motivo: 'Nadie lo ha calificado en esta versión' };
  if (r.cvrMin == null || r.icviMin == null) return { ...r, estado: 'panel insuficiente', motivo: `Con ${n} ${n === 1 ? 'experto' : 'expertos'} ningún ítem alcanza el mínimo: se necesitan al menos ${REGLA_VALIDEZ.minExpertos}` };
  const okC = mC == null ? nE >= L.neMin : r.cvr >= mC - 1e-9;
  const okI = Math.round(r.icvi * 100) / 100 >= r.icviMin - 1e-9;
  return { ...r, estado: okC && okI ? 'supera' : 'no supera', motivo: okC && okI ? '' : [okC ? '' : 'CVR bajo el mínimo', okI ? '' : 'I-CVI bajo el mínimo'].filter(Boolean).join(' y ') };
}

// Huella rápida de un texto (cyrb53, 53 bits). Sirve para comprobar que una copia no se dañó; no es una firma criptográfica.
export function huella(texto) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < texto.length; i++) { const c = texto.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

export { CATEGORIAS, ESTADOS_VARIABLE };
