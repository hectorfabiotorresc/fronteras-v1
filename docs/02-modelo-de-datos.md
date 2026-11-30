# Modelo de datos de Fronteras V1

**Estado:** prompt 3, entregado el 2026-11-30. El investigador pidió seguir sin más preguntas («No preguntar más, seguir ejecutando»); queda sujeto a su revisión.
**Fuentes:** PL §6 (dimensiones), §7 y §9; ML §4.1 a §4.3; CC; Candidatura (validación en cuatro niveles); Prompts 3 y 16.
**En el código:** `js/store.js` (reglas y cálculos), `js/fuentes.js` (listas cerradas copiadas de las fuentes), `tipos/modelo.ts` (tipos), `js/ejemplo.js` (sesiones de EJEMPLO).

> El protocolo pone este documento antes de escribir código. Aquí el código llegó primero (desviación ya anotada en la bitácora). Por eso el documento describe el modelo **tal como está implementado** y señala lo que falta. Cada regla dice dónde se cumple y qué prueba la vigila.

## 1. Qué sostiene el modelo

El modelo es la forma que toma la epistemología de la tesis: las dimensiones conviven en cada registro sin aplanarse en una sola.

| Juego | Elementos | Fuente | En el código |
|---|---|---|---|
| Dimensiones del prototipo | normativa, vivida, sistémica, de mediación | PL §6 | `DIM_PROTOTIPO` |
| Dimensiones de cartografía | funcional y material; simbólica, afectiva y cultural; política, institucional y de seguridad | CC | `DIM_CARTO` |
| Categorías | 10 categorías y 50 preguntas, copiadas palabra por palabra. Núcleo del ML: 1, 2, 3, 4 y 8. La 10 es sensible y voluntaria. | CC; ML §2 | `CATEGORIAS` |
| Lecturas | correspondencia, tensión, omisión, apropiación (más «sin lectura», que es evidencia para H2) | ML §4.3 | `LECTURAS`, `SIN_LECTURA` |
| Capas del giga-mapa | Base oficial, Hídrica-ambiental, Movilidad y servicios, Socioeconómica, Emocional-funcional, Actores y gobernanza | ML §4.2, Tabla 3 | `CAPAS_GIGA` |
| Validación | 4 niveles (instrumentos, interpretación, dispositivo, metodología) × 3 dimensiones (comunidad, instituciones, pares) × 7 indicadores | Candidatura; diseño metodológico adaptado | `INDICADORES_VALIDACION`, tipos `NivelValidacion`, `DimensionValidacion` |

## 2. Lo único que se guarda: eventos firmados

Cada acción crea un **evento** con quién, cuándo, en qué sesión, el estado anterior y el nuevo (`Evento` en los tipos). Nada se sobrescribe: el estado actual se calcula reproduciendo los eventos, y se puede reconstruir el de cualquier fecha (`estadoEn`). La única excepción es el retiro de consentimiento: borra los aportes de la persona en datos, respaldos y fotos, y deja solo una constancia con su código, la fecha y el alcance (regla 9).

Hay cosas que **no se guardan porque se calculan**, para que nadie las digite ni las acomode:
- la celda de la matriz (zona × lectura, desde las fichas);
- el estado de una variable (desde su evidencia);
- la triangulación de un quiebre;
- los 12 indicadores del marco lógico;
- la cadena de trazabilidad de una decisión.

## 3. Diagrama entidad-relación

