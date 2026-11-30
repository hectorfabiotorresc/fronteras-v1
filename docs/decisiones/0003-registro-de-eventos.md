# 0003 · Registro de eventos firmados como única fuente

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Prompt:** 4

## Contexto
La tesis exige trazabilidad, conservar el disenso y que nada se sobrescriba.

## Decisión
Solo se guardan eventos (crear, cambiar, retiro), con autor, rol, equipo, hora y estado anterior y nuevo. El estado se calcula. Los respaldos guardan el registro con una huella que se comprueba al restaurar.

## Alternativa considerada
Tablas que se actualizan en su lugar (CRUD).

## Por qué se descarta
Pierde la historia: no se podría reconstruir qué cambió ni quién lo hizo, ni juntar dos equipos sin perder versiones.

## Riesgo que queda
El registro crece: cada evento guarda el objeto completo. Para V1 son unos pocos MB. Si crece mucho en V2, se pueden guardar instantáneas del estado.
