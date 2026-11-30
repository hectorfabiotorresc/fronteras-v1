# Bitácora

## 2026-11-29 · Sesión 1 — Primera construcción navegable

**Pedido:** «Crear plataforma interactiva para el prototipo Fronteras siguiendo las instrucciones de los prompts.»

**Desviación del protocolo, a sabiendas.** El documento de prompts pide un prompt por sesión y aprobación explícita antes de escribir código (prompts 1 a 6). Esta sesión construyó en una sola pasada una versión navegable que cubre el núcleo de los prompts 1, 3, 5, 6–11, 13, 14, 17, 18, 20–25 sobre datos de EJEMPLO. Debe leerse como **prototipo para revisar**, no como entrega aprobada de cada prompt. Las puertas de aprobación que piden los prompts siguen abiertas (ver «Pendiente»).

### Hecho
- `CLAUDE.md` con glosario, jerarquía de fuentes y las reglas no negociables, cada una con su sostén.
- `docs/00-contradicciones.md` con 14 diferencias entre fuentes.
- Núcleo de datos por eventos (`js/store.js`): cada acción es un evento firmado que solo se añade; el estado se calcula desde los eventos; reconstrucción en cualquier fecha; respaldo y restauración; retiro de consentimiento con borrado real en datos, respaldos locales, fotos y salidas.
- Instrumento copiado textual de CC: 10 categorías, 50 preguntas, nota ética de la categoría 10 (`js/fuentes.js`).
- Flujo de sesión en los 9 momentos (`js/taller.js`), con consentimiento obligatorio, pregunta en pantalla grande, registro de marca en tres toques con lectura en voz alta, categoría 10 cerrada por defecto, capa normativa bloqueada durante el dibujo, superposición, fichas con los campos de ML §4.1, nombrar sin sugerencias, decisiones, lectura institucional separada, acta con fecha de devolución obligatoria y registro del piloto.
- Vistas: tablero general, mesa de capas, capa normativa y expediente, matriz, ficha con cadena completa, variables con seis estados (V1 hasta «triangulada»), fronteras reconocidas, accesibilidad T4, línea de tiempo T1, 25 submapas, fichas de hito, giga-mapa básico, marco lógico vivo, trazabilidad, entrevistas y triangulación, libro de códigos y cruces, juicio de expertos, historia y reproducción, mi huella, lectura institucional, atlas comunitario, datos y ética, kit de mesa imprimible.
- Nueve roles con vista de inicio, color de firma, modo de pantalla y visibilidad por nivel.
- Funciona sin conexión (service worker) y sobrevive al cierre (cada evento se guarda al instante).
- 19 pruebas automáticas del núcleo: `node tests/run.mjs` → 19 pasan, 0 fallan.
- Recorrido en el navegador: sesión piloto nueva en Samaná de principio a fin; 28 vistas × 7 roles sin errores.

### Decisiones tomadas y su razón
- **Sin dependencias ni compilación** (HTML, CSS y JavaScript de módulos). Razón: funciona sin red y en equipos modestos desde el primer día; la arquitectura definitiva sigue pendiente del prompt 4.
- **Mapa base inventado y rotulado** («MAPA BASE DE EJEMPLO — no representa el territorio»). Razón: regla 6; no hay archivos oficiales en la carpeta de la tesis (PL Mapas §11).
- **Retiro en marcas grupales:** si la marca tiene un solo aportante, se borra; si tiene varios, se quita el código de quien se retira y la marca se conserva. Razón: el trazo es del grupo. *Requiere confirmación del investigador.*
- **Índice de asimetría y fórmulas de validez no aplicadas como resultado:** se muestran los registros y las fórmulas propuestas, a la espera de aprobación (prompts 10 y 12).

