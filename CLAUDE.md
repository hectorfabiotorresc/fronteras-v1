# Fronteras V1 — reglas del proyecto

Fuente principal: `Planeacion_Prototipo_Fronteras_V1_Documento_Tecnico.docx` (en adelante **PL**), carpeta `01.Metodo`. Instrumento: `Categorias_Cartografia.docx` (**CC**). Marco lógico: `Marco_Logico_Norcasia_Arias.docx` (**ML**).

## Qué es V1 (PL §2)
Una mesa de trabajo donde la norma y la vida se ponen lado a lado, a la misma escala, para que comunidad e instituciones de San Diego, Berlín, Norcasia y Samaná vean juntas dónde coinciden, dónde falta algo y dónde chocan. De ese contraste salen las variables de la investigación y los cambios de V2.

- **Es:** instrumento de investigación-creación; mesa operada por el equipo facilitador; contraste entre dos lecturas del territorio; registro de acuerdos y desacuerdos; versión incompleta a propósito.
- **No es:** un SIG institucional; una aplicación que cada habitante usa en su teléfono; un estudio de conveniencia ni un concepto jurídico; un argumento a favor o en contra de la segregación; el modelo final de la tesis.
- **Para quién:** comunidades de las cuatro localidades, instituciones de Samaná y Norcasia, equipo de investigación, pares académicos.

## Posición del investigador (PL, prompt 16)
Neutral. Las posturas son las de la tesis: distancia analítica frente a la segregación (PL §12), norma como artefacto (PL §3), comunidad como sujeto que produce conocimiento (PL §3).

## Glosario cerrado
| Término | Definición | Fuente |
|---|---|---|
| Norma como artefacto | La norma territorial se lee como artefacto de diseño: alguien la hizo, en una fecha, con una intención. Entra completa, con autor y fecha, como una voz más. | PL §3 (Krippendorff, 2006; Escobar, 2018) |
| Territorialidad vivida | Prácticas, movilidad, memoria, redes y pertenencia: cómo se habita. | PL §6, dimensión vivida |
| Lectura | Lo que resulta del contraste: correspondencia, tensión, omisión, apropiación. | PL §6; ML §4.3 |
| Quiebre | Lo que registra cada ficha: un punto donde norma y territorio se encuentran (coinciden, chocan, falta algo o se usa a otro modo). | ML §4.1 |
| Ficha de contraste | Registro de cada quiebre con identificación, elemento normativo, elemento vivido, tipo, descripción, intensidad, alcance, decisión de diseño y trazabilidad. | ML §4.1 |
| Matriz de correspondencia | Zonas en filas y las cuatro lecturas en columnas, enlazada a las fichas. | PL §7; ML §4.3 |
| Variable emergente | Lo que el grupo nombra con sus palabras a partir del contraste; se sigue por seis estados. | PL §3, Plataforma §6 |
| Indicador metodológico | Se fija antes del campo y mide ejecución; V1 lo cuenta desde sus registros. | PL §4, §5 |
| Indicador analítico | Emerge de las pruebas; no se fija en la planeación. | PL §4, §5 |
| Trazabilidad | Cadena hallazgo, evidencia, decisión, cambio y nueva prueba. | PL §13 |

En pantalla, para la comunidad, las lecturas se dicen en llano (PL Mapas §6): «Aquí coincide», «Aquí choca», «Esto no aparece», «Esto lo usamos a nuestro modo». Los términos académicos solo aparecen en modo análisis.

## Jerarquía de fuentes
Si dos documentos se contradicen prevalece la Planeación, luego la Candidatura, y se avisa en `docs/00-contradicciones.md`. Donde un prompt nuevo (16–25) contradiga a uno anterior, prevalece el nuevo.

