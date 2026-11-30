# Del método a los requisitos (Prompt 2)

> **Estado: APROBADO por el investigador el 2026-11-30.** Respuestas a las 10 preguntas incorporadas el 2026-11-29 (ver §6.1). La escala de comprensibilidad (pregunta 11) quedó definida el 2026-11-30. Las metas de IM-04 e IM-12 y los umbrales de validez se fijaron el mismo día. No hay preguntas abiertas. Este documento llega después de que ya existe una versión navegable de la plataforma (ver BITACORA, desviación del protocolo). Por eso cada requisito lleva, además de su fila de origen, el **estado en el código actual**. Ese estado no aprueba el código: dice qué hay que revisar, corregir o quitar cuando este documento se apruebe.

**Fuentes.**
- **ML Tabla 2:** los 13 pasos, fases A, B y C.
- **ML §4.1 a 4.4:** ficha, capas, matriz y protocolo de prueba.
- **PL §5:** matriz de marco lógico del prototipo.
- **PL §7:** componentes de V1.
- **PL §8:** flujo de una sesión.
- **PL, pestaña Marco lógico §6 y §7:** estructura analítica y los 12 indicadores metodológicos.
- **PL, pestaña Plataforma §1 a §5:** rasgos, roles, registro de eventos, legibilidad y vistas.
- **PL, pestaña Mapas:** submapas.
- **PL, pestaña Entrevistas:** técnicas y triangulación.

**Regla de lectura.** El método es el que pide cada función; ninguna sale de la técnica. Donde una función ya construida no tiene paso de origen claro, se marca con **⚠ sin origen directo**.

---

## 1. Indicadores metodológicos que la matriz alimenta

Son los doce de la pestaña Marco lógico §7 de PL. Todos se cuentan desde los registros y ninguno se digita a mano. La columna «Dato de origen» da el registro de la plataforma del que sale cada conteo.

| Código | Nivel | Indicador | Regla de conteo (PL) | Dato de origen en la plataforma | Meta |
|---|---|---|---|---|---|
| IM-01 | Propósito | Localidades con V1 usada | Localidades con al menos una sesión cerrada con acta | Sesión (estado cerrada, localidad) + Acta | 4 de 4 |
| IM-02 | Propósito | Sesiones con contraste registrado | Sesiones con al menos una ficha, sobre sesiones cerradas | Ficha (sesión) + Sesión | Todas |
| IM-03 | C1 | Elementos normativos con fuente completa | Con documento, autoridad, fecha y archivo, sobre el total | Elemento normativo (documento, autoridad, fecha, artículo, archivo) | 100 % |
| IM-04 | C2 | Preguntas validadas | Ítems sobre el umbral de validez de contenido, sobre el total | Evaluación de experto (ítem, esencialidad, relevancia) + umbral fijado | 100 % de los ítems sobre el umbral, después del ajuste (fijada el 2026-11-30; umbral en docs/08-validez.md) |
| IM-05 | C2 | Submapas disponibles | Submapas impresos y cargados, sobre los previstos | Cálculo automático: submapas de la sesión cargados en la plataforma y kit de mesa generado (respuesta 2) | Todos los de la sesión |
| IM-06 | C3 | Piloto realizado | Sesión piloto cerrada con informe de fallas | Sesión tipo piloto cerrada + Fallas enlazadas | 1 |
| IM-07 | C3 | Fichas completas | Fichas con todos los campos de ML §4.1, sobre el total | Ficha (campos de §4.1) | Todas |
| IM-08 | C4 | Hallazgos trazables | Decisiones con hallazgo y evidencia enlazados, sobre el total | Decisión de diseño (hallazgo, evidencia, decisión, cambio, versión) | 100 % |
| IM-09 | C4 | Hipótesis con estado | Hipótesis con estado distinto de «abierta», al cierre | Hipótesis de diseño (estado, evidencia) | 8 de 8 |
| IM-10a | C5 | Consentimientos en sesiones | Sesiones con consentimiento, sobre el total | Consentimiento (sesión) | 100 % |
| IM-10b | C5 | Consentimientos en entrevistas | Entrevistas, grupos focales y observaciones con consentimiento, sobre el total | Consentimiento (entrevista) | 100 % |
| IM-11 | C5 | Pluralidad de posiciones | Localidades con posiciones favorable, crítica y no definida registradas | Asistencia por sesión (posición autodeclarada, localidad) (respuesta 4) | 4 de 4 |
| IM-12 | Actividades | Cumplimiento del cronograma | Actividades terminadas en su mes, sobre las previstas | Registro de actividades del cronograma (mes previsto, fecha de cierre) | 100 %: cada actividad cerrada en su mes (fijada el 2026-11-30) |

**Brecha con el código actual.** El tablero (`indicadores()` en `js/store.js`) cuenta los indicadores de la **Tabla 2 del ML**: talleres, láminas, pruebas, fichas, iteraciones, consentimientos y sesiones por localidad. **No cuenta los 12 de PL.** Este es el estado de cada uno:
- **Contados en el tablero:** IM-02 (aproximado: la regla de PL divide por sesiones cerradas y el tablero no) e IM-10 (solo sesiones, no entrevistas).
- **Revisados como condición, sin cifra:** IM-03 e IM-06 aparecen dentro de `criterios()`, la lista de chequeo de PL §13.
- **Calculados en otra vista:** IM-09 (`hipotesisEstado()`) e IM-04 (vista Expertos). Ninguno de los dos llega al tablero.
- **Sin conteo:** IM-01 (se cuenta por sesión, no por localidad con acta), IM-05, IM-07, IM-08 (se cuentan decisiones completas, no la proporción), IM-11 e IM-12. IM-12 no tiene ningún registro donde apoyarse.

Ver RF-27.

---

## 2. Matriz de trazabilidad (22 filas)

