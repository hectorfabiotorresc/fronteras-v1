# Diseño de la interfaz y sistema visual

**Estado:** entregado el 2026-11-30. El investigador pidió ejecutar todos los prompts decidiendo, sin detenerse; queda sujeto a su revisión. (Prompts 6 y 25)
**Fuente:** PL Plataforma §4 (modos de pantalla y reglas de legibilidad).
**En el código:** `css/estilos.css` (los tokens son variables CSS en `:root`), `js/ui.js` (componentes).

## 1. Tres modos, activados por el rol
| Modo | Para quién | Qué cambia |
|---|---|---|
| Taller | Facilitador y relator, frente al grupo | Letra más grande, botones gruesos, una acción principal por pantalla, objetivos de 44 px o más, lecturas en frases llanas |
| Consulta | Participantes, comité, funcionarios | Solo lectura, sin términos académicos, cada cifra con sus registros |
| Análisis | Investigador, director, expertos | Tablas densas, términos del método, exportaciones |

## 2. Dos voces, un mismo plano
- **Norma:** azul pizarra (`--norma`), línea técnica recta.
- **Vivido:** óxido (`--vivida`), trazo de mano.
- Mismo grosor. Ninguna es el fondo de la otra. La norma viene apagada y se bloquea durante el dibujo.
- Las cuatro lecturas se distinguen por **forma y rótulo**, no por color: ○ coincide, △ choca, ⬚ no aparece, ◇ a nuestro modo, ? sin lectura.

## 3. Tokens
- **Superficies:** `--papel`, `--papel-2`, `--papel-3`. **Tinta:** `--tinta`, `--tinta-2`, `--tinta-3`. **Líneas:** `--linea`, `--linea-2`, `--rejilla`.
- **Grupos de dibujo:** `--g1` a `--g4`. **Dimensiones de cartografía:** `--d-funcional`, `--d-simbolica`, `--d-politica`. **Roles:** `--r-*`.
- **Estados:** `--ok`, `--alerta`, `--ejemplo`, `--verificar`, cada uno con su fondo `-f`.
- **Tipografía:** `--serif` para títulos y preguntas, `--sans` para el resto, `--mano` para lo que dijo el grupo.
- **Medidas:** `--toque` 46 px, `--radio` 6 px.

## 4. Componentes
Botón (`.btn`, `.principal`, `.chico`, `.peligro`), opción de toque (`.opcion`), tarjeta (`.tarjeta`, `.firmada`), aviso (`.aviso`, `.etico`, `.ok`), etiqueta (`.etq` con `.ejemplo`, `.verificar`, `.sugerencia`, `.emergente`, `.v2`), pestañas, pregunta grande, momentos de la sesión, mesa de capas, matriz, hoja de impresión (`.hoja`, `.hoja.pliego`). Se ven todos juntos en la vista **Componentes** (`#/componentes`), que sirve de lámina de muestra del modo del rol con que se entra.

## 5. Reglas de legibilidad y cómo quedaron
| Regla | Estado |
|---|---|
| Una sola acción principal por pantalla | Corregido: en cada momento del taller, «Guardar» es la acción principal y «Pasar a…» es secundaria |
| Marca en tres toques | El formulario recuerda el trazo, el grupo y la visibilidad de la marca anterior. Queda: relato, leer en voz alta, guardar. **Falta medirlo en el piloto** |
| Objetivos táctiles amplios | En modo taller, todo botón, enlace de menú y casilla mide 44 px o más |
| Iconos siempre con texto | El botón del menú ahora dice «Menú» |
| Ningún término académico ante la comunidad | «Quiebre» se cambió por «punto» y frases llanas en las pantallas del taller. Los términos del método quedan en modo análisis |
| Ningún dato solo por color | Lecturas por forma; grupos por rótulo; estados por texto |
| Todo número dice cuántos registros lo sostienen | `nReg` y celdas que abren sus registros; ⚠ con menos de tres |
| Lo nuevo se nota | Clase `.recien`, con alternativa sin movimiento para quien lo pide al sistema |
| El borrador no se pierde | El borrador de la marca y los tiempos del piloto se guardan en el equipo |

## 6. Revisión de contraste (WCAG 2.x)
Calculado por `node tests/contraste.mjs` desde los colores reales del CSS; la prueba «Contraste de color…» falla si algún par deja de cumplir. Mínimo de 4,5 : 1 para texto (nivel AA) y 7 : 1 para el texto principal.

Cambios que salieron de esta revisión: `--tinta-3` pasó de #686d75 a #63686f (daba 4,40 : 1 sobre fondo gris) y los rótulos de la cuadrícula del mapa pasaron de #8b9097 a `--rejilla` #5f646c.

**Modo normal**

