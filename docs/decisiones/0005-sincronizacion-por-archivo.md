# 0005 · Sincronización por archivo, sumando eventos

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Prompt:** 4

## Contexto
Sin servidor institucional todavía (custodio POR DEFINIR), varios equipos registran en campo y deben juntarse sin descartar nunca un registro.

## Decisión
Cada equipo tiene un identificador propio en sus eventos. Se descarga una copia (cifrada si el equipo lo está) y otro equipo la junta: los eventos se suman, se ordenan por hora y los idénticos se cuentan una vez. Lo que choca queda como conflicto, con las dos versiones: «cambio simultáneo» si alguien cambió sin ver el cambio del otro, «mismo código» si dos equipos crearon registros distintos con un mismo código. Los retiros de consentimiento se aplican a todo lo juntado.

## Alternativa considerada
CouchDB y PouchDB; CRDT como Automerge o Yjs.

## Por qué se descarta
Los dos necesitan un servidor o una dependencia grande. Además, un CRDT fusiona solo, y la regla 3 de la tesis pide que el disenso no se resuelva automáticamente.

## Riesgo que queda
Los códigos consecutivos pueden repetirse entre equipos. Mitigación: una sola tableta registra cada sesión, se junta antes de crear una sesión nueva y la plataforma avisa «mismo código».