Abreviaturas usadas en la matriz:
- **Equipo:** Fac = facilitador, Rel = relator, Car = cartógrafo, Inv = investigador, Dir = director.
- **Comunidad:** Com = participantes de la comunidad.
- **Otros actores:** Inst = funcionarios e instituciones, Exp = panel de expertos.

### 2.1 Los 13 pasos metodológicos (ML Tabla 2)

| Fila | Paso | Quién interviene | Qué ocurre en el taller | Qué hace el equipo en la plataforma | Qué dato queda registrado | Indicador que alimenta | Medio de verificación | Versión |
|---|---|---|---|---|---|---|---|---|
| P1 | 1 (A). Definir problema, pregunta y objetivos | Inv, Dir | No hay taller | **Nada.** El paso es anterior a V1 y no pide función de plataforma. | Ninguno en la plataforma; queda en el diseño de la investigación | Ninguno de los 12 (ML: «objetivos definidos») | Documento de Candidatura | Fuera de la plataforma |
| P2 | 2 (A). Análisis documental y normativo | Inv | No hay taller | Carga cada elemento normativo con documento, autoridad, fecha, artículo y archivo; arma el expediente; marca lo no verificado | Elemento normativo; expediente; submapas N1–N4 | IM-03 | Expediente normativo; archivos IGAC y de ordenamiento (PL §5, C1) | V1 |
| P3 | 3 (A). Reconocer actores, intereses, relaciones y sistema territorial | Inv | No hay taller (alimenta la convocatoria) | Registra el mapa de actores inicial y las posiciones que deben estar presentes por localidad | Actor (tipo, localidad, posición esperada); relaciones | IM-11 (posiciones previstas frente a registradas) | Mapa de actores inicial | V1 |
| P4 | 4 (A). Construir el marco lógico | Inv, Dir | No hay taller | Configura el conteo de indicadores (PL Marco lógico, actividad 4.4); define códigos y unidad de registro (4.1); escribe las 8 hipótesis (4.2); prepara bitácoras (4.3) | Configuración de indicadores y metas; libro de códigos; hipótesis con señal de refutación; cronograma | IM-09, IM-12 | Tablero del marco lógico; registro de hipótesis | V1 |
| P5 | 5 (A). Diseñar V1 y registrar decisiones iniciales | Inv, Exp, equipo | Sesión piloto (C3, actividad 3.3) | Registra hipótesis y decisiones iniciales; recibe el juicio de expertos sobre categorías, preguntas y ficha; registra el piloto y sus fallas; registra formación del equipo y aval ético | Evaluaciones de expertos; decisiones iniciales; sesión piloto; fallas; acta de formación; aval | IM-04, IM-05, IM-06, IM-09 | Informe de validez de contenido; registro del piloto; acta de formación | V1 |
| P6 | 6 (B). Cartografía social | Com, Fac, Rel, Car | La comunidad dibuja y relata sobre las láminas por categoría | Muestra la pregunta; transcribe marcas con autoría, posición y evidencia; fotografía la lámina; registra la planilla de accesibilidad | Marca; lámina; relato; registro de accesibilidad (T4) | IM-02, IM-05, IM-10, IM-11 | Series cartográficas; fotos de láminas; planillas T4 | V1 |
| P7 | 7 (B). Giga-mapping | Com, Rel, Inv | Pliego amplio con lugares, actores y flujos | Muestra la vista de red alimentada por las marcas | Relaciones entre lugares, actores, servicios y flujos (derivadas de las marcas) | Ninguno de los 12 (ML: «giga-mapa entregado») | Giga-mapa base | V1 básico; completo en V2 |
| P8 | 8 (B). Prueba del prototipo: contraste norma–territorialidad | Com, Inst, Fac, Rel | Superposición y fichas (momentos 4, 5 y 8) | Enciende la capa normativa; llena fichas; ubica cada quiebre en la matriz; registra la lectura institucional aparte | Ficha; celda de matriz; lectura institucional | IM-01, IM-02, IM-07 | Fichas; matriz; actas | V1 |
| P9 | 9 (B). Registrar hallazgos y derivar variables | Com, Rel, Inv | El grupo nombra (momento 6) | Escribe el nombre comunitario ligado a su evidencia; sigue el estado de cada variable; calcula triangulación y saturación | Variable emergente (nombre comunitario, evidencias, estado); codificación del investigador en campo aparte | IM-08 | Registro de variables con evidencia | V1 (hasta «triangulada») |
| P10 | 10 (B). Iteración con trazabilidad V1 → V2 → V3 | Inv, Rel | El grupo dice qué cambiaría (momento 7) | Anota hallazgo, evidencia, decisión, cambio y versión; registra fallas del prototipo; actualiza el estado de hipótesis | Decisión de diseño; falla; estado de hipótesis; historia de eventos | IM-08, IM-09 | Bitácora; registro de decisiones; bitácora de fallas | V1 (registro); el cambio se aplica en V2 |
| P11 | 11 (C). Triangulación y validación con comunidad, instituciones y pares | Com, Inst, Dir, pares | Fuera del taller | Cruza mapa, entrevista, grupo focal y documento; los participantes confirman o corrigen; las instituciones valoran; los pares auditan | Triangulación por ficha; verificación de participantes; comentarios | Ninguno de los 12 (ML: «validación en 3 dimensiones») | Registro de validación | V1 en las tres dimensiones (comunitaria, institucional, metodológica), nivel de instrumentos (respuesta 7); validación del dispositivo en V2 y V3 |
| P12 | 12 (C). Devolución y transferencia | Com, Inv | Jornadas de devolución | Genera el atlas comunitario y el kit imprimible con lo autorizado | Fecha de devolución (desde el acta); productos exportados | Ninguno de los 12 | Memorias de devolución; atlas | V1: fecha de devolución y atlas básico. Cartilla y manual en V3 |
| P13 | 13 (C). Integrar el modelo validado | Inv, Dir | No hay taller | **Nada.** El paso integra la tesis completa después de V3. | Ninguno en la plataforma | Ninguno | Modelo metodológico | Fuera de V1 |