### Pendiente (depende del equipo o de aprobación)
- Revisar y aprobar CLAUDE.md y contradicciones (prompt 1); resolver las decisiones de PL §14 antes del modelo definitivo (prompt 3).
- Matriz de trazabilidad método → requisitos (prompt 2) y documento de arquitectura (prompt 4): **no escritos**.
- Cifrado local, bloqueo por clave y cierre por inactividad (prompt 5): **no implementados**; hoy se guarda sin cifrar en el almacenamiento del navegador (~5 MB).
- Servidor, base espacial, sincronización entre equipos (prompt 19): **no implementados**.
- Documento para el comité de ética (prompt 5), procedimiento de carga normativa (docs/06), guía del facilitador y auditoría independiente (prompt 15): **no escritos**.
- Audio de relatos, transcripción local y herramienta para retirar nombres: **no implementados**.
- Matriz de marco lógico de la tesis (fin, propósito, C1–C3): falta copiarla textual de la Candidatura.
- Tabla «quién diseña qué»: no se encontró en el texto extraído; confirmar su ubicación.
- Archivos oficiales (IGAC, DANE, expediente de la Ordenanza 327, esquemas de ordenamiento): sin ellos la capa normativa sigue siendo de EJEMPLO.

### Preguntas para el investigador
1. ¿El elemento normativo de una ficha cuenta como fuente «documento» en la triangulación? (contradicción 14)
2. ¿Cómo se retira a una persona de una marca dibujada por varias?
3. ¿Qué fórmula de asimetría de accesibilidad se aprueba? (docs/07)
4. ¿Umbrales de CVR e I-CVI y número de expertos? (docs/08)
5. ¿Quién custodia los datos y por cuánto tiempo?

## Sesión: Prompt 2 — del método a los requisitos

### Hecho
- `docs/01-metodo-a-requisitos.md`: matriz de trazabilidad con 22 filas (13 pasos de ML Tabla 2 y 9 momentos de PL §8), 43 requisitos funcionales con fila de origen y estado en el código, 8 no funcionales, lo que queda fuera de V1 con su razón y 10 preguntas.
- Contradicciones 15 a 17 añadidas a `docs/00-contradicciones.md`.
- No se tocó código.

### Brecha encontrada
- El tablero (`indicadores()` en `js/store.js`) cuenta los indicadores de ML Tabla 2, no los 12 de PL Marco lógico §7. Sin conteo hoy: localidades con acta (IM-01), submapas disponibles (IM-05), fichas completas (IM-07), proporción de hallazgos trazables (IM-08), pluralidad de posiciones (IM-11) y cronograma (IM-12, sin registro donde apoyarse). Fuente normativa completa (IM-03) y piloto (IM-06) solo están como condición en `criterios()`. Preguntas validadas (IM-04) e hipótesis con estado (IM-09) se calculan en otras vistas.
- Sin requisito implementado: registro de actores y posiciones previstas (paso 3), registro de actividades del cronograma, chequeo de submapas por sesión.
- Funciones sin paso de origen directo (origen en PL Plataforma): uso de vistas por rol, reproducción de sesión, nueve roles, vistas de T1, hitos, fronteras y códigos. Quedan a decisión del investigador.
- Pasos 1 y 13 no piden función de plataforma.

### Pendiente
- Revisión y aprobación de docs/01 por el investigador antes de corregir el tablero.

## 2026-11-29 · Rediseño visual (pedido del investigador: «más elegante, sin el amarillo»)
- Paleta nueva en `css/estilos.css`: blanco de archivo y tinta grafito, líneas finas, sombras suaves. Se quitaron el fondo crema, la franja mostaza de EJEMPLO y los ocres.
- Las dos voces mantienen igual peso: azul pizarra (norma) y óxido (vivido). Las lecturas siguen distinguiéndose por forma y rótulo, no solo por color.
- La franja de EJEMPLO sigue visible en todas las pantallas, ahora en tinta oscura con un sello «EJEMPLO».
- Colores fijos del mapa, del ícono y del manifiesto ajustados a la paleta. Caché del service worker en 0.2.0.
- Pendiente: el sistema visual completo del prompt 25 y una revisión formal de contraste (WCAG).

## 2026-11-29 · Respuestas a las 10 preguntas del prompt 2
- Quedaron en `docs/01-metodo-a-requisitos.md` §6.1, con lo que cambia en cada caso.
- **Indicadores:** IM-10 se divide en sesiones (10a) y entrevistas (10b). IM-05 lo calcula la plataforma sola. IM-12 tendrá un registro de cronograma (RF-28, aprobado).
- **Posición frente al proceso:** la declara la persona y se guarda en cada sesión. El código actual la guarda una sola vez en el participante, y eso hay que corregirlo.
- **Requisitos:** se aprueba RF-42 (mapa de actores) y se añaden RF-44 (valoración institucional corta) y RF-45 (validación de instrumentos en las tres dimensiones).
- **Giga-mapa:** sale de las marcas; no hay sesión propia.
- **Funciones sin origen directo:** se mantienen, sujetas a verificación.
- **Escala de comprensibilidad:** por definir. Las caras son provisionales.
- Lecturas de las respuestas 2 y 9 confirmadas. **Pendiente:** escala de comprensibilidad (pregunta 11) y aprobación del documento.

