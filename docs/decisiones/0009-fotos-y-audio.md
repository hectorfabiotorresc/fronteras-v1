# 0009 · Fotos reducidas y audio con límite

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Prompt:** 4

## Contexto
Las fotos de las láminas y los relatos en audio son evidencia, pero pueden llenar el equipo.

## Decisión
Fotos: se reducen en el navegador a 900 px por el lado mayor, en JPEG de calidad 0,7. Audio: MediaRecorder (Baseline desde 2021 según MDN); el formato se elige con `isTypeSupported` y se guarda el `mimeType` que el equipo usó; máximo 3 minutos por relato. Se guardan en el almacén, cifrados si el equipo lo está, y su código queda en el evento de la lámina o de la marca.

## Alternativa considerada
Guardar los originales; grabar sin límite.

## Por qué se descarta
Los originales pesan de 3 a 8 MB cada uno. Sin límite, un audio largo llena el equipo y desordena la sesión.

## Riesgo que queda
La reducción puede hacer ilegible un trazo fino. Mitigación: se puede volver a fotografiar la lámina, porque el papel se conserva.