### 2.2 Los 9 momentos del protocolo de prueba (PL §8; ML §4.4)

| Fila | Momento | Quién interviene | Qué ocurre en el taller | Qué hace el equipo en la plataforma | Qué dato queda registrado | Indicador que alimenta | Medio de verificación | Versión |
|---|---|---|---|---|---|---|---|---|
| M1 | 1. Preparación | Fac, Rel, Car | La comunidad llega y conoce el propósito | Abre la sesión (localidad, tipo, dimensión, lugar, roles); revisa la lista de chequeo del kit y los submapas | Sesión; roles; lista de chequeo de submapas | IM-05 | Kit de mesa; registro de sesión | V1 |
| M2 | 2. Presentación | Fac, Com | Acepta o no; se aclara que no se anticipa ninguna decisión jurídica | Muestra el texto de presentación; registra el consentimiento leído (firma o verbal) y los asistentes por código y posición, sin nombre | Consentimiento; participante (código, posición) | IM-10, IM-11 | Consentimientos | V1 |
| M3 | 3. Dibujo | Com, Rel, Car | Dibuja y relata sobre las láminas | Pregunta en pantalla grande, una a la vez; marca en tres toques con lectura en voz alta; foto de la lámina; capa normativa bloqueada; categoría 10 solo si el grupo la abre | Marca (categoría, grupo, evidencia, visibilidad, geometría o «sin lugar»); lámina; tiempo por categoría | IM-02 (indirecto), IM-05 | Series cartográficas; fotos | V1 |
| M4 | 4. Superposición | Com, Rel | Compara su dibujo con la capa oficial | Enciende las capas normativas sobre las vividas, a igual peso visual | Quiebres localizados (zona y elementos superpuestos) | IM-02 | Registro de superposición | V1 |
| M5 | 5. Fichas y matriz | Com, Rel | Describe cada quiebre | Llena la ficha con los campos de ML §4.1; la ubica en la matriz; si no cabe en ninguna lectura, la marca «sin lectura» | Ficha; celda de matriz; falla vinculada a H2 si queda sin lectura | IM-02, IM-07 | Fichas; matriz | V1 |
| M6 | 6. Nombrar | Com, Rel | Pone nombre y acuerda cómo reconocerlo | Escribe el nombre con las palabras del grupo, sin sugerencias; lo liga a fichas | Variable emergente (nombre comunitario inmutable, criterio de reconocimiento) | IM-08 (insumo) | Registro de variables | V1 |
| M7 | 7. Decisiones | Com, Rel | Dice qué cambiaría del instrumento | Anota hallazgo, decisión y cambio; registra fallas; anota categorías «otra» o preguntas añadidas | Decisión de diseño; falla; aporte al instrumento (H3) | IM-08, IM-09 | Registro de decisiones; bitácora de fallas | V1 (registro); V2 (aplicación) |
| M8 | 8. Prueba institucional | Inst, Fac, Rel | No hay comunidad; se repite el contraste con instituciones | Muestra solo los quiebres públicos con su referencia normativa; registra una valoración corta por quiebre (RF-44, respuesta 8), aparte de la comunitaria | Lectura institucional (entidad, quiebre, valoración) | IM-01 (sesión institucional), IM-02 | Actas de la prueba institucional | V1 (lectura básica); completa en V3 |
| M9 | 9. Cierre | Fac, Com | Se acuerda la fecha de devolución | Lee el acta en voz alta; exige fecha de devolución; registra valoración de comprensibilidad; respaldo automático | Acta (acuerdos, desacuerdos, fecha de devolución); valoración; respaldo | IM-01, IM-02, IM-06 (si es piloto) | Acta de sesión; respaldo | V1 |

---

## 3. Requisitos funcionales

Estado en el código: **I** = implementado, **P** = parcial, **N** = no implementado. Ninguno de los tres significa «aprobado».

