# 0007 · Mapa propio en SVG con capas vectoriales locales

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Prompt:** 4

## Contexto
Durante el taller no puede depender de servicios de mapas en línea. La norma entra como capa con autor, fecha y fuente, nunca como fondo.

## Decisión
El mapa se dibuja en SVG con capas que se encienden y se apagan. La capa normativa se carga desde archivos oficiales en GeoJSON, con fuente completa. Mientras falten los archivos oficiales, el mapa base es de EJEMPLO.

## Alternativa considerada
MapLibre GL con teselas vectoriales PMTiles; Leaflet con teselas de un servidor.

## Por qué se descarta
Leaflet con teselas exige red. MapLibre con PMTiles funcionaría sin red, pero añade una dependencia grande y un proceso para generar las teselas; queda como opción para V2, si hay que mostrar mucha geometría.

## Riesgo que queda
Sin georreferencia real hasta que lleguen los archivos oficiales (DATO POR VERIFICAR). Con miles de geometrías, el SVG puede ponerse lento.
