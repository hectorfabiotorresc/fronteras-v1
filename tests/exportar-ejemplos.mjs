// Exporta las tres sesiones ficticias de js/ejemplo.js, completas y rotuladas EJEMPLO (prompt 3).
// Ejecutar:  node tests/exportar-ejemplos.mjs   → docs/ejemplos/tres-sesiones-EJEMPLO.json
import { writeFileSync, mkdirSync } from 'node:fs';
import { crearStore, memoriaStorage } from '../js/store.js';
import { cargarEjemplo } from '../js/ejemplo.js';

const s = crearStore(memoriaStorage());
const { sesiones } = cargarEjemplo(s);
const e = s.estado;
const de = (tipo, f) => Object.values(e[tipo]).filter(f);

const salida = {
  aviso: 'EJEMPLO. Datos ficticios para mostrar el modelo de datos. No representan el territorio, ni sus límites, ni sus veredas, ni cifras reales (CLAUDE.md, regla 6).',
  generado: 'node tests/exportar-ejemplos.mjs',
  compartido: {
    normativo: Object.values(e.normativo),
    hipotesis: Object.values(e.hipotesis),
  },
  sesiones: sesiones.map(id => {
    const ses = e.sesion[id];
    const fichas = de('ficha', f => f.sesion === id);
    return {
      sesion: ses,
      participantes: de('participante', p => (p.sesiones || []).includes(id)),
      consentimientos: de('consentimiento', c => c.sesion === id),
      laminas: de('lamina', l => l.sesion === id),
      marcas: de('marca', m => m.sesion === id),
      fichas,
      matriz: s.matriz({ localidad: ses.localidad }).map(r => ({ zona: r.zona, celdas: Object.fromEntries(Object.entries(r.celdas).map(([k, fs]) => [k, fs.filter(f => f.sesion === id).map(f => f.id)]).filter(([, v]) => v.length)) })).filter(r => Object.keys(r.celdas).length),
      variables: de('variable', v => v.sesionOrigen === id).map(v => ({ ...v, estadoCalculado: s.estadoVariable(v) })),
      accesibilidad: de('accesibilidad', a => a.sesion === id),
      fallas: de('falla', f => f.sesion === id),
      aportesInstrumento: de('aporteInstrumento', a => a.sesion === id),
      decisiones: de('decision', d => d.sesion === id).map(d => ({ ...d, cadena: s.cadena(d.id) })),
      hechosT1: de('hechoT1', h => h.sesion === id),
      acta: de('acta', a => a.sesion === id)[0] || null,
      valoracion: de('valoracion', v => v.sesion === id)[0] || null,
      eventos: s.eventos.filter(ev => ev.sesion === id || ev.objId === id).length,
    };
  }),
};

const destino = new URL('../docs/ejemplos/', import.meta.url);
mkdirSync(destino, { recursive: true });
writeFileSync(new URL('tres-sesiones-EJEMPLO.json', destino), JSON.stringify(salida, null, 2) + '\n');
// Una muestra de cada salida de V1, con los datos de EJEMPLO (prompt 14).
const muestras = {
  'salida-lectura-institucional-EJEMPLO.json': s.exportarInstitucional(),
  'salida-datos-abiertos-EJEMPLO.json': s.exportarAbiertos(),
  'salida-atlas-san-diego-EJEMPLO.json': s.exportarAtlas('SD'),
  'salida-expediente-EJEMPLO.json': s.exportarExpediente('investigador'),
  'salida-traspaso-V2-EJEMPLO.json': s.exportarV2(),
  'salida-mapa-EJEMPLO.geojson': s.exportarGeoJSON('investigador'),
  'salida-indice-asimetria-EJEMPLO.json': { aviso: salida.aviso, formula: 'docs/07-accesibilidad.md', indice: s.asimetria() },
};
for (const [nombre, datos] of Object.entries(muestras)) writeFileSync(new URL(nombre, destino), JSON.stringify({ EJEMPLO: salida.aviso, ...datos }, null, 2).replace(/"generado": "[^"]*"/g, '"generado": "(fecha de la exportación)"') + '\n');
console.log(`${Object.keys(muestras).length} muestras de salidas en docs/ejemplos/`);
console.log(salida.sesiones.map(x => `${x.sesion.id}: ${x.marcas.length} marcas, ${x.fichas.length} fichas, ${x.variables.length} variables, acta ${x.acta ? 'sí' : 'no'}, ${x.sesion.estado}`).join('\n'));