| RF | Requisito | Origen (fila) | Componente PL §7 | Estado | Nota sobre el estado |
|---|---|---|---|---|---|
| RF-01 | Mapa base disponible sin conexión, sin límites administrativos dibujados | M1, M3, P5 | Mapa base | P | Mapa de EJEMPLO inventado y rotulado; falta el mapa oficial del área |
| RF-02 | Elemento normativo con documento, autoridad, fecha, artículo y archivo; no se guarda si falta uno | P2 | Capa normativa | I | `validar.normativo` |
| RF-03 | Capa normativa que se enciende y se apaga, nunca fondo, rotulada «dato por verificar» si no hay archivo oficial | P2, M4 | Capa normativa | I | Tras la auditoría del 2026-11-30: el rótulo «por verificar» sale en la ficha de fuente, en el mapa y en el kit |
| RF-04 | Expediente normativo consultable, con discrepancias entre fuentes | P2 | Capa normativa | I | Vista Normativo |
| RF-05 | Sesión con localidad, tipo (piloto, A, B, C, institucional), dimensión, lugar y roles | M1 | Consentimiento y acta | I | |
| RF-06 | Conteo automático de submapas cargados e impresos por sesión (respuesta 2) | M1, P5 | Submapas (añadido) | P | Tras la auditoría del 2026-11-30: IM-05 cuenta al generar el kit de la sesión; no comprueba que el papel se imprimió |
| RF-07 | Consentimiento por sesión, leído en voz alta, firma o registro verbal; sin él no se abre la sesión | M2 | Consentimiento y acta | I | |
| RF-08 | Participante con código, nunca nombre; posición frente al proceso autodeclarada y registrada en cada sesión (respuesta 4) | M2, P3 | Consentimiento y acta | I | Corregido el 2026-11-30. La posición se guarda por sesión (asistencias); quien vuelve la declara de nuevo |
| RF-09 | Pregunta de la categoría en pantalla grande, una a la vez, texto textual de CC | M3, P6 | Guía de preguntas | I | 50 preguntas verificadas contra la fuente |
| RF-10 | Marca con categoría, grupo autor, evidencia (relato, foto o audio), visibilidad y geometría opcional (punto, línea, área, trazo, difusa o sin lugar) | M3, P6 | Capas vividas | I | Tras la auditoría del 2026-11-30: relato en audio implementado (grabación de hasta 3 minutos o archivo) |
| RF-11 | Foto de la lámina y audio del relato ligados a la marca | M3, P6 | Capas vividas | P | Foto sí; audio no |
| RF-12 | Lectura en voz alta de lo transcrito antes de guardar la marca | M3 (principio PL §8) | Capas vividas | I | |
| RF-13 | Categoría 10 cerrada por defecto, abierta solo por decisión del grupo, solo zona difusa, fuera de salidas institucionales | M3 (PL §8, §12) | Capas vividas | I | |
| RF-14 | Registro de «otra» categoría y preguntas añadidas como aporte al instrumento | M3, M7 | Guía de preguntas | I | Enlazado a H3 |
| RF-15 | Superposición de capas normativas y vividas a la misma escala y con igual peso visual | M4, P8 | Capa normativa / Capas vividas | P | Tras la auditoría del 2026-11-30: funciona sobre el plano de EJEMPLO y sobre las geometrías oficiales cargadas; falta el mapa base real (docs/13) |
| RF-16 | Ficha de contraste con los campos exactos de ML §4.1 | M5, P8 | Ficha de contraste | I | |
| RF-17 | Quiebre «sin lectura» admitido y registrado como falla de H2 | M5 | Ficha de contraste | I | |
| RF-18 | Matriz zonas × cuatro lecturas enlazada a las fichas, con filtros | M5, P8 | Matriz de correspondencia | I | |
| RF-19 | Dos grupos con lecturas distintas de la misma zona se conservan ambos | M5, M6 (PL §8) | Matriz / Ficha | I | Probado |
| RF-20 | Variable con nombre comunitario inmutable, ligada a al menos una ficha; codificación del investigador en campo aparte | M6, P9 | Nombrar variables | I | |
| RF-21 | Estados de la variable hasta «triangulada» en V1 | P9, P11 | Nombrar variables | I | «Validada» bloqueada (V2) |
| RF-22 | Decisión de diseño con hallazgo, evidencia, decisión, cambio y versión | M7, P10 | Bitácora y trazabilidad | P | Tras la auditoría del 2026-11-30: al guardar solo exige hallazgo y decisión; IM-08 cuenta las que tienen evidencia, cambio y versión |
| RF-23 | Bitácora de fallas del prototipo, enlazable a hipótesis | M7, P5, P10 | Bitácora y trazabilidad | I | Botón «Anotar falla» |
| RF-24 | Ocho hipótesis de diseño con señal de refutación y estado sostenida, refutada o modificada | P4, P5, P10 | Bitácora y trazabilidad | I | Tras la auditoría del 2026-11-30: funciona también sin EJEMPLO: las ocho hipótesis se crean al arrancar en limpio |
| RF-25 | Lectura institucional separada de la comunitaria, solo sobre quiebres públicos | M8, P8 | Ficha / Matriz | I | |
| RF-26 | Acta con acuerdos, desacuerdos y fecha de devolución obligatoria; valoración de comprensibilidad del grupo, oral y visual, en tres niveles por parte del dispositivo, con el desacuerdo conservado (pregunta 11) | M9, P12 | Consentimiento y acta | I | Tras la auditoría del 2026-11-30: la sesión no cierra si el acta no se marcó como leída en voz alta |
| RF-27 | Tablero del marco lógico con los 12 indicadores de PL Marco lógico §7, cada cifra abre sus registros | P4 | Tablero del marco lógico | I | Corregido el 2026-11-30. El tablero cuenta IM-01 a IM-12 con IM-10a e IM-10b; cada cifra exporta sus registros |
| RF-28 | Registro de actividades del cronograma con mes previsto y cierre (aprobado, respuesta 1) | P4 | Tablero del marco lógico | I | Corregido el 2026-11-30. Pestaña Cronograma del marco lógico |
| RF-29 | Medios de verificación exportables | P4 | Tablero del marco lógico | P | Hay exportaciones de datos; no hay exportación por indicador |
| RF-30 | Planilla de accesibilidad por servicio, destino, tiempo, costo, medio, frecuencia, época y origen del dato | P6 | Registro de accesibilidad | I | |
| RF-31 | Índice de asimetría auditable, que abre sus registros | P9 | Registro de accesibilidad | I | Fórmula fijada el 2026-11-30 (docs/07). Un índice por grupo: no se funden |
| RF-32 | Vista de red del giga-mapa alimentada por las marcas | P7 | Giga-mapa base | P | Versión básica |
| RF-33 | Sistema de 25 submapas (N, S, T, H) consultable, con submapas normativos preparados por el equipo | P2, P6 | Submapas (añadido) | I | Ver contradicción 8 (18 frente a 25) |
| RF-34 | Registro de entrevistas, grupos focales y observación por código, sin nombre, con consentimiento propio, enlazado a zonas, marcas y fichas | P11 (PL Entrevistas: desde M3) | Entrevistas (añadido) | P | Entrevistas y segmentos sí; el consentimiento de entrevista no entra en IM-10 |
| RF-35 | Triangulación por ficha: mapa, entrevista, grupo focal, documento | P11 | Entrevistas (añadido) | I | Regla en discusión (contradicción 14) |
| RF-36 | Juicio de expertos: calificación por ítem y cálculo de CVR e I-CVI con umbral fijado por el investigador | P5 | Guía de preguntas / Ficha | I | Corregido el 2026-11-30. Umbral fijado: CVR mínimo según el número de expertos (Lawshe; Ayre y Scally) e I-CVI de Lynn. Informe de ajustes con historia de versiones (docs/08-validez.md) |
| RF-37 | Verificación con participantes: confirmar, corregir o retirar sus aportes | P11 | Bitácora y trazabilidad | P | Tras la auditoría del 2026-11-30: el participante comenta, pide corrección y retira un aporte o todos; no hay pantalla de confirmación explícita |
| RF-38 | Retiro de consentimiento con borrado verificable y constancia | M2, P11 (PL §12) | Consentimiento y acta | I | Tras la auditoría del 2026-11-30: el retiro alcanza el relato copiado en la ficha, los respaldos, las fotos, el audio y lo que llegue de otro equipo |
| RF-39 | Visibilidad por marca (grupo, comunidad, público) aplicada por rol | M3, P12 (PL §12) | Capas vividas | I | Tras la auditoría del 2026-11-30: fuera del equipo solo se ve una lista cerrada de tipos; relaciones y recuerdos siguen la visibilidad |
| RF-40 | Todo cambio queda como evento firmado (quién, cuándo, sesión, valor anterior y nuevo) | P10 | Bitácora y trazabilidad | I | |
| RF-41 | Atlas comunitario con lo autorizado como público o comunidad | P12 | Consentimiento y acta | P | Atlas básico; cartilla en V3 |
| RF-42 | Registro de actores y posiciones previstas por localidad (aprobado, respuesta 5) | P3 | — (insumo de la convocatoria, PL Marco lógico) | I | Corregido el 2026-11-30. Vista Mapa de actores: esperadas frente a declaradas por localidad |
| RF-43 | Registro de formación del equipo y del aval ético | P5 (C5, actividades 5.3 y 5.4) | Consentimiento y acta | P | Campos de configuración, sin documento adjunto |

