# La capa normativa como artefacto

**Estado:** entregado el 2026-11-30. El investigador pidió ejecutar todos los prompts decidiendo, sin detenerse; queda sujeto a su revisión. (Prompt 7)
**Fuentes:** PL §3 (norma como artefacto); PL Mapas §3 y §8; regla 1 de CLAUDE.md.

## Principio
La norma entra completa, con autor, fecha y fuente, como una voz más. Nunca es el fondo del mapa. Por eso:
- un elemento normativo **no se guarda** sin documento, autoridad, fecha, artículo o folio y archivo de respaldo;
- todas las capas normativas vienen **apagadas**, también en el mapa de fronteras;
- durante el dibujo (momento 3) la capa normativa y los mapas con límites están **bloqueados**;
- al tocar un elemento en la superposición se abre su fuente: quién lo dice, cuándo y en qué documento.

## Procedimiento para cargar un elemento desde un archivo oficial
1. Reúna el archivo oficial: ordenanza, ley, esquema de ordenamiento, plancha del IGAC o resolución.
2. Entre como investigador → **Capa normativa** → «Cargar un elemento normativo».
3. Elija el submapa (N1 a N4) y la **escala** (veredal, corregimental, municipal, departamental, ambiental regional o nacional).
4. Escriba documento, autoridad, fecha, artículo o folio y la cita de lo que dice.
5. Adjunte el archivo de respaldo (GeoJSON, PDF o imagen). Hasta 3 MB se guarda en el equipo con su huella; si pesa más, se guarda el nombre y el original se conserva en el expediente.
6. Si es GeoJSON, la plataforma lee el sistema de referencia que declara y **conserva la geometría tal como vino**. No la reproyecta ni la ajusta.
7. Marque «Verificado contra el archivo oficial» solo si lo comparó.

## Lo que hoy no se puede hacer, y por qué
- **Dibujar la geometría oficial sobre la mesa.** El mapa base de esta versión es de EJEMPLO y no está georreferenciado. Poner un límite real encima sería inventar su posición. La geometría oficial sale intacta en la exportación GeoJSON.
- **Mapa base real.** PL Mapas pide hidrografía, vías, centros poblados y relieve, **sin límites**, en el sistema oficial del IGAC. Falta recibir esos archivos. Cuando lleguen, se reemplaza el mapa base de EJEMPLO y se activa el dibujo de la geometría oficial (docs/13-mapas.md).

## Tres escalas
San Diego y Berlín son corregimientos de Samaná que agrupan veredas (PL Mapas §8). En la mesa de capas, la norma se enciende por escala: municipal, corregimental y veredal por separado.

## Los mapas de la tesis
Las tres imágenes de la carpeta «Mapas» traen límites y veredas, pero sus archivos no declaran autor, fecha ni fuente. No cumplen la regla 1, así que **no se cargan como elementos normativos**: se muestran aparte, rotuladas como dato por verificar (docs/13-mapas.md).

## Datos del caso
Las cifras que no coinciden entre fuentes (veredas incorporadas en 1999, número de veredas, tiempos de viaje) se muestran como DATO POR VERIFICAR y no se corrigen. Se fijan desde el expediente (PL §14).
