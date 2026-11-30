// Pruebas automáticas del núcleo. Ejecutar:  node tests/run.mjs
import { crearStore, memoriaStorage, ErrorRegla, reducir, cvr, icvi, posicionEn, umbralCVR, umbralICVI, validezItem, TIPOS, relojControl, huella, sistema } from '../js/store.js';
import { derivarClave, nuevaSal, cifrar, descifrar, cifrarArchivo, descifrarArchivo, crearControl, claveCorrecta } from '../js/cifrado.js';
import { crearZip, crc32 } from '../js/zip.js';
import { cajaDe, trazosDe, transformacion } from '../js/geo.js';
import { parrafosDocx } from './docx.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cargarEjemplo } from '../js/ejemplo.js';
import { CATEGORIAS, itemsExpertos, MAPAS_TESIS, CAPAS_GIGA } from '../js/fuentes.js';
import { revisar, tokens, tokensAlto } from './contraste.mjs';

let ok = 0, fallas = 0, omitidas = 0;
const prueba = (nombre, f) => { try { f(); ok++; console.log('  ✔', nombre); } catch (e) { fallas++; console.log('  ✘', nombre, '\n     ', e.message); } };
const pruebaA = async (nombre, f) => { try { await f(); ok++; console.log('  ✔', nombre); } catch (e) { fallas++; console.log('  ✘', nombre, '\n     ', e.message); } };
const igual = (a, b, m = '') => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${m} esperado ${JSON.stringify(b)}, obtenido ${JSON.stringify(a)}`); };
const verdad = (c, m) => { if (!c) throw new Error(m); };
const lanza = (f, m) => { try { f(); } catch (e) { if (e instanceof ErrorRegla) return; throw e; } throw new Error(m || 'debía rechazarse'); };
const nuevo = () => { const st = memoriaStorage(); const s = crearStore(st); cargarEjemplo(s); return s; };
const A = { actor: { codigo: 'EQ-REL-1', rol: 'relator' } };
const INV = { actor: { codigo: 'EQ-INV', rol: 'investigador' } };

console.log('\nInstrumento');
prueba('10 categorías y 50 preguntas; 5 núcleo; la 10 es sensible', () => {
  igual(CATEGORIAS.length, 10); igual(CATEGORIAS.flatMap(c => c.preguntas).length, 50);
  igual(CATEGORIAS.filter(c => c.nucleo).map(c => c.n), [1, 2, 3, 4, 8]); verdad(CATEGORIAS[9].sensible, 'cat 10 sensible');
});

console.log('\nÉtica y consentimiento (prompt 5)');
prueba('No se puede abrir una sesión sin consentimiento registrado', () => {
  const s = nuevo();
  const ses = s.registrar('sesion', { localidad: 'SA', lugar: 'X', fecha: '2026-12-01', tipo: 'A', estado: 'preparacion', momento: 1, ensayo: true }, A);
  lanza(() => s.cambiar('sesion', ses.id, { estado: 'abierta' }, A));
  lanza(() => s.cambiar('sesion', ses.id, { momento: 3 }, A), 'no debe pasar al dibujo sin abrir');
  s.registrar('consentimiento', { sesion: ses.id, forma: 'verbal', textoLeido: true, participantes: [] }, A);
  s.cambiar('sesion', ses.id, { estado: 'abierta', momento: 3 }, A);
});
prueba('Participantes por código, nunca por nombre', () => {
  const s = nuevo(); lanza(() => s.registrar('participante', { localidad: 'SD', nombre: 'Alguien' }, A));
});
prueba('Tras el retiro no queda ningún aporte en datos, respaldos ni exportaciones', () => {
  const s = nuevo();
  const cod = 'P-SD-001';
  s.respaldar('antes-del-retiro');
  verdad(JSON.stringify(s.eventos).includes(cod), 'el código debía aparecer antes');
  s.retirarParticipante(cod, INV);
  const re = new RegExp(`(^|[^A-Z])${cod}(?![0-9])`, 'g');
  const huella = o => (JSON.stringify(o).match(re) || []).length;
  // solo puede quedar la constancia del retiro
  const eventosConCodigo = s.eventos.filter(e => huella(e) > 0);
  igual(eventosConCodigo.length, 1, 'constancias'); igual(eventosConCodigo[0].op, 'retiro');
  for (const k of s.respaldos()) igual(huella(JSON.parse(s.storage.get(k))), 0, `respaldo ${k}`);
  igual(huella(s.exportarInstitucional()), 0, 'exportación institucional');
  igual(huella(s.exportarAtlas('SD')), 0, 'atlas');
  igual(huella(s.exportarGeoJSON()), 0, 'geojson');
  verdad(!s.estado.marca['SD-S01-S02-G1-M01'], 'la marca de aportante único debía borrarse');
});
prueba('Ninguna marca de la categoría 10 aparece en la exportación institucional', () => {
  const s = nuevo();
  const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'NO');
  lanza(() => s.registrar('marca', { sesion: ses.id, submapa: 'S10', categoria: 10, grupo: 'G1', relato: 'x', visibilidad: 'publico' }, A), 'cat 10 cerrada');
  s.cambiar('sesion', ses.id, { c10Abierta: true }, A);
  lanza(() => s.registrar('marca', { sesion: ses.id, submapa: 'S10', categoria: 10, grupo: 'G1', relato: 'x', visibilidad: 'publico', geometria: { tipo: 'punto', puntos: [[1, 1]] } }, A), 'sin coordenada exacta');
  const m = s.registrar('marca', { sesion: ses.id, submapa: 'S10', categoria: 10, grupo: 'G1', relato: 'Zona que se evita', visibilidad: 'publico', geometria: { tipo: 'difusa', celda: 'C3' } }, A);
  const exp = JSON.stringify(s.exportarInstitucional());
  verdad(!exp.includes(m.id), 'la marca de categoría 10 se filtró');
  verdad(!JSON.stringify(s.exportarGeoJSON('funcionario')).includes(m.id), 'geojson');
});

console.log('\nCapa normativa (prompt 7)');
prueba('No se puede guardar un elemento normativo sin fuente completa', () => {
  const s = nuevo();
  lanza(() => s.registrar('normativo', { submapa: 'N2', documento: 'Doc', autoridad: '', fecha: '2000', articulo: '1', archivo: 'a' }, A));
  lanza(() => s.registrar('normativo', { submapa: 'N2', documento: 'Doc', autoridad: 'X', fecha: '2000', articulo: '1' }, A));
});

console.log('\nTaller y contraste (prompts 8 y 9)');
prueba('Dos fronteras de dos grupos se conservan sin fusión', () => {
  const s = nuevo();
  const fr = Object.values(s.estado.marca).filter(m => m.tipoMarca === 'frontera');
  igual(fr.length, 2); verdad(fr[0].grupo !== fr[1].grupo, 'grupos distintos');
});
prueba('Toda marca tiene autoría grupal y evidencia', () => {
  const s = nuevo(); const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'NO');
  lanza(() => s.registrar('marca', { sesion: ses.id, submapa: 'S08', categoria: 8, grupo: '', relato: 'x', visibilidad: 'grupo' }, A));
  lanza(() => s.registrar('marca', { sesion: ses.id, submapa: 'S08', categoria: 8, grupo: 'G1', relato: '', visibilidad: 'grupo' }, A));
});
prueba('Ninguna variable existe sin al menos una ficha', () => {
  const s = nuevo(); lanza(() => s.registrar('variable', { nombreComunitario: 'x', fichas: [] }, A));
});
prueba('El nombre comunitario de una variable no se sobrescribe', () => {
  const s = nuevo(); lanza(() => s.cambiar('variable', 'VAR-01', { nombreComunitario: 'otro' }, A));
  s.cambiar('variable', 'VAR-01', { codigoInvestigador: 'acceso' }, A);
  igual(s.estado.variable['VAR-01'].nombreComunitario, '[EJEMPLO] El camino que sí usamos');
});
prueba('Un quiebre «sin lectura» genera una falla para la hipótesis 2', () => {
  const s = nuevo(); verdad(Object.values(s.estado.falla).some(f => f.tipoFalla === 'sin lectura' && f.hipotesis === 2), 'falla');
});
prueba('Desde una celda de la matriz se llega a ficha, marca, lámina y sesión', () => {
  const s = nuevo(); const fila = s.matriz().find(f => f.celdas.tension);
  const ficha = fila.celdas.tension[0]; const marca = s.estado.marca[ficha.marcas[0]];
  verdad(marca && s.estado.lamina[`${marca.sesion}-${marca.submapa}-${marca.grupo}`] && s.estado.sesion[marca.sesion], 'cadena');
});
prueba('El estado de una variable se calcula desde la evidencia', () => {
  const s = nuevo();
  igual(s.estadoVariable(s.estado.variable['VAR-01']).estado, 'triangulada');
  igual(s.estadoVariable(s.estado.variable['VAR-02']).estado, 'triangulada');
});

console.log('\nRoles y visibilidad (prompt 17)');
prueba('Cada rol solo ve hasta su nivel de visibilidad', () => {
  const s = nuevo();
  const grupo = Object.values(s.estado.marca).find(m => m.visibilidad === 'grupo');
  const comunidad = Object.values(s.estado.marca).find(m => m.visibilidad === 'comunidad');
  verdad(s.puedeVer('relator', 'marca', grupo), 'equipo ve todo');
  verdad(!s.puedeVer('participante', 'marca', grupo) && s.puedeVer('participante', 'marca', comunidad), 'participante');
  verdad(!s.puedeVer('funcionario', 'marca', comunidad), 'funcionario solo público');
  verdad(!s.puedeVer('funcionario', 'entrevista', s.estado.entrevista['EP-SD-001']), 'entrevistas');
  verdad(s.puedeVer('director', 'entrevista', s.estado.entrevista['EP-SD-001']), 'director');
});

console.log('\nEventos y trazabilidad (prompts 11 y 18)');
prueba('Ningún cambio de datos ocurre sin evento y se reconstruye cualquier fecha', () => {
  const s = nuevo();
  igual(JSON.stringify(reducir(s.eventos)), JSON.stringify(s.estado));
  const corte = s.eventos[40].ts;
  const pasado = s.estadoEn(corte);
  verdad(Object.keys(pasado.marca).length < Object.keys(s.estado.marca).length, 'estado pasado');
});
prueba('El tablero cuenta los 12 indicadores de la planeación, con IM-10 en dos', () => {
  const s = nuevo(); const ids = s.indicadores().map(i => i.id);
  igual(ids, ['IM-01', 'IM-02', 'IM-03', 'IM-04', 'IM-05', 'IM-06', 'IM-07', 'IM-08', 'IM-09', 'IM-10a', 'IM-10b', 'IM-11', 'IM-12']);
  const ind = Object.fromEntries(s.indicadores().map(i => [i.id, i]));
  igual([ind['IM-10a'].num, ind['IM-10a'].den], [3, 3], 'IM-10a sesiones');
  igual([ind['IM-10b'].num, ind['IM-10b'].den], [2, 2], 'IM-10b entrevistas');
  igual(ind['IM-07'].den, Object.keys(s.estado.ficha).length);
  igual([ind['IM-04'].num, ind['IM-04'].den], [0, itemsExpertos().length], 'sin calificaciones ningún ítem supera el umbral');
  verdad(ind['IM-04'].meta.startsWith('100 %') && ind['IM-12'].meta.startsWith('100 %'), 'metas fijadas');
  verdad(s.indicadores().every(i => Array.isArray(i.registros)), 'cada cifra lleva sus registros');
});
prueba('IM-05 se calcula solo: submapas de la sesión con kit generado', () => {
  const s = nuevo(); const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'SD');
  const im05 = () => s.indicadores().find(i => i.id === 'IM-05');
  igual(im05().num, 0);
  s.registrar('kit', { sesion: ses.id }, A);
  igual(im05().num, s.submapasSesion(ses).length);
  lanza(() => s.registrar('kit', { sesion: 'NO-EXISTE' }, A));
});
prueba('La posición se declara en cada sesión y puede cambiar (IM-11)', () => {
  const s = nuevo(); const im11 = () => s.indicadores().find(i => i.id === 'IM-11').num;
  igual(im11(), 2, 'SD y BE tienen las tres posiciones; NO no');
  const p = Object.values(s.estado.participante).find(x => x.localidad === 'NO');
  const antes = p.sesiones[0];
  const ses = s.registrar('sesion', { ejemplo: true, localidad: 'NO', lugar: 'X', fecha: '2026-12-01', tipo: 'B', estado: 'preparacion', momento: 2 }, A);
  s.asistir(p.id, ses.id, 'no_definida', A);
  igual(posicionEn(s.estado.participante[p.id], antes), 'favorable', 'la sesión anterior conserva su posición');
  igual(posicionEn(s.estado.participante[p.id], ses.id), 'no_definida');
  igual(im11(), 3);
  lanza(() => s.asistir(p.id, ses.id, 'critica', A), 'no se registra dos veces en la misma sesión');
});
prueba('IM-12 sale del cronograma: cerrada en su mes cuenta, tarde no', () => {
  const s = nuevo(); const im12 = () => s.indicadores().find(i => i.id === 'IM-12');
  lanza(() => s.registrar('actividad', { nombre: 'x', mesPrevisto: 'octubre' }, INV));
  const a1 = s.registrar('actividad', { nombre: 'Reunir el expediente (EJEMPLO)', mesPrevisto: '2026-10' }, INV);
  const a2 = s.registrar('actividad', { nombre: 'Piloto (EJEMPLO)', mesPrevisto: '2026-10' }, INV);
  s.cambiar('actividad', a1.id, { fechaCierre: '2026-10-20' }, INV);
  s.cambiar('actividad', a2.id, { fechaCierre: '2026-11-02' }, INV);
  igual([im12().num, im12().den], [1, 2]);
});
prueba('La valoración institucional corta exige entidad y si reconoce el quiebre (RF-44)', () => {
  const s = nuevo(); const f = s.lista('ficha', 'funcionario')[0];
  lanza(() => s.registrar('lecturaInst', { ficha: f.id, entidad: 'Entidad (EJEMPLO)', reconoce: 'tal vez' }, INV));
  lanza(() => s.registrar('lecturaInst', { ficha: f.id, entidad: '', reconoce: 'si' }, INV));
  s.registrar('lecturaInst', { ficha: f.id, entidad: 'Entidad (EJEMPLO)', reconoce: 'en_parte', aplicabilidad: '', comentario: '' }, INV);
  igual(s.validacionInstrumentos().instituciones.registros.length, 1);
});
prueba('Escala de comprensibilidad: tres niveles por parte; el desacuerdo no se promedia', () => {
  const s = nuevo(); const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'BE');
  lanza(() => s.registrar('valoracion', { sesion: ses.id, partes: { preguntas: ['más o menos'] } }, A), 'nivel fuera de la escala');
  lanza(() => s.registrar('valoracion', { sesion: ses.id, partes: { otra: ['a medias'] } }, A), 'parte desconocida');
  s.registrar('valoracion', { sesion: ses.id, partes: { mapas: ['no se entendió', 'se entendió'] } }, A);
  const mapas = s.validacionInstrumentos().comunidad.porParte.find(p => p.id === 'mapas');
  igual(mapas.sinAcuerdo, 2, 'el ejemplo y esta sesión quedan sin acuerdo');
  igual(mapas.niveles['no se entendió'], 0, 'no se reparte entre niveles');
  igual(mapas.niveles['se entendió'], 1, 'solo cuenta la sesión C, donde el grupo estuvo de acuerdo');
});
prueba('El mapa de actores no guarda personas sin descripción ni localidad (RF-42)', () => {
  const s = nuevo();
  lanza(() => s.registrar('actor', { tipo: 'Organización (EJEMPLO)', descripcion: '', localidad: 'SD' }, INV));
  s.registrar('actor', { tipo: 'Organización (EJEMPLO)', descripcion: 'Junta (EJEMPLO)', localidad: 'SD', posicionesEsperadas: ['critica'] }, INV);
});
prueba('Respaldo y restauración reproducen exactamente el registro de eventos', () => {
  const s = nuevo(); const k = s.respaldar('t'); const copia = JSON.stringify(s.eventos);
  s.registrar('falla', { sesion: 'SD-S01', tipoFalla: 'x', que: 'y' }, A);
  s.restaurar(k, INV); igual(JSON.stringify(s.eventos.slice(0, -1)), copia);
  igual(s.eventos.at(-1).op, 'restaurar', 'la restauración deja constancia');
});
prueba('Un perfil no se cierra con una sola posición registrada', () => {
  const s = nuevo(); const g = s.saturacion()[0]; igual(g.posiciones, ['critica']); igual(g.puedeCerrar, false);
});

console.log('\nValidez de contenido (fórmulas de docs/08-validez.md)');
prueba('CVR e I-CVI coinciden con el cálculo a mano', () => {
  igual(cvr(8, 10), 0.6); igual(cvr(5, 10), 0); igual(icvi(9, 10), 0.9);
});


console.log('\nUmbrales de validez de contenido (fijados el 2026-11-30, docs/08-validez.md)');
prueba('CVR mínimo según el número de expertos: binomial exacta, una cola, α = 0,05', () => {
  igual(umbralCVR(4), null, 'con 4 expertos ningún ítem alcanza');
  igual(Object.fromEntries([5, 6, 7, 8, 9, 10, 11, 12].map(n => [n, umbralCVR(n).neMin])), { 5: 5, 6: 6, 7: 7, 8: 7, 9: 8, 10: 9, 11: 9, 12: 10 }, 'esenciales mínimos');
  igual(Number(umbralCVR(9).cvrMin.toFixed(3)), 0.778); igual(umbralCVR(10).cvrMin, 0.8); igual(umbralCVR(8).cvrMin, 0.75);
});
prueba('I-CVI mínimo: 1,00 con 3 a 5 expertos, 0,78 con 6 o más; un ítem cumple las dos condiciones', () => {
  igual([umbralICVI(2), umbralICVI(3), umbralICVI(5), umbralICVI(6)], [null, 1, 1, 0.78]);
  const ev = (nE, nR, N) => Array.from({ length: N }, (_, i) => ({ esencial: i < nE ? 'esencial' : 'útil pero no esencial', relevancia: i < nR ? 4 : 2 }));
  igual(validezItem(ev(8, 7, 9)).estado, 'supera', '8 esenciales y 7 relevantes de 9 (7 de 9 = 0,78)');
  igual(validezItem(ev(7, 9, 9)).estado, 'no supera', 'con 7 esenciales de 9 el CVR no alcanza');
  igual(validezItem(ev(9, 6, 9)).estado, 'no supera', 'con 6 relevantes de 9 el I-CVI no alcanza');
  igual(validezItem(ev(4, 4, 4)).estado, 'panel insuficiente');
  igual(validezItem(ev(9, 9, 10), { umbralCVR: '0,9', umbralICVI: '0,9' }).estado, 'no supera', 'si el investigador escribe otro umbral, manda el suyo');
});
prueba('Un ítem ajustado conserva su historia de versiones y se vuelve a evaluar', () => {
  const s = nuevo();
  for (let i = 1; i <= 6; i++) s.registrar('evaluacion', { id: `EV-X${i}-C1-P1`, experto: `X${i}`, item: 'C1-P1', esencial: i <= 2 ? 'esencial' : 'no necesario', relevancia: 2, comentario: i === 1 ? '[EJEMPLO] Pregunta doble.' : '' }, { actor: { codigo: `X${i}`, rol: 'experto' } });
  let it = s.validezContenido().items.find(x => x.id === 'C1-P1');
  igual([it.estado, it.comentarios.length], ['no supera', 1]);
  lanza(() => s.ajustarItem('C1-P1', it.texto, 'igual', INV), 'no se ajusta con el mismo texto');
  s.ajustarItem('C1-P1', '[EJEMPLO] Versión corregida.', 'Comentario de los expertos', INV);
  const v = s.versionesItem('C1-P1');
  igual(v.map(x => x.n), [0, 1]); igual(v[0].texto, CATEGORIAS[0].preguntas[0], 'la versión 0 es el texto de la fuente');
  it = s.validezContenido().items.find(x => x.id === 'C1-P1');
  igual([it.version, it.n, it.estado], [1, 0, 'sin evaluar'], 'las calificaciones de la versión anterior no cuentan');
  igual(s.textoVigente('C1-P1'), '[EJEMPLO] Versión corregida.');
});

console.log('\nModelo de datos (prompt 3, criterios de aceptación)');
const CC = fileURLToPath(new URL('../../01.Metodo/Categorias_Cartografia.docx', import.meta.url));
if (existsSync(CC)) prueba('Las 50 preguntas coinciden palabra por palabra con la fuente (Categorias_Cartografia.docx)', () => {
  const ps = new Set(parrafosDocx(CC));
  const faltan = CATEGORIAS.flatMap(c => c.preguntas.map((q, i) => [`C${c.n}-P${i + 1}`, q])).filter(([, q]) => !ps.has(q)).map(([id]) => id);
  igual(faltan, [], 'preguntas distintas de la fuente:');
  igual(CATEGORIAS.filter(c => ![...ps].some(p => p.includes(c.nombre))).map(c => c.n), [], 'nombres de categoría distintos:');
});
else { omitidas++; console.log('  – omitida: no está ../01.Metodo/Categorias_Cartografia.docx para comparar las 50 preguntas'); }
prueba('Dos grupos en desacuerdo sobre la misma zona: se conservan las dos lecturas', () => {
  const s = nuevo();
  const fila = s.matriz().find(r => s.zonaClave(r.zona) === 'celda:G5');
  igual(Object.keys(fila.celdas).sort(), ['correspondencia', 'tension'], 'la celda G5 del ejemplo');
  igual(Object.values(fila.celdas).flat().flatMap(f => f.marcas.map(m => s.estado.marca[m].grupo)).sort(), ['G1', 'G2']);
  const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'BE');
  const z = { tipo: 'lugar', valor: 'La quebrada (EJEMPLO)' };
  const fs = ['G1', 'G2'].map((g, i) => { const m = s.registrar('marca', { sesion: ses.id, submapa: 'S04', categoria: 4, grupo: g, relato: `[EJEMPLO] Versión de ${g}`, zona: z, visibilidad: 'publico' }, A);
    return s.registrar('ficha', { sesion: ses.id, marcas: [m.id], lectura: i ? 'tension' : 'apropiacion', zona: z }, A); });
  const f2 = s.matriz().find(r => s.zonaClave(r.zona) === s.zonaClave(z));
  igual(Object.values(f2.celdas).flat().map(f => f.id).sort(), fs.map(f => f.id).sort(), 'ninguna ficha se fusiona ni se pierde');
});
prueba('Desde cualquier decisión de diseño se reconstruye hallazgo, evidencia, decisión y cambio', () => {
  const s = nuevo(); const decs = Object.values(s.estado.decision);
  verdad(decs.length > 0, 'el ejemplo trae decisiones');
  for (const d of decs) {
    const c = s.cadena(d.id);
    verdad(c.completa, `${d.id} incompleta`);
    const f = c.evidencia.find(e => e.tipo === 'ficha');
    verdad(f && f.marcas.length && f.marcas.every(m => s.estado.lamina[m.lamina] && s.estado.sesion[m.sesion]), 'ficha → marca → lámina → sesión');
  }
  igual(s.cadena('NO-EXISTE'), null);
});
prueba('Una marca puede no tener coordenadas: punto, línea, área, trazo libre, zona difusa o relato sin lugar', () => {
  const s = nuevo(); const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'SD');
  for (const g of [{ tipo: 'punto', puntos: [[1, 1]] }, { tipo: 'linea', puntos: [[1, 1], [2, 2]] }, { tipo: 'area', puntos: [[1, 1], [2, 2], [1, 2]] }, { tipo: 'trazo', puntos: [[1, 1], [2, 3]] }, { tipo: 'difusa' }, null])
    s.registrar('marca', { sesion: ses.id, submapa: 'S01', categoria: 1, grupo: 'G1', relato: '[EJEMPLO] relato', geometria: g, visibilidad: 'grupo' }, A);
});
prueba('Tripleta dimensión, categoría y lectura: en fichas, segmentos y variables; la marca la recibe de su ficha', () => {
  const s = nuevo(); const e = s.estado;
  for (const t of ['ficha', 'segmento', 'variable']) for (const o of Object.values(e[t])) {
    const dim = o.dimension || o.dimensiones?.[0], catg = o.categoria ?? o.categorias?.[0];
    verdad(dim && catg != null && o.lectura, `${t} ${o.id} sin tripleta`);
  }
  for (const m of Object.values(e.marca)) verdad(m.dimension && m.categoria, `marca ${m.id} sin dimensión o categoría`);
  const citadas = new Set(Object.values(e.ficha).flatMap(f => f.marcas || []));
  verdad([...citadas].every(id => e.marca[id]), 'toda marca citada existe y toma la lectura de su ficha');
});
prueba('Toda relación del giga-mapa va a una de las seis capas de ML §4.2', () => {
  const s = nuevo(); const o = { nombre: 'A (EJEMPLO)', tipo: 'lugar', municipio: 'X' }, d = { nombre: 'B (EJEMPLO)', tipo: 'lugar', municipio: 'Y' };
  lanza(() => s.registrar('relacion', { origen: o, destino: d, tipoRel: 'flujo', etiqueta: 'x', capa: 'Otra capa' }, A));
  s.registrar('relacion', { origen: o, destino: d, tipoRel: 'flujo', etiqueta: 'x', capa: 'Hídrica-ambiental' }, A);
});
console.log('\nFlujo completo del taller (prompt 8)');
prueba('Una sesión de M1 a M9, con el equipo cerrado y reabierto después de cada momento: nada se pierde', () => {
  const st = memoriaStorage(); let s = crearStore(st); cargarEjemplo(s);
  const FAC = { actor: { codigo: 'EQ-FAC-1', rol: 'facilitador' } };
  const reabrir = () => { const n = s.eventos.length, h = huella(JSON.stringify(s.estado)); s = crearStore(st); igual(s.eventos.length, n, 'eventos tras reabrir'); igual(huella(JSON.stringify(s.estado)), h, 'estado tras reabrir'); };
  // M1 preparación
  const ses = s.registrar('sesion', { localidad: 'SA', lugar: 'Casa comunal (EJEMPLO)', fecha: '2026-12-05', tipo: 'A', piloto: true, roles: { facilitador: 'EQ-FAC-1', relator: 'EQ-REL-1' }, categorias: [1, 2], c10Abierta: false, estado: 'preparacion', momento: 1, grupos: ['G1', 'G2'] }, FAC);
  s.registrar('kit', { sesion: ses.id }, A); reabrir();
  s.cambiar('config', 'general', { avalEtico: 'Acta 000 (EJEMPLO)', avalHasta: '2099-12-31' }, INV); // sin aval vigente la sesión no abre
  // M2 presentación y consentimiento
  const ps = ['favorable', 'critica', 'no_definida'].map(pos => s.registrar('participante', { localidad: 'SA', sesiones: [ses.id], asistencias: { [ses.id]: { posicion: pos } } }, { ...FAC, sesion: ses.id }));
  s.registrar('consentimiento', { sesion: ses.id, forma: 'verbal', textoLeido: true, participantes: ps.map(p => p.id), grabacion: false }, FAC);
  s.cambiar('sesion', ses.id, { estado: 'abierta', momento: 3 }, FAC); reabrir();
  // M3 dibujo
  const m1 = s.registrar('marca', { sesion: ses.id, submapa: 'S01', categoria: 1, pregunta: 1, grupo: 'G1', tipoMarca: 'linea', relato: '[EJEMPLO] ruta real', zona: { tipo: 'celda', valor: 'C3' }, geometria: null, visibilidad: 'comunidad', aportantes: [ps[0].id], dimension: 'vivida' }, { ...A, sesion: ses.id });
  const m2 = s.registrar('marca', { sesion: ses.id, submapa: 'S01', categoria: 1, pregunta: 1, grupo: 'G2', tipoMarca: 'relato', relato: '[EJEMPLO] otra versión', zona: { tipo: 'celda', valor: 'C3' }, geometria: null, visibilidad: 'comunidad', aportantes: [ps[1].id], dimension: 'vivida' }, { ...A, sesion: ses.id });
  s.registrar('lamina', { sesion: ses.id, submapa: 'S01', grupo: 'G1', foto: null }, A); reabrir();
  // M4 superposición · M5 fichas
  s.cambiar('sesion', ses.id, { momento: 5 }, FAC);
  const f1 = s.registrar('ficha', { sesion: ses.id, fecha: '2026-12-05', lugar: 'Casa comunal (EJEMPLO)', actores: 'G1', normativo: 'N4-001', marcas: [m1.id], vivido: 'Ruta real', lectura: 'tension', descripcion: '[EJEMPLO] d', intensidad: 'alta', alcance: 'localizado', decisionDiseno: '[EJEMPLO] dd', version: 'V2', zona: { tipo: 'celda', valor: 'C3' }, categorias: [1], dimensiones: ['vivida'] }, A);
  s.registrar('ficha', { sesion: ses.id, fecha: '2026-12-05', lugar: 'Casa comunal (EJEMPLO)', actores: 'G2', normativo: 'N4-001', marcas: [m2.id], vivido: 'Otra versión', lectura: 'correspondencia', descripcion: '[EJEMPLO] d2', intensidad: 'media', alcance: 'localizado', decisionDiseno: '', version: 'V2', zona: { tipo: 'celda', valor: 'C3' }, categorias: [1], dimensiones: ['vivida'] }, A); reabrir();
  // M6 variables · M7 decisiones y fallas
  s.registrar('variable', { nombreComunitario: '[EJEMPLO] el camino de verdad', comoReconocer: '[EJEMPLO] x', lectura: 'tension', fichas: [f1.id], sesionOrigen: ses.id, codigoInvestigador: '', dimension: 'vivida', categoria: 1, linaje: [] }, A);
  s.registrar('falla', { sesion: ses.id, tipoFalla: 'registro del piloto', que: '[EJEMPLO] pregunta ambigua', hipotesis: 4 }, A);
  s.registrar('decision', { sesion: ses.id, hallazgo: '[EJEMPLO] h', evidencia: [f1.id, m1.id], decision: '[EJEMPLO] d', cambio: '[EJEMPLO] c', version: 'V2', hipotesis: 7 }, A); reabrir();
  // M8 devolución · M9 acta, valoración y cierre con respaldo
  s.registrar('acta', { sesion: ses.id, acuerdos: '[EJEMPLO] a', desacuerdos: '[EJEMPLO] G1 y G2 leen distinto C3', cambiosInstrumento: '', fechaDevolucion: '2026-12-20', leida: true }, A);
  s.registrar('valoracion', { sesion: ses.id, partes: { preguntas: ['a medias'] }, forma: 'oral y visual' }, FAC);
  s.cambiar('sesion', ses.id, { estado: 'cerrada', momento: 9 }, FAC); s.respaldar(ses.id, true); reabrir();
  igual(s.estado.sesion[ses.id].estado, 'cerrada');
  verdad(s.indicadores().find(i => i.id === 'IM-06').registros.includes(ses.id), 'el piloto cerrado con fallas cuenta en IM-06');
  igual(Object.keys(s.matriz().find(r => s.zonaClave(r.zona) === 'celda:C3').celdas).sort(), ['correspondencia', 'tension'], 'el desacuerdo sigue en la matriz');
  verdad(s.cadena(Object.values(s.estado.decision).find(d => d.sesion === ses.id).id).completa, 'cadena completa');
});

console.log('\nSalidas de V1 (prompt 14)');
prueba('Ninguna salida filtra lo que no debe: categoría 10, «solo el grupo», participantes, entrevistas o codificación', () => {
  const s = nuevo(); const e = s.estado;
  const sesC10 = Object.values(e.sesion).find(x => x.localidad === 'NO'); s.cambiar('sesion', sesC10.id, { c10Abierta: true }, A);
  const m10 = s.registrar('marca', { sesion: sesC10.id, submapa: 'S10', categoria: 10, grupo: 'G1', tipoMarca: 'difusa', relato: '[EJEMPLO] lugar donde no se pasa de noche', geometria: { tipo: 'difusa' }, visibilidad: 'publico' }, A);
  s.registrar('ficha', { sesion: sesC10.id, marcas: [m10.id], lectura: 'tension', zona: { tipo: 'lugar', valor: 'Zona X (EJEMPLO)' }, categorias: [10], visibilidad: 'publico' }, A);
  const grupoSolo = Object.values(e.marca).filter(m => m.visibilidad === 'grupo').map(m => m.id);
  const participantes = Object.keys(e.participante);
  const salidas = { institucional: s.exportarInstitucional(), abiertos: s.exportarAbiertos(), atlasNO: s.exportarAtlas('NO'), expedienteFuncionario: s.exportarExpediente('funcionario') };
  for (const [nombre, out] of Object.entries(salidas)) {
    const txt = JSON.stringify(out);
    verdad(!txt.includes(m10.id), `${nombre}: aparece la categoría 10`);
    if (nombre !== 'atlasNO') verdad(!grupoSolo.some(id => txt.includes(`"${id}"`)), `${nombre}: aparece una marca «solo el grupo»`);
    if (nombre !== 'atlasNO') verdad(!participantes.some(p => txt.includes(`"${p}"`)), `${nombre}: aparece un código de participante`);
    verdad(!txt.includes('codigoInvestigador'), `${nombre}: aparece la codificación del investigador`);
    verdad(!Object.keys(e.entrevista).some(id => txt.includes(id)), `${nombre}: aparece una entrevista`);
  }
  const v2 = s.exportarV2();
  igual(Object.keys(v2).filter(k => !['tipo', 'generado', 'cadenas'].includes(k)), ['capasVividas', 'fichasYMatriz', 'variablesEmergentes', 'estadoHipotesis', 'bitacoraFallas', 'indiceDeAsimetria'], 'el traspaso sigue la tabla de PL §13');
  verdad(s.exportarExpediente().decisiones.every(d => d.cadena), 'el expediente lleva la cadena de cada decisión');
});

console.log('\nÉtica: categoría 10 y consentimiento tardío (prompt 5)');
prueba('Categoría 10: un relato con nombre propio no se guarda sin revisión; nunca con ubicación exacta', () => {
  const s = nuevo(); const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'NO'); s.cambiar('sesion', ses.id, { c10Abierta: true }, A);
  const base = { sesion: ses.id, submapa: 'S10', categoria: 10, grupo: 'G1', tipoMarca: 'difusa', visibilidad: 'grupo', geometria: { tipo: 'difusa' } };
  lanza(() => s.registrar('marca', { ...base, relato: 'Allá mandaba Fulano Detal (EJEMPLO)' }, A), 'aceptó un posible nombre de persona');
  s.registrar('marca', { ...base, relato: 'Por el Alto Bonito no se pasa de noche (EJEMPLO)', revisionNombres: 'sin nombres de personas' }, A);
  s.registrar('marca', { ...base, relato: '[EJEMPLO] por esa loma no se pasa de noche' }, A);
  lanza(() => s.registrar('marca', { ...base, relato: '[EJEMPLO] punto exacto', geometria: { tipo: 'punto', puntos: [[1, 1]] } }, A), 'aceptó ubicación exacta');
});
prueba('Sin aval ético registrado, una sesión que no es de EJEMPLO ni de ensayo queda señalada', () => {
  const s = nuevo();
  const ses = s.registrar('sesion', { localidad: 'SA', lugar: 'X', fecha: '2026-12-01', tipo: 'A', estado: 'preparacion', momento: 1 }, A);
  const avisa = () => s.alertas().some(a => a.tipo === 'ética' && a.id === ses.id);
  verdad(avisa(), 'falta la alerta'); verdad(!s.alertas().some(a => a.tipo === 'ética' && a.id === 'SD-S01'), 'las sesiones de EJEMPLO no avisan');
  s.cambiar('sesion', ses.id, { ensayo: true }, A); verdad(!avisa(), 'un ensayo no avisa');
  s.cambiar('sesion', ses.id, { ensayo: false }, A); s.cambiar('config', 'general', { avalEtico: 'Acta 000 (EJEMPLO)' }, INV); verdad(!avisa(), 'con aval no avisa');
});
prueba('Quien llega después del consentimiento queda señalado hasta tener el suyo', () => {
  const s = nuevo(); const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'SD');
  const p = s.registrar('participante', { localidad: 'SD', sesiones: [ses.id], asistencias: { [ses.id]: { posicion: 'no_declaro' } } }, A);
  verdad(s.alertas().some(a => a.tipo === 'ética' && a.id === p.id), 'falta la alerta');
  s.registrar('consentimiento', { sesion: ses.id, forma: 'verbal', textoLeido: true, participantes: [p.id], grabacion: false, tardio: true }, A);
  verdad(!s.alertas().some(a => a.tipo === 'ética' && a.id === p.id), 'la alerta sigue');
});

console.log('\nMapas de la tesis, análisis y sistema visual (prompts 20 a 25)');
prueba('Mapas de la tesis: por defecto solo el equipo; el archivo existe; van rotulados y la proposición lleva aviso', () => {
  const s = nuevo();
  igual(MAPAS_TESIS.length, 3);
  for (const m of MAPAS_TESIS) verdad(existsSync(fileURLToPath(new URL(`../${m.archivo}`, import.meta.url))), `falta ${m.archivo}`);
  verdad(MAPAS_TESIS.find(m => m.propuesta)?.aviso.includes('no la recomienda ni la descarta'), 'aviso de neutralidad');
  igual([s.mapasVisibles('investigador').length, s.mapasVisibles('relator').length, s.mapasVisibles('participante').length, s.mapasVisibles('funcionario').length, s.mapasVisibles('experto').length], [3, 3, 0, 0, 0]);
  lanza(() => s.cambiar('config', 'general', { mapasTesis: { general: 'comunidad' } }, A), 'el relator no decide quién ve los mapas');
  s.cambiar('config', 'general', { mapasTesis: { general: 'comunidad' } }, INV);
  igual([s.mapasVisibles('participante').map(m => m.id), s.mapasVisibles('funcionario').length], [['general'], 0]);
});
prueba('Libro de códigos, cierre de perfiles y cruces', () => {
  const s = nuevo();
  lanza(() => s.registrar('codigo', { codigo: 'madrugar', familia: 'lectura', definicion: 'x' }, INV), 'código sin ejemplo ni criterios');
  lanza(() => s.registrar('codigo', { codigo: 'madrugar', familia: 'no-existe', definicion: 'x', ejemplo: 'y', incluye: 'a', excluye: 'b' }, INV), 'familia desconocida');
  const c = s.registrar('codigo', { codigo: '[EJEMPLO] madrugar para alcanzar', familia: 'lectura', definicion: '[EJEMPLO] d', ejemplo: '[EJEMPLO] e', incluye: '[EJEMPLO] i', excluye: '[EJEMPLO] x' }, INV);
  s.cambiar('codigo', c.id, { tema: '[EJEMPLO] tiempo' }, INV);
  igual(s.eventos.filter(e => e.objId === c.id).length, 2, 'cada cambio del libro deja evento');
  const g = s.saturacion()[0];
  igual(g.puedeCerrar, false); lanza(() => s.cerrarPerfil(g.perfil, g.localidad, INV), 'cerró un perfil con una sola posición');
  s.registrar('entrevista', { tipoEntrevista: 'EP', localidad: g.localidad, perfil: g.perfil, posicion: 'favorable', consentimiento: { forma: 'verbal' } }, INV);
  s.cerrarPerfil(g.perfil, g.localidad, INV); verdad(s.saturacion().find(x => x.perfil === g.perfil).cerrado, 'perfil cerrado');
  const x = s.cruce('localidad', 'lectura');
  igual(x.celdas.NO.tension.length + x.celdas.NO.correspondencia.length, 2, 'cruce localidad por lectura');
  igual(Object.values(s.cruce('categoria', 'generacion').celdas).flatMap(o => Object.values(o)).flat().length > 0, true);
  igual(s.comparacionLocalidades().map(l => l.sesiones.length), [1, 1, 1, 0]);
  igual(CAPAS_GIGA.length, 6);
});
prueba('Índice de asimetría: razón de medianas, declarado y medido por separado, vacío si falta un destino', () => {
  const s = nuevo(); const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'SD');
  const de = (srv, ep, grupo = 'G1', ori = 'declarado') => s.asimetria().find(x => x.localidad === 'SD' && x.servicio === srv && x.epoca === ep && x.origenDato === ori && x.grupo === grupo);
  igual(de('Salud', 'seca').asimetriaTiempo, 5, 'ejemplo a mano de docs/07: 200 / 40');
  igual(de('Salud', 'seca').asimetriaCosto, 5, '50 000 / 10 000');
  igual(de('Salud', 'lluvias').asimetriaTiempo, null, 'sin Norcasia en lluvias no hay índice');
  verdad(de('Salud', 'seca').ejemplo, 'la fila dice que es de EJEMPLO');
  const acc = (min, destino, grupo, ori = 'declarado') => s.registrar('accesibilidad', { sesion: ses.id, localidad: 'SD', servicio: 'Salud', destino, minutos: min, costo: 50000, medio: 'Moto', frecuencia: 1, epoca: 'seca', origenDato: ori, grupo }, A);
  acc(160, 'Cabecera de Samaná', 'G2'); acc(50, 'Norcasia', 'G2');
  igual(de('Salud', 'seca').asimetriaTiempo, 5, 'lo que dijo G2 no cambia el índice de G1: los grupos no se funden');
  igual(de('Salud', 'seca', 'G2').asimetriaTiempo, 3.2, 'G2 tiene su propio índice: 160 / 50');
  acc(260, 'Cabecera de Samaná', 'G1');
  igual(de('Salud', 'seca').asimetriaTiempo, 5.75, 'dentro de un mismo grupo: mediana de 200 y 260 = 230; 230 / 40');
  acc(180, 'Cabecera de Samaná', 'G1', 'medido');
  igual(de('Salud', 'seca', 'G1', 'medido').asimetriaTiempo, null, 'lo medido no se mezcla con lo declarado');
});
prueba('Contraste de color: todos los pares de la interfaz cumplen, en modo normal y en alto contraste', () => {
  for (const [modo, t] of [['normal', tokens], ['alto contraste', tokensAlto]]) igual(revisar(t).filter(r => !r.cumple).map(r => `${modo}: ${r.uso}`), []);
});

console.log('\nUsuarios, roles y permisos (prompt 17)');
prueba('Los nueve roles: qué puede escribir cada uno, y qué ve', () => {
  const s = nuevo(); const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'SD');
  const marca = { sesion: ses.id, submapa: 'S01', categoria: 1, grupo: 'G1', relato: '[EJEMPLO] prueba de rol', visibilidad: 'grupo' };
  const escribeMarca = { facilitador: true, relator: true, investigador: true, director: false, participante: false, comite: false, funcionario: false, experto: false, publico: false };
  for (const [rol, ok] of Object.entries(escribeMarca)) { const c = { actor: { codigo: `T-${rol}`, rol } }; if (ok) s.registrar('marca', marca, c); else lanza(() => s.registrar('marca', marca, c), `${rol} no debía registrar marcas`); }
  lanza(() => s.registrar('evaluacion', { id: 'EV-X-C1-P1', experto: 'X', item: 'C1-P1', esencial: 'esencial' }, INV), 'el investigador no califica por los expertos');
  s.registrar('evaluacion', { id: 'EV-EXP-01-C1-P1', experto: 'EXP-01', item: 'C1-P1', esencial: 'esencial' }, { actor: { codigo: 'EXP-01', rol: 'experto' } });
  lanza(() => s.registrar('entrevista', { tipoEntrevista: 'EP', localidad: 'SD' }, A), 'las entrevistas las registra el investigador');
  const P1 = { actor: { codigo: 'P-SD-001', rol: 'participante' } }, P2 = { actor: { codigo: 'P-SD-002', rol: 'participante' } };
  const com = s.registrar('comentario', { sobre: ses.id, texto: '[EJEMPLO] comentario' }, P1);
  lanza(() => s.cambiar('comentario', com.id, { texto: 'otro texto' }, P2), 'un externo no reescribe el aporte de otro');
  s.cambiar('comentario', com.id, { texto: '[EJEMPLO] corregido por su autor' }, P1);
  igual(s.lista('marca', 'experto').length, 0, 'el experto solo ve evaluaciones');
  verdad(s.lista('marca', 'funcionario').every(m => m.visibilidad === 'publico'), 'el funcionario solo ve lo público');
  verdad(s.lista('marca', 'participante').every(m => m.visibilidad !== 'grupo'), 'el participante no ve lo «solo del grupo»');
  verdad(s.lista('entrevista', 'director').length > 0 && s.lista('entrevista', 'relator').length === 0 && s.lista('entrevista', 'comite').length === 0, 'entrevistas solo investigador y director');
  lanza(() => s.retirarParticipante('P-SD-001', A), 'el relator no retira a nadie');
  lanza(() => s.retirarParticipante('P-SD-001', P2), 'nadie retira a otra persona');
});
prueba('Una persona retira un solo aporte: si era la única, la marca se borra; si no, solo sale su código', () => {
  const s = nuevo();
  const varias = Object.values(s.estado.marca).find(m => (m.aportantes || []).length > 1), sola = Object.values(s.estado.marca).find(m => (m.aportantes || []).length === 1);
  const cod = varias.aportantes[0];
  igual(s.retirarAporte(varias.id, cod, { actor: { codigo: cod, rol: 'participante' } }), 'código quitado');
  verdad(s.estado.marca[varias.id] && !s.estado.marca[varias.id].aportantes.includes(cod), 'la marca sigue sin su código');
  verdad(!s.eventos.some(e => e.objId === varias.id && JSON.stringify(e).includes(`"${cod}"`)), 'su código no queda en la historia de la marca');
  const c2 = sola.aportantes[0];
  lanza(() => s.retirarAporte(sola.id, c2, { actor: { codigo: 'P-OTRO', rol: 'participante' } }), 'nadie retira el aporte de otro');
  igual(s.retirarAporte(sola.id, c2, { actor: { codigo: c2, rol: 'participante' } }), 'borrada');
  verdad(!s.estado.marca[sola.id] && !Object.values(s.estado.ficha).some(f => (f.marcas || []).includes(sola.id)), 'la marca se borró y ninguna ficha la cita');
});

prueba('Todo registro guarda quién lo escribió, cuándo y en qué sesión; cada evento está firmado', () => {
  const s = nuevo();
  for (const t of TIPOS) for (const o of Object.values(s.estado[t])) {
    verdad(o.creado?.por?.codigo && o.creado?.ts, `${t} ${o.id} sin autor o fecha`);
    if (o.sesion) igual(o.creado.sesion, o.sesion, `${t} ${o.id}`);
  }
  verdad(s.eventos.every(e => e.actor?.codigo && e.ts), 'evento sin firma');
});


console.log('\nArquitectura: almacén, cifrado, copias y sincronización (prompt 4)');
await pruebaA('Cifrado: AES-GCM con clave de PBKDF2; IV distinto en cada cifrado; otra clave no abre', async () => {
  const sal = nuevaSal(); const k = await derivarClave('clave-de-prueba-1', sal);
  const a = await cifrar(k, 'registro de campo'), b = await cifrar(k, 'registro de campo');
  verdad(a.iv !== b.iv && a.datos !== b.datos, 'el IV se repitió');
  igual(await descifrar(k, a), 'registro de campo');
  const otra = await derivarClave('otra-clave-de-prueba', sal);
  verdad(await claveCorrecta(k, await crearControl(k)) && !(await claveCorrecta(otra, await crearControl(k))), 'control de clave');
  let fallo = false; try { await descifrar(otra, a); } catch { fallo = true; } verdad(fallo, 'otra clave descifró');
  const arch = await cifrarArchivo('clave-de-prueba-1', '{"x":1}'); igual(await descifrarArchivo('clave-de-prueba-1', arch), '{"x":1}');
  let f2 = false; try { await descifrarArchivo('equivocada-123', arch); } catch { f2 = true; } verdad(f2, 'copia abierta con clave equivocada');
  let f3 = false; try { await derivarClave('corta', sal); } catch { f3 = true; } verdad(f3, 'clave de menos de 8 caracteres');
});
const equipoDesde = (eventos) => { const st = memoriaStorage(); st.set('fv1:eventos', JSON.stringify(eventos)); return crearStore(st); };
prueba('Dos equipos trabajan un día sin red, se juntan y no se pierde ningún registro', () => {
  const base = nuevo();
  const A1 = equipoDesde(base.eventos), B1 = equipoDesde(base.eventos);
  verdad(A1.dispositivo !== B1.dispositivo, 'cada equipo tiene su identificador');
  const sSD = Object.values(A1.estado.sesion).find(x => x.localidad === 'SD'), sBE = Object.values(B1.estado.sesion).find(x => x.localidad === 'BE');
  let t = Date.parse('2026-12-01T08:00:00Z'); const tic = () => { t += 60000; relojControl.fijo = new Date(t).toISOString(); };
  for (let i = 0; i < 20; i++) { tic(); A1.registrar('marca', { sesion: sSD.id, submapa: 'S01', categoria: 1, grupo: 'G1', relato: `[EJEMPLO] equipo A ${i}`, visibilidad: 'grupo' }, A); }
  for (let i = 0; i < 15; i++) { tic(); B1.registrar('marca', { sesion: sBE.id, submapa: 'S04', categoria: 4, grupo: 'G2', relato: `[EJEMPLO] equipo B ${i}`, visibilidad: 'grupo' }, A); }
  const v = Object.values(A1.estado.variable)[0];
  tic(); A1.cambiar('variable', v.id, { comoReconocer: '[EJEMPLO] versión del equipo A' }, A);
  tic(); B1.cambiar('variable', v.id, { comoReconocer: '[EJEMPLO] versión del equipo B' }, A);
  relojControl.fijo = null;
  const antesA = A1.eventos.length, soloB = B1.eventos.length - base.eventos.length;
  const r = A1.fusionar(B1.copia());
  igual(r.nuevos, soloB, 'entran todos los eventos de B');
  igual(A1.eventos.length, antesA + soloB + 1, 'ninguno se pierde (más la constancia de la fusión)');
  igual(Object.values(A1.estado.marca).filter(m => m.relato?.startsWith("[EJEMPLO] equipo ")).length, 35);
  verdad(r.conflictos.some(c => c.objId === v.id && c.clase === 'cambio simultáneo'), 'el cambio simultáneo queda como conflicto');
  verdad(A1.eventos.some(e => e.despues?.comoReconocer === '[EJEMPLO] versión del equipo A') && A1.eventos.some(e => e.despues?.comoReconocer === '[EJEMPLO] versión del equipo B'), 'las dos versiones se conservan');
  igual(A1.fusionar(B1.copia()).nuevos, 0, 'juntar dos veces no duplica');
  const B2 = equipoDesde(B1.eventos); B2.fusionar(A1.copia());
  igual(JSON.stringify(B2.estado.marca), JSON.stringify(A1.estado.marca), 'los dos equipos quedan con lo mismo');
});
prueba('Dos equipos que crean registros distintos con el mismo código: ambos eventos quedan y se avisa', () => {
  const base = nuevo(); const A1 = equipoDesde(base.eventos), B1 = equipoDesde(base.eventos);
  relojControl.fijo = '2026-12-02T08:00:00.000Z'; const sa = A1.registrar('sesion', { localidad: 'SA', lugar: 'Lugar A (EJEMPLO)', fecha: '2026-12-02', tipo: 'A', estado: 'preparacion', momento: 1 }, A);
  relojControl.fijo = '2026-12-02T09:00:00.000Z'; const sb = B1.registrar('sesion', { localidad: 'SA', lugar: 'Lugar B (EJEMPLO)', fecha: '2026-12-03', tipo: 'B', estado: 'preparacion', momento: 1 }, A);
  relojControl.fijo = null;
  igual(sa.id, sb.id, 'mismo código en los dos equipos');
  const r = A1.fusionar(B1.copia());
  verdad(r.conflictos.some(c => c.clase === 'mismo código' && c.objId === sa.id), 'se avisa');
  igual(A1.eventos.filter(e => e.objId === sa.id && e.op === 'crear').length, 2, 'los dos eventos se conservan');
});
prueba('Un retiro de consentimiento se aplica también a lo que llega de otro equipo', () => {
  const base = nuevo(); const A1 = equipoDesde(base.eventos), B1 = equipoDesde(base.eventos);
  const p = Object.values(A1.estado.participante)[0].id;
  A1.retirarParticipante(p, INV);
  const r = A1.fusionar(B1.copia());
  verdad(!A1.estado.participante[p], 'el participante no vuelve');
  verdad(!JSON.stringify(A1.estado).includes(`"${p}"`), 'su código no queda en ningún registro');
  verdad(r.repetidos > 0);
});
prueba('Restaurar verifica la huella: una copia dañada no se restaura', () => {
  const s = nuevo(); const k = s.respaldar('prueba', true);
  const r = s.restaurar(k); verdad(r.verificado && r.n === s.eventos.length - 1 && s.eventos.at(-1).op === 'restaurar', 'restauración verificada y con constancia');
  const dañada = JSON.parse(s.storage.get(k)); dañada.eventos.pop(); s.storage.set(k, JSON.stringify(dañada));
  igual(s.verificarRespaldo(k).ok, false); lanza(() => s.restaurar(k), 'restauró una copia dañada');
  for (let i = 0; i < 15; i++) s.respaldar(`s${i}`, true);
  verdad(s.respaldos().filter(x => x.includes(':auto:')).length <= 12, 'los automáticos rotan');
});
prueba('Jornada de ocho horas con cierre forzado a mitad: cero eventos perdidos', () => {
  const st = memoriaStorage(); let s = crearStore(st); cargarEjemplo(s);
  const ses = Object.values(s.estado.sesion).find(x => x.localidad === 'SD');
  let t = Date.parse('2026-12-04T08:00:00Z'); let total = s.eventos.length;
  for (let min = 0; min < 480; min += 1) {
    if (min === 240) { s = crearStore(st); igual(s.eventos.length, total, 'tras el cierre forzado'); } // el equipo se apaga y se vuelve a abrir
    t += 60000; relojControl.fijo = new Date(t).toISOString();
    s.registrar('marca', { sesion: ses.id, submapa: 'S01', categoria: 1, grupo: min % 2 ? 'G1' : 'G2', relato: `[EJEMPLO] minuto ${min}`, visibilidad: 'grupo' }, A); total++;
  }
  relojControl.fijo = null;
  const reabierto = crearStore(st);
  igual(reabierto.eventos.length, total, 'eventos al final de la jornada');
  igual(huella(JSON.stringify(reabierto.estado)), huella(JSON.stringify(reducir(reabierto.eventos))), 'el estado se reconstruye igual');
});
prueba('Exportación ZIP: formato abierto con CRC correcto', () => {
  igual(crc32(new TextEncoder().encode('123456789')).toString(16), 'cbf43926', 'CRC-32 de referencia');
  const z = crearZip([{ nombre: 'a.txt', datos: 'hola' }]);
  igual([z[0], z[1], z[2], z[3]], [0x50, 0x4b, 0x03, 0x04], 'cabecera ZIP');
});


console.log('\nBrechas de la auditoría independiente (docs/10-auditoria.md)');
prueba('Brecha 1 · Sin EJEMPLO se puede trabajar: configuración, ocho hipótesis y familias existen', () => {
  const s = crearStore(memoriaStorage());
  igual(s.prepararBase(), 10, 'crea configuración, 8 hipótesis y familias'); igual(s.prepararBase(), 0, 'no duplica');
  s.cambiar('config', 'general', { avalEtico: 'Acta 000 (EJEMPLO)', avalHasta: '2099-12-31' }, INV);
  s.cambiar('hipotesis', 'H1', { estado: 'sostenida', nota: '[EJEMPLO]' }, INV);
  s.cambiar('config', 'general', { mapasTesis: { general: 'comunidad' }, invitaciones: [{ rol: 'experto', huella: 'x', creado: '2026-12-01' }] }, INV);
  verdad(s.criterios().campo.c_hipotesis.ok && s.criterios().campo.c_etica.ok, 'los criterios se pueden cumplir en limpio');
});
prueba('Brecha 1 · El EJEMPLO no cumple criterios ni pasa por avance real', () => {
  const s = nuevo(); const cr = s.criterios();
  verdad(!cr.cierre.k_localidades.ok && !cr.cierre.k_sesiones.ok && !cr.cierre.k_valoracion.ok && !cr.campo.c_piloto.ok, 'un criterio se cumplió con datos de EJEMPLO');
  verdad(s.indicadores().every(i => i.soloEjemplo && i.nota.startsWith('Cuenta datos de EJEMPLO')), 'los indicadores no dicen que cuentan EJEMPLO');
  s.cambiar('config', 'general', { avalEtico: 'Acta 000 (EJEMPLO)', avalHasta: '2099-12-31' }, INV);
  const real = s.registrar('sesion', { localidad: 'SA', lugar: 'X', fecha: '2026-12-01', tipo: 'A', estado: 'preparacion', momento: 1 }, A);
  const i01 = s.indicadores().find(i => i.id === 'IM-01');
  igual([i01.num, i01.soloEjemplo, s.indicadores().find(i => i.id === 'IM-10a').den], [0, false, 1], 'con una sesión real, el EJEMPLO deja de contar');
  s.cambiar('sesion', real.id, { ensayo: true }, A);
  verdad(s.indicadores()[0].soloEjemplo, 'un ensayo del equipo tampoco es avance');
});
prueba('Brecha 2 · La geometría oficial se dibuja en un plano propio, sin reproyectar, y vuelve a sus coordenadas', () => {
  const pol = { type: 'Polygon', coordinates: [[[10, 20], [14, 20], [14, 22], [10, 22], [10, 20]]] };
  igual(cajaDe([pol, { type: 'Point', coordinates: [16, 21] }]), [10, 20, 16, 22]);
  igual(trazosDe(pol), [{ tipo: 'area', puntos: [[10, 20], [14, 20], [14, 22], [10, 22]] }]);
  igual(trazosDe({ type: 'MultiLineString', coordinates: [[[0, 0], [1, 1]], [[2, 2], [3, 3]]] }).length, 2);
  const T = transformacion([10, 20, 16, 22]); const p = T.aPlano([13, 21]); const r = T.aReal(p);
  verdad(Math.abs(r[0] - 13) < 0.01 && Math.abs(r[1] - 21) < 0.01, 'ida y vuelta');
  verdad(T.aPlano([10, 22])[1] < T.aPlano([10, 20])[1], 'el norte queda arriba');
  const s = nuevo(); igual(s.planoOficial(), null, 'sin archivos oficiales no hay plano real');
  const N = { submapa: 'N2', nombre: 'Límite (EJEMPLO)', documento: 'EJEMPLO', autoridad: 'EJEMPLO', fecha: '2000-01-01', articulo: 'Art. 0', archivo: 'ejemplo.geojson', ejemplo: true };
  const n1 = s.registrar('normativo', { ...N, geoOficial: { crs: 'EJEMPLO:1', geometry: pol } }, INV);
  const n2 = s.registrar('normativo', { ...N, geoOficial: { crs: 'EJEMPLO:2', geometry: pol } }, INV);
  const pl = s.planoOficial();
  igual([pl.crs, pl.caja, pl.elementos, pl.otroSistema, pl.fijo], ['EJEMPLO:1', [10, 20, 14, 22], [n1.id], [n2.id], false], 'un solo sistema de referencia; el otro se avisa');
  s.cambiar('config', 'general', { planoOficial: { crs: pl.crs, caja: pl.caja } }, INV);
  s.registrar('normativo', { ...N, geoOficial: { crs: 'EJEMPLO:1', geometry: { type: 'Point', coordinates: [99, 99] } } }, INV);
  igual([s.planoOficial().fijo, s.planoOficial().caja], [true, [10, 20, 14, 22]], 'el encuadre fijado no cambia al cargar más archivos');
  verdad(s.exportarGeoJSON().features.some(f => f.properties.origen === 'archivo oficial' && f.geometry.coordinates[0][0][0] === 10), 'sale intacta en el GeoJSON');
});
prueba('Brecha 3 · Fuera del equipo nadie ve participantes, posiciones ni consentimientos; relaciones y recuerdos siguen la visibilidad', () => {
  const s = nuevo(); const e = s.estado;
  for (const rol of ['participante', 'comite', 'funcionario', 'publico', 'experto']) for (const t of ['participante', 'consentimiento', 'valoracion', 'config', 'kit', 'nota', 'perfil', 'actor'])
    igual(s.lista(t, rol).length, 0, `${rol} ve ${t}`);
  verdad(s.lista('participante', 'relator').length > 0 && s.lista('acta', 'participante').length > 0 && s.lista('acta', 'funcionario').length === 0, 'acta: comunidad sí, institución no');
  const deComunidad = Object.values(e.relacion).find(r => r.marca && e.marca[r.marca]?.visibilidad === 'comunidad');
  verdad(deComunidad && !s.puedeVer('funcionario', 'relacion', deComunidad) && s.puedeVer('participante', 'relacion', deComunidad) && s.puedeVer('relator', 'relacion', deComunidad), 'la relación hereda la visibilidad de su marca');
  igual(s.lista('hechoT1', 'funcionario').length, 0, 'un recuerdo no es público si nadie lo marcó así');
});
prueba('Brecha 7 · Aval con vigencia, acta leída y piloto: no se cumplen con cualquier texto', () => {
  const s = nuevo(); const c = () => s.criterios().campo;
  s.cambiar('config', 'general', { avalEtico: 'vencido' }, INV); verdad(!c().c_etica.ok, 'aval sin fecha');
  s.cambiar('config', 'general', { avalEtico: 'Acta 1 (EJEMPLO)', avalHasta: '2020-01-01' }, INV); verdad(!c().c_etica.ok && c().c_etica.razon.includes('venció'), 'aval vencido');
  const ses = s.registrar('sesion', { localidad: 'SA', lugar: 'X', fecha: '2026-12-01', tipo: 'A', estado: 'preparacion', momento: 1 }, A);
  s.registrar('consentimiento', { sesion: ses.id, forma: 'verbal', textoLeido: true, participantes: [] }, A);
  lanza(() => s.cambiar('sesion', ses.id, { estado: 'abierta', momento: 3 }, A), 'abrió una sesión real con el aval vencido');
  s.cambiar('config', 'general', { avalHasta: '2099-12-31' }, INV); verdad(c().c_etica.ok, 'aval vigente');
  s.cambiar('sesion', ses.id, { estado: 'abierta', momento: 3 }, A);
  s.registrar('acta', { sesion: ses.id, acuerdos: 'a', desacuerdos: 'd', cambiosInstrumento: '', fechaDevolucion: '2026-12-20', leida: false }, A);
  lanza(() => s.cambiar('sesion', ses.id, { estado: 'cerrada', momento: 9 }, A), 'cerró sin leer el acta');
  s.cambiar('config', 'general', { actaFormacion: 'x', pruebaSinConexion: 'ok' }, INV); verdad(!c().c_protocolo.ok && !c().c_offline.ok, 'texto sin fecha ni resultado');
  s.cambiar('config', 'general', { actaFormacionFecha: '2026-12-01', pruebaSinConexionFecha: '2026-12-02', pruebaSinConexionResultado: 'se perdieron eventos' }, INV); verdad(c().c_protocolo.ok && !c().c_offline.ok, 'una jornada que perdió eventos no cumple');
});
prueba('Brecha 8 · El núcleo también cuida: firma obligatoria, categoría «10» como texto, marca sin consentimiento o después del cierre', () => {
  const s = nuevo(); const cerrada = Object.values(s.estado.sesion).find(x => x.localidad === 'NO');
  lanza(() => s.registrar('falla', { sesion: cerrada.id, tipoFalla: 'x', que: 'y' }), 'registró sin firma');
  lanza(() => s.cambiar('sesion', cerrada.id, { lugar: 'otro' }), 'cambió sin firma');
  lanza(() => s.registrar('marca', { sesion: cerrada.id, submapa: 'S10', categoria: '10', grupo: 'G1', relato: '[EJEMPLO] x', visibilidad: 'publico', geometria: { tipo: 'punto', puntos: [[1, 1]] } }, A), '«10» como texto esquivó la regla');
  const m = s.registrar('marca', { sesion: cerrada.id, submapa: 'S08', categoria: '8', grupo: 'G1', relato: '[EJEMPLO] digitada del papel', visibilidad: 'grupo' }, A);
  igual([m.categoria, m.despuesDelCierre], [8, true], 'categoría numérica y sello de digitada después del cierre');
  const nueva = s.registrar('sesion', { localidad: 'SA', lugar: 'X', fecha: '2026-12-01', tipo: 'A', estado: 'preparacion', momento: 1, ensayo: true }, A);
  lanza(() => s.registrar('marca', { sesion: nueva.id, submapa: 'S01', categoria: 1, grupo: 'G1', relato: '[EJEMPLO] x', visibilidad: 'grupo' }, A), 'marca sin consentimiento');
  lanza(() => s.reiniciar(A), 'el relator borró el equipo'); lanza(() => s.reiniciar({ actor: { codigo: 'EQ-FAC-1', rol: 'facilitador' } }));
});
prueba('Brechas 4 y 10 · Dos lecturas de la misma zona dejan la variable en disputa; el retiro alcanza el relato copiado en la ficha', () => {
  const s = nuevo(); const e = s.estado;
  const v = Object.values(e.variable).find(x => x.sesionOrigen === 'NO-S01');
  igual(s.estadoVariable(v).estado, 'en disputa', 'la variable de la celda G5 del ejemplo');
  const ses = Object.values(e.sesion).find(x => x.localidad === 'SD'); const cod = Object.values(e.participante).find(p => p.localidad === 'SD').id;
  const relato = '[EJEMPLO] relato que después se retira';
  const m = s.registrar('marca', { sesion: ses.id, submapa: 'S01', categoria: 1, grupo: 'G1', relato, visibilidad: 'publico', aportantes: [cod] }, A);
  const f = s.registrar('ficha', { sesion: ses.id, marcas: [m.id], vivido: relato, lectura: 'tension', zona: { tipo: 'lugar', valor: 'X (EJEMPLO)' } }, A);
  s.respaldar('antes'); s.retirarAporte(m.id, cod, { actor: { codigo: cod, rol: 'participante' } });
  verdad(!JSON.stringify(s.eventos).includes(relato), 'el relato sigue en el registro');
  verdad(!s.estado.marca[m.id] && s.estado.ficha[f.id].vivido.startsWith('[retirado') && !s.estado.ficha[f.id].marcas.includes(m.id), 'la ficha quedó sin el relato ni la marca');
  const m2 = s.registrar('marca', { sesion: ses.id, submapa: 'S01', categoria: 1, grupo: 'G1', relato: '[EJEMPLO] segundo relato', visibilidad: 'publico', aportantes: [cod] }, A);
  s.registrar('ficha', { sesion: ses.id, marcas: [m2.id], vivido: '[EJEMPLO] segundo relato', lectura: 'omision', zona: { tipo: 'lugar', valor: 'Y (EJEMPLO)' } }, A);
  const k = s.respaldar('con-relato'); s.retirarParticipante(cod, INV);
  verdad(!JSON.stringify(s.eventos).includes('segundo relato') && !s.storage.get(k).includes('segundo relato'), 'retiro completo: ni en eventos ni en respaldos');
});


console.log('\nMapa base real (mapas/base, docs/15-fuentes-de-mapas.md)');
const BASE = fileURLToPath(new URL('../mapas/base/', import.meta.url));
if (existsSync(`${BASE}indice.json`)) prueba('El mapa base tiene procedencia, licencia y encuadre, y no trae límites administrativos', () => {
  const ind = JSON.parse(readFileSync(`${BASE}indice.json`, 'utf8'));
  verdad(ind.fuente && ind.licencia.includes('ODbL') && ind.estado.startsWith('NO OFICIAL') && ind.datosAl && ind.sistema.includes('4326'), 'falta procedencia');
  igual(ind.caja.length, 4); verdad(ind.caja[0] < ind.caja[2] && ind.caja[1] < ind.caja[3], 'encuadre');
  let total = 0;
  for (const c of ind.capas) {
    const fs = JSON.parse(readFileSync(`${BASE}${c.archivo}`, 'utf8')).features; igual(fs.length, c.elementos, c.id); total += fs.length;
    for (const f of fs) { verdad(!('admin_level' in f.properties) && !('boundary' in f.properties) && f.properties.tipo !== 'límite', `${c.id}: trae un límite administrativo`);
      const primero = (function p(x) { return typeof x[0] === 'number' ? x : p(x[0]); })(f.geometry.coordinates);
      verdad(primero[0] > -76 && primero[0] < -74 && primero[1] > 5 && primero[1] < 6.2, `${c.id}: coordenada fuera de la región`); }
  }
  verdad(total > 1000, 'muy pocos elementos');
  const s = nuevo(); igual(s.planoOficial(), null);
  s.cambiar('config', 'general', { planoOficial: { crs: ind.sistema, caja: ind.caja, base: true } }, INV);
  igual([s.planoOficial().base, s.planoOficial().fijo, s.planoOficial().caja], [true, true, ind.caja], 'el mapa base puede ser el plano de trabajo sin límites oficiales cargados');
  s.cambiar('config', 'general', { planoOficial: null }, INV); igual(s.planoOficial(), null, 'y se puede volver al plano de EJEMPLO');
});
else { omitidas++; console.log('  – omitida: no hay mapas/base/indice.json'); }
prueba('Sistemas de referencia: los que son en grados cuentan como uno; los proyectados en metros no se mezclan', () => {
  const a = sistema('urn:ogc:def:crs:OGC:1.3:CRS84');
  igual([sistema('EPSG:4326 (WGS 84), longitud y latitud en grados'), sistema(undefined), sistema('EPSG:4686'), sistema('MAGNA-SIRGAS')], [a, a, a, a]);
  verdad(sistema('EPSG:3116') !== a && sistema('MAGNA-SIRGAS / Origen-Nacional (EPSG:9377)') !== a && sistema('MAGNA-SIRGAS CTM12') !== a, 'un sistema en metros se trató como grados');
});


const OFI = fileURLToPath(new URL('../mapas/oficiales/', import.meta.url));
if (existsSync(`${OFI}indice.json`)) prueba('Los límites descargados traen autor, fecha de consulta, valor y fuente; entran sin verificar y por referencia', () => {
  const io = JSON.parse(readFileSync(`${OFI}indice.json`, 'utf8'));
  for (const c of io.conjuntos) {
    verdad(c.autoridad && c.documento && c.servicio.startsWith('https://') && /^\d{4}-\d{2}-\d{2}$/.test(c.descargado) && c.estado && c.licencia, `${c.id}: falta procedencia`);
    const fs = JSON.parse(readFileSync(`${OFI}${c.archivo}`, 'utf8')).features; igual(fs.length, c.elementos.length, c.id);
    igual(fs.map(f => f.properties.ref).sort(), c.elementos.map(e => e.ref).sort(), `${c.id}: referencias`);
    verdad(c.elementos.every(e => e.nombre && e.articulo && e.dice), `${c.id}: elemento sin datos`);
  }
  verdad(io.conjuntos.find(c => c.id === 'dane-veredas-2025').estado.startsWith('NO ES UN LÍMITE OFICIAL'), 'las veredas del DANE deben decir que no son oficiales');
  verdad(io.noDescargado.length >= 3, 'lo que no se pudo bajar queda dicho');
  const s = nuevo(); const c = io.conjuntos[0], x = c.elementos[0];
  s.cambiar('config', 'general', { planoOficial: { crs: 'EPSG:4326', caja: [-75.15, 5.3, -74.72, 5.77], base: true } }, INV);
  const n = s.registrar('normativo', { submapa: c.submapa, nombre: x.nombre, escala: c.escala, documento: c.documento, autoridad: c.autoridad, fecha: c.descargado, articulo: x.articulo, archivo: `mapas/oficiales/${c.archivo}`, dice: x.dice, verificado: false, geoOficial: { crs: c.sistema, ref: x.ref } }, INV);
  verdad(s.planoOficial().elementos.includes(n.id) && s.planoOficial().otroSistema.length === 0, 'el límite del IGAC se dibuja sobre el mismo plano que el mapa base');
  verdad(JSON.stringify(s.eventos.at(-1)).length < 3000, 'la geometría no se copia al registro de eventos');
  lanza(() => s.registrar('normativo', { submapa: 'N2', nombre: 'x', geoOficial: { ref: x.ref } }, INV), 'sin fuente completa no entra, aunque venga de un archivo oficial');
});
else { omitidas++; console.log('  – omitida: no hay mapas/oficiales/indice.json'); }

console.log(`\n${ok} pasan · ${fallas} fallan${omitidas ? ` · ${omitidas} omitidas` : ''}\n`);
process.exit(fallas ? 1 : 0);