## 2026-11-30 · Aprobación del documento de requisitos
- El investigador aprueba `docs/01-metodo-a-requisitos.md`. Queda abierta la escala de comprensibilidad (pregunta 11, RF-26).
- Se empieza a corregir el código según el documento.
- **Cambios en el código** (24 pruebas pasan; revisado en el navegador, sin errores en consola):
  - **Tablero:** cuenta los 12 indicadores de la planeación (IM-01 a IM-12, con IM-10a sesiones e IM-10b entrevistas). Cada cifra dice de cuántos y exporta sus registros. IM-04 no muestra cifra mientras no se fije el umbral.
  - **IM-05:** lo calcula la plataforma sola. Un submapa previsto de la sesión cuenta cuando se generó el kit de mesa de esa sesión. El kit ahora se imprime por sesión.
  - **Posición frente al proceso:** se guarda en cada sesión. Quien vuelve a otra sesión la declara de nuevo. Los registros viejos con una sola posición se siguen leyendo.
  - **Cronograma (RF-28):** pestaña nueva en el marco lógico. Es la fuente de IM-12.
  - **Mapa de actores (RF-42):** vista nueva. Compara, por localidad, las posiciones que se espera oír con las declaradas.
  - **Valoración institucional corta (RF-44):** entidad, quiebre, si lo reconoce (sí, en parte, no), aplicabilidad y comentario. Se usa en el momento 8 y en la vista institucional.
  - **Validación de instrumentos (RF-45):** pestaña nueva en el marco lógico con comunidad, instituciones y pares, más un registro común.
  - La escala de comprensibilidad del cierre queda rotulada como provisional.
  - Caché del service worker en 0.3.0.
- **Pendiente:** escala de comprensibilidad (pregunta 11); metas «por definir» de IM-04 e IM-12; umbrales de validez de contenido.

## 2026-11-30 · Escala de comprensibilidad (pregunta 11)
- **Definida por el investigador:**
  - **Quién y cómo:** la da el grupo al cierre, de forma oral y visual, sin escala escrita obligatoria (fuente: Prompts, prompt 13).
  - **Niveles:** tres: se entendió, a medias y no se entendió.
  - **Qué se valora:** cada parte por separado: las preguntas, los mapas y las capas, la ficha y las lecturas, y el acta.
  - **Desacuerdo:** se marcan todos los niveles que se dijeron y la parte queda «sin acuerdo». No se promedia.
- **En el código:**
  - el cierre pide una valoración por parte y deja marcar varios niveles;
  - la pestaña «Validación de instrumentos» cuenta sesiones por parte y nivel, con una columna «sin acuerdo»;
  - los registros anteriores a la escala se muestran aparte como «dispositivo completo»;
  - se quitó el rótulo «escala provisional».
- **Corrección de paso:** la ficha de verificación seguía leyendo el formato viejo de la lectura institucional; ahora lee también el formato corto (RF-44).
- 25 pruebas pasan. No quedan preguntas abiertas en el documento de requisitos.

## 2026-11-30 · Metas, umbrales y prompt 3 (pedido del investigador: «Definir las metas y los umbrales; pasar al prompt 3. No preguntar más, seguir ejecutando y entregar plataforma»)

### Metas y umbrales
Se fijaron sin preguntar más, con criterios publicados o tomados de la propia planeación. Quedan sujetos a revisión del investigador.
- **IM-04, meta:** 100 % de los ítems sobre el umbral, después del ajuste. Sale del criterio de campo de PL §5 (C2).
- **IM-12, meta:** 100 %: cada actividad cerrada en su mes. Es coherente con las demás metas de la matriz. Un retraso no se borra: cuenta como tarde.
- **Umbral de validez de contenido** (docs/08-validez.md). Un ítem supera el umbral si cumple las dos condiciones:
  - **CVR:** el mínimo según el número de expertos (Lawshe, 1975, con el cálculo exacto de Ayre y Scally, 2014);
  - **I-CVI:** 1,00 con 3 a 5 expertos y 0,78 con 6 o más (Lynn, 1986, retomado por Polit y Beck, 2006).
