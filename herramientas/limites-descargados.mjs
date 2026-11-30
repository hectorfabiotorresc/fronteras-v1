// Arma mapas/oficiales/ con los límites descargados de los servicios del IGAC y del DANE, cada uno con su procedencia.
// Uso:  node herramientas/limites-descargados.mjs <carpeta con igac-municipios.geojson y dane-veredas-2025.geojson> <fecha AAAA-MM-DD>
// No cambia ninguna geometría ni ningún nombre: solo añade a cada elemento una referencia estable y escribe el índice.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const [, , origen, fecha] = process.argv;
if (!origen || !/^\d{4}-\d{2}-\d{2}$/.test(fecha || '')) { console.error('Faltan la carpeta de origen y la fecha de descarga.'); process.exit(1); }
const salida = new URL('../mapas/oficiales/', import.meta.url).pathname; mkdirSync(salida, { recursive: true });
const leer = n => JSON.parse(readFileSync(`${origen}/${n}`, 'utf8'));
const ha = v => Number(v).toLocaleString('es-CO', { maximumFractionDigits: 2 });
const titulo = s => String(s).toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());

const igac = leer('igac-municipios.geojson'); const veredas = leer('dane-veredas-2025.geojson');
const conjuntos = [
  {
    id: 'igac-municipios', titulo: 'Límites municipales (IGAC)', archivo: 'igac-municipios.geojson', submapa: 'N2', escala: 'Municipal',
    autoridad: 'Instituto Geográfico Agustín Codazzi (IGAC)', documento: 'Capa «Municipio, Distrito y Área no municipalizada» de la cartografía oficial del IGAC',
    servicio: 'https://mapas2.igac.gov.co/server/rest/services/carto/municipios/MapServer/0', consulta: "MpCodigo IN ('17662','17495')", descargado: fecha,
    sistema: 'EPSG:4326 (WGS 84)', sistemaNota: 'El servicio guarda los datos en EPSG:9377 (MAGNA-SIRGAS, origen nacional) y los entregó ya convertidos a grados. La plataforma no reproyectó nada.',
    estado: 'Fuente oficial. El propio IGAC advierte una restricción de uso, que se copia en cada elemento. Falta contrastarlo con el expediente: queda POR VERIFICAR.',
    licencia: 'El servicio no declara licencia. La Resolución IGAC 471 de 2020 pone la cartografía oficializada bajo CC BY 4.0.',
    elementos: igac.features.map(f => { const p = f.properties; f.properties = { ...p, ref: `igac-municipios:${p.MpCodigo}` };
      return { ref: `igac-municipios:${p.MpCodigo}`, nombre: `Límite municipal de ${p.MpNombre}`, articulo: p.MpNorma && p.MpNorma !== 'None' ? p.MpNorma : 'El servicio no registra la norma de creación de este municipio',
        dice: `Límite municipal de ${p.MpNombre} (código DANE ${p.MpCodigo}) según el servicio del IGAC, consultado el ${fecha}. Área que registra: ${ha(p.MpArea)} ha. Restricción que declara el IGAC: ${p.Restriccion || 'ninguna'}` }; }),
  },
  {
    id: 'dane-veredas-2025', titulo: 'Veredas: nivel de referencia del DANE (2025)', archivo: 'dane-veredas-2025.geojson', submapa: 'N2', escala: 'Veredal',
    autoridad: 'Departamento Administrativo Nacional de Estadística (DANE)', documento: 'Nivel de referencia de veredas 2025 del Marco Geoestadístico Nacional',
    servicio: 'https://geoportal.dane.gov.co/mparcgis/rest/services/NIVEL_DE_REFERENCIA_DE_VEREDAS/Serv_CapasNivelReferenciaVeredas_2025/MapServer/1', consulta: "mpio_cdpmp IN ('17662','17495')", descargado: fecha,
    sistema: 'EPSG:4326 (WGS 84)', sistemaNota: 'El servicio guarda los datos en EPSG:3857 y los entregó ya convertidos a grados. La plataforma no reproyectó nada.',
    estado: 'NO ES UN LÍMITE OFICIAL. El DANE la declara de referencia estadística y dice que delimitar veredas y corregimientos compete al municipio. No trae los corregimientos San Diego ni Berlín.',
    licencia: 'Datos abiertos del DANE: uso y transformación citando la fuente (términos y condiciones del DANE).',
    elementos: veredas.features.map(f => { const p = f.properties; const ref = `dane-veredas-2025:${p.mpio_cdpmp}-${p.vrda_ccdgo}`; f.properties = { ...p, ref };
      return { ref, nombre: `Vereda ${titulo(p.vrda_cnmbr)} (${titulo(p.mpio_cnmbr)}), referencia del DANE`, articulo: `Código de vereda ${p.vrda_ccdgo}. Fuente que declara el DANE: ${p.vrda_fntac || 'sin dato'}, ${String(p.vrda_tpfnt || '').toLowerCase() || 'sin tipo'}, ${Number(p.vrda_anfnt) ? `año ${p.vrda_anfnt}` : 'sin año'}`,
        dice: `Polígono de referencia estadística de la vereda ${titulo(p.vrda_cnmbr)}, municipio de ${titulo(p.mpio_cnmbr)}. Área que registra: ${ha(p.vrda_narea)} ha. No es un límite oficial.` }; }),
  },
];
writeFileSync(`${salida}igac-municipios.geojson`, JSON.stringify(igac)); writeFileSync(`${salida}dane-veredas-2025.geojson`, JSON.stringify(veredas));
const indice = { nota: 'Límites descargados de servicios oficiales. Cada conjunto dice quién lo hizo, cuándo se consultó y qué valor tiene. Ninguno se da por verificado: lo decide el investigador contra el expediente.', conjuntos,
  noDescargado: [
    { que: 'Límite de Samaná antes de 1999 (DANE, MGN 1993)', porque: `El servicio entrega los atributos (Samaná: 985,08 km²; Caldas: 25 municipios, sin Norcasia; norma: Decreto 1181 del 20 de octubre de 1908) pero falla al pedir la geometría (error 500 el ${fecha}).`, donde: 'https://geoportal.dane.gov.co/servicios/descarga-y-metadatos/datos-geoestadisticos/?cod=126' },
    { que: 'Corregimientos San Diego y Berlín', porque: 'Ninguna fuente pública consultada trae sus polígonos: solo puntos.', donde: 'Alcaldía de Samaná: esquema de ordenamiento territorial y acuerdos del Concejo' },
    { que: 'Parque Nacional Natural Selva de Florencia', porque: 'El registro RUNAP lo entrega en shapefile, que este equipo no puede convertir.', donde: 'https://runap.parquesnacionales.gov.co/area-protegida/135' },
  ] };
writeFileSync(`${salida}indice.json`, JSON.stringify(indice, null, 1) + '\n');
console.log(conjuntos.map(c => `${c.id}: ${c.elementos.length} elementos`).join(' · '));
