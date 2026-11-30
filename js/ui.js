// Componentes y utilidades compartidas de interfaz.
import { LECTURAS, SIN_LECTURA, LOCALIDADES, CATEGORIAS, DIM_CARTO, ROLES } from './fuentes.js';

export const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, el = document) => el.querySelector(sel);
export const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

export const ctx = { store: null, rol: 'relator', codigo: 'EQ-REL-1', filtros: {}, ir: null };
export const esEquipo = () => ['facilitador', 'relator', 'investigador', 'director'].includes(ctx.rol);
export const modoAnalisis = () => ['investigador', 'director', 'experto'].includes(ctx.rol);
export const actor = () => ({ codigo: ctx.codigo, rol: ctx.rol });

export function toast(msg, error = false) {
  const t = document.createElement('div');
  t.className = 'toast' + (error ? ' error' : ''); t.setAttribute('role', error ? 'alert' : 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), error ? 5200 : 2600);
}
export function intentar(f, okMsg) {
  try { const r = f(); if (okMsg) toast(okMsg); return r ?? true; } catch (e) { if (e.name === 'ErrorRegla') ctx.store?.anotarBloqueo?.(ctx.rol, e.message); toast(e.message, true); return null; }
}

export function formaLectura(forma, color = 'currentColor') {
  switch (forma) {
    case 'circulo': return `<circle cx="10" cy="10" r="7" fill="none" stroke="${color}" stroke-width="2.6"/><path d="M6.5 8.5h7M6.5 11.5h7" stroke="${color}" stroke-width="2"/>`;
    case 'triangulo': return `<path d="M10 2.5 L18 17 H2 Z" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round"/><path d="M10 7.5v4.5M10 14v.5" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>`;
    case 'cuadro': return `<rect x="3" y="3" width="14" height="14" fill="none" stroke="${color}" stroke-width="2.6" stroke-dasharray="3.2 2.4"/>`;
    case 'rombo': return `<path d="M10 2 L18 10 L10 18 L2 10 Z" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round"/><path d="M7 11c1.5-3 4.5-3 6 0" fill="none" stroke="${color}" stroke-width="2"/>`;
    default: return `<circle cx="10" cy="10" r="7.5" fill="none" stroke="${color}" stroke-width="2.4" stroke-dasharray="2 2"/><text x="10" y="14.2" text-anchor="middle" font-size="11" font-weight="700" fill="${color}">?</text>`;
  }
}
export const lecturaDe = id => LECTURAS.find(l => l.id === id) || SIN_LECTURA;
// En taller y consulta se muestra la frase llana; el término académico solo en análisis.
export function lectura(id, { forzarTermino = false } = {}) {
  const l = lecturaDe(id);
  const termino = { correspondencia: 'Correspondencia', tension: 'Tensión', omision: 'Omisión', apropiacion: 'Apropiación', sin_lectura: 'Sin lectura' }[l.id];
  const txt = modoAnalisis() || forzarTermino ? `${termino} <small>· «${l.corto}»</small>` : `«${l.llano}»`;
  return `<span class="icono-lectura"><svg viewBox="0 0 20 20" aria-hidden="true">${formaLectura(l.forma)}</svg>${txt}</span>`;
}
export const loc = id => LOCALIDADES.find(l => l.id === id);
export const locEtq = id => { const l = loc(id); return l ? `<span title="${esc(l.nombre)}">${l.simbolo} ${esc(l.nombre)}</span>` : esc(id); };
export const cat = n => CATEGORIAS.find(c => c.n === Number(n));
export const tonoCat = n => { const c = cat(n); return c ? DIM_CARTO.find(d => d.id === c.dim).tono : 'var(--tinta-3)'; };
export const catEtq = n => n === 'otra' ? '<span class="etq">Otra</span>' : `<span class="fila" style="gap:.35rem;display:inline-flex"><span class="dim-dot" style="background:${tonoCat(n)}"></span>${n}. ${esc(cat(n)?.nombre)}</span>`;
export const rolDe = id => ROLES.find(r => r.id === id) || { nombre: id, color: 'var(--tinta-3)' };
export const firma = a => a ? `<span class="chip-rol" style="color:${rolDe(a.rol).color}">${esc(rolDe(a.rol).nombre)} · ${esc(a.codigo)}</span>` : '';
export const ejemplo = o => o?.ejemplo ? '<span class="etq ejemplo">EJEMPLO</span>' : '';
export const fecha = iso => iso ? new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' }) : '';
export const nReg = n => `<span class="n-reg">${n} ${n === 1 ? 'registro' : 'registros'}</span>`;

export function tituloVista(pregunta, frase) {
  return `<header class="titulo-vista"><h1>${esc(pregunta)}</h1>${frase ? `<p class="lectura-llana">${frase}</p>` : ''}</header>`;
}

export function descargar(nombre, contenido, tipo = 'application/json') {
  const blob = contenido instanceof Blob ? contenido : new Blob([typeof contenido === 'string' ? contenido : JSON.stringify(contenido, null, 2)], { type: tipo });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
// Huella SHA-256 de un código de acceso: la plataforma guarda la huella, nunca el código.
export async function huellaCodigo(codigo) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`fronteras-v1:${codigo.trim().toUpperCase()}`));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export function nuevoCodigoAcceso(rol) {
  const pref = { facilitador: 'FAC', relator: 'REL', investigador: 'INV', director: 'DIR', comite: 'CP', funcionario: 'FUN', experto: 'EXP' }[rol] || 'ACC';
  const az = crypto.getRandomValues(new Uint32Array(2));
  return `${pref}-${az[0].toString(36).slice(0, 4).toUpperCase()}-${az[1].toString(36).slice(0, 4).toUpperCase()}`;
}

export function aCSV(filas) {
  if (!filas.length) return '';
  const cols = [...new Set(filas.flatMap(f => Object.keys(f)))];
  const c = v => { const s = typeof v === 'object' && v !== null ? JSON.stringify(v) : String(v ?? ''); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [cols.join(','), ...filas.map(f => cols.map(k => c(f[k])).join(','))].join('\n');
}

export function dialogo(html, montar) {
  const d = document.createElement('dialog');
  d.innerHTML = `<form method="dialog" style="float:right;margin:-.4rem -.4rem 0 0"><button class="btn chico" aria-label="Cerrar">✕ Cerrar</button></form>${html}`;
  document.body.appendChild(d); d.showModal();
  d.addEventListener('close', () => d.remove());
  montar?.(d);
  return d;
}

// Reduce una foto a un tamaño manejable sin conexión (control de tamaño, prompt 4).
export function leerFoto(file, max = 900) {
  return new Promise((ok, mal) => {
    const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.7));
    }; img.onerror = mal; img.src = r.result; };
    r.onerror = mal; r.readAsDataURL(file);
  });
}

export const opcion = (val, txt, sel, ayuda = '', attr = 'data-val') => `<button type="button" class="opcion" ${attr}="${esc(val)}" aria-pressed="${sel ? 'true' : 'false'}">${txt}${ayuda ? `<small>${esc(ayuda)}</small>` : ''}</button>`;
export function grupoOpciones(el, onSel) {
  el.addEventListener('click', e => {
    const b = e.target.closest('.opcion'); if (!b || !el.contains(b)) return;
    $$('.opcion', el).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    onSel?.(b.dataset.val, b);
  });
}