- **Referencia para el instrumento completo:** S-CVI/Ave de 0,90 o más. No entra en IM-04.
- **Panel mínimo:** 5 expertos. El investigador puede escribir otros umbrales; si lo hace, mandan los suyos.
- **Bibliografía:** Ayre y Scally (2014) y Lynn (1986) deben añadirse a la de la tesis.

### Decisiones de PL §14
El protocolo pide resolverlas antes del prompt 3. Se adoptaron las propuestas de la propia planeación (docs/00-contradicciones.md).
- **Siguen abiertas:**
  - las cifras del caso, que se fijan desde el expediente;
  - el custodio de los datos y el aval ético (prompt 5).
- **Los cuatro criterios de validación:** la Candidatura consultada no los enumera. Habla de cuatro niveles y tres dimensiones.

### Prompt 3 · Modelo de datos
- `docs/02-modelo-de-datos.md` contiene:
  - las dimensiones que el modelo sostiene;
  - el registro de eventos y el diagrama entidad-relación;
  - las entidades con sus reglas, las decisiones del modelo y los límites.
- `tipos/modelo.ts`: tipos de todas las entidades. Solo se revisa la sintaxis: no hay compilador de TypeScript instalado.
- **Tres sesiones de EJEMPLO completas** en `docs/ejemplos/tres-sesiones-EJEMPLO.json`, generadas con `node tests/exportar-ejemplos.mjs`. La sesión de Norcasia quedó cerrada con:
  - un desacuerdo entre G1 y G2 sobre la celda G5;
  - variable, falla, acta y valoración.
- **Criterios de aceptación:** los tres se cumplen y cada uno tiene su prueba.
  - Las 50 preguntas se comparan palabra por palabra con `Categorias_Cartografia.docx`, con un lector de .docx sin dependencias.
  - Se conserva el desacuerdo sobre la misma zona.
  - Se reconstruye la cadena desde cualquier decisión.

### Cambios en el código
- **Juicio de expertos:**
  - muestra la regla, los mínimos por ítem y el resultado;
  - el experto ya no ve las calificaciones de los demás;
  - informe de ajustes con comentarios del panel y versión corregida;
  - historia de versiones;
  - descarga en JSON y CSV.
- **Ítems ajustados:** se vuelven a calificar. El kit, el taller y la ficha de submapas usan la versión vigente. La fuente no se toca.
- **Trazabilidad:** cadena completa por decisión, que sigue la evidencia hasta la marca y la lámina. Lo retirado aparece como «ya no existe».
- **Giga-mapa:**
  - lista cerrada de las seis capas de ML §4.2;
  - selector de capa al añadir una relación;
  - la plataforma no guarda una relación sin capa válida.
- **Pruebas:** 35 pasan, antes 25. Caché del service worker en 0.4.0.

### Pendiente
- Revisión del investigador de las metas, los umbrales, las decisiones de §14 y el modelo de datos.
- Prompt 4 (arquitectura e ingeniería), prompt 5 (ética, custodio y aval) y prompt 25 (sistema visual y revisión WCAG).

## 2026-11-30 · Prompts 4 a 25, ejecutados decidiendo (pedido del investigador: «Ejecutar todos los prompts decidiendo. No parar hasta entregar la plataforma» y «Mostrar los mapas también»)

Ningún paso se detuvo a esperar revisión. Cada decisión quedó escrita aquí y en su documento, sujeta a revisión del investigador. Versión 0.5.0.

### Decisiones tomadas sin preguntar
- **Arquitectura (prompt 4):** aplicación sin compilación ni dependencias; almacén en IndexedDB; registro de eventos; cifrado con PBKDF2 (600 000 iteraciones) y AES-GCM; sincronización por archivo sin servidor; exportación en ZIP propio; mapa en SVG; pruebas con node. Nueve registros en `docs/decisiones/`. Las cifras técnicas se verificaron en MDN y OWASP el mismo día.
- **Ética (prompt 5):**
  - el atlas comunitario no lleva la categoría 10;
  - quien llega tarde necesita consentimiento propio;
  - cierre por inactividad a los 15 minutos, o 60 con sesión en curso;
  - una sesión que no es de EJEMPLO ni de ensayo, sin aval registrado, queda señalada.