```mermaid
erDiagram
  LOCALIDAD ||--o{ SESION : "tiene"
  SESION ||--|{ CONSENTIMIENTO : "no se abre sin"
  PARTICIPANTE }o--o{ SESION : "asiste; declara su posicion en cada una"
  SESION ||--o{ LAMINA : "foto del papel por submapa y grupo"
  LAMINA ||--o{ MARCA : "transcribe"
  SESION ||--o{ FICHA_DE_CONTRASTE : "momento 5"
  FICHA_DE_CONTRASTE }o--o{ MARCA : "elemento vivido (evidencia)"
  FICHA_DE_CONTRASTE }o--o| ELEMENTO_NORMATIVO : "elemento normativo"
  FICHA_DE_CONTRASTE }o--|| CELDA_DE_MATRIZ : "se calcula en (zona x lectura)"
  VARIABLE_EMERGENTE }o--|{ FICHA_DE_CONTRASTE : "respaldada por al menos una"
  DECISION_DE_DISENO }o--|{ FICHA_DE_CONTRASTE : "evidencia"
  DECISION_DE_DISENO }o--o| HIPOTESIS_DE_DISENO : "pone a prueba"
  FALLA_DEL_PROTOTIPO }o--o| HIPOTESIS_DE_DISENO : "es evidencia de"
  SESION ||--o{ FALLA_DEL_PROTOTIPO : "registra"
  SESION ||--|| ACTA : "se cierra con"
  SESION ||--o| VALORACION : "comprensibilidad al cierre"
  SESION ||--o{ REGISTRO_DE_ACCESIBILIDAD : "tiempos y costos"
  ENTREVISTA ||--o{ SEGMENTO : "se codifica en"
  SEGMENTO }o--o{ FICHA_DE_CONTRASTE : "apoya o contradice"
  EVENTO }o--|| REGISTRO : "crea o cambia"

  SESION { string id PK "SD-S01"  string localidad  string tipo "A B C institucional piloto"  bool piloto  string estado  int momento }
  PARTICIPANTE { string id PK "P-SD-001 nunca nombre"  json asistencias "posicion por sesion" }
  MARCA { string id PK "SESION-SUBMAPA-GRUPO-Mnn"  string grupo "autoria grupal"  string categoria  string dimension  json zona  json geometria "puede ser nula"  string visibilidad "grupo comunidad publico" }
  ELEMENTO_NORMATIVO { string id PK  string documento  string autoridad  date fecha  string articulo  string archivo }
  FICHA_DE_CONTRASTE { string id PK "SESION-Fnn"  string lectura  string intensidad  string alcance  string decisionDiseno  string version  json zona }
  VARIABLE_EMERGENTE { string id PK "VAR-nn"  string nombreComunitario "no se edita"  string codigoInvestigador "campo aparte" }
  DECISION_DE_DISENO { string id PK  string hallazgo  json evidencia  string decision  string cambio  string version }
  EVENTO { string id PK  datetime ts  string op  string tipo  string objId  json actor  json antes  json despues }
```

## 4. Entidades

Los nombres del prompt 3 están a la izquierda; el tipo del código, a la derecha. Todos los registros heredan `Registro`: `id` y `creado {por, ts, sesion}`, y `ejemplo` cuando son datos de prueba.