### Funciones construidas sin paso de origen directo

Están en el código actual. Su origen está en la pestaña Plataforma de PL, no en un paso del método. Se dejan a decisión del investigador.

| Función | Dónde está | Origen declarado | Paso más cercano | Propuesta |
|---|---|---|---|---|
| ⚠ Uso de vistas agregado por rol | `anotarUso`, vista Historia | PL Plataforma §3 («la huella como dato de investigación») | P11 (comprensibilidad y mediación) | Mantener solo si se aprueba como evidencia del indicador de comprensibilidad |
| ⚠ Reproducción de sesión y reconstrucción por fecha | Vista Historia | PL Plataforma §1 («todo cambio deja huella») | P10 | Mantener como medio de verificación de la trazabilidad; confirmar |
| ⚠ Nueve roles con acceso fuera del taller | `js/app.js` | PL Plataforma §2; prompt 17 | P11 | Prevalece el prompt 17 (contradicción 9) |
| ⚠ Línea de tiempo T1, fichas de hito, fronteras reconocidas, libro de códigos y cruces | Vistas | PL Mapas, PL Entrevistas, PL Plataforma §5 | P6, P9, P11 | Origen en el desarrollo técnico, no en ML; confirmar que cuentan como parte de los componentes «submapas» y «entrevistas» |
| ⚠ Modo de alto contraste | Barra superior | PL Plataforma §4 (luz solar) | — (requisito no funcional) | Pasa a RNF-02 |

---

## 4. Requisitos no funcionales

| RNF | Requisito | Origen | Criterio verificable | Estado |
|---|---|---|---|---|
| RNF-01 | **Sin conexión.** El flujo completo de una sesión (M1–M9) funciona sin red; nada se pierde si el equipo se apaga | PL §13 («lista para campo»); PL Plataforma §1; filas M1–M9 | Jornada de ocho horas sin red con cierre forzado a mitad: cero eventos perdidos | P: funciona sin red; falta la prueba de jornada registrada |
| RNF-02 | **Legibilidad en grupo.** Letra legible a tres metros, una acción por pantalla, alto contraste para luz solar en modo taller | PL Plataforma §4, modos de pantalla | Lectura de la pregunta a 3 m por una persona ajena al equipo; contraste AA como mínimo | P: modo taller de letra grande y alto contraste; sin prueba a 3 m |
| RNF-03 | **Tiempo de registro.** Una marca en tres toques; el registro no frena la conversación | PL Plataforma §4; M3 | Tres toques desde la pregunta hasta la marca guardada, medido en el piloto | I (falta medirlo en el piloto) |
| RNF-04 | **Respaldo.** Respaldo automático al cerrar cada sesión y restauración verificada | PL §12 (gobierno de los datos); M9 | Restaurar un respaldo reproduce el mismo estado | I en local; sin copia fuera del equipo |
| RNF-05 | **Privacidad.** Sin nombres de participantes; datos cifrados en los equipos; ningún servicio de terceros; entrevistas visibles solo para investigador y director; categoría 10 sin ubicación exacta | PL §12; PL Plataforma §2–3 | Búsqueda de nombres en exportaciones = 0; almacenamiento cifrado; sin peticiones a otros dominios | P: sin nombres ni terceros; **sin cifrado ni bloqueo por clave** |
| RNF-06 | **Lenguaje llano.** Español de Colombia; términos académicos solo en modo análisis | PL Plataforma §4; CLAUDE.md regla 8 | Revisión de textos de los modos taller y consulta | I (sin revisión externa) |
| RNF-07 | **Ningún dato solo por color.** Lecturas por forma y rótulo | PL Plataforma §4 | Vista en escala de grises legible | I |
| RNF-08 | **Todo número dice cuántos registros lo sostienen** | PL Plataforma §4 | Revisión de cada cifra | P |

---

## 5. Lo que queda fuera de V1