- **Mapas de la tesis:** no son el mapa base ni elementos normativos, porque traen límites y no declaran fuente. Se muestran como referencia, rotulados DATO POR VERIFICAR, solo al equipo por defecto y nunca durante el dibujo. La proposición proyectual lleva aviso de neutralidad. No se transcribió ningún nombre ni límite.
- **Índice de asimetría (prompts 10 y 24):** razón de medianas; declarado y medido por separado; vacío si falta un destino.
- **Permisos (prompt 17):** matriz única verificada en el núcleo; invitaciones por rol con huella del código.
- **Alcance:** lo que la tabla de PL deja para V2 o V3 no se activó (servidor, sugerencias, homónimas, edición por participantes, acceso público).

### Hecho en el código
- **Prompt 4:**
  - `js/almacen.js`, `js/cifrado.js`, `js/copias.js` y `js/zip.js`;
  - traslado automático desde localStorage;
  - identificador de equipo en cada evento;
  - `fusionar` y `conflictos`;
  - respaldo con huella y restauración verificada;
  - copia que se descarga sola al cerrar la sesión;
  - indicador «guardando… / guardado».
- **Prompt 5:** revisión de nombres en la categoría 10; consentimiento tardío; retiro que alcanza respaldos, fotos, audio y lo que llega de otro equipo.
- **Prompts 6 y 25:**
  - una sola acción principal por pantalla;
  - frases llanas en lugar de «quiebre» en el taller;
  - objetivos de 44 px en modo taller;
  - botón de menú con texto;
  - pantalla del momento 1;
  - contraste calculado y dos colores corregidos;
  - vista de componentes.
- **Prompt 7 y 20:**
  - capas por submapa vivido y por escala de la norma;
  - norma apagada también en el mapa de fronteras;
  - fuente del elemento al tocarlo en la superposición;
  - tabla «por zona»;
  - archivo de respaldo guardado con su huella;
  - geometría oficial conservada sin reproyectar;
  - vista **Mapas de la tesis**.
- **Prompt 8:** relato en audio; borrador de la marca y tiempos del piloto que sobreviven a un cierre; foto de la lámina con huella en el evento.
- **Prompts 9 a 12:**
  - foto de la lámina y audio en el detalle de la marca;
  - «qué pide cambiar» en la tarjeta de la ficha;
  - registro de la nueva prueba en la trazabilidad;
  - criterio de hipótesis calculado desde los registros;
  - suficiencia, claridad y coherencia a la vista en el juicio de expertos.
- **Prompt 13:** hojas nuevas del kit (asistentes, marcas, lámina normativa con fuentes, cartelera de la matriz, cierre y piloto, mapas de la tesis en pliego) y código de sesión en cada hoja.
- **Prompt 14:** salidas en el núcleo con su nivel de visibilidad; sin códigos de participantes fuera del equipo; traspaso a V2 en el orden de PL §13; una muestra de cada salida en `docs/ejemplos/`.
- **Prompt 17 y 18:** `PERMISOS` y `puedeEscribir`; retiro de un solo aporte; constancia de restaurar, juntar, importar y reiniciar; conteo de bloqueos; «lo nuevo» por usuario.
- **Prompts 21 a 24:** cierre de perfiles; libro de códigos con temas; cruce libre exportable; cuaderno de análisis; comparación entre localidades.

### Errores que encontraron las pruebas nuevas
- La lectura institucional y el expediente para roles externos sacaban los **códigos de quienes aportaron** cada marca. Corregido.
- El atlas dejaba pasar la **categoría 10** a participantes. Corregido.
- El texto de apoyo sobre fondo gris no alcanzaba el contraste mínimo (4,40 frente a 4,5). Corregido.

### Verificación
- 53 pruebas pasan (`node tests/run.mjs`).
- En el navegador:
  - las 27 vistas cargan sin errores;
  - el cifrado se activó y la clave equivocada no abrió;
  - el borrador de una marca sobrevivió a una recarga;
  - el momento 4 mostró la fuente al tocar la norma;
  - los tres mapas se ven con su procedencia.