## Reglas no negociables
1. **La norma es una capa con autor, fecha y fuente; nunca el fondo neutro del mapa.** Sostén: norma como artefacto (PL §3); «Dos voces, un mismo plano» (PL Plataforma §1). Implementación: `validar.normativo` en `js/store.js`; capas apagadas por defecto en `js/vistas.js`.
2. **Toda marca tiene autoría grupal, lugar de enunciación y evidencia.** Sostén: Causa 2 del árbol (PL §4); principio «el trazo pertenece a quien dibuja» (PL §8).
3. **El disenso se conserva: nada se promedia, se fusiona ni se resuelve por mayoría.** Sostén: PL §8, principios de facilitación; PL Mapas §1 («dos grupos pueden producir dos láminas»).
4. **Se fijan las cuatro lecturas; las variables las nombra la comunidad.** Sostén: PL §3 (Gallego y Calderón, 2021) y «Lo que el marco lógico deja abierto» (PL §4).
5. **La plataforma no recomienda, no califica y no argumenta a favor ni en contra de la segregación.** Sostén: PL §12 (distancia analítica); PL §11 (riesgo «se cree que la plataforma decide»).
6. **Prohibido inventar límites, veredas, normas, cifras, citas o testimonios.** Lo que falte: `DATO POR VERIFICAR`; los datos de prueba: `EJEMPLO`. Sostén: PL Mapas §3 («nada se dibuja de memoria») y §8 (cifras discrepantes).
7. **En el taller la comunidad dibuja en papel y el equipo opera; fuera del taller cada actor entra con su rol para consultar, comentar y validar.** Sostén: PL §1 supuestos; PL Plataforma §1 «Ajuste frente a la planeación inicial».
8. **Interfaz en español llano de Colombia, sin jerga técnica ni académica.** Sostén: PL Plataforma §4, reglas de legibilidad.
9. **Todo cambio deja un evento firmado; nada se sobrescribe; ningún servicio de seguimiento de terceros.** Sostén: PL Plataforma §3. Excepción única: el retiro de consentimiento borra los aportes y deja solo constancia.
10. **Lo que una máquina sugiere queda rotulado como sugerencia hasta que una persona lo aprueba.** Sostén: PL Plataforma §8.

## Dato territorial
San Diego y Berlín son corregimientos de Samaná que agrupan veredas; el mapa se lee en tres escalas: municipio, corregimiento y vereda (PL Mapas §8). Las cifras discrepantes quedan como DATO POR VERIFICAR.

## Co-diseño
El prototipo es un co-diseño. El investigador aporta el método y sostiene la neutralidad; el contenido y las decisiones sobre el instrumento los producen los actores. Co-diseñar no es consultar: supone redistribuir autoridad en cada fase (PL, pestaña Marco lógico, «Co-diseño: quién diseña qué»).

| Actor | Qué co-diseña | En qué momento | Límite |
|---|---|---|---|
| Ciudadanos de San Diego, Berlín, Norcasia y Samaná | Capas vividas, convenciones, nombres de las variables, cambios al instrumento | Talleres A, B y C; entrevistas sobre mapa | Ningún grupo habla por otra localidad |
| Comité promotor | Su lectura del territorio y de la iniciativa; documentos del proceso | Talleres, como un actor entre otros; entrevistas | No convoca ni conduce sesiones de la investigación |
| Juntas de acción comunal y organizaciones | Límites veredales vividos; validación del atlas | Talleres; devolución | Representan su vereda, no el corregimiento entero |
| Productores de cacao, ganadería y turismo | Circuitos económicos y submapas de hito del embalse, la laguna y las vías | Taller A; submapas de hito | Su lectura se registra como sectorial |
| Funcionarios públicos de Samaná y Norcasia | Lectura institucional de los quiebres; criterios de aplicabilidad | Prueba institucional; entrevistas institucionales | No modifican la lectura comunitaria |
| Autoridades municipales y departamentales | Acceso a expedientes e instrumentos; condiciones de uso del resultado | Fase de análisis normativo; validación | No definen las variables |
| Expertos y pares | Validez de contenido de instrumentos; revisión metodológica | Juicio de expertos; validación | Opinan sobre el instrumento, no sobre el territorio vivido |
| Investigador | Método, capa normativa, facilitación, registro y trazabilidad | Todo el proceso | No toma partido ni nombra las variables por la comunidad |

En el código, estos límites son la matriz `PERMISOS` de `js/store.js` (docs/12-roles.md).

## Comandos
- Servir: `python3 -m http.server 8765` en esta carpeta y abrir `http://localhost:8765`.
- Pruebas: `node tests/run.mjs`.
- Sesiones de EJEMPLO en JSON: `node tests/exportar-ejemplos.mjs` (→ `docs/ejemplos/`).
- Sintaxis de los tipos: `node tipos/modelo.ts`.
- Contraste de color: `node tests/contraste.mjs`.

## Mapas de la tesis
Las tres imágenes de `mapas/` traen límites y veredas sin fuente declarada. No son el mapa base ni elementos normativos: se muestran como referencia, rotuladas DATO POR VERIFICAR, apagadas por defecto y bloqueadas durante el dibujo (docs/13-mapas.md). No se transcribe ningún nombre ni límite desde ellas.

## Registro de cambios
- **2026-11-30.** Mapa base real en `mapas/base/` (OpenStreetMap, no oficial, sin límites; docs/15-fuentes-de-mapas.md). No se descarga ni se calca nada de Google.
- **2026-11-30.** Prompt 16: tabla de co-diseño copiada de PL. Comandos de contraste. Sección de mapas de la tesis. Las reglas no cambiaron.
