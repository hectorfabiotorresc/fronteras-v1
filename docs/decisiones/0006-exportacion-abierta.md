# 0006 · Exportación en formatos abiertos, sin bibliotecas

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Prompt:** 4

## Contexto
El prompt 4 pide GeoJSON, CSV, PDF e imágenes.

## Decisión
Un ZIP propio, sin compresión, con un CSV por tipo de registro, GeoJSON, JSON del expediente y del registro de eventos, e imágenes JPG. El PDF sale de la impresión del navegador para el kit, el acta y el atlas.

## Alternativa considerada
JSZip y jsPDF.

## Por qué se descarta
Son dos dependencias para algo que el navegador ya resuelve. El ZIP sin compresión ocupa más, pero cualquier sistema lo abre.

## Riesgo que queda
El PDF depende del diálogo de impresión de cada navegador: la apariencia puede variar.
