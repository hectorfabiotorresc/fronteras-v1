// Cifrado en el dispositivo (prompt 4; docs/decisiones/0004-cifrado-en-el-dispositivo.md).
// Solo Web Crypto del navegador: sin bibliotecas ni servicios externos. Funciona igual en node (pruebas).
// Clave: PBKDF2 con HMAC-SHA-256 y 600 000 iteraciones (OWASP, Password Storage Cheat Sheet, verificado el 2026-11-30).
// Datos: AES-GCM de 256 bits con un IV aleatorio de 96 bits en cada cifrado, nunca repetido con la misma clave (MDN, AesGcmParams).

export const ITERACIONES = 600000;
const sutil = () => globalThis.crypto.subtle;
const azar = n => globalThis.crypto.getRandomValues(new Uint8Array(n));
const enc = new TextEncoder(), dec = new TextDecoder();

export const aB64 = bytes => { let s = ''; const b = new Uint8Array(bytes); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
export const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

export function nuevaSal() { return aB64(azar(16)); }

export async function derivarClave(frase, salB64, iteraciones = ITERACIONES) {
  if (typeof frase !== 'string' || frase.length < 8) throw new Error('La clave debe tener al menos 8 caracteres.');
  const base = await sutil().importKey('raw', enc.encode(frase), 'PBKDF2', false, ['deriveKey']);
  return sutil().deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: deB64(salB64), iterations: iteraciones }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function cifrar(clave, texto) {
  const iv = azar(12);
  const datos = await sutil().encrypt({ name: 'AES-GCM', iv }, clave, enc.encode(texto));
  return { iv: aB64(iv), datos: aB64(datos) };
}

export async function descifrar(clave, { iv, datos }) {
  const claro = await sutil().decrypt({ name: 'AES-GCM', iv: deB64(iv) }, clave, deB64(datos));
  return dec.decode(claro);
}

// Valor de control: si se descifra, la clave es la correcta. No revela nada de los datos.
export const CONTROL = 'fronteras-v1:clave-correcta';
export async function crearControl(clave) { return cifrar(clave, CONTROL); }
export async function claveCorrecta(clave, control) { try { return (await descifrar(clave, control)) === CONTROL; } catch { return false; } }

// Archivo cifrado para llevar una copia a otro equipo del proyecto. Se abre con la misma clave.
export async function cifrarArchivo(frase, texto) {
  const sal = nuevaSal(); const clave = await derivarClave(frase, sal);
  return { formato: 'fronteras-v1-cifrado', version: 1, kdf: { nombre: 'PBKDF2-SHA-256', iteraciones: ITERACIONES, sal }, ...(await cifrar(clave, texto)) };
}
export async function descifrarArchivo(frase, archivo) {
  if (archivo?.formato !== 'fronteras-v1-cifrado') throw new Error('El archivo no es una copia cifrada de Fronteras V1.');
  const clave = await derivarClave(frase, archivo.kdf.sal, archivo.kdf.iteraciones);
  try { return await descifrar(clave, archivo); } catch { throw new Error('La clave no abre esta copia.'); }
}

// Copia cifrada con la clave ya abierta en este equipo: lleva la sal, así otro equipo la abre con la misma frase.
export async function cifrarArchivoConClave(clave, sal, iteraciones, texto) {
  return { formato: 'fronteras-v1-cifrado', version: 1, kdf: { nombre: 'PBKDF2-SHA-256', iteraciones, sal }, ...(await cifrar(clave, texto)) };
}
