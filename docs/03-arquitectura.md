# Arquitectura e ingeniería de Fronteras V1

**Estado:** prompt 4, entregado el 2026-11-30. El investigador pidió ejecutar todos los prompts decidiendo, sin detenerse («Ejecutar todos los prompts decidiendo»). Por eso esta propuesta ya está implementada y queda sujeta a su revisión.
**Fuentes verificadas el 2026-11-30** (documentación oficial vigente; ninguna versión se citó de memoria):
- MDN, *Storage quotas and eviction criteria*; *StorageManager.persist()* y *estimate()*; *SubtleCrypto.deriveKey*; *AesGcmParams*; *MediaRecorder*; *Service Worker API*.
- OWASP, *Password Storage Cheat Sheet*.

## 0. El problema
La plataforma se usa en talleres presenciales en zona rural, durante jornadas completas, en tabletas y portátiles del equipo, a veces sin ninguna conexión. Perder el registro de una sesión es perder evidencia irrepetible. Toda decisión de esta arquitectura responde a eso.

## 1. Vista general

```
 Equipo del proyecto (tableta o portátil, sin red)
 ┌──────────────────────────────────────────────────────────────────┐
 │ Aplicación web instalable (HTML + módulos JS, sin compilar)      │
 │   vistas (taller · consulta · análisis)                          │
 │        │ registrar / cambiar                                     │
 │   store.js ── reglas, permisos, cálculos ── registro de eventos  │
 │        │ get/set síncrono (copia en memoria)                     │
 │   almacen.js ── cola ordenada ──► IndexedDB (cifrado AES-GCM)    │
 │   service worker ── guarda la aplicación para abrirla sin red    │
 └──────────────┬───────────────────────────────────────────────────┘
                │ copia en archivo (cifrada si el equipo lo está)
                ▼
   otro equipo del proyecto: «Juntar» suma los eventos, no descarta nada
                │
                ▼  (V2, cuando haya custodio y lugar: POR DEFINIR)
   servidor institucional: registro central y respaldo fuera del campo
```

El código es estático. Lo puede servir cualquier alojamiento con HTTPS (por ejemplo, un servidor de la universidad) o `localhost`. **El alojamiento solo entrega el código: ningún dato de participantes sale del equipo.**

## 2. Cómo se resuelve cada punto del prompt 4