| Fuera de V1 | Versión | Razón metodológica |
|---|---|---|
| Edición directa del mapa por la comunidad | V2 | H6 pone a prueba que el papel primero conserva la autoría; V1 no puede probar esa conjetura si ya la da por refutada (PL §7, §9) |
| Variables consolidadas y estado «validada» | V2 | Las variables emergen del campo en las cuatro localidades; no se consolidan antes de que todas hayan pasado (PL §4, «lo que el marco lógico deja abierto») |
| Giga-mapa completo | V2 | V1 solo aporta la base; la red completa necesita los resultados de todas las sesiones (PL §7) |
| Aplicación de las decisiones de diseño | V2 | V1 registra la cadena hallazgo, evidencia, decisión; el cambio y la nueva prueba son de la versión siguiente (PL §13) |
| Lectura institucional completa | V3 | V1 hace la prueba institucional básica; la validación institucional del dispositivo es de un nivel posterior (PL §6, validación: a V1 le corresponden los instrumentos) |
| Escenarios territoriales | V3 | Requieren variables consolidadas (PL §7) |
| Encuesta de validación | V3 | Valida el dispositivo, no los instrumentos (PL §6 y §13) |
| Cartilla y manual | V3 | Paso 12 completo, fase C |
| Acceso público | V3 | PL Plataforma §2 |
| Pasos 1 y 13 | — | No piden función de plataforma: el paso 1 es anterior a V1 y el paso 13 integra la tesis después de V3 |

---

## 6. Preguntas para el investigador

Son vacíos donde el método no dice lo suficiente para diseñar.

1. **IM-12, cronograma.** ¿Lo lleva la plataforma? El indicador pide que nada se digite a mano, pero el cumplimiento de actividades como «reunir el expediente» no sale de ningún registro de taller. ¿Basta un registro de actividades con mes previsto y fecha de cierre (RF-28)?
2. **IM-05, submapas.** ¿Quién marca un submapa como «impreso y cargado», y en qué momento? ¿Lo hace el cartógrafo en la preparación (M1)?
3. **IM-10, consentimientos.** ¿Las entrevistas cuentan en el mismo indicador que las sesiones, o se reportan por separado?
4. **IM-11, pluralidad.** ¿La posición frente al proceso la declara la persona o la asigna el equipo? ¿Se registra una vez o por sesión?
5. **Paso 3, mapa de actores.** ¿Entra a la plataforma, o queda fuera y solo se compara con los participantes registrados?
6. **Paso 7, giga-mapa.** El ML lo pide como paso propio. ¿Hay un pliego y una sesión de giga-mapa aparte, o se deriva solo de las marcas de las sesiones A, B y C?
7. **Paso 11, validación en V1.** ¿Qué parte de la validación con comunidad, instituciones y pares le toca a V1, además del juicio de expertos sobre instrumentos?
8. **Momento 8.** ¿La prueba institucional usa el mismo formato de ficha, o una valoración más corta?
9. **Funciones sin origen directo** (tabla de la sección 3). ¿Se mantienen, se reformulan como medios de verificación o se quitan?
10. **Valoración de comprensibilidad al cierre (PL §13).** ¿Qué escala se usa? Hoy hay caras en tres niveles, propuestas por el equipo y no tomadas de la fuente.

### 6.1 Respuestas del investigador (2026-11-29)

La respuesta va entre comillas tal como se dio. Después viene lo que cambia en este documento. Las interpretaciones marcadas con **(confirmar)** son lectura del equipo, no del investigador.

| N.º | Respuesta | Qué cambia |
|---|---|---|
| 1 | «Sí» | La plataforma lleva el cronograma. **RF-28** queda aprobado: registro de actividades con mes previsto y fecha de cierre. Es la fuente de IM-12. |
| 2 | «Lo hace Claude» | Nadie del equipo marca los submapas a mano: la plataforma calcula **IM-05** sola desde sus registros. **(confirmado 2026-11-29)** Un submapa cuenta como *cargado* cuando existe en la plataforma para esa sesión, y como *impreso* cuando se generó el kit de mesa de esa sesión. Ver **RF-06**. |
| 3 | «por separado» | **IM-10** se divide en dos: **IM-10a**, sesiones con consentimiento, e **IM-10b**, entrevistas, grupos focales y observaciones con consentimiento. |
| 4 | «la declara la persona y se registra por sesión» | La posición frente al proceso es **autodeclarada**: el equipo no la asigna. Se guarda **en cada sesión** (asistencia), no una sola vez en el participante, y puede cambiar entre sesiones. IM-11 cuenta las posiciones declaradas por localidad. Ver **RF-08**. |
| 5 | «entra a la plataforma» | El mapa de actores inicial (P3) entra a V1. **RF-42** queda aprobado: actores, tipo, localidad y posiciones que se espera tener por localidad, comparadas con las declaradas. |
| 6 | «Se deriva» | No hay sesión ni pliego de giga-mapa aparte: la red sale de las marcas y relaciones de las sesiones A, B y C. **RF-32** se mantiene; P7 no tiene momento propio. |
| 7 | «todos» | En V1 la validación cubre **las tres dimensiones**: comunitaria, institucional y metodológica (pares). Sigue en el **nivel de instrumentos** que PL §6 asigna a V1, así que no contradice la planeación: amplía quién valida, no qué se valida. P11 pasa de «V1 parcial» a «V1 en las tres dimensiones, nivel de instrumentos». Se añade **RF-45**. |
| 8 | «más corta» | En la prueba institucional (M8) no se usa la ficha completa. Se registra una **valoración corta por quiebre**. Se añade **RF-44**. |
| 9 | «se verifican» | Las funciones de la tabla «sin origen directo» **se mantienen**. **(confirmado 2026-11-29)** Cada una queda pendiente de verificación: en campo se comprueba si sirve como medio de verificación de su paso más cercano. Si no sirve, sale en V2. |
| 10 | «definir la escala» | La escala de comprensibilidad **queda por definir** y no sale de la fuente. Las caras de tres niveles se rotulan como provisionales. Ver **RF-26** y la pregunta nueva 11. |

**Requisitos nuevos que salen de las respuestas**

| Código | Requisito | Fila de origen | Componente PL §7 | Estado en el código |
|---|---|---|---|---|
| RF-44 | Valoración institucional corta por quiebre público: entidad, quiebre, reconoce el quiebre (sí, no, en parte), aplicabilidad y comentario. No usa la ficha completa | M8, P8 | Ficha / Matriz | I: Corregido el 2026-11-30. Formato corto en el momento 8 y en la vista institucional |
| RF-45 | Registro de validación de instrumentos en las tres dimensiones: comunidad (comprensibilidad al cierre), instituciones (valoración M8) y pares (juicio de expertos y auditoría) | P11 | Tablero del marco lógico | I: Corregido el 2026-11-30. Pestaña Validación de instrumentos del marco lógico, con registro común |

