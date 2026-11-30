// Almacén del dispositivo (prompt 4; docs/03-arquitectura.md y docs/decisiones/0002-almacenamiento-indexeddb.md).
// IndexedDB guarda todo: eventos, fotos, audio y respaldos. localStorage tiene pocos MiB por origen y no alcanza
// para una jornada con fotos (MDN, Storage quotas and eviction criteria, verificado el 2026-11-30).
// store.js sigue siendo síncrono: lee y escribe en una copia en memoria, y cada escritura sale de inmediato hacia
// IndexedDB en una cola ordenada. Si el equipo activa el cifrado, lo que llega al disco va cifrado con AES-GCM.
import { derivarClave, nuevaSal, cifrar, descifrar, crearControl, claveCorrecta, ITERACIONES } from './cifrado.js';

const BD = 'fronteras-v1', TABLA = 'kv', META = 'meta:cifrado';
// Preferencias de pantalla que se quedan en localStorage: no son datos de investigación.
export const SOLO_PANTALLA = ['fv1:usuario', 'fv1:contraste', 'fv1:sinEjemplo', 'fv1:sesionActiva'];

const pedir = r => new Promise((ok, mal) => { r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); });
function abrirBD() {
  return new Promise((ok, mal) => {
    const r = indexedDB.open(BD, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(TABLA);
    r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); r.onblocked = () => mal(new Error('La base de datos está abierta en otra pestaña.'));
  });
}
function tx(bd, modo, f) {
  return new Promise((ok, mal) => {
    const t = bd.transaction(TABLA, modo); const os = t.objectStore(TABLA); const res = f(os);
    t.oncomplete = () => ok(res); t.onerror = () => mal(t.error); t.onabort = () => mal(t.error || new Error('Escritura cancelada'));
    if (modo === 'readwrite' && t.commit) t.commit(); // confirma sin esperar al final de la tarea
  });
}

