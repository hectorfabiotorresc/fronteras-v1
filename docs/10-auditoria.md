# Auditoría independiente

**Fecha:** 2026-11-30 · Prompt 15 · versión auditada: 0.5.0 · versión corregida: 0.5.1.

## Cómo se hizo
Un agente que no participó en la construcción, sin acceso al historial de desarrollo, revisó con solo las fuentes, `CLAUDE.md`, `docs/` y la aplicación. No corrigió nada: informó. Hizo cinco cosas:
1. Recorrió sesiones A, B y C por el núcleo de datos y una sesión completa, del momento 1 al 9, en un navegador.
2. Verificó filas de `docs/01-metodo-a-requisitos.md` marcadas como implementadas.
3. Intentó romper cada una de las diez reglas no negociables.
4. Buscó datos inventados, textos que tomen partido y términos académicos a la vista de la comunidad.
5. Revisó los siete criterios «V1 está lista para campo» de PL §13.

Quien construyó la plataforma corrigió después. **Ninguna brecha se da por cerrada sin la prueba que lo demuestra**: cada fila dice cuál es.

## Resumen del auditor
- El taller funciona: los nueve momentos están en pantalla y las sesiones A, B y C corren sin errores.
- No estaba lista para campo: sin los datos de EJEMPLO no se podían guardar el aval, las hipótesis ni las invitaciones, y no había forma de dibujar la norma oficial.
- Las reglas centrales resistían por pantalla, pero había fugas de privacidad por rol, disenso promediado en la accesibilidad e indicadores que se cumplían solos.

## Brechas que bloqueaban el campo

| # | Brecha | Estado | Qué se hizo | Prueba |
|---|---|---|---|---|
| 1 | Al empezar sin EJEMPLO no existían la configuración, las ocho hipótesis ni el registro de familias. Guardar el aval, la formación, una invitación o el estado de una hipótesis fallaba. Trabajar encima del EJEMPLO hacía pasar datos ficticios por avance. | **Corregida** | Al arrancar se crea lo mínimo (`prepararBase`). «Borrar todo y recargar el EJEMPLO» ahora sí lo recarga. Los criterios de campo y de cierre nunca cuentan sesiones de EJEMPLO ni ensayos. Los indicadores cuentan el EJEMPLO solo mientras no haya sesiones reales, y lo dicen. | «Brecha 1 · Sin EJEMPLO se puede trabajar…»; «Brecha 1 · El EJEMPLO no cumple criterios…»; recorrido en el navegador en limpio |
| 2 | La superposición no podía hacerse con el territorio: el mapa base es inventado y un GeoJSON oficial se guardaba pero no se dibujaba. | **Corregida en lo que depende de la plataforma. Sigue abierta por insumos.** | La mesa arma un plano de trabajo con las geometrías oficiales, sin reproyectar. El encuadre se fija antes del campo. Las marcas ubicadas ahí guardan coordenadas reales (docs/13 §5). **Falta lo que solo el equipo puede traer:** los archivos oficiales de límites y un mapa base real. Sin ellos no hay campo. | «Brecha 2 · La geometría oficial se dibuja en un plano propio…»; recorrido en el navegador con un archivo ficticio |

## Brechas que debían corregirse