| # | Punto | Solución | Decisión |
|---|---|---|---|
| 1 | Aplicación instalable que funcione sin conexión de principio a fin | Manifiesto y service worker. Al primer uso guarda la aplicación completa; luego busca primero en la red y, si no hay, usa la copia guardada. Todo el flujo M1 a M9 corre en el equipo. | [0001](decisiones/0001-aplicacion-web-sin-compilacion.md) |
| 2 | Datos primero en el dispositivo; sincronización sin descartar nunca un registro | Cada acción es un evento firmado que se guarda en IndexedDB. Cada equipo tiene un identificador propio en sus eventos. «Juntar» suma los eventos de otro equipo, los ordena por hora y deja como **conflicto** lo que choca (cambio simultáneo o mismo código), conservando las dos versiones. Los retiros de consentimiento se aplican a todo lo juntado. | [0002](decisiones/0002-almacenamiento-indexeddb.md), [0003](decisiones/0003-registro-de-eventos.md), [0005](decisiones/0005-sincronizacion-por-archivo.md) |
| 3 | Mapa base y capas sin red | Mapa propio en SVG con capas vectoriales guardadas en el equipo. La capa normativa entra desde archivos oficiales (GeoJSON) con fuente completa. No hay servicio de mapas en línea. | [0007](decisiones/0007-mapa-svg-sin-servicios.md) |
| 4 | Fotos de láminas, audio de relatos y adjuntos, con control de tamaño | Fotos reducidas a 900 px por el lado mayor, en JPEG de calidad 0,7 (unos 100 a 200 KB). Audio con MediaRecorder: el formato se elige con `isTypeSupported` y se respeta `recorder.mimeType`; máximo 3 minutos por relato. Todo se guarda en el mismo almacén, y cifrado si el equipo lo está. | [0009](decisiones/0009-fotos-y-audio.md) |
| 5 | Exportación completa en formatos abiertos | Un ZIP propio, sin bibliotecas, con GeoJSON, un CSV por tipo de registro, la matriz en CSV, el expediente en JSON, el registro de eventos e imágenes JPG. El PDF sale de la impresión del navegador (kit, acta, atlas). | [0006](decisiones/0006-exportacion-abierta.md) |
| 6 | Respaldo automático al cerrar cada sesión y restauración verificada | Al cerrar la sesión: copia en el equipo con huella (rotan las 12 últimas) y **descarga automática de una copia** para llevarla a otro equipo. Restaurar comprueba la huella antes y después; una copia dañada no se restaura. Antes de restaurar o de juntar se guarda otra copia. | [0003](decisiones/0003-registro-de-eventos.md) |
| 7 | Cifrado en el dispositivo y bloqueo por clave | Web Crypto: clave derivada con PBKDF2-HMAC-SHA-256 de 600 000 iteraciones (cifra vigente de OWASP) y datos en AES-GCM de 256 bits, con un IV aleatorio de 96 bits en cada escritura (MDN: nunca repetir el IV con la misma clave). Pantalla de clave al abrir; bloqueo manual; cierre por inactividad a los 15 minutos (60 si hay sesión en curso). | [0004](decisiones/0004-cifrado-en-el-dispositivo.md) |
| 8 | Rendimiento fluido en equipos modestos | Sin bibliotecas ni compilación. El estado se recalcula desde los eventos solo al abrir; después cada evento actualiza la copia en memoria. Las escrituras al disco salen en cola y no frenan la pantalla; si llegan varias seguidas, se escribe la última. La prueba de jornada simula 480 marcas en ocho horas. | [0002](decisiones/0002-almacenamiento-indexeddb.md) |

## 3. Respuesta a cada requisito no funcional (docs/01 §4)

| RNF | Respuesta de la arquitectura | Cómo se verifica |
|---|---|---|
| RNF-01 Sin conexión, nada se pierde si el equipo se apaga | Service worker; IndexedDB con escritura inmediata y confirmación explícita (`commit`); indicador «guardando…/guardado» en la barra; copia automática al cerrar. | Prueba automática «Jornada de ocho horas con cierre forzado a mitad: cero eventos perdidos». En campo, el plan de §6 en el equipo real. |
| RNF-02 Legibilidad en grupo | Modo taller de letra grande y alto contraste (CSS); una acción principal por pantalla (prompts 6 y 25). | Revisión de contraste en docs/05 y prueba a 3 m en el piloto. |
| RNF-03 Tiempo de registro | Copia en memoria: guardar una marca no espera al disco. | Medición de toques en el piloto. |
| RNF-04 Respaldo | Copia en el equipo y descarga al cerrar; restauración verificada por huella. | Pruebas «Restaurar verifica la huella…» y «Respaldo y restauración reproducen exactamente el registro». |
| RNF-05 Privacidad | Cifrado en el equipo; participantes por código; sin servicios de terceros ni telemetría; el service worker solo sirve archivos del mismo origen. | Pruebas de cifrado, de retiro y de exportación institucional; búsqueda de peticiones a otros dominios = 0 (el código no hace ninguna). |
| RNF-06 Lenguaje llano | No depende de la arquitectura. | Revisión de textos (prompt 6). |
| RNF-07 Ningún dato solo por color | Las lecturas se distinguen por forma y rótulo. | Vista en escala de grises (prompt 25). |
| RNF-08 Todo número dice cuántos registros lo sostienen | Los cálculos devuelven sus registros. | Prueba de indicadores; revisión de cifras. |

## 4. Sincronización sin servidor
1. Cada equipo descarga su copia: sola al cerrar cada sesión, o con el botón de Datos.
2. En otro equipo: Datos → «Juntar una copia de otro equipo». Si la copia está cifrada, se pide la clave del equipo de origen.
3. **Regla operativa:** una sola tableta registra cada sesión. Los códigos (SD-S01, P-SD-001…) los asigna el equipo que la lleva. Antes de crear una sesión nueva, junte la copia más reciente. Si dos equipos crean registros distintos con el mismo código, los dos eventos se conservan y la plataforma avisa «mismo código».
4. Un conflicto no se resuelve solo. Se muestra el más reciente y se conservan los dos; una persona decide y corrige con un cambio nuevo, que queda firmado.

