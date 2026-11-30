// Contraste de color según WCAG 2.x (luminancia relativa). Lee los colores de css/estilos.css: nada se copia a mano.
// Ejecutar:  node tests/contraste.mjs   → imprime la tabla que va en docs/05-diseno.md
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../css/estilos.css', import.meta.url), 'utf8');
const hex6 = h => (h.length === 4 ? '#' + [...h.slice(1)].map(c => c + c).join('') : h).toLowerCase();
const leer = bloque => Object.fromEntries([...bloque.matchAll(/--([a-z0-9-]+):\s*(#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?)\b/g)].map(m => [m[1], hex6(m[2])]));
const raiz = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')));
const alto = (css.match(/body\.alto-contraste\s*\{[^}]*\}/) || [''])[0];
export const tokens = leer(raiz);
export const tokensAlto = { ...tokens, ...leer(alto) };

const lin = c => { const v = c / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = hex => { const n = parseInt(hex.slice(1), 16); return 0.2126 * lin(n >> 16) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255); };
export function contraste(a, b) { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }

// Pares que la interfaz usa de verdad: [texto, fondo, mínimo, dónde]. 4,5 : 1 es el nivel AA para texto; 3 : 1 para gráficos.
export const PARES = [
  ['tinta', 'papel', 7, 'texto principal'], ['tinta', 'papel-3', 7, 'texto en tarjetas'], ['tinta-2', 'papel', 4.5, 'texto secundario'],
  ['tinta-3', 'papel-3', 4.5, 'texto de apoyo en tarjetas'], ['tinta-3', 'papel', 4.5, 'texto de apoyo sobre el fondo'], ['tinta-3', 'papel-2', 4.5, 'texto de apoyo sobre fondo gris'],
  ['norma', 'papel-3', 4.5, 'voz de la norma'], ['vivida', 'papel-3', 4.5, 'voz vivida'], ['norma', 'norma-f', 4.5, 'norma sobre su fondo'], ['vivida', 'vivida-f', 4.5, 'vivida sobre su fondo'],
  ['ok', 'ok-f', 4.5, 'aviso correcto'], ['alerta', 'alerta-f', 4.5, 'alerta'], ['ejemplo', 'ejemplo-f', 4.5, 'sello EJEMPLO'], ['verificar', 'verificar-f', 4.5, 'DATO POR VERIFICAR'],
  ['g1', 'papel-3', 4.5, 'grupo 1'], ['g2', 'papel-3', 4.5, 'grupo 2'], ['g3', 'papel-3', 4.5, 'grupo 3'], ['g4', 'papel-3', 4.5, 'grupo 4'],
  ['d-funcional', 'papel-3', 4.5, 'dimensión funcional'], ['d-simbolica', 'papel-3', 4.5, 'dimensión simbólica'], ['d-politica', 'papel-3', 4.5, 'dimensión política'],
  ...['facilitador', 'relator', 'investigador', 'director', 'participante', 'comite', 'funcionario', 'experto', 'publico'].map(r => [`r-${r}`, 'papel-3', 4.5, `rol ${r}`]),
  ['papel-3', 'tinta', 7, 'botón principal'], ['rejilla', 'papel-3', 4.5, 'rótulos de la cuadrícula del mapa'],
];
export function revisar(t = tokens) {
  return PARES.map(([a, b, min, uso]) => ({ uso, texto: a, fondo: b, min, falta: !t[a] || !t[b], valor: t[a] && t[b] ? contraste(t[a], t[b]) : null })).map(r => ({ ...r, cumple: !r.falta && r.valor >= r.min }));
}
if (process.argv[1]?.endsWith('contraste.mjs')) {
  for (const [nombre, t] of [['Modo normal', tokens], ['Alto contraste', tokensAlto]]) {
    console.log(`\n**${nombre}**\n\n| Uso | Texto | Fondo | Contraste | Mínimo | ¿Cumple? |\n|---|---|---|---|---|---|`);
    for (const r of revisar(t)) console.log(`| ${r.uso} | \`--${r.texto}\` ${t[r.texto] || '—'} | \`--${r.fondo}\` ${t[r.fondo] || '—'} | ${r.falta ? 'falta el token' : r.valor.toFixed(2).replace('.', ',') + ' : 1'} | ${String(r.min).replace('.', ',')} : 1 | ${r.cumple ? 'sí' : '**no**'} |`);
  }
}
