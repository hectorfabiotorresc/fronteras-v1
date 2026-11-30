# Visualizaciones interactivas

**Estado:** entregado el 2026-11-30. El investigador pidió ejecutar todos los prompts decidiendo, sin detenerse; queda sujeto a su revisión. (Prompt 23)
**Fuente:** PL Plataforma §5. **Alcance por versión:** capas, fronteras, matriz, asimetría, línea de tiempo y tablero van completas en V1; giga-mapa, flujos, comparación, mapa de categorías y versiones van «básicas» en V1.

Cada vista se titula con la pregunta que responde. Toda cifra dice cuántos registros la sostienen y se abre hasta ellos. Con menos de tres registros se marca ⚠ y no se presenta como tendencia. Nada se distingue solo por color.

| Vista | Pregunta | Estado en V1 | Exporta |
|---|---|---|---|
| Tablero general | ¿Cómo va V1? | Completa: los 12 indicadores con meta y alertas | Registros de cada indicador |
| Mesa de capas | ¿Dónde coincide y dónde choca lo normado con lo vivido? | Completa: capas por submapa y por escala | Imagen SVG; GeoJSON |
| Fronteras reconocidas | ¿Hasta dónde llega el territorio según cada grupo? | Completa: todas superpuestas, sin fundirse; límite oficial apagado | — |
| Matriz de correspondencia | ¿Qué lectura predomina en cada zona? | Completa | CSV |
| Accesibilidad | ¿Cuánto más cuesta llegar a un lado que al otro? | Completa: registros e índice de asimetría | CSV |
| Línea de tiempo | ¿Qué recuerda cada grupo y qué dice el expediente? | Completa | — |
| Variables emergentes | ¿Qué nombró cada grupo y cómo va cada variable? | Hasta «triangulada» | — |
| Giga-mapa | ¿Cómo se conecta el territorio? | Básica: red de relaciones en seis capas | — |
| Comparación entre localidades | ¿Qué se parece y qué no entre las cuatro? | Básica: tabla de conteos (Cuaderno y comparación) | CSV |
| Cruces | ¿Cómo se reparten las lecturas? | Cuatro cruces fijos y un cruce libre entre once ejes | CSV |
| Mapas de la tesis | ¿Cómo se ha dibujado la división del territorio? | Tres mapas con comparación lado a lado | Imagen |
| Historia y qué cambió | ¿Qué cambió desde la última vez? | Completa, por usuario | — |
| Trazabilidad | ¿Qué cambió de V1 a V2 y por qué? | Completa: cadena por decisión | JSON |
| Marco lógico vivo | ¿Se está cumpliendo lo planeado? | Completa | JSON por indicador |

## Reglas que cumplen todas
- **Filtros compartidos** por localidad, categoría, lectura, dimensión y posición en las vistas de contraste.
- **Comparar lecturas:** comunitaria e institucional lado a lado en cada ficha, y como eje del cruce libre.
- **Tres modos:** el modo de consulta usa las frases llanas; el de análisis añade el término del método.
- **Lo nuevo se nota** con un resalte que se asienta, sin movimiento para quien lo pide al sistema.

## Lo que queda para V2
- Flujos por servicio y mapa de categorías como vistas propias.
- Red de actores del submapa T3 (hoy hay registro de actores y de relaciones, no una red propia).
- Filtros por periodo y por rol; filtros compartidos en línea de tiempo, hitos y giga-mapa.
- Tipo de hito por dimensión: las fichas todavía no se enlazan a un hito.
- Exportar como imagen todas las vistas (hoy, la mesa de capas).
- Revisión de accesibilidad con lector de pantalla.

## Decisión sobre la biblioteca
PL habla de «una biblioteca del tipo D3.js». Las vistas de V1 se dibujan con SVG propio, sin dependencias (docs/decisiones/0001 y 0007). Si V2 necesita gráficos más complejos, D3 es la alternativa natural.
