# 0008 · Pruebas con node y recorrido en el navegador

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Prompt:** 4

## Contexto
Hay que probar el modelo, el trabajo sin red, el respaldo, la sincronización y el flujo del taller.

## Decisión
Pruebas sin marco de trabajo en `tests/run.mjs`, con Web Crypto de node. El recorrido de extremo a extremo se hace en el navegador en cada entrega, y la jornada de ocho horas en el equipo real.

## Alternativa considerada
Playwright o Cypress.

## Por qué se descarta
Obligan a descargar navegadores y dependencias, y a mantenerlos.

## Riesgo que queda
El recorrido de extremo a extremo no es automático: depende de que alguien lo haga.