**Servidor institucional (V2).** Recibirá los mismos eventos, sin transformarlos. La fusión ya está escrita y probada en el equipo. Custodio, lugar y plazo de conservación: POR DEFINIR (PL §14, prompt 5).

## 5. Espacio y riesgos de borrado
- **localStorage no sirve para los datos de campo:** MDN da un límite de unos pocos MiB por origen (5 o 10 según la página). Por eso todo va a IndexedDB.
- **Cuota de IndexedDB:** en Chrome y Edge, un origen puede usar hasta el 60 % del disco; en Safari reciente, alrededor del 60 %; en Firefox, el 10 % del disco o 10 GiB en modo normal.
- **Persistencia:** la plataforma pide al navegador `navigator.storage.persist()` para que no borre los datos por falta de espacio. Chrome y Edge lo conceden o lo niegan según el uso del sitio, sin preguntar. La vista Datos dice si se concedió.
- **Safari:** borra los datos creados por scripts de un origen sin interacción en siete días de uso del navegador. MDN no aclara si eso aplica a una aplicación instalada en la pantalla de inicio. **Por eso no se recomienda iPad sin copias diarias.** Las tabletas del proyecto deben usar Chrome o Edge, con la plataforma instalada.

## 6. Plan de prueba: jornada de ocho horas sin conexión
Se hace en cada equipo antes del piloto. El resultado se anota en Datos → «Prueba de jornada sin conexión».
1. Instale la plataforma, active el cifrado y pida persistencia. Apague wifi y datos.
2. Cargue una sesión de EJEMPLO completa: presentación, consentimiento, dibujo con 2 fotos por grupo y una marca cada 2 o 3 minutos, superposición, fichas, variables, devolución, cierre.
3. A las 4 horas, **cierre forzado**: apague el equipo sin cerrar la aplicación. Vuelva a encenderlo, abra la plataforma, escriba la clave y compruebe que el contador de eventos de Datos es el mismo.
4. Siga hasta completar las 8 horas. Deje la tableta en reposo 30 minutos y compruebe que pidió la clave al volver (cierre por inactividad).
5. Cierre la sesión: compruebe que se descargó la copia cifrada. Llévela a otro equipo, júntela y compare el número de eventos.
6. Restaure la copia automática del cierre: la plataforma debe decir «Restaurado y verificado».
7. Anote batería usada, espacio usado (Datos → Seguridad) y cualquier demora al guardar.
**Criterio:** cero eventos perdidos, cero fotos perdidas y la copia abre en el otro equipo.

## 7. Qué necesita el equipo
- **Equipos:** tabletas o portátiles con Chrome o Edge de una versión vigente; pantalla de 10″ o más para el relator. Un portátil con proyector para la mesa. iPad solo como respaldo, por el riesgo de §5.
- **Almacenamiento:** al menos 2 GB libres por equipo. Una jornada con 30 fotos y 500 eventos ocupa unos 10 MB.
- **Energía:** batería externa para 8 horas.
- **Instalación (una vez, con conexión):**
  1. Abra la dirección HTTPS donde está publicada la plataforma. Para el desarrollo basta `python3 -m http.server 8765` y `http://localhost:8765`; el service worker exige HTTPS o localhost (MDN).
  2. Menú del navegador → «Instalar aplicación».
  3. Entre con su rol. En Datos → Seguridad: active el cifrado y pida que no se borren los datos.
  4. Apague la red y abra la plataforma para comprobar que funciona sin conexión.
- **Clave del equipo:** la custodia el investigador, fuera del equipo. Si se olvida, solo quedan las copias.