| Entidad (prompt 3) | Tipo en el código | Campos que importan | Reglas (`validar.*` en `js/store.js`) |
|---|---|---|---|
| Localidad | `LOCALIDADES` (lista cerrada) | SD, BE, NO, SA | Cuatro localidades (contradicción 6, adoptada de PL §14). |
| Sesión | `sesion` | localidad, lugar, fecha, tipo (A, B, C, institucional, piloto), **piloto**, **roles** (facilitador, relator, cartógrafo), categorías, c10Abierta, estado, momento, grupos | No se abre sin consentimiento. No se pasa al dibujo sin abrirla. No se cierra sin acta con fecha de devolución. |
| Participante | `participante` | código `P-SD-001`, localidad, generación, grupo, sesiones, **asistencias** con la posición por sesión (favorable, crítica, no definida, no quiso decir) | Prohibido el nombre. La posición puede cambiar de una sesión a otra (RF-08). |
| Consentimiento | `consentimiento` | sesión, forma (verbal o firmado), texto leído, participantes, grabación | Ligado a una sesión; el texto se lee en voz alta. |
| Lámina | `lamina` | `SESION-SUBMAPA-GRUPO`, foto | Es la foto del papel: el trazo pertenece a quien dibuja. |
| Marca | `marca` | grupo autor, categoría, pregunta, dimensión, tipo de marca, relato/foto/audio, zona, geometría, visibilidad, aportantes | Grupo autor y evidencia obligatorios. Categoría 10: solo si el grupo la abrió y sin ubicación exacta. |
| ElementoNormativo | `normativo` | submapa N1 a N4, documento, autoridad, fecha, artículo o folio, archivo, escala, geometría | No se guarda sin fuente completa (regla 1). |
| FichaDeContraste | `ficha` | los campos de ML §4.1: identificación (fecha, lugar, actores), elemento normativo, elemento vivido con su evidencia, tipo de quiebre, descripción, intensidad, alcance, decisión de diseño, trazabilidad (versión); más zona, categorías y dimensiones | Exige elemento vivido o marcas, lectura y zona. En una omisión la norma «no lo dice»: no se exige elemento normativo. |
| CeldaDeMatriz | calculada (`matriz()`) | zona × lectura → fichas | No se guarda: se calcula. |
| VariableEmergente | `variable` | **nombreComunitario**, **codigoInvestigador**, cómo reconocerla, lectura, fichas, sesión de origen, linaje | Al menos una ficha. El nombre comunitario no se edita. «Validada» llega en V2. |
| RegistroDeAccesibilidad | `accesibilidad` | servicio, destino, minutos, costo, medio, frecuencia, época, origen del dato | Servicio, destino, época y origen del dato obligatorios. |
| HipótesisDeDiseño | `hipotesis` | H1 a H8 (PL §9), estado, nota | El estado se apoya en fallas, decisiones y aportes enlazados. |
| DecisiónDeDiseño | `decision` | hallazgo, evidencia, decisión, cambio, versión, nueva prueba, hipótesis | Hallazgo y decisión obligatorios. La cadena completa la reconstruye `cadena()`. |
| FallaDelPrototipo | `falla` | sesión, tipo, qué pasó, pantalla, hipótesis, ficha | Un quiebre «sin lectura» crea sola una falla para H2. |
| Acta | `acta` | acuerdos, **desacuerdos**, cambios al instrumento, fecha de devolución, leída | Sin fecha de devolución la sesión no se cierra. |

**Entidades que ya están en el código** (las pide el prompt 16 o los prompts 12 a 24): Submapa (lista cerrada `SUBMAPAS`: N, S, T y H), Hito, Zona (embebida en marca y ficha), Entrevista, Segmento, Código y FamiliaDeCódigos (`familia`), Evento, Rol (`ROLES`), LecturaInstitucional (`lecturaInst`), Instantánea (`instantanea`), Valoración, EvaluaciónExperto, AjusteÍtem, Relación del giga-mapa, Actividad del cronograma, Actor y Kit. Los tipos de todas están en `tipos/modelo.ts`.

## 5. Las reglas del modelo y dónde se cumplen

| Regla (prompt 3) | Cómo se cumple | Prueba (`node tests/run.mjs`) |
|---|---|---|
| Una marca puede no tener coordenadas: punto, línea, área, trazo libre, zona difusa o relato sin lugar. | `geometria` puede ser nula; la zona difusa no guarda puntos; `tipoMarca` incluye «relato». | «Una marca puede no tener coordenadas…» |
| Cada registro lleva la tripleta dimensión del prototipo, categoría y lectura. | Ficha, segmento y variable llevan las tres. La marca lleva dimensión y categoría; **su lectura llega con la ficha que la cita**, porque la lectura resulta del contraste del momento 5 y no del dibujo (PL §8). | «Tripleta dimensión, categoría y lectura…» |
| El nombre comunitario de una variable y la codificación del investigador son campos distintos; el segundo nunca sobrescribe al primero. | `nombreComunitario` y `codigoInvestigador`. El validador rechaza cualquier cambio del nombre comunitario. | «El nombre comunitario de una variable no se sobrescribe» |
| Cada marca tiene nivel de visibilidad: grupo, comunidad, público. | `visibilidad` obligatoria; cada rol ve hasta su nivel (`puedeVer`). La ficha toma el nivel más restrictivo de sus marcas. | «Cada rol solo ve hasta su nivel de visibilidad» |
| Todo registro guarda quién lo escribió, cuándo y en qué sesión; nada se borra sin constancia, salvo el retiro de consentimiento. | `creado {por, ts, sesion}` en cada registro; eventos firmados; retiro con constancia. | «Todo registro guarda quién lo escribió, cuándo y en qué sesión…» y «Tras el retiro no queda ningún aporte…» |