| # | Brecha | Estado | Qué se hizo | Prueba |
|---|---|---|---|---|
| 3a | «Historia» mostraba a funcionarios, comité y participantes cómo cambió la posición de una persona entre sesiones. | **Corregida** | Fuera del equipo solo se ve una lista cerrada de tipos de registro. Participantes, consentimientos, valoraciones y configuración quedan dentro. | «Brecha 3 · Fuera del equipo nadie ve…» |
| 3b | Línea de tiempo y giga-mapa mostraban recuerdos y relaciones sin nivel de visibilidad. | **Corregida** | La relación hereda la visibilidad de su marca; el recuerdo es «comunidad» si nadie lo marcó público. Las dos vistas usan la lista filtrada por rol. | La misma |
| 3c | El momento 2 pintaba la posición de cada persona en la pantalla del taller. | **Corregida** | Se muestra el código, el grupo y «posición anotada» o «no dicha». | Recorrido en el navegador |
| 3d | La entrada listaba códigos de participantes, y con un código ajeno se pueden retirar sus aportes. | **Corregida a medias** | La entrada solo lista códigos del EJEMPLO. El código sigue siendo la única llave del participante, como pide la planeación. El riesgo queda escrito en docs/04 §6. | — |
| 4 | El índice de asimetría juntaba con una mediana lo que dijeron grupos distintos. Una variable sobre dos fichas opuestas quedaba «triangulada». | **Corregida** | Un índice por grupo y sesión; el formulario guarda el grupo. La variable cuyas fichas leen distinto la misma zona queda «en disputa». | «Índice de asimetría…»; «Brechas 4 y 10…» |
| 5 | La tabla del índice mostraba cifras de EJEMPLO con nombres reales y sin rótulo. El pie «EJEMPLO» era fijo y no se imprimía. | **Corregida** | Rótulo en cada fila. El pie dice si hay o no datos de EJEMPLO, y lo impreso lleva la advertencia. | «Índice de asimetría…» (campo `ejemplo`) |
| 6 | El kit imprimía los tres mapas de la tesis sin autorización. La descripción del mapa general callaba que siete veredas llevan otra letra dentro de las zonas azul y roja. | **Corregida** | El kit usa solo los mapas autorizados para la comunidad. La descripción lo dice y aclara que el mapa no explica por qué. | «Mapas de la tesis…» |
| 7 | Criterios que se cumplían con cualquier texto, hasta «vencido». El piloto se daba por hecho con una falla automática. El acta quedaba «leída» sin leerla. | **Corregida** | Aval con fecha de vigencia; formación con fecha; jornada sin conexión con fecha y resultado. La falla del piloto solo se registra si hay algo que anotar. Casilla «leímos el acta», obligatoria para cerrar. | «Brecha 7 · Aval con vigencia…» |
| 7b | IM-05 llega al total con solo generar el kit; IM-10b no puede bajar de 100 %. | **Sin cambio, dicho como límite** | IM-05 cuenta kits generados, como decidió el investigador; no comprueba el papel. Una entrevista no se guarda sin consentimiento, por eso IM-10b es 100 %. | — |
| 8 | El núcleo aceptaba marcas sin consentimiento o en sesión cerrada, `categoria: "10"` como texto y registros sin firma. | **Corregida** | Firma obligatoria. La categoría se guarda como número. Sin consentimiento no hay marca. La marca digitada después del cierre lleva un sello. | «Brecha 8 · El núcleo también cuida…» |
| 8b | Un nombre de persona entra en cualquier campo de texto. | **Sin corregir** | No hay forma fiable de detectarlo. Lo cuida el equipo (docs/04 §6). | — |
| 9 | «Borrar todo» estaba al alcance de relator y facilitador y borraba también los respaldos. | **Corregida** | Solo el investigador, en la pantalla y en el núcleo. Antes de borrar se descarga una copia completa. | «Brecha 8…» (último paso) |
| 10 | El retiro dejaba el relato copiado en la ficha. No había pantalla para retirar un solo aporte. | **Corregida** | El retiro alcanza el relato copiado, los eventos y los respaldos. Botón «Retirar este aporte». | «Brechas 4 y 10…» |
| 11 | Términos académicos a la vista en el taller y en la consulta. | **Corregida** | Frases llanas en el taller, en el menú y en las vistas de consulta; los términos del método quedan en el modo análisis. | Barrido en el navegador con el rol de participante |
| 12 | El texto del consentimiento no viene de una fuente y no lo decía. El aviso de «no hay aval» no impedía abrir la sesión. | **Corregida** | Rótulo de borrador en la pantalla y en el kit. Una sesión real no abre sin aval vigente. | «Brecha 7…» |
| 13 | «Dato por verificar» solo salía en la ficha de fuente. | **Corregida** | «POR VERIFICAR» en el mapa y en el kit para todo elemento sin verificar. | Recorrido en el navegador |

## Mejoras posibles
| Mejora | Estado |
|---|---|
| Probar la carga sin red en un navegador real | El service worker quedó activo y guardó la aplicación completa en la revisión de quien construyó. Falta la jornada de ocho horas en el equipo real (docs/03 §6). |
| «Borrar todo y recargar el EJEMPLO» no lo recargaba | Corregido. |
| Alterar un evento viejo en el almacén no se detecta | Sin hacer. Los respaldos sí llevan huella. Una cadena de huellas entre eventos queda para V2. |
| El cifrado viene apagado | Sin cambio: hay que activarlo antes del campo. Está en la guía y en docs/11. |
| `docs/01` se contradecía en RF-31, RF-67 y RF-10 | Corregido. |

## Filas de requisitos que no se sostenían
El auditor señaló once filas marcadas como implementadas. Quedaron así en `docs/01`: RF-03, RF-24, RF-26, RF-38, RF-39, RF-53 y RF-54 implementadas tras las correcciones; RF-06, RF-15, RF-22 y RF-37 pasan a **parciales**, con su razón.

## Lo que resistió
El auditor intentó y no pudo:
- guardar un elemento normativo sin fuente completa;
- cambiar el nombre comunitario de una variable;
- registrar una quinta lectura o el estado «validada»;
- sacar la categoría 10 por una exportación institucional, los datos abiertos, el atlas o el GeoJSON;
- fundir dos lecturas de la misma zona;
- escribir marcas con un rol externo, o retirar a otra persona;
- abrir una sesión sin consentimiento leído, o cerrarla sin fecha de devolución.

También comprobó que todo evento lleva quién, cuándo, antes y después; que no hay ninguna dirección externa en el código; que las 50 preguntas, las 8 hipótesis, los 9 momentos, los riesgos y los criterios son idénticos a las fuentes; que ninguna pantalla toma partido; y que no hay sugerencias automáticas activas.

## Criterios «V1 está lista para campo» (PL §13)
| Criterio | Hoy | Qué falta |
|---|---|---|
| Capa normativa desde archivos oficiales | No | Los archivos. La plataforma ya los dibuja y rotula lo no verificado |
| Juicio de expertos con ajustes | No | El panel. La plataforma calcula y registra |
| Piloto hecho | No | El piloto, que exige aval |
| Flujo sin conexión | Solo en pruebas | La jornada de ocho horas en el equipo real, con fecha y resultado |
| Ocho hipótesis con señal de refutación | Sí | — |
| Equipo formado | No | La formación y su acta, con fecha |
| Aval ético vigente | No | El aval, con su fecha de vigencia |

## Segunda verificación
Después de corregir: 60 pruebas pasan (`node tests/run.mjs`); siete de ellas llevan el nombre de la brecha que demuestran. En el navegador se repitió el arranque en limpio, la carga de un archivo oficial ficticio, la ubicación de una marca sobre el plano oficial y el barrido de términos con el rol de participante.

**No se repitió la auditoría con un segundo agente independiente.** La segunda verificación la hizo quien corrigió. Conviene una nueva pasada independiente antes del piloto.
