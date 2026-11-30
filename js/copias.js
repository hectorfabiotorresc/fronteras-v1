// Copias para otro equipo, fusión y exportación completa (prompt 4; docs/03-arquitectura.md §4 y §5).
import { cifrarArchivoConClave, descifrarArchivo } from './cifrado.js';
import { ctx, descargar, aCSV } from './ui.js';
import { crearZip, bytesDeDataURL } from './zip.js';

const hoy = () => new Date().toISOString().slice(0, 10);

// Descarga una copia completa (eventos y fotos). Si el equipo está cifrado, la copia también va cifrada.
export async function descargarCopia(etiqueta = 'equipo') {
  const st = ctx.store, alm = ctx.almacen;
  const copia = st.copia();
  const nombre = `fronteras-copia-${etiqueta}-${st.dispositivo}-${hoy()}`;
  if (alm?.cifrado && alm.claveActual?.()) {
    descargar(`${nombre}-cifrada.json`, await cifrarArchivoConClave(alm.claveActual(), alm.sal(), alm.iteraciones(), JSON.stringify(copia)));
    return { cifrada: true, n: copia.n };
  }
  descargar(`${nombre}.json`, copia);
  return { cifrada: false, n: copia.n };
}

// Lee una copia (cifrada o no). pedirFrase se llama solo si la copia está cifrada.
export async function leerCopia(texto, pedirFrase) {
  let d = JSON.parse(texto);
  if (d?.formato === 'fronteras-v1-cifrado') d = JSON.parse(await descifrarArchivo(await pedirFrase(), d));
  if (!Array.isArray(d?.eventos)) throw new Error('El archivo no es una copia de Fronteras V1.');
  return d;
}

// Exportación completa en formatos abiertos: un ZIP con GeoJSON, CSV, JSON e imágenes.
// El PDF sale de la impresión del navegador (kit, acta, atlas), que no necesita bibliotecas.
export function exportacionCompleta() {
  const st = ctx.store, e = st.estado;
  const sinFirma = o => { const { creado, ...r } = o; return { ...r, creado_por: creado?.por?.codigo, creado_ts: creado?.ts }; };
  const csv = (tipo) => aCSV(Object.values(e[tipo]).map(sinFirma));
  const archivos = [
    { nombre: 'LEEME.txt', datos: [
      'Fronteras V1 · exportación completa', `Generada: ${new Date().toISOString()} · equipo ${st.dispositivo} · ${st.eventos.length} eventos`,
      '', 'eventos.json            registro completo de eventos firmados (lo único que la plataforma guarda)',
      'geojson/fronteras.geojson   marcas con geometría y capa normativa (coordenadas en el plano del mapa base)',
      'csv/*.csv               una tabla por tipo de registro (UTF-8, separada por comas)', 'csv/matriz.csv          zona × lectura con los códigos de ficha',
      'json/expediente.json    fichas, matriz, variables con su estado, hipótesis, decisiones con su cadena, fallas',
      'imagenes/               fotos de las láminas', '', 'La categoría 10 no lleva ubicación exacta. Los participantes aparecen solo por código.',
      'Si los registros llevan "ejemplo": true, son datos de EJEMPLO: no representan el territorio.',
    ].join('\n') },
    { nombre: 'eventos.json', datos: JSON.stringify({ dispositivo: st.dispositivo, eventos: st.eventos }, null, 1) },
    { nombre: 'geojson/fronteras.geojson', datos: JSON.stringify(st.exportarGeoJSON('investigador')) },
    ...['sesion', 'participante', 'consentimiento', 'lamina', 'marca', 'normativo', 'ficha', 'variable', 'accesibilidad', 'hipotesis', 'decision', 'falla', 'acta', 'valoracion', 'relacion', 'hechoT1', 'actividad', 'actor']
      .filter(t => Object.keys(e[t]).length).map(t => ({ nombre: `csv/${t}.csv`, datos: csv(t) })),
    { nombre: 'csv/matriz.csv', datos: aCSV(st.matriz().map(r => ({ zona: `${r.zona.tipo}: ${r.zona.valor}`, ...Object.fromEntries(Object.entries(r.celdas).map(([k, fs]) => [k, fs.map(f => f.id).join(' ')])) }))) },
    { nombre: 'json/expediente.json', datos: JSON.stringify({ fichas: Object.values(e.ficha), matriz: st.matriz(), variables: Object.values(e.variable).map(v => ({ ...v, estado: st.estadoVariable(v) })), hipotesis: st.hipotesisEstado(), decisiones: Object.values(e.decision).map(d => ({ ...d, cadena: st.cadena(d.id) })), fallas: Object.values(e.falla) }, null, 1) },
  ];
  for (const k of st.storage.keys()) if (k.startsWith('fv1:media:')) {
    const v = st.storage.get(k) || ''; const id = k.slice(9);
    if (v.startsWith('data:image/')) archivos.push({ nombre: `imagenes/${id}.${v.startsWith('data:image/png') ? 'png' : 'jpg'}`, datos: bytesDeDataURL(v) });
    else if (v.startsWith('data:audio/')) archivos.push({ nombre: `audio/${id}.${v.includes('mp4') ? 'm4a' : 'webm'}`, datos: bytesDeDataURL(v) });
  }
  descargar(`fronteras-exportacion-${st.dispositivo}-${hoy()}.zip`, new Blob([crearZip(archivos)], { type: 'application/zip' }), 'application/zip');
  return archivos.length;
}