## 6. Decisiones del modelo

- **Desacuerdo.** Dos grupos que leen distinto la misma zona producen dos fichas en la misma fila de la matriz, cada una con sus marcas. Nada se fusiona ni se promedia (regla 3). El acta guarda las dos versiones.
- **Lo calculado no se guarda.** Así no hay dos verdades: la celda, el estado de la variable, la triangulación, los indicadores y la cadena salen siempre de los registros.
- **Ítems del juicio de expertos con historia.** La versión 0 de cada pregunta es el texto de la fuente; cada ajuste es un registro nuevo con la versión anterior y el motivo. Las calificaciones de una versión vieja no cuentan para la nueva. La fuente (`CATEGORIAS`) nunca se modifica.
- **Seis capas cerradas.** Toda relación del giga-mapa va a una de las seis capas de ML §4.2. La «Base oficial» la pone la capa normativa, no las relaciones.
- **Códigos legibles.** Los identificadores siguen PL Mapas §6 (`SD-S01-S01-G1-M01`), para que el papel y la pantalla se correspondan.

## 7. Tres sesiones ficticias (EJEMPLO)

Están en `js/ejemplo.js` y se exportan completas a [`docs/ejemplos/tres-sesiones-EJEMPLO.json`](ejemplos/tres-sesiones-EJEMPLO.json) con `node tests/exportar-ejemplos.mjs`. Todo va rotulado EJEMPLO: no representa el territorio, sus límites, sus veredas ni cifras reales.

| Sesión | Localidad (EJEMPLO) | Qué muestra | Registros |
|---|---|---|---|
| SD-S01 | San Diego, sesión A | Ruta real al servicio frente a la vía oficial; una omisión; una apropiación; decisión de diseño con cadena completa; valoración con «sin acuerdo» en los mapas. | 4 marcas, 4 fichas, 2 variables, acta |
| BE-S01 | Berlín, sesión B | Dos fronteras propias distintas que se conservan sin fusión; un quiebre «sin lectura» que crea una falla para H2; una pregunta añadida por el grupo. | 3 marcas, 3 fichas, 2 variables, acta |
| NO-S01 | Norcasia, sesión C | **Desacuerdo sobre la misma zona:** en la celda G5, G1 lee choque y G2 lee coincidencia; las dos fichas quedan en la matriz y el acta guarda ambas versiones. | 3 marcas, 2 fichas, 1 variable, acta |

Las tres están cerradas con acta y fecha de devolución. Las tres tienen consentimiento, participantes por código con su posición por sesión, láminas, marcas, fichas, variables, fallas y valoración.

## 8. Criterios de aceptación

| Criterio | Resultado |
|---|---|
| Las 50 preguntas coinciden palabra por palabra con la fuente. | **Cumple.** La prueba abre `01.Metodo/Categorias_Cartografia.docx` y compara cada pregunta y cada nombre de categoría. Si el .docx no está al lado, la prueba se marca como omitida, no como aprobada. |
| Se puede registrar un desacuerdo entre dos grupos sobre la misma zona sin perder ninguno. | **Cumple.** Prueba «Dos grupos en desacuerdo sobre la misma zona…», sobre la celda G5 del ejemplo y sobre un registro nuevo. |
| Se puede reconstruir la cadena hallazgo, evidencia, decisión, cambio desde cualquier decisión de diseño. | **Cumple.** `cadena(id)` sigue la evidencia hasta la marca, la lámina y la sesión. Lo retirado por consentimiento aparece como «ya no existe». Prueba «Desde cualquier decisión de diseño…». |