- **No se verificó:** la jornada de ocho horas en un equipo real, la grabación de audio con micrófono, la impresión del kit en papel ni el uso con lector de pantalla.

### No hecho, con su razón
- **Mapa base real y niveles M0, localidad y centro poblado:** faltan los archivos oficiales.
- **Servidor y sincronización en línea:** V2; falta custodio.
- **Carpeta `kit/` con PDF:** no hay cómo imprimir a PDF desde aquí sin instalar un navegador automatizado.
- **Compilador de TypeScript:** no se descargó; los tipos solo se revisan en su sintaxis.
- **Formato estándar de intercambio cualitativo, entrevista sobre mapa, transcripciones cifradas, sugerencias y homónimas:** V2.

## 2026-11-30 · Auditoría independiente (prompt 15) y correcciones · versión 0.5.1

Un agente que no participó en la construcción auditó la versión 0.5.0. El informe completo, con el estado de cada brecha y su prueba, está en `docs/10-auditoria.md`.

### Lo que encontró
- **Dos brechas que bloqueaban el campo:**
  - sin los datos de EJEMPLO no se podían guardar el aval, las hipótesis ni las invitaciones;
  - la norma oficial se guardaba pero no se dibujaba.
- **Once que debían corregirse.** Las más serias:
  - «Historia» mostraba a roles externos cómo cambió la posición de una persona;
  - el índice de asimetría fundía con una mediana lo que dijeron grupos distintos;
  - varios criterios se cumplían con cualquier texto;
  - «Borrar todo» estaba al alcance del relator;
  - el retiro dejaba el relato copiado en la ficha.

### Lo que se corrigió
- **Arranque en limpio:** al abrir se crea lo mínimo (configuración, ocho hipótesis, familias). Los criterios nunca cuentan EJEMPLO ni ensayos; los indicadores dicen cuándo cuentan EJEMPLO.
- **Plano oficial:** la mesa dibuja las geometrías oficiales sin reproyectar, con encuadre que el investigador fija; las marcas ubicadas ahí guardan coordenadas reales (`js/geo.js`, docs/13 §5).
- **Privacidad:** fuera del equipo solo se ve una lista cerrada de tipos de registro; relaciones y recuerdos siguen la visibilidad; la presentación ya no muestra la posición de nadie.
- **Disenso:** un índice de asimetría por grupo; la variable con dos lecturas de la misma zona queda «en disputa».
- **Criterios:** aval con fecha de vigencia; formación con fecha; jornada sin conexión con fecha y resultado; casilla «leímos el acta», obligatoria para cerrar.
- **Aval:** una sesión real no abre sin aval vigente; solo abre si es de EJEMPLO o un ensayo del equipo.
- **Núcleo:** firma obligatoria; categoría como número; sin consentimiento no hay marca; sello en la marca digitada después del cierre.
- **Borrado y retiro:** «Borrar todo» solo para el investigador, con copia previa; el retiro alcanza el relato copiado; botón para retirar un solo aporte.
- **Rótulos:** EJEMPLO por fila y en lo impreso; «POR VERIFICAR» en el mapa y en el kit; consentimiento rotulado como borrador; frases llanas donde quedaban términos del método.
- **Kit:** imprime solo los mapas de la tesis autorizados para la comunidad.

### Lo que no se corrigió
- **Mapa base real y archivos oficiales:** dependen del equipo. Sin ellos no hay campo.
- **El código del participante es su única llave:** así lo pide la planeación. El riesgo quedó escrito en docs/04 §6.
- **Un nombre puede colarse en un campo de texto:** no hay forma fiable de detectarlo.
- **IM-05 cuenta kits generados, no papel impreso.**
- **Cadena de huellas entre eventos:** V2.

### Verificación
- 60 pruebas pasan; siete llevan el nombre de la brecha que demuestran.
- En el navegador:
  - arranque en limpio, con el aval y la formación guardados desde la pantalla;
  - carga de un GeoJSON ficticio y una marca ubicada sobre el plano oficial;
  - barrido de las 27 vistas sin errores;
  - barrido como participante sin términos académicos y sin acceso a la historia de posiciones.
- **No se repitió la auditoría con otro agente independiente.** Conviene hacerlo antes del piloto.

