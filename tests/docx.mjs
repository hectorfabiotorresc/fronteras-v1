// Lee el texto de un .docx sin dependencias externas: abre el zip, toma word/document.xml y devuelve los párrafos.
// Sirve para comparar palabra por palabra lo que la plataforma copió de las fuentes (prompt 3).
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';

export function parrafosDocx(ruta) {
  const b = readFileSync(ruta);
  let fin = b.length - 22;
  while (fin >= 0 && b.readUInt32LE(fin) !== 0x06054b50) fin--;
  if (fin < 0) throw new Error(`${ruta} no es un archivo .docx válido`);
  const total = b.readUInt16LE(fin + 10);
  let p = b.readUInt32LE(fin + 16);
  for (let i = 0; i < total; i++) {
    const metodo = b.readUInt16LE(p + 10), comprimido = b.readUInt32LE(p + 20);
    const ln = b.readUInt16LE(p + 28), le = b.readUInt16LE(p + 30), lc = b.readUInt16LE(p + 32), local = b.readUInt32LE(p + 42);
    if (b.toString('utf8', p + 46, p + 46 + ln) === 'word/document.xml') {
      const ini = local + 30 + b.readUInt16LE(local + 26) + b.readUInt16LE(local + 28);
      const datos = b.subarray(ini, ini + comprimido);
      return parrafos((metodo === 8 ? inflateRawSync(datos) : datos).toString('utf8'));
    }
    p += 46 + ln + le + lc;
  }
  throw new Error(`${ruta} no tiene word/document.xml`);
}

const entidades = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

function parrafos(xml) {
  return xml.split('</w:p>')
    .map(p => (p.match(/<w:t(?: [^>]*)?>[^<]*<\/w:t>|<w:tab\/>/g) || []).map(t => (t === '<w:tab/>' ? '\t' : t.replace(/<[^>]+>/g, ''))).join(''))
    .map(entidades).map(s => s.trim()).filter(Boolean);
}