| Uso | Texto | Fondo | Contraste | Mínimo | ¿Cumple? |
|---|---|---|---|---|---|
| texto principal | `--tinta` #14161a | `--papel` #f4f4f1 | 16,44 : 1 | 7 : 1 | sí |
| texto en tarjetas | `--tinta` #14161a | `--papel-3` #ffffff | 18,11 : 1 | 7 : 1 | sí |
| texto secundario | `--tinta-2` #3b3f46 | `--papel` #f4f4f1 | 9,60 : 1 | 4,5 : 1 | sí |
| texto de apoyo en tarjetas | `--tinta-3` #63686f | `--papel-3` #ffffff | 5,61 : 1 | 4,5 : 1 | sí |
| texto de apoyo sobre el fondo | `--tinta-3` #63686f | `--papel` #f4f4f1 | 5,10 : 1 | 4,5 : 1 | sí |
| texto de apoyo sobre fondo gris | `--tinta-3` #63686f | `--papel-2` #ecece8 | 4,74 : 1 | 4,5 : 1 | sí |
| voz de la norma | `--norma` #1f3a5c | `--papel-3` #ffffff | 11,55 : 1 | 4,5 : 1 | sí |
| voz vivida | `--vivida` #94391d | `--papel-3` #ffffff | 7,34 : 1 | 4,5 : 1 | sí |
| norma sobre su fondo | `--norma` #1f3a5c | `--norma-f` #eef1f6 | 10,20 : 1 | 4,5 : 1 | sí |
| vivida sobre su fondo | `--vivida` #94391d | `--vivida-f` #f7efeb | 6,46 : 1 | 4,5 : 1 | sí |
| aviso correcto | `--ok` #2d6a3e | `--ok-f` #eef4ef | 5,80 : 1 | 4,5 : 1 | sí |
| alerta | `--alerta` #9b3a1c | `--alerta-f` #f8efea | 6,14 : 1 | 4,5 : 1 | sí |
| sello EJEMPLO | `--ejemplo` #464b78 | `--ejemplo-f` #eeeff6 | 7,22 : 1 | 4,5 : 1 | sí |
| DATO POR VERIFICAR | `--verificar` #8e1f24 | `--verificar-f` #f8ecec | 7,67 : 1 | 4,5 : 1 | sí |
| grupo 1 | `--g1` #94391d | `--papel-3` #ffffff | 7,34 : 1 | 4,5 : 1 | sí |
| grupo 2 | `--g2` #1d6656 | `--papel-3` #ffffff | 6,80 : 1 | 4,5 : 1 | sí |
| grupo 3 | `--g3` #5a3d8a | `--papel-3` #ffffff | 8,50 : 1 | 4,5 : 1 | sí |
| grupo 4 | `--g4` #7a5230 | `--papel-3` #ffffff | 6,82 : 1 | 4,5 : 1 | sí |
| dimensión funcional | `--d-funcional` #4c6a3a | `--papel-3` #ffffff | 6,12 : 1 | 4,5 : 1 | sí |
| dimensión simbólica | `--d-simbolica` #96472f | `--papel-3` #ffffff | 6,48 : 1 | 4,5 : 1 | sí |
| dimensión política | `--d-politica` #2e4e78 | `--papel-3` #ffffff | 8,48 : 1 | 4,5 : 1 | sí |
| rol facilitador | `--r-facilitador` #a1401b | `--papel-3` #ffffff | 6,43 : 1 | 4,5 : 1 | sí |
| rol relator | `--r-relator` #6e5233 | `--papel-3` #ffffff | 7,20 : 1 | 4,5 : 1 | sí |
| rol investigador | `--r-investigador` #3a3d9a | `--papel-3` #ffffff | 9,08 : 1 | 4,5 : 1 | sí |
| rol director | `--r-director` #1d6656 | `--papel-3` #ffffff | 6,80 : 1 | 4,5 : 1 | sí |
| rol participante | `--r-participante` #962a57 | `--papel-3` #ffffff | 7,59 : 1 | 4,5 : 1 | sí |
| rol comite | `--r-comite` #6a3923 | `--papel-3` #ffffff | 9,45 : 1 | 4,5 : 1 | sí |
| rol funcionario | `--r-funcionario` #2a5594 | `--papel-3` #ffffff | 7,43 : 1 | 4,5 : 1 | sí |
| rol experto | `--r-experto` #5a3d8a | `--papel-3` #ffffff | 8,50 : 1 | 4,5 : 1 | sí |
| rol publico | `--r-publico` #5b5f67 | `--papel-3` #ffffff | 6,41 : 1 | 4,5 : 1 | sí |
| botón principal | `--papel-3` #ffffff | `--tinta` #14161a | 18,11 : 1 | 7 : 1 | sí |
| rótulos de la cuadrícula del mapa | `--rejilla` #5f646c | `--papel-3` #ffffff | 5,96 : 1 | 4,5 : 1 | sí |

**Alto contraste**