## 9. Límites conocidos

- `tipos/modelo.ts` solo se revisa en su sintaxis (`node tipos/modelo.ts`). No hay compilador de TypeScript instalado y no se descargó ninguno; los datos se vigilan con las pruebas.
- La «nueva prueba» de la cadena queda pendiente hasta V2: en V1 ninguna decisión se ha vuelto a probar.
- Los niveles de validación 2 a 4 (interpretación, dispositivo, metodología) están tipados, pero en V1 solo opera el nivel de instrumentos. El cuestionario de los 7 indicadores está preparado sin activar.
- El back institucional, el cifrado y la sincronización son del prompt 4 y del prompt 19.

## 10. Ampliación del 2026-11-30 (prompts 4 a 25)

| Entidad | Tipo | Campos | Regla |
|---|---|---|---|
| Evento | `Evento` | ahora lleva `dispositivo`; operaciones nuevas: `restaurar`, `importar`, `fusionar`, `reiniciar` | Los identificadores llevan el equipo: dos tabletas nunca chocan |
| Código | `codigo` | código, familia, definición, ejemplo, incluye, excluye, tema | Sin definición, ejemplo y criterios no se guarda; la familia debe existir |
| FamiliaDeCódigos | `FAMILIAS` (lista) y `familia` (aprobaciones) | cinco de la tesis, obligatorias; siete propuestas | Las propuestas las aprueba el investigador |
| Perfil | `perfil` | perfil, localidad, cerrado, entrevistas, posiciones | No se cierra con una sola posición oída |
| Nota de análisis | `nota` | vista, filtros, texto, número de eventos | Ligada a una vista |
| Usuario | no se guarda | rol y código en el equipo; invitaciones en `config.invitaciones` con la huella del código | Nunca nombre ni correo |
| Rol | `ROLES`, `PERMISOS` | nueve roles | Permisos verificados en `registrar` y `cambiar` |
| Mapa de la tesis | `MAPAS_TESIS` (lista) | título, archivo, qué muestra, procedencia; nivel en `config.mapasTesis` | Por defecto, solo el equipo |
| Ajuste de ítem | `ajusteItem` | ítem, versión anterior, versión corregida, motivo | La versión 0 es la fuente |
| Sugerencia | no existe | — | Fuera de V1 por la tabla de alcance |
| Zona | embebida en marca y ficha | celda, lugar nombrado o relación | — |
| Submapa, Hito | `SUBMAPAS` (lista) | N, S, T y H | — |
| Instantánea | `instantanea` | número de eventos, huella, copia | — |

**VariableEmergente: seis estados.** nombrada → respaldada → triangulada, con dos salidas: en disputa y retirada. «Validada» llega en V2 y hoy se rechaza. Ningún estado se digita: `estadoVariable()` lo calcula desde las fichas, sus fuentes y sus sesiones. El **linaje** guarda de qué variables viene.

**Marca:** campos nuevos `audio`, `audioHuella` y `revisionNombres`. **Lámina:** `fotoHuella`. **Elemento normativo:** `archivoHuella`, `archivoGuardado` y `geoOficial` (la geometría oficial tal como llegó, con su sistema de referencia).

## Registro de cambios
- **2026-11-30.** Primera versión (prompt 3). Se añadieron la lista cerrada de las seis capas del giga-mapa con su validación, la cadena de trazabilidad `cadena()`, la historia de versiones de los ítems y la sesión C de ejemplo completa, con desacuerdo sobre la misma zona.
- **2026-11-30 (prompts 4 a 25).** Sección 10: equipo en cada evento, código, perfil, nota de análisis, invitaciones, mapas de la tesis, seis estados de la variable y campos de huella para fotos, audio y archivos de respaldo.
