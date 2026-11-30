# Índice de asimetría de accesibilidad

**Estado:** fórmula fijada el 2026-11-30, a pedido del investigador («Ejecutar todos los prompts decidiendo»). Queda sujeta a su revisión. Es la fórmula que este documento proponía.

## Datos de partida (PL Mapas §5, detalle de T4)
Servicio · destino (cabecera de Samaná, Norcasia, otro) · tiempo de ida en minutos · costo ida y regreso por persona · medio · veces al mes · época (seca, lluvias) · origen del dato (declarado, medido en T2).

## Fórmula
Para una localidad, una sesión, **un grupo**, un servicio, una época y un origen del dato:

- *T_Sa* = mediana de los minutos hacia la cabecera de Samaná.
- *T_No* = mediana de los minutos hacia Norcasia.
- **Asimetría de tiempo** *A_t = T_Sa / T_No*. Igual para el costo: *A_c = C_Sa / C_No*.

Se usa la mediana y no el promedio para que un registro extremo no arrastre el valor.

## Decisiones
- **Los grupos no se funden** (regla 3): cada grupo tiene su índice. La mediana solo reúne lo que dijo un mismo grupo. La auditoría encontró que la primera versión juntaba a los grupos; se corrigió.
- **Declarado y medido no se mezclan:** cada uno tiene su índice.
- Si falta uno de los dos destinos, **no hay índice**: la casilla queda vacía, no se completa.
- Cada valor muestra cuántos registros lo sostienen; con menos de tres lleva ⚠.
- El índice compara recorridos. **No dice cuál destino es mejor ni a qué municipio conviene pertenecer** (regla 5).
- «Otro» destino no entra en el índice; sus registros se siguen mostrando.

## Ejemplos a mano (datos de EJEMPLO de San Diego, salud, época seca, declarado)
- Samaná: 200 min (1 registro). Norcasia: 40 min (1 registro). *A_t* = 200 / 40 = **5,0**.
- Costo: 50 000 / 10 000 = **5,0**.
- Si el **mismo grupo** añade un registro de 260 min a Samaná: mediana de 200 y 260 = 230; *A_t* = 230 / 40 = **5,75**.
- Si **otro grupo** declara 160 min a Samaná y 50 a Norcasia, tiene su propio índice, 160 / 50 = **3,2**, y el del primero sigue en 5,0.
- En lluvias hay registro hacia Samaná y ninguno hacia Norcasia: **sin índice**.

Datos ficticios. La prueba «Índice de asimetría…» de `node tests/run.mjs` comprueba estos casos.

## Dónde se ve
Vista Accesibilidad (tabla del índice sobre los registros) y paquete de traspaso a V2 (`indiceDeAsimetria`).
