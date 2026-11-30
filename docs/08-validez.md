# Validez de contenido: fórmulas y umbrales

**Estado:** fórmulas y umbrales fijados el 2026-11-30, a pedido del investigador («Definir las metas y los umbrales»). Quedan sujetos a su revisión y puede cambiarlos en Juicio de expertos → «Cambiar la regla».
**Qué no es:** no son cifras del territorio. Son criterios publicados que vienen de fuentes que la planeación ya cita (PL §15: Lawshe, 1975; Polit y Beck, 2006).

La plataforma calcula y muestra; no interpreta ni recomienda (regla 5).

## Razón de validez de contenido (Lawshe, 1975)
CVR = (nₑ − N/2) / (N/2), donde nₑ es el número de expertos que califican el ítem como «esencial» y N es el total de expertos que lo evaluaron.

**Ejemplo a mano:** 10 expertos, 8 lo consideran esencial → CVR = (8 − 5) / 5 = **0,60**. Con 5 de 10 → **0,00**.

## Índice de validez de contenido por ítem (Polit y Beck, 2006)
I-CVI = número de expertos que califican la relevancia con 3 o 4 (en una escala de 1 a 4) / N.

**Ejemplo a mano:** 9 de 10 califican 3 o 4 → I-CVI = **0,90**.

## Umbrales

Un ítem **supera el umbral** cuando cumple las dos condiciones a la vez.

1. **CVR mínimo según el número de expertos.** Es el menor número de «esencial» que ya no se explica por azar: si cada experto dijera «esencial» con probabilidad de 0,5, la probabilidad de llegar a ese número o más debe ser de 0,05 o menos (binomial exacta, una cola). Es el criterio de Lawshe (1975); el cálculo exacto lo publicaron Ayre y Scally (2014), que corrigieron la tabla original.
2. **I-CVI mínimo.** 1,00 con 3 a 5 expertos; 0,78 o más con 6 o más (Lynn, 1986, retomado por Polit y Beck, 2006). Se redondea a dos decimales, como en la tabla de Lynn: 7 de 9 = 0,78.

**Referencia para el instrumento completo:** S-CVI/Ave de 0,90 o más (promedio de los I-CVI de los ítems evaluados; Polit y Beck, 2006). Se informa en pantalla y en el informe; **no entra en IM-04**.

**Panel.** Con menos de 5 expertos ningún ítem puede superar el CVR mínimo: la pantalla dice «panel insuficiente». Con 6 o más el I-CVI admite un desacuerdo. El número de expertos lo fija la tesis; PL §5 lo deja «por definir».

**Ejemplo a mano del CVR mínimo, con 10 expertos:**
- P(9 o más esenciales) = (10 + 1) / 1024 = 0,011, que es ≤ 0,05.
- P(8 o más) = (45 + 10 + 1) / 1024 = 0,055, que es > 0,05.
- Por tanto se necesitan **9 de 10**, y CVR mínimo = (9 − 5) / 5 = **0,80**.

### Tabla de mínimos (calculada por `umbralCVR` y `umbralICVI` en `js/store.js`)

| Expertos | «Esencial» mínimo | CVR mínimo | I-CVI mínimo | Relevantes (3 o 4) mínimo |
|---|---|---|---|---|
| 3 | — | no alcanza | 1,00 | 3 |
| 4 | — | no alcanza | 1,00 | 4 |
| 5 | 5 | 1,00 | 1,00 | 5 |
| 6 | 6 | 1,00 | 0,78 | 5 |
| 7 | 7 | 1,00 | 0,78 | 6 |
| 8 | 7 | 0,75 | 0,78 | 7 |
| 9 | 8 | 0,78 | 0,78 | 7 |
| 10 | 9 | 0,80 | 0,78 | 8 |
| 11 | 9 | 0,64 | 0,78 | 9 |
| 12 | 10 | 0,67 | 0,78 | 10 |
| 13 | 10 | 0,54 | 0,78 | 11 |
| 14 | 11 | 0,57 | 0,78 | 11 |
| 15 | 12 | 0,60 | 0,78 | 12 |
| 20 | 15 | 0,50 | 0,78 | 16 |

Los valores de 5 a 12 expertos se comprobaron a mano y los vigila la prueba «CVR mínimo según el número de expertos».

## Meta de IM-04
**100 % de los ítems sobre el umbral, después del ajuste.** Sale del criterio de campo de PL §5 (C2): «Categorías, preguntas y ficha pasaron el juicio de expertos y los ajustes están incorporados».

## Ítems evaluados
Las 50 preguntas de cartografía, los 7 campos de la ficha de contraste y los textos de presentación (61 ítems en total). Cada uno se califica en suficiencia, claridad, coherencia y relevancia, más la pregunta de esencialidad para el CVR. Mientras califica, el experto no ve las calificaciones de los demás.

## Informe de ajustes
- Lista los ítems por debajo del umbral, dice por qué (CVR, I-CVI o ambos) y muestra los comentarios del panel.
- El investigador registra la versión corregida y el motivo. La versión anterior se conserva: la versión 0 es el texto de la fuente.
- Un ítem ajustado vuelve a calificarse. Las calificaciones de la versión anterior no cuentan para la nueva.
- El kit de mesa, la pantalla del taller y la ficha de submapas usan la versión vigente. La fuente (`CATEGORIAS`) nunca se modifica.
- Se descarga en JSON (con la historia de versiones) y en CSV (resultados por ítem).

## Referencias que deben pasar a la bibliografía de la tesis
Lawshe (1975) y Polit y Beck (2006) ya están en PL §15. Faltan estas dos:
- Ayre, C., y Scally, A. J. (2014). Critical values for Lawshe's content validity ratio: Revisiting the original methods of calculation. *Measurement and Evaluation in Counseling and Development, 47*(1), 79–86.
- Lynn, M. R. (1986). Determination and quantification of content validity. *Nursing Research, 35*(6), 382–385.

## Pruebas
`node tests/run.mjs` comprueba:
- los ejemplos hechos a mano;
- la tabla de mínimos;
- que un ítem necesita las dos condiciones;
- que un umbral escrito a mano por el investigador manda sobre la regla;
- que un ítem ajustado conserva su historia y se vuelve a evaluar.