| Uso | Texto | Fondo | Contraste | Mínimo | ¿Cumple? |
|---|---|---|---|---|---|
| texto principal | `--tinta` #000000 | `--papel` #ffffff | 21,00 : 1 | 7 : 1 | sí |
| texto en tarjetas | `--tinta` #000000 | `--papel-3` #ffffff | 21,00 : 1 | 7 : 1 | sí |
| texto secundario | `--tinta-2` #111111 | `--papel` #ffffff | 18,88 : 1 | 4,5 : 1 | sí |
| texto de apoyo en tarjetas | `--tinta-3` #2a2a2a | `--papel-3` #ffffff | 14,35 : 1 | 4,5 : 1 | sí |
| texto de apoyo sobre el fondo | `--tinta-3` #2a2a2a | `--papel` #ffffff | 14,35 : 1 | 4,5 : 1 | sí |
| texto de apoyo sobre fondo gris | `--tinta-3` #2a2a2a | `--papel-2` #f2f2f2 | 12,82 : 1 | 4,5 : 1 | sí |
| voz de la norma | `--norma` #001a4d | `--papel-3` #ffffff | 16,73 : 1 | 4,5 : 1 | sí |
| voz vivida | `--vivida` #5a1d00 | `--papel-3` #ffffff | 13,04 : 1 | 4,5 : 1 | sí |
| norma sobre su fondo | `--norma` #001a4d | `--norma-f` #eef1f6 | 14,78 : 1 | 4,5 : 1 | sí |
| vivida sobre su fondo | `--vivida` #5a1d00 | `--vivida-f` #f7efeb | 11,49 : 1 | 4,5 : 1 | sí |
| aviso correcto | `--ok` #2d6a3e | `--ok-f` #eef4ef | 5,80 : 1 | 4,5 : 1 | sí |
| alerta | `--alerta` #9b3a1c | `--alerta-f` #f8efea | 6,14 : 1 | 4,5 : 1 | sí |
| sello EJEMPLO | `--ejemplo` #464b78 | `--ejemplo-f` #eeeff6 | 7,22 : 1 | 4,5 : 1 | sí |
| DATO POR VERIFICAR | `--verificar` #8e1f24 | `--verificar-f` #f8ecec | 7,67 : 1 | 4,5 : 1 | sí |
| grupo 1 | `--g1` #94391d | `--papel-3` #ffffff | 7,34 : 1 | 4,5 : 1 | sí |
| grupo 2 | `--g2` #1d6656 | `--papel-3` #ffffff | 6,80 : 1 | 4,5 : 1 | sí |
| grupo 3 | `--g3` #5a3d8a | `--papel-3` #ffffff | 8,50 : 1 | 4,5 : 1 | sí |
| grupo 4 | `--g4` #7a5230 | `--papel-3` #ffffff | 6,82 : 1 | 4,5 : 1 | sí |
| dimensión funcional | `--d-funcional` #4c6a3a | `--papel-3` #ffffff | 6,12 : 1 | 4,5 : 1 | sí |
| dimensión simbólica | `--d-simbolica` #96472f | `--papel-3` #ffffff | 6,48 : 1 | 4,5 : 1 | sí |
| dimensión política | `--d-politica` #2e4e78 | `--papel-3` #ffffff | 8,48 : 1 | 4,5 : 1 | sí |
| rol facilitador | `--r-facilitador` #a1401b | `--papel-3` #ffffff | 6,43 : 1 | 4,5 : 1 | sí |
| rol relator | `--r-relator` #6e5233 | `--papel-3` #ffffff | 7,20 : 1 | 4,5 : 1 | sí |
| rol investigador | `--r-investigador` #3a3d9a | `--papel-3` #ffffff | 9,08 : 1 | 4,5 : 1 | sí |
| rol director | `--r-director` #1d6656 | `--papel-3` #ffffff | 6,80 : 1 | 4,5 : 1 | sí |
| rol participante | `--r-participante` #962a57 | `--papel-3` #ffffff | 7,59 : 1 | 4,5 : 1 | sí |
| rol comite | `--r-comite` #6a3923 | `--papel-3` #ffffff | 9,45 : 1 | 4,5 : 1 | sí |
| rol funcionario | `--r-funcionario` #2a5594 | `--papel-3` #ffffff | 7,43 : 1 | 4,5 : 1 | sí |
| rol experto | `--r-experto` #5a3d8a | `--papel-3` #ffffff | 8,50 : 1 | 4,5 : 1 | sí |
| rol publico | `--r-publico` #5b5f67 | `--papel-3` #ffffff | 6,41 : 1 | 4,5 : 1 | sí |
| botón principal | `--papel-3` #ffffff | `--tinta` #000000 | 21,00 : 1 | 7 : 1 | sí |
| rótulos de la cuadrícula del mapa | `--rejilla` #5f646c | `--papel-3` #ffffff | 5,96 : 1 | 4,5 : 1 | sí |


## 7. Lo que no se ha hecho
- Prueba de lectura a tres metros con una persona ajena al equipo (RNF-02): va en el piloto.
- Prueba del relator registrando una sesión real, y revisión de textos leídos en voz alta por alguien de la comunidad.
- Revisión con lector de pantalla. La estructura usa encabezados, rótulos y roles, pero no se probó con uno.
