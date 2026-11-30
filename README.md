# Fronteras V1 — plataforma del Prototipo-Fronteras

Mesa de trabajo donde la norma y la vida se ponen lado a lado. Doctorado en Diseño y Creación, Universidad de Caldas.

> **Todos los registros cargados son de EJEMPLO.** No representan el territorio, sus límites, veredas ni cifras. Los tres mapas de la tesis se muestran como **dato por verificar**. El **mapa base real** viene de OpenStreetMap y **no es oficial**.
>
> **Ninguna prueba con personas sin el aval del comité de ética.**

**Página para probarla:** https://hectorfabiotorresc.github.io/fronteras-v1/

**Repositorio:** https://github.com/hectorfabiotorresc/fronteras-v1 (público desde el 2026-11-30).

## Abrir
```bash
python3 -m http.server 8765
```
Abrir `http://localhost:8765`. No abre con doble clic sobre `index.html`: necesita un servidor (o una dirección HTTPS). Al entrar se elige un rol. Después del primer uso funciona sin conexión.

Antes de ir a campo, en **Datos → Seguridad**: active el cifrado y pida que el navegador no borre los datos. Use Chrome o Edge.

## Probar
```bash
node tests/run.mjs
```
Son 63 pruebas. La que compara las 50 preguntas con la fuente necesita `../01.Metodo/Categorias_Cartografia.docx`; si no está, se marca como omitida.

```bash
node tests/contraste.mjs
```
Imprime la tabla de contraste de color.

```bash
node tests/exportar-ejemplos.mjs
```
Regenera las tres sesiones de EJEMPLO en JSON.

## Estructura
| Archivo | Qué contiene |
|---|---|
| `js/fuentes.js` | Listas cerradas copiadas de la tesis: 10 categorías y 50 preguntas, 25 submapas, 9 momentos, 8 hipótesis, roles, familias de códigos, capas del giga-mapa, mapas de la tesis, umbrales y metas |
| `js/store.js` | Núcleo sin pantalla: registro de eventos, reglas, permisos por rol, retiro, respaldo verificado, fusión entre equipos, cálculos (matriz, triangulación, variables, indicadores, validez, asimetría, cruces) y salidas |
| `js/almacen.js`, `js/cifrado.js` | Almacén del equipo en IndexedDB, con cifrado AES-GCM y bloqueo por clave |
| `js/copias.js`, `js/zip.js` | Copia para otro equipo y exportación completa en ZIP |
| `js/ejemplo.js` | Tres sesiones de EJEMPLO, una por dimensión de cartografía |
| `js/taller.js` | Flujo de la sesión en los 9 momentos |
| `js/vistas.js` | Tablero, mesa de capas, mapas de la tesis, capa normativa, matriz, variables, fronteras, accesibilidad, línea de tiempo, submapas, hitos, giga-mapa, componentes |
| `js/analisis.js` | Marco lógico vivo, trazabilidad, entrevistas, actores, libro de códigos y cruces, cuaderno, juicio de expertos, historia, huella, institucional, atlas, datos y kit de mesa |
| `mapas/` | Los tres mapas de la tesis, para usarlos sin conexión |
| `mapas/base/` | Mapa base real de la región (OpenStreetMap, no oficial): agua, ríos, vías y lugares, sin límites |
| `mapas/oficiales/` | Límites descargados del IGAC (municipios) y del DANE (veredas de referencia), con su procedencia |
| `herramientas/` | Conversión de las descargas a las capas del mapa base y de límites |
| `js/geo.js` | Geometría de archivos oficiales y plano de trabajo con coordenadas reales |
| `tipos/modelo.ts` | Tipos del modelo de datos |
| `tests/` | Pruebas, contraste, lector de .docx y exportación de ejemplos |

## Documentos
| Documento | Prompt |
|---|---|
| `docs/00-contradicciones.md` | 1 |
| `docs/01-metodo-a-requisitos.md` | 2 y 16 |
| `docs/02-modelo-de-datos.md` | 3 y 16 |
| `docs/03-arquitectura.md` y `docs/decisiones/` | 4 y 19 |
| `docs/04-etica-y-datos.md` | 5 |
| `docs/05-diseno.md` | 6 y 25 |
| `docs/06-capa-normativa.md` | 7 |
| `docs/07-accesibilidad.md` | 10 |
| `docs/08-validez.md` | 12 |
| `docs/09-kit-de-mesa.md` | 13 |
| `docs/10-auditoria.md` | 15 |
| `docs/11-estado-V1.md` | 15 |
| `docs/12-roles.md` | 17 |
| `docs/13-mapas.md` | 20 |
| `docs/14-visualizaciones.md` | 23 |
| `docs/15-fuentes-de-mapas.md` | Fuentes de mapas y mapa base real |
| `docs/guia-del-facilitador.md` | 15 |
| `docs/BITACORA.md` | Lo hecho, lo decidido y lo pendiente |

Empiece por `docs/11-estado-V1.md`: dice qué está hecho, qué depende del equipo y qué queda para V2.