export async function abrirAlmacen({ alAvisar = () => {} } = {}) {
  if (!globalThis.indexedDB) return respaldoLocal('Este navegador no ofrece IndexedDB: los datos quedan en localStorage, con poco espacio.');
  let bd;
  try { bd = await abrirBD(); } catch (e) { return respaldoLocal(`No se pudo abrir el almacén del equipo (${e.message}).`); }

  const memoria = new Map();
  let meta = (await tx(bd, 'readonly', os => pedir(os.get(META)))) || null;
  let clave = null;
  const cifrado = () => !!meta;
  const ilegibles = [];

  // Migración: lo que había en localStorage (versiones 0.1 a 0.4) pasa a IndexedDB una sola vez.
  const migrados = [];
  for (const k of Object.keys(localStorage)) if (k.startsWith('fv1:') && !SOLO_PANTALLA.includes(k) && !k.startsWith('fv1:visita')) migrados.push([k, localStorage.getItem(k)]);

  async function cargar() {
    const ks = await tx(bd, 'readonly', os => pedir(os.getAllKeys()));
    const vs = await tx(bd, 'readonly', os => pedir(os.getAll()));
    return ks.map((k, i) => [k, vs[i]]).filter(([k]) => k !== META);
  }

  // ---- cola de escrituras: en orden; si llegan varias para la misma clave mientras una está en curso, solo se escribe la última ----
  const enEspera = new Map(); let corriendo = false, pendientes = 0, error = null;
  const oyentes = new Set(); const avisar = () => oyentes.forEach(f => f({ pendientes, error }));
  async function escribir(k, v) {
    const valor = v === null ? null : clave ? await cifrar(clave, v) : v;
    await tx(bd, 'readwrite', os => (valor === null ? os.delete(k) : os.put(valor, k)));
  }
  async function vaciar() {
    if (corriendo) return; corriendo = true;
    try {
      while (enEspera.size) {
        const [k, v] = enEspera.entries().next().value; enEspera.delete(k);
        try { await escribir(k, v); error = null; } catch (e) { error = e; if (!enEspera.has(k)) enEspera.set(k, v); // si ya llegó un valor más nuevo, ese es el que se escribe
          alAvisar(`No se pudo guardar en el equipo: ${e.message}. Descargue una copia ya.`); await new Promise(r => setTimeout(r, 1500)); }
        pendientes = enEspera.size; avisar();
      }
    } finally { corriendo = false; pendientes = enEspera.size; avisar(); }
  }
  const encolar = (k, v) => { enEspera.set(k, v); pendientes = enEspera.size; avisar(); queueMicrotask(vaciar); };

  const adaptador = {
    get: k => (memoria.has(k) ? memoria.get(k) : null),
    set: (k, v) => { memoria.set(k, v); encolar(k, v); },
    remove: k => { memoria.delete(k); encolar(k, null); },
    keys: () => [...memoria.keys()],
  };

  async function abrirDatos() {
    const filas = await cargar();
    if (!filas.length && migrados.length) {
      for (const [k, v] of migrados) { memoria.set(k, v); encolar(k, v); }
      await esperar();
      for (const [k] of migrados) localStorage.removeItem(k);
      alAvisar(`Se trasladaron ${migrados.length} registros de localStorage al almacén del equipo.`);
      return;
    }
    for (const [k, v] of filas) {
      if (typeof v === 'string') { memoria.set(k, v); continue; } // sin cifrar (o escrito antes de activar el cifrado)
      try { memoria.set(k, await descifrar(clave, v)); } catch { ilegibles.push(k); } // no se sobrescribe: queda en el disco
    }
    if (ilegibles.length) alAvisar(`${ilegibles.length} registros del equipo no se pudieron leer. No se borraron; consulte al investigador antes de seguir.`);
  }
  // Vuelve a escribir todo con la clave vigente, sin que la cola meta escrituras viejas en medio.
  async function reescribirTodo() {
    await esperar(); corriendo = true;
    try { for (const [kk, v] of memoria) await escribir(kk, v); } finally { corriendo = false; queueMicrotask(vaciar); }
  }
  async function esperar() { while (enEspera.size || corriendo) await new Promise(r => setTimeout(r, 20)); }

  const api = {
    adaptador, memoria,
    get cifrado() { return cifrado(); },
    get bloqueado() { return cifrado() && !clave; },
    get pendientes() { return pendientes; },
    suscribir: f => { oyentes.add(f); return () => oyentes.delete(f); },
    esperar,
    async desbloquear(frase) {
      const k = await derivarClave(frase, meta.sal, meta.iteraciones);
      if (!(await claveCorrecta(k, meta.control))) throw new Error('La clave no es correcta.');
      clave = k; await abrirDatos();
    },
    async abrir() { if (!cifrado()) await abrirDatos(); },
    // Activa el cifrado: todo lo que hay se vuelve a escribir cifrado. La clave no se guarda en ninguna parte.
    // Primero se guarda la marca de cifrado y después se reescriben los datos: si el equipo se apaga a mitad,
    // lo que quedó sin cifrar se sigue leyendo y lo cifrado se abre con la clave.
    // El cambio de clave no está en V1: para cambiarla, descargue una copia cifrada, vacíe el equipo e importe la copia.
    async activarCifrado(frase) {
      if (cifrado()) throw new Error('El cifrado ya está activo.');
      const sal = nuevaSal(); const k = await derivarClave(frase, sal);
      const m = { sal, iteraciones: ITERACIONES, control: await crearControl(k), desde: new Date().toISOString() };
      await esperar();
      await tx(bd, 'readwrite', os => os.put(m, META)); meta = m; clave = k;
      await reescribirTodo();
    },
    ilegibles,
    claveActual: () => clave,
    sal: () => meta?.sal,
    iteraciones: () => meta?.iteraciones,
    async espacio() {
      const st = navigator.storage;
      const est = st?.estimate ? await st.estimate() : null;
      const persistente = st?.persisted ? await st.persisted() : null;
      return { usado: est?.usage ?? null, cuota: est?.quota ?? null, persistente };
    },
    // Pide al navegador que no borre los datos por falta de espacio (MDN, StorageManager.persist).
    async pedirPersistencia() { return navigator.storage?.persist ? navigator.storage.persist() : false; },
    tipo: 'indexeddb',
  };
  return api;
}

// Si no hay IndexedDB, se sigue funcionando con localStorage y se avisa del límite de espacio.
function respaldoLocal(aviso) {
  const adaptador = { get: k => localStorage.getItem(k), set: (k, v) => localStorage.setItem(k, v), remove: k => localStorage.removeItem(k), keys: () => Object.keys(localStorage) };
  return { adaptador, cifrado: false, bloqueado: false, pendientes: 0, suscribir: () => () => {}, esperar: async () => {}, abrir: async () => {}, aviso, tipo: 'localstorage',
    espacio: async () => ({ usado: null, cuota: null, persistente: null }), pedirPersistencia: async () => false,
    activarCifrado: async () => { throw new Error('El cifrado necesita IndexedDB, que este navegador no ofrece.'); } };
}
