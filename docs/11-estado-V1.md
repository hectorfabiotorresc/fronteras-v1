# Estado de V1

**Fecha:** 2026-11-30 · versión 0.6.1 · Prompt 15.
El investigador pidió ejecutar los 25 prompts decidiendo, sin detenerse. Todo lo decidido está en `docs/BITACORA.md` y queda sujeto a su revisión.

## En una frase
La plataforma está construida y probada con datos de EJEMPLO. **No está lista para campo**: cinco de los siete criterios de la planeación dependen de cosas que solo el equipo puede traer.

## 1. Qué está hecho
- **El taller completo, sin conexión:** los nueve momentos, con consentimiento, marcas con foto y audio, superposición, fichas, matriz, variables nombradas por el grupo, decisiones, prueba institucional y cierre con acta.
- **Nada se pierde:** almacén del equipo, borrador que sobrevive a un cierre, copia automática al cerrar que se descarga sola, restauración verificada.
- **Datos protegidos:** cifrado en el equipo, bloqueo por clave, cierre por inactividad, participantes por código, retiro real de aportes.
- **Varios equipos:** se juntan por archivo sin descartar ningún registro; los choques quedan a la vista.
- **Nueve roles** con permisos verificados en el núcleo y acceso por invitación.
- **Marco lógico vivo:** 12 indicadores con sus metas, hipótesis, cronograma, criterios de campo y de cierre.
- **Juicio de expertos:** umbrales, informe de ajustes e historia de versiones.
- **Análisis:** entrevistas y triangulación, libro de códigos, cruces, índice de asimetría, cuaderno, comparación entre localidades, trazabilidad por decisión.
- **Mapas:** mapa base real de la región para trabajar sin conexión, con acercamiento; mesa de capas por submapa y por escala; plano de trabajo con coordenadas reales; y los tres mapas de la tesis como referencia.
- **Salidas:** acta, atlas, lectura institucional, expediente, datos abiertos, traspaso a V2 y exportación completa.
- **Kit de mesa** para hacer el taller en papel si la plataforma falla.
- **63 pruebas automáticas** y un recorrido en el navegador de las 27 vistas.

## 2. Criterios «V1 está lista para campo» (PL §13)
| Criterio | Estado | Qué falta |
|---|---|---|
| La capa normativa está cargada desde archivos oficiales y cada elemento tiene fuente | **En parte** | Ya se pueden cargar los límites municipales oficiales del IGAC y las veredas de referencia del DANE, sin verificar. Faltan los corregimientos, el límite anterior a 1999, la ordenanza y verificar todo contra el expediente |
| Categorías, preguntas y ficha pasaron el juicio de expertos y los ajustes están incorporados | **No** | No hay panel ni calificaciones. La plataforma ya puede recibirlas |
| La sesión piloto se hizo y sus fallas están corregidas o registradas | **No** | Falta el piloto, que exige aval ético |
| El flujo completo de una sesión funciona sin conexión | **Sí en pruebas** | Falta la jornada de ocho horas en el equipo real (docs/03 §6) y anotarla en Datos |
| Las ocho hipótesis de diseño están escritas con su señal de refutación | **Sí** | — |
| El equipo conoce el protocolo de campo y el de ética | **No** | Formar al equipo con la guía y registrar el acta de formación |
| El aval ético está vigente | **No** | Radicar y registrar el aval con su fecha de vigencia. Sin él, una sesión real no abre |

## 3. Qué depende del equipo
1. **Aval del comité de ética.** Sin él no hay piloto ni taller.
2. **Custodio institucional y plazo de conservación** de los datos (PL §14).
3. **Archivos oficiales:** límites municipales, corregimentales y veredales, expediente normativo y la cartografía base del IGAC. Ya hay un mapa base real de trabajo, descargado de OpenStreetMap (no oficial): sirve para ubicar marcas con coordenadas reales mientras llega el oficial (docs/15-fuentes-de-mapas.md).
4. **Procedencia de los tres mapas de la tesis:** quién los elaboró, con qué fuente y en qué fecha.
5. **Panel de expertos:** al menos 5; con 6 o más el I-CVI admite un desacuerdo.
6. **Cifras del caso** que no coinciden entre borradores: veredas incorporadas en 1999, número de veredas, tiempos de viaje.
7. **Ruta de acompañamiento** para la categoría 10 y teléfonos del equipo, en la guía.
8. **Equipos:** tabletas con Chrome o Edge, clave del equipo custodiada por el investigador, jornada de prueba sin conexión.
9. **Dirección de la plataforma:** ya está publicada en https://hectorfabiotorresc.github.io/fronteras-v1/ (GitHub Pages, pública). Para el campo conviene decidir si se queda ahí o pasa a un servidor de la universidad.
10. **Revisar las decisiones** tomadas sin preguntar: metas y umbrales, sección 14 de la planeación, fórmula del índice, visibilidad de los mapas, arquitectura.
11. **Bibliografía:** añadir Ayre y Scally (2014) y Lynn (1986).

## 4. Qué queda para V2
- Servidor institucional y sincronización en línea (diseñados en docs/03).
- Estado «validada» de las variables, con verificación de los participantes.
- Sugerencias de codificación y detección de variables homónimas.
- Edición directa por participantes; relato guiado; atlas a demanda.
- Entrevista sobre mapa, audio y transcripción de entrevistas, retiro de nombres en transcripciones.
- Vistas propias de flujos, mapa de categorías y red de actores.
- Intercambio con programas de análisis cualitativo en un formato abierto estándar.
- Cuentas personales con contraseña propia.

## 5. Límites que conviene tener presentes
- El recorrido de extremo a extremo en el navegador es manual; las pruebas automáticas cubren el núcleo de datos.
- Los tipos TypeScript solo se revisan en su sintaxis.
- Sin servidor, los permisos se verifican en el equipo: el cifrado y la clave son la primera barrera.
- La revisión de nombres en la categoría 10 es una ayuda, no una garantía.
- En Safari, los datos pueden borrarse tras siete días sin uso: use Chrome o Edge.
- No se probó con lector de pantalla, ni la lectura a tres metros.

## 6. Auditoría independiente
Un agente independiente auditó la versión 0.5.0 y encontró dos brechas que bloqueaban el campo y once que debían corregirse. La versión 0.6.1 corrige la primera del todo y la segunda en lo que depende de la plataforma: ya dibuja la norma oficial, pero **faltan los archivos oficiales y el mapa base**, que solo el equipo puede traer. Quedaron sin corregir cuatro puntos, dichos como límites. El detalle y la prueba de cada corrección están en `docs/10-auditoria.md`. Conviene una segunda pasada independiente antes del piloto.