## 2026-11-30 · Mapa base real para trabajar sin conexión · versión 0.6.0 (pedidos del investigador: «Buscar mapas…» y «Bajar offline maps o algo por el estilo que permita hacer los mapas precisos»)

### Descargado
- **Qué:** hidrografía, cuerpos de agua, vías, caminos, lugares con nombre y cerros del área de Samaná y Norcasia.
- **De dónde:** OpenStreetMap, por la interfaz Overpass. Datos al 2026-11-30.
- **Tamaño:** 7,9 MB la descarga; 1,7 MB ya convertida en cuatro capas GeoJSON (`mapas/base/`).
- **Licencia:** ODbL: crédito obligatorio a «© colaboradores de OpenStreetMap».
- **Sin límites administrativos**, como pide la planeación para el mapa base.
- **No se descargó nada de Google:** sus condiciones no permiten armar un mapa propio con sus datos.

### En la plataforma
- Vista **Mapa base real**: acercamiento hasta × 16, escala gráfica real, capas que se encienden y se apagan, botón «Ir a» por localidad y descarga en SVG.
- El investigador puede activarlo como **plano de trabajo de la mesa**. Las marcas se ubican sobre el mapa real y guardan longitud y latitud. Los datos de EJEMPLO no se dibujan ahí.
- El kit imprime el plano de trabajo. La aplicación guarda el mapa para usarlo sin conexión.
- Los archivos oficiales en grados (WGS 84 o MAGNA-SIRGAS geográfico) se dibujan sobre el mismo plano.

### Decisiones
- OpenStreetMap es mapa base **de trabajo**, rotulado «no oficial». El del IGAC sigue siendo el que pide la planeación (`docs/decisiones/0010`).
- Por defecto la mesa sigue en el plano de EJEMPLO. Pasar al mapa real es una decisión firmada del investigador.

### Verificación
- 62 pruebas pasan. Una vigila que el mapa base no traiga límites y que tenga procedencia y licencia.
- En el navegador: el mapa se dibuja en 17 ms, con 1 303 trazos; a × 4 sobre San Diego se ven la laguna, los caseríos y la escala de 2 km; activado como plano, la mesa y el kit lo usan; se puede volver al plano de EJEMPLO.
- **No se verificó** la exactitud de los datos contra una fuente oficial ni en el terreno.

### Pendiente
- Límites oficiales (municipales, corregimentales y veredales), con su fuente.
- Cartografía base del IGAC y relieve.

## 2026-11-30 · Límites oficiales descargados y fuentes de mapas · versión 0.6.1

### Búsqueda de fuentes
- Un agente revisó en línea 17 grupos de fuentes: IGAC, DANE, OpenStreetMap, alcaldías, Gobernación, Corpocaldas, Parques Nacionales, relieve y Google. El resultado, con los enlaces comprobados, está en `docs/15-fuentes-de-mapas.md`.
- **Google:** sus condiciones permiten mostrar y citar, y prohíben usar sus mapas para crear otro conjunto de datos cartográficos. No se usa como fuente.

### Descargado
- **Límites municipales de Samaná y Norcasia** (IGAC, oficial): 2 polígonos, 426 KB. El servicio registra para Norcasia la Ordenanza No. 327 de 1999.
- **Veredas de referencia** (DANE, 2025; no oficial): 53 polígonos, 1,6 MB. Samaná 36 y Norcasia 17.
- Quedan en `mapas/oficiales/`, con quién los hizo, cuándo se consultaron y qué valor tienen.

### En la plataforma
- **Capa normativa → Límites descargados:** un botón por conjunto. Cada elemento entra con su fuente y rotulado POR VERIFICAR.
- La geometría queda en el archivo y el registro guarda solo la referencia: los eventos no crecen.
- Se dibujan sobre el mapa base real, por escala: municipal y veredal por separado.
- La mesa ya no se estira con la lista de capas.

### No se pudo
- **Límite de Samaná antes de 1999:** el servicio del DANE falla al pedir la geometría. Se baja a mano.
- **Corregimientos San Diego y Berlín:** no están publicados en ninguna fuente consultada.
- **Parque Selva de Florencia y cartografía del IGAC a 1:25.000:** vienen en formatos que este equipo no convierte sin QGIS.
- **Texto de la Ordenanza 327:** no se halló en línea.