**Preguntas nuevas**

11. ~~**Escala de comprensibilidad.**~~ Definida por el investigador el 2026-11-30:
    - **Quién y cómo:** la da el grupo al cierre, de forma oral y visual, sin escala escrita obligatoria (Prompts, prompt 13).
    - **Niveles:** tres: se entendió, a medias y no se entendió.
    - **Qué se valora:** cada parte por separado: las preguntas, los mapas y las capas, la ficha y las cuatro lecturas, y el acta.
    - **Desacuerdo:** si el grupo no se pone de acuerdo, se marcan todos los niveles que se dijeron y la parte queda «sin acuerdo». Nada se promedia (regla 3).
12. ~~Interpretaciones de las respuestas 2 y 9.~~ Confirmadas por el investigador el 2026-11-29.

---

## Verificación de los criterios de aceptación

- **Las 22 filas están completas.** P1–P13 y M1–M9 tienen todas las columnas. P1 y P13 declaran que no hay función de plataforma.
- **Cada componente de PL §7 aparece en al menos un requisito.**
  - Mapa base: RF-01
  - Capa normativa: RF-02 a RF-04
  - Capas vividas: RF-10 a RF-13 y RF-39
  - Guía de preguntas: RF-09 y RF-14
  - Ficha de contraste: RF-16 y RF-17
  - Matriz de correspondencia: RF-18 y RF-19
  - Nombrar variables: RF-20 y RF-21
  - Giga-mapa base: RF-32
  - Registro de accesibilidad: RF-30 y RF-31
  - Bitácora y trazabilidad: RF-22 a RF-24 y RF-40
  - Tablero del marco lógico: RF-27 a RF-29
  - Consentimiento y acta: RF-05, RF-07, RF-08 y RF-26
  - Componentes añadidos por el desarrollo técnico. Submapas: RF-06 y RF-33. Entrevistas: RF-34 y RF-35.
- **Los indicadores de la matriz de PL §5 tienen dato de origen.** Los niveles fin, propósito, C1 a C5 y actividades se desglosan en IM-01 a IM-12 (IM-10 dividido en 10a y 10b), y cada uno tiene su dato en la sección 1. IM-12 depende de RF-28, que no existe todavía.
- **Ningún requisito sin paso que lo origine.** Las funciones construidas que no lo tienen quedan señaladas aparte.

*Detenido a la espera de revisión.*

## 7. Requisitos añadidos por los prompts 4 a 25 (2026-11-30)

Todos son de V1, salvo donde se indica. «I» = implementado; «P» = parcial; «N» = no implementado.

| RF | Requisito | Origen | Versión | Estado | Dónde |
|---|---|---|---|---|---|
| RF-46 | Almacén del equipo con espacio para fotos y audio, que no pierde datos al cerrar | Prompt 4; RNF-01 | V1 | I | `js/almacen.js` (IndexedDB) |
| RF-47 | Cifrado en el equipo, bloqueo por clave y cierre por inactividad | Prompt 4 y 5; PL §12 | V1 | I | `js/cifrado.js`, `js/app.js` |
| RF-48 | Copia automática al cerrar la sesión, descargada fuera del equipo; restauración verificada | Prompt 4; RNF-04 | V1 | I | `respaldar`, `restaurar`, `js/copias.js` |
| RF-49 | Juntar los registros de dos equipos sin descartar ninguno; conflictos a la vista | Prompt 4 y 19 | V1 | I | `fusionar`, `conflictos` |
| RF-50 | Exportación completa en formatos abiertos (GeoJSON, CSV, JSON, imágenes) | Prompt 4 y 14 | V1 | I | `exportacionCompleta` |
| RF-51 | Relato en audio, con límite de tamaño | Prompt 4 y 8 | V1 | I | Momento 3 |
| RF-52 | Nueve roles con matriz de permisos verificada en el núcleo | Prompt 17; PL Plataforma §2 | V1 | I | `PERMISOS`, docs/12 |
| RF-53 | Acceso por invitación para equipo, comité, funcionarios y expertos | Prompt 17 | V1 | I | Tras la auditoría del 2026-11-30: las invitaciones se pueden crear también sin EJEMPLO |
| RF-54 | Retiro de un solo aporte por la persona | Prompt 17; PL §12 | V1 | I | Tras la auditoría del 2026-11-30: botón «Retirar este aporte» en «Lo que yo aporté» |
| RF-55 | Consentimiento propio para quien llega tarde | Prompt 5 | V1 | I | Presentación; `alertas` |
| RF-56 | Categoría 10: revisión de nombres de personas antes de guardar | Prompt 5; PL §12 | V1 | I | `validar.marca` |
| RF-57 | Registro de eventos también para restaurar, juntar, importar y reiniciar; conteo de bloqueos | Prompt 18 | V1 | I | `js/store.js` |
| RF-58 | Servidor institucional y sincronización en línea | Prompt 19; PL Plataforma §9 | V2 | N | Diseñado en docs/03; custodio POR DEFINIR |
| RF-59 | Capas por submapa y por escala; norma apagada por defecto en todas las vistas | Prompt 7 y 20 | V1 | I | Mesa de capas, Fronteras |
| RF-60 | Mapas de la tesis como referencia con procedencia y visibilidad por rol | Pedido del investigador, 2026-11-30 | V1 | I | docs/13 |
| RF-61 | Mapa base real por niveles (M0, localidad, centro poblado) | Prompt 20; PL Mapas | V1 | N | Depende de los archivos oficiales |
| RF-62 | Libro de códigos con definición, ejemplo y criterios; temas de segundo ciclo | Prompt 22 | V1 | I | Libro de códigos |
| RF-63 | Cruces de análisis exportables y cruce libre | Prompt 22 | V1 | P | Falta tipo de hito por dimensión |
| RF-64 | Intercambio en formato abierto con programas de análisis cualitativo | Prompt 22 | V2 | N | Hoy: JSON propio documentado |
| RF-65 | Cierre de perfiles de entrevista, rechazado con una sola posición | Prompt 21 | V1 | I | `cerrarPerfil` |
| RF-66 | Entrevista sobre mapa; audio y transcripción cifrados; retiro de nombres en transcripciones | Prompt 21 | V2 | N | En V1 la entrevista guarda síntesis y segmentos |
| RF-67 | Índice de asimetría de accesibilidad | Prompt 10 y 24 | V1 | I | docs/07 |
| RF-68 | Cuaderno de análisis ligado a vista y filtros; comparación entre localidades | Prompt 23 y 24 | V1 | I | Cuaderno y comparación |
| RF-69 | Sugerencias de codificación y variables homónimas | Prompt 24; alcance por versión | V2 | N | Fuera de V1 por la tabla de alcance |
| RF-70 | Paquete de territorio e instantáneas citables | Prompt 24 | V1 (base) | P | Instantánea con huella; el paquete exporta norma y localidades |
| RF-71 | Informe de ajustes del juicio de expertos con historia de versiones | Prompt 12 | V1 | I | docs/08 |
| RF-72 | Kit de mesa completo con código de sesión en cada hoja | Prompt 13 | V1 | P | Falta mapa base por localidad con escala |
| RF-73 | Salidas con nivel de visibilidad declarado y sin códigos de personas | Prompt 14 | V1 | I | `exportar*` |
| RF-74 | Sistema visual con contraste verificado y objetivos táctiles | Prompt 6 y 25 | V1 | I | docs/05 |

