# 0004 · Cifrado con Web Crypto: PBKDF2 y AES-GCM

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Prompt:** 4

## Contexto
RNF-05 y PL §12 piden datos cifrados en los equipos y bloqueo por clave. Los equipos pueden perderse en campo.

## Decisión
Clave derivada de la frase del equipo con PBKDF2-HMAC-SHA-256 y 600 000 iteraciones (OWASP, verificado el 2026-11-30). Datos en AES-GCM de 256 bits con un IV aleatorio de 96 bits en cada escritura (MDN: el IV nunca se repite con la misma clave). La clave no se guarda: un valor de control dice si la frase es correcta. Cierre por inactividad a los 15 minutos, o 60 si hay sesión en curso.

## Alternativa considerada
Sin cifrado; libsodium o Argon2 compilados a WebAssembly.

## Por qué se descarta
Sin cifrado no se cumple RNF-05. OWASP prefiere Argon2id, pero no está en Web Crypto y exigiría una dependencia; PBKDF2 con 600 000 iteraciones es la opción que OWASP acepta cuando se necesita una función estándar.

## Riesgo que queda
Si nadie recuerda la clave, los datos del equipo no se abren: solo quedan las copias. Mientras la aplicación está abierta, la clave vive en memoria. En V1 no hay cambio de clave: para cambiarla se descarga una copia cifrada, se vacía el equipo y se junta la copia.