## 8. Estructura del repositorio
```
index.html, manifest.webmanifest, sw.js   aplicación instalable
css/estilos.css                           sistema visual (tokens en variables CSS)
js/fuentes.js     listas cerradas copiadas de las fuentes (no se editan a mano sin fuente)
js/store.js       núcleo: eventos, reglas, permisos, cálculos, retiro, respaldo, fusión (sin DOM)
js/almacen.js     IndexedDB, cola de escritura, cifrado, migración desde localStorage
js/cifrado.js     Web Crypto (PBKDF2 + AES-GCM); funciona en node
js/copias.js      copia para otro equipo, lectura de copias, exportación ZIP
js/zip.js         ZIP sin compresión, CRC-32
js/ui.js, app.js, taller.js, vistas.js, analisis.js, mapa.js   interfaz
tipos/modelo.ts   tipos del modelo de datos
tests/            pruebas (run.mjs), lector de .docx, exportación de ejemplos
docs/             documentos del protocolo y decisiones/
```

## 9. Convenciones de código
- Módulos ES nativos, sin compilación ni dependencias.
- Nombres en español, como el dominio: `registrar`, `fusionar`, `ficha`.
- Toda regla del método vive en `store.js` (`validar.*`), no en la interfaz.
- Toda lista que viene de una fuente vive en `fuentes.js`, con la cita de su fuente en un comentario.
- Nada se sobrescribe: cambios con `cambiar`, que deja evento. Prohibido escribir datos de investigación al almacén sin pasar por el store. Van aparte, sin evento: las fotos y el audio (`fv1:media:`, con su huella en el evento), el borrador de la marca en curso, los tiempos del piloto y los contadores de uso y de bloqueos.
- Textos de pantalla en español llano de Colombia; términos académicos solo en modo análisis.
- Cada función nueva del núcleo lleva su prueba en `tests/run.mjs`.

## 10. Estrategia de pruebas
| Tipo | Qué cubre | Dónde |
|---|---|---|
| Unitarias del modelo | Reglas, cálculos, indicadores, umbrales, visibilidad, retiro | `node tests/run.mjs` |
| Sin red y cierre forzado | Jornada de ocho horas simulada con reapertura a mitad | `tests/run.mjs` |
| Respaldo y restauración | Huella, copia dañada, rotación | `tests/run.mjs` |
| Sincronización | Dos equipos un día sin red, conflicto, mismo código, retiro | `tests/run.mjs` |
| Cifrado | Ida y vuelta, IV único, clave equivocada | `tests/run.mjs` (Web Crypto de node) |
| De extremo a extremo del taller | M1 a M9 con el equipo cerrado y reabierto después de cada momento | `tests/run.mjs` para el núcleo; recorrido en el navegador en cada entrega; la prueba de campo de §6 en el equipo real |
| Comparación con las fuentes | 50 preguntas palabra por palabra con el .docx | `tests/run.mjs` |

**Decisión:** no se usa un marco de pruebas de navegador como Playwright, porque obligaría a descargar navegadores y dependencias ([0008](decisiones/0008-pruebas-sin-dependencias.md)). El riesgo es que el recorrido de extremo a extremo queda manual.

## 11. Integración continua
La plantilla está en `docs/integracion-continua/pruebas.yml`: corre `node tests/run.mjs` en cada envío. **No está activa.** Para activarla hay que copiarla a `.github/workflows/pruebas.yml` desde la web de GitHub o con una credencial que tenga el permiso `workflow`; la credencial con que se subió el proyecto no lo tiene. Solo usa datos de EJEMPLO, así que ningún dato de participantes sale. La prueba contra el .docx se omite allí, porque las fuentes no viajan con el código.

## 12. Registro de decisiones
Ver [`docs/decisiones/`](decisiones/): una por decisión, con la alternativa considerada, por qué se descarta y qué riesgo queda.

## Registro de cambios
- **2026-11-30.** Primera versión, implementada en el mismo día:
  - almacén en IndexedDB con migración desde localStorage;
  - cifrado, bloqueo y cierre por inactividad;
  - identificador de equipo en cada evento;
  - fusión de copias con conflictos;
  - respaldo verificado y descarga de la copia al cerrar;
  - exportación ZIP.
