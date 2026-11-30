# 0001 · Aplicación web instalable, sin compilación ni marco de trabajo

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Prompt:** 4

## Contexto
La plataforma debe correr en tabletas y portátiles sin red, mantenerse por un equipo pequeño durante la tesis y poder auditarse leyendo el código.

## Decisión
HTML y módulos ES nativos del navegador, con manifiesto y service worker. Sin compilación ni dependencias de npm.

## Alternativa considerada
Un marco de trabajo (React o Vue) con un empaquetador (Vite).

## Por qué se descarta
Añade cientos de dependencias que se actualizan solas, un paso de compilación que hay que mantener y un código que el comité no puede leer directamente. Nada de lo que pide V1 lo necesita.

## Riesgo que queda
Sin tipos en tiempo de compilación, el código puede crecer con errores. Mitigación: `tipos/modelo.ts` documenta el contrato y las pruebas vigilan las reglas.