### Alcance por versión (copiado de PL Plataforma §10)
| Función | V1 | V2 | V3 |
|---|---|---|---|
| Taller sin conexión, mesa de capas, fichas y matriz | Sí | Sí | Sí |
| Sistema de 25 submapas | Sí | Ajustado | Ajustado |
| Registro de entrevistas y triangulación | Sí | Sí | Sí |
| Roles: equipo, expertos, funcionarios, lectura para participantes | Sí | Sí | Sí |
| Registro de eventos y vista «qué cambió» | Sí | Sí | Sí |
| Vistas: capas, fronteras, matriz, asimetría, línea de tiempo, tablero general | Sí | Sí | Sí |
| Vistas: giga-mapa completo, flujos, comparación, mapa de categorías, versiones | Básicas | Sí | Sí |
| Seguimiento de variables | Hasta «triangulada» | Completo | Completo |
| Sugerencias de codificación y variables homónimas | No | Sí | Sí |
| Edición directa por participantes | No | Sí | Sí |
| Relato guiado, atlas a demanda, escucha de relatos | No | Sí | Sí |
| Expediente vivo, encuesta de validación, acceso público, escenarios | No | No | Sí |
| Paquete de territorio e instantáneas citables | Base | Sí | Sí |

Los requisitos RF-01 a RF-45 de la sección 3 son todos de V1. Ningún requisito de V2 o V3 está activo: RF-58, RF-64, RF-66 y RF-69 quedan sin implementar a propósito.

### Cada sección de las pestañas técnicas tiene requisito
| Pestaña y sección de PL | Requisitos |
|---|---|
| Marco lógico: indicadores, metas, cronograma, co-diseño | RF-27 a RF-29, RF-28, RF-42, RF-52 |
| Mapas y submapas: 25 submapas, hitos, convenciones, datos del caso | RF-06, RF-33, RF-59 a RF-61 |
| Entrevistas y técnicas: entrevistas, triangulación, saturación, libro de códigos | RF-34, RF-35, RF-62 a RF-66 |
| Plataforma §2: roles | RF-52 a RF-54 |
| Plataforma §3: registro de eventos | RF-22, RF-40, RF-57 |
| Plataforma §4: modos de pantalla y legibilidad | RNF-02, RNF-06 a RNF-08, RF-74 |
| Plataforma §5: vistas | RF-18, RF-19, RF-30 a RF-32, RF-68 |
| Plataforma §6: seguimiento de variables | RF-20, RF-21 |
| Plataforma §8: automatización y salvaguardas | RF-67, RF-69, RF-70 |
| Plataforma §9: arquitectura | RF-46 a RF-51, RF-58 |
| Plataforma §10: alcance por versión | Tabla anterior |

### Requisitos no funcionales: estado al 2026-11-30
| RNF | Estado |
|---|---|
| RNF-01 Sin conexión | I. Falta la prueba de jornada en el equipo real (docs/03 §6) |
| RNF-02 Legibilidad en grupo | P. Contraste verificado; falta la lectura a tres metros |
| RNF-03 Tiempo de registro | I. Falta medirlo en el piloto |
| RNF-04 Respaldo | I. Copia fuera del equipo al cerrar |
| RNF-05 Privacidad | I. Cifrado y bloqueo por clave |
| RNF-06 Lenguaje llano | I. Sin revisión externa |
| RNF-07 Ningún dato solo por color | I |
| RNF-08 Todo número con sus registros | I |

## Registro de cambios
- **2026-11-30.** Metas de IM-04 e IM-12 fijadas a pedido del investigador. RF-36 pasa a implementado: umbral de validez de contenido fijado con criterios publicados (docs/08-validez.md). Las decisiones de PL §14 quedan resueltas en docs/00-contradicciones.md.
- **2026-11-30.** Prompts 4 a 25: sección 7 con los requisitos RF-46 a RF-74, la tabla de alcance por versión copiada de PL, la comprobación sección por sección y el estado de los requisitos no funcionales.
- **2026-11-30 (auditoría).** Estados corregidos en RF-03, 06, 10, 15, 22, 24, 26, 31, 37, 38, 39, 53 y 54, según docs/10-auditoria.md.
