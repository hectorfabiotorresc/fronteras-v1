# 0002 · IndexedDB con copia en memoria

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Prompt:** 4

## Contexto
En la versión 0.4 los datos, las fotos y los respaldos completos iban a localStorage. MDN da para localStorage un límite de unos pocos MiB por origen, que se llena en una jornada con fotos.

## Decisión
IndexedDB guarda todo: eventos, fotos, audio y respaldos. El núcleo lee y escribe en una copia en memoria, de forma síncrona, y se puede probar con node. Cada escritura sale de inmediato hacia IndexedDB en una cola ordenada, con confirmación explícita; si llegan varias para la misma clave mientras una está en curso, se escribe la última. Al abrir por primera vez se trasladan los datos de localStorage.

## Alternativa considerada
Seguir en localStorage; OPFS (sistema de archivos privado del origen); SQLite compilado a WebAssembly.

## Por qué se descarta
localStorage no tiene espacio. OPFS y SQLite-WASM añaden complejidad o una dependencia pesada sin ganancia para el volumen de V1, que son miles de eventos y no millones.

## Riesgo que queda
Entre guardar en memoria y confirmar en el disco pasan milisegundos: un corte de energía en ese instante puede perder el último evento. Mitigación: indicador «guardando…/guardado», copia al cerrar y prueba de cierre forzado en el equipo real (docs/03 §6). En Safari, el borrado tras siete días sin uso: se recomienda Chrome o Edge.