### Verificación
- 63 pruebas pasan.
- En el navegador: los dos conjuntos se cargaron (55 elementos); la mesa dibujó los límites municipales sobre el mapa base y las 53 veredas en 42 ms; el kit listó la lámina normativa con sus fuentes.
- **No se verificó** ningún límite contra el expediente: por eso todos dicen POR VERIFICAR.

## 2026-11-30 · Prototipo subido a GitHub (pedido del investigador: «Entregar el prototipo subido a GitHub»)

- **Dónde:** https://github.com/hectorfabiotorresc/fronteras-v1 · repositorio **privado** · rama `main`.
- **Qué se subió:** el código, los documentos, las pruebas, los tres mapas de la tesis, el mapa base y los límites descargados. 77 archivos.
- **Qué no se subió:** los paquetes `.zip` de `entrega/`, la configuración local del asistente y las copias `._` que crea el disco externo.
- **Decisiones:**
  - Privado por defecto: trae mapas de la tesis sin fuente verificada y documentos de trabajo. Hacerlo público es decisión del investigador.
  - Los commits van firmados con la dirección «noreply» de GitHub, no con un correo personal.
  - La integración continua no quedó activa: la credencial guardada en este equipo no tiene el permiso `workflow`. La plantilla está en `docs/integracion-continua/pruebas.yml`.
- **Verificación:** se clonó el repositorio en una carpeta limpia y las pruebas pasaron (62 pasan y 1 se omite, porque el documento de categorías no viaja con el código).
- **Pendiente:** publicar la plataforma en una dirección HTTPS para instalarla en las tabletas. GitHub Pages lo permite, pero exige repositorio público o un plan de pago.

## 2026-11-30 · Página de prueba publicada (pedido del investigador: «Publicar con página para probarlo»)

- **Dónde:** https://claude.ai/artifact/7f48BDYwTG8rciKjoTkirp · página **privada**: la abre solo su dueño y quien él invite desde el menú Compartir.
- **Qué es:** la misma plataforma, con otra entrada (`publicar/pagina-de-prueba.html`). No cambia nada del código de la plataforma.
- **Decisión:** se publicó como página privada y no en GitHub Pages, porque el investigador pidió dejar el repositorio privado.
- **Lo que ahí no funciona**, por límites del visor:
  - no descarga archivos (copias, exportaciones, imágenes);
  - no imprime el kit;
  - no graba audio ni toma fotos con la cámara;
  - no muestra cuadros de confirmación: las acciones se confirman solas y la página lo avisa;
  - no deja escribir en cuadros emergentes (añadir una pregunta, comentar, anotar la nueva prueba);
  - no guarda la aplicación para usarla sin conexión.
- **Los datos** quedan en el navegador de quien la abre. Sirve para probar, no para campo.
- **Verificación:** la entrada se probó en local, envuelta como la envuelve el visor: arrancó, mostró el mapa base y activó el plano real. **No se pudo comprobar dentro de claude.ai:** el navegador integrado no abre ese sitio.

## 2026-11-30 · Repositorio público y página en GitHub Pages (pedido del investigador: «No dejar privado para poder ver»)

- **Página:** https://hectorfabiotorresc.github.io/fronteras-v1/
- **Repositorio:** https://github.com/hectorfabiotorresc/fronteras-v1, ahora **público**.
- **Qué quedó a la vista de cualquiera:** el código, todos los documentos (incluida esta bitácora y la auditoría), los tres mapas de la tesis sin fuente verificada, el mapa base y los límites descargados.
- **Qué no:** datos de participantes no hay ninguno; los registros son de EJEMPLO. Los datos que alguien registre en la página se quedan en su propio navegador.
- **Cuidado:** en la página cualquiera puede entrar con cualquier rol, porque no hay invitaciones creadas. Sirve para probar y mostrar. Antes de usarla con personas hay que crear las invitaciones, activar el cifrado en cada equipo y tener el aval ético.
- **Verificación:** la página y sus archivos responden (código, estilos, mapa base, límites e imágenes). No se pudo abrir en el navegador integrado, que no admite ese sitio; no hay rutas absolutas en el código, así que funciona igual que en local.
- **Para volver atrás:** en GitHub, Settings → General → Change repository visibility. Lo que ya se haya copiado o indexado mientras fue público no se puede retirar.
- Se añadió `.nojekyll` para que GitHub sirva los archivos tal como están.
