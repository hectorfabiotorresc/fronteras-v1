# Sistema de mapas, submapas e hitos

**Estado:** entregado el 2026-11-30. El investigador pidió ejecutar todos los prompts decidiendo, sin detenerse; queda sujeto a su revisión. (Prompt 20)
**Fuente:** PL, pestaña Mapas y submapas. **En el código:** `SUBMAPAS`, `PLAN_SESIONES`, `CAPAS_GIGA`, `MAPAS_TESIS` (`js/fuentes.js`); `js/mapa.js`; vistas Mesa de capas, Mapas y submapas, Fichas de hito, Mapas de la tesis.

## 1. Lo que hay
| Pieza | Estado |
|---|---|
| 25 submapas: 4 normativos (N), 10 vividos (S), 4 transversales (T) y 7 de hito (H) | Hecho, como lista cerrada con código, nombre, trazo y con qué se contrasta |
| Plan de submapas por tipo de sesión (A, B, C, piloto, institucional) | Hecho; alimenta el kit y el indicador IM-05 |
| Códigos legibles: `SESIÓN-SUBMAPA-GRUPO-Mnn` | Hecho |
| Mesa de capas: cada capa se enciende y se apaga | Hecho: N1 a N4, la norma por **escala** (municipal, corregimental, veredal) y cada submapa vivido por separado |
| La norma nunca es el fondo | Hecho: apagada por defecto y bloqueada durante el dibujo |
| Seis capas del giga-mapa | Hecho: lista cerrada y validada |
| Fichas de hito | Hecho (vista básica) |
| **Mapas de la tesis** | Hecho: ver §3 |

## 2. Lo que falta, y por qué
- **Mapa base real: hay uno de trabajo, no oficial.** Se descargó de OpenStreetMap el 2026-11-30, con hidrografía, cuerpos de agua, vías, caminos y lugares, **sin límites** (docs/15-fuentes-de-mapas.md). Se ve en «Mapa base real», se acerca hasta × 16 y el investigador puede activarlo como plano de trabajo de la mesa. **Sigue faltando el mapa base oficial del IGAC**, que es el que pide PL Mapas (sistema oficial, escalas de 1:50.000 a 1:100.000 para M0 y de 1:10.000 a 1:25.000 para la localidad), y el relieve.
- **Niveles M0, localidad y centro poblado.** Hoy son un mismo mapa con acercamiento y un botón «Ir a» por localidad. No hay pliegos separados por nivel con su escala fija.
- **Dibujar la geometría oficial: hecho tras la auditoría.** Al cargar el primer GeoJSON oficial, la mesa deja el plano de EJEMPLO y arma un **plano de trabajo** con las geometrías oficiales (§5). Lo que sigue faltando es el mapa base: ríos, vías y poblados.
- **Pliegos por nivel con escala fija.** Dependen de la cartografía oficial.
- **Lista y límites de las 46 veredas de San Diego y Berlín.** PL Mapas §8 dice que hoy no están en los documentos de la tesis. Los mapas de la tesis rotulan veredas, pero sin fuente: no se transcribieron.

## 3. Mapas de la tesis
Son tres imágenes de la carpeta `Mapas` (archivos fechados el 2026-06-05), copiadas a `mapas/` para usarlas sin conexión.

| Mapa | Qué muestra | Archivo |
|---|---|---|
| Mapa general | Samaná completo, con sus veredas agrupadas por colores, y Norcasia en amarillo. Rotula San Diego, Berlín, Florencia, Encimadas, Los Pomos y las dos cabeceras | `mapas/general.jpg` |
| Norcasia segregada | Samaná sin Norcasia, y Norcasia aparte con sus veredas | `mapas/norcasia-segregada.jpg` |
| Proposición proyectual | Samaná sin las zonas rotuladas San Diego y Berlín, y esas zonas junto a Norcasia dentro de un solo contorno | `mapas/proposicion-proyectual.jpg` |

**Decisiones del 2026-11-30:**
- **No son el mapa base.** Traen límites, y la planeación dice que «los límites son una capa aparte». Se muestran como referencia, al lado de la mesa y no encima.
- **Dato por verificar.** Los archivos no declaran autor, fecha de elaboración ni fuente cartográfica. Cada mapa lleva ese rótulo y su procedencia.
- **No se muestran durante el dibujo**, igual que la capa normativa (hipótesis 1: dibujar antes de ver la división oficial).
- **Por defecto los ve solo el equipo.** El investigador o el director deciden si un mapa se muestra a la comunidad o al público; el cambio queda firmado.
- **La proposición lleva un aviso de neutralidad:** la plataforma no la recomienda ni la descarta (regla 5).
- **No se transcribió ningún nombre ni límite** desde las imágenes a los datos.

**Dónde se ven:** vista Mapas de la tesis (con comparación lado a lado y ampliación); Mesa de capas, al lado; superposición del taller, si están autorizados para la comunidad; kit de mesa, en pliego.

**Lo que conviene verificar:** quién elaboró los mapas, con qué fuente (¿IGAC, esquema de ordenamiento, levantamiento propio?) y en qué fecha. Con eso pueden pasar a ser elementos normativos con fuente completa.

## 5. Plano de trabajo con las geometrías oficiales
- **Sin reproyectar.** Cada archivo se usa en el sistema de referencia que declara. Todos deben venir en el mismo: los que traen otro no se dibujan y la plataforma lo avisa.
- **Una sola escala y el norte arriba.** Las geometrías se encuadran en la mesa con la misma escala en los dos ejes.
- **Encuadre fijado.** El investigador fija el encuadre en «Capa normativa» antes del campo. Desde ahí las celdas de la cuadrícula (A1 a H7) no cambian aunque se carguen más archivos.
- **Marcas con coordenadas reales.** Lo que el equipo ubica sobre este plano se guarda en las coordenadas del archivo oficial, no en píxeles. Sale así en el GeoJSON.
- **Lo de EJEMPLO no se mezcla.** Las marcas y normas de EJEMPLO no se dibujan en el plano oficial, ni las reales en el de EJEMPLO.
- **Lo no verificado lo dice.** Un elemento sin la casilla «verificado contra el archivo oficial» lleva «POR VERIFICAR» en el mapa y en el kit.
- **Límite:** con grados de longitud y latitud, la escala única deforma un poco las distancias de este a oeste. Para trabajar en la mesa es suficiente; para medir, use los archivos en un sistema en metros.

Pruebas: «Brecha 2 · La geometría oficial se dibuja en un plano propio…» y el recorrido en el navegador con un archivo ficticio.

## 4. Cuando lleguen los archivos oficiales
1. Reemplazar el mapa base de OpenStreetMap por el oficial sin límites, uno por nivel. Si viene en grados, las marcas ya ubicadas siguen en su sitio.
2. Fijar la escala gráfica y la referencia espacial (MAGNA-SIRGAS, por confirmar con los archivos).
3. Cargar límites municipales, corregimentales y veredales como elementos N2, cada uno con su fuente.
4. Activar el dibujo de la geometría oficial y la navegación entre niveles.
5. Volver a ubicar las marcas de las sesiones reales: las de EJEMPLO no se migran.
