# Fuentes de mapas y mapa base real

**Fecha:** 2026-11-30. Pedidos del investigador: «Buscar mapas de San Diego, Berlín, Samaná y Norcasia en la web…» y «Bajar offline maps o algo por el estilo que permita hacer los mapas precisos».

## 1. Lo que ya está descargado y funcionando

**Mapa base real de la región, para trabajar sin conexión.** Está en `mapas/base/` y se ve en la vista **Mapa base real**.

| Dato | Valor |
|---|---|
| Fuente | OpenStreetMap, por la interfaz Overpass (`overpass-api.de`) |
| Datos al | 2026-11-30 |
| Área | La caja que contiene los municipios de Samaná (relación 407422 de OpenStreetMap, código DANE 17662) y Norcasia (relación 407427, código DANE 17495), con un margen: de 75,15° a 74,72° de longitud oeste y de 5,30° a 5,77° de latitud norte |
| Sistema de referencia | EPSG:4326 (WGS 84), en grados |
| Descarga original | 7,9 MB, 2 503 elementos |
| En la plataforma | 1,7 MB en cuatro capas GeoJSON |
| Licencia | Open Database License (ODbL) 1.0. Atribución obligatoria: «© colaboradores de OpenStreetMap». Una base de datos derivada que se publique debe compartirse con la misma licencia |
| Estado | **No oficial.** Lo hacen voluntarios. Sirve de mapa base de trabajo; no reemplaza la cartografía del IGAC |

| Capa | Archivo | Elementos | Qué trae |
|---|---|---|---|
| Cuerpos de agua | `agua.geojson` | 80 | Entre ellos el embalse Amaní y la Laguna de San Diego |
| Hidrografía | `hidrografia.geojson` | 387 (299 con nombre) | Ríos y quebradas: La Miel, Manso, Moro, Samaná Sur y otros |
| Vías y caminos | `vias.geojson` | 1 327 (471 con nombre) | Principales, secundarias, terciarias, veredales, calles, carreteables, caminos y caminos de herradura |
| Lugares | `lugares.geojson` | 709 | 15 cabeceras y centros poblados (Samaná, Norcasia, San Diego, Berlín, Florencia y otros), 291 caseríos, 330 parajes y 72 cerros |

**No trae límites administrativos**, a propósito: la planeación dice que el mapa base no lleva límites municipales, corregimentales ni veredales, porque «los límites son una capa aparte». La consulta no pidió ninguno y una prueba automática lo vigila.

### Qué permite hacer
- **Ver y acercar** la región hasta × 16, con escala gráfica real y nombres que aparecen al acercar.
- **Ir a** San Diego, Berlín, Norcasia o Samaná con un botón; la posición sale del propio mapa.
- **Usarlo como plano de trabajo de la mesa.** El investigador lo activa en «Mapa base real». Desde ahí las marcas se ubican sobre el mapa real y guardan longitud y latitud. Los datos de EJEMPLO no se dibujan en ese plano, y no se borran.
- **Imprimirlo**: el kit de mesa lo saca como plano de trabajo, y la vista lo descarga en SVG para pliego.
- **Cargar encima los límites oficiales**, cada uno con su fuente, en «Capa normativa». Los archivos en grados (WGS 84 o MAGNA-SIRGAS geográfico) se dibujan sobre el mismo plano.
- **Exportar** las marcas en GeoJSON con sus coordenadas reales, para abrirlas en QGIS o en cualquier otro programa.

### Cómo se actualiza
```bash
node herramientas/osm-a-geojson.mjs <descarga.json>
```
La consulta exacta queda guardada en `mapas/base/indice.json` (campo `consulta`). Se vuelve a pedir a Overpass, se guarda el resultado y se convierte con ese comando.

### Límites de esta fuente
- **No es oficial.** Un nombre o un trazo puede estar mal o faltar. Lo que se use en la tesis debe contrastarse con el IGAC.
- **Cobertura desigual.** Hay más detalle cerca de las cabeceras que en las veredas apartadas. Las trochas que la comunidad usa pueden no estar: justamente eso es lo que la cartografía social recoge.
- **Sin relieve.** No se descargaron curvas de nivel ni sombreado.
- **Precisión.** Las coordenadas se guardan con cinco decimales (cerca de un metro) y las líneas se simplificaron con una tolerancia de unos tres metros.
- **La escala única en grados** deforma las distancias de este a oeste en menos del 1 % a esta latitud. La escala gráfica se calcula para el centro del mapa.

## 2. Límites descargados de fuentes oficiales
Están en `mapas/oficiales/` y se cargan con un botón en **Capa normativa → Límites descargados**. Entran como elementos normativos con su fuente, rotulados **POR VERIFICAR** hasta que el investigador los contraste con el expediente. La geometría queda en el archivo; el registro guarda solo la referencia.

| Conjunto | Elementos | Lo hizo | Qué valor tiene | Tamaño |
|---|---|---|---|---|
| Límites municipales de Samaná y Norcasia | 2 | IGAC, capa «Municipio, Distrito y Área no municipalizada» | **Oficial.** El servicio registra para Norcasia la norma «Ordenanza No. 327 de 1999» y áreas de 75 768,43 ha (Samaná) y 22 737,86 ha (Norcasia). El IGAC advierte que no es apropiado para ubicar puntos con exactitud ni para calcular áreas | 426 KB |
| Veredas de Samaná (36) y Norcasia (17) | 53 | DANE, nivel de referencia de veredas 2025 | **No es un límite oficial.** El DANE lo declara de referencia estadística y dice que delimitar veredas y corregimientos compete al municipio. La fuente que declara para estas veredas es «ESRI», sin año | 1,6 MB |

Los dos servicios guardan los datos en sistemas en metros (EPSG:9377 el IGAC, EPSG:3857 el DANE) y los entregaron ya convertidos a grados. La plataforma no reproyectó nada. Se dibujan sobre el mismo plano del mapa base.

**Lo que no se pudo descargar**
- **Límite de Samaná antes de 1999** (DANE, Marco Geoestadístico de 1993). El servicio entrega los datos (Samaná: 985,08 km²; Caldas con 25 municipios, sin Norcasia; norma: Decreto 1181 del 20 de octubre de 1908), pero falla al pedir la geometría. Se puede bajar a mano, en GeoJSON, desde https://geoportal.dane.gov.co/servicios/descarga-y-metadatos/datos-geoestadisticos/?cod=126 y cargarlo en «Capa normativa» como N1.
- **Corregimientos San Diego y Berlín.** Ninguna fuente pública consultada trae sus polígonos: solo puntos. Hay que pedirlos a la Alcaldía de Samaná (esquema de ordenamiento y acuerdos del Concejo).
- **Parque Nacional Natural Selva de Florencia.** El registro RUNAP lo entrega en shapefile, que este equipo no puede convertir sin QGIS.
- **Cartografía base del IGAC a 1:25.000.** Viene por hojas en geodatabase o shapefile: misma razón.

## 3. Google Earth y Google Maps
No se descargó ni se calcó nada de Google. Lo que dicen sus propias páginas (consultadas el 2026-11-30):
- **Mostrar Google Earth en un taller o una clase:** permitido para educación e investigación, con la atribución visible (Geo Guidelines: https://about.google/brand-resource-center/products-and-services/geo-guidelines/).
- **Imprimir o usar capturas en la investigación:** permitido para uso no comercial, con la atribución tal como aparece. Street View no admite impresión.
- **Calcar o extraer datos para armar un mapa propio:** prohibido. Sus condiciones adicionales prohíben usar Google Maps para «create or augment any other mapping-related dataset» (https://www.google.com/intl/en/help/terms_maps/).

Por eso Google sirve para mirar y orientarse, no como fuente de la plataforma.

## 4. Todas las fuentes revisadas
Búsqueda hecha el 2026-11-30. «Comprobado» quiere decir que la página o el servicio se abrió ese día.

| Fuente | Qué ofrece para esta zona | Formato y dónde | Condiciones | Sirve para |
|---|---|---|---|---|
| **IGAC, base vectorial 1:25.000** | Drenajes con nombre, embalse, Laguna de San Diego, construcciones y topónimos. San Diego, Berlín y la laguna están en la hoja 188-I-B | Servicio y descarga por hojas: https://www.colombiaenmapas.gov.co/?b=igac&u=0&t=23&servicio=206 | CC BY 4.0 | Mapa base oficial. **Es el que debe reemplazar a OpenStreetMap** |
| IGAC, base 1:100.000 (2022) | Transporte, hidrografía, relieve, construcciones | Geodatabase, GeoPackage, shapefile: https://www.colombiaenmapas.gov.co/?b=igac&u=0&t=23&servicio=205 | CC BY 4.0 | Mapa regional |
| **IGAC, municipios** | Límites municipales | Servicio: https://mapas2.igac.gov.co/server/rest/services/carto/municipios/MapServer | El servicio no declara licencia | **Descargado** |
| IGAC, cabecera de Samaná 1:2.000 (2023) | Casco urbano | Servicio `carto2000samana17662000` | — | Submapa de centro poblado |
| DANE, Marco Geoestadístico 2025 | Límites municipales actualizados con los del IGAC; registra la Ordenanza 327 del 30 de junio de 1999 para Norcasia | Shapefile y servicio: https://geoportal.dane.gov.co/servicios/descarga-y-metadatos/datos-geoestadisticos/?cod=111 | Uso y transformación citando la fuente | Límite municipal alterno |
| DANE, Marco Geoestadístico 1993 | Samaná antes de la segregación | https://geoportal.dane.gov.co/servicios/descarga-y-metadatos/datos-geoestadisticos/?cod=126 | Igual | N1. **Falta bajar la geometría** |
| **DANE, veredas de referencia 2025** | Polígonos veredales | https://geoportal.dane.gov.co/servicios/descarga-y-metadatos/datos-geoestadisticos/?cod=1 | Datos abiertos; no oficial | **Descargado**, como referencia |
| DANE, DIVIPOLA | Centros poblados con coordenadas. Samaná: Berlín, Florencia, Encimadas, Los Pomos, San Diego, Rancholargo, Pueblo Nuevo, Dulce Nombre. Norcasia: La Quiebra, Montebello, Moscovita | https://geoportal.dane.gov.co/servicios/descarga-y-metadatos/datos-geoestadisticos/?cod=112 | — | Poblados oficiales |
| **OpenStreetMap** | Vías, caminos, agua, lugares | Overpass o Geofabrik | ODbL | **Descargado** como mapa base de trabajo |
| Corpocaldas | Cuencas, microcuencas, drenajes, áreas protegidas, coberturas del plan de la cuenca del río La Miel | https://datosabiertos-corpocaldas.hub.arcgis.com/ | Sin licencia declarada | Capas ambientales (N3) |
| Parques Nacionales, RUNAP | Parque Selva de Florencia: Resolución 0329 del 10 de marzo de 2005; 10 020,12 ha | https://runap.parquesnacionales.gov.co/area-protegida/135 | Sin licencia declarada | N3 |
| Alcaldía de Samaná | Historia y límites descritos; sin lista de veredas, sin esquema de ordenamiento y sin mapas | https://www.samana-caldas.gov.co/municipio/nuestro-municipio | — | Solo consulta |
| Alcaldía de Norcasia | Imagen de veredas (2021), sin autor, fuente ni licencia | https://www.norcasia-caldas.gov.co/municipio/mapa-norcasia | — | Solo consulta |
| Gobernación de Caldas | Ficha de Norcasia: corregimiento de Samaná desde 1938; Ordenanza 327 del 30 de junio de 1999, ratificada por referéndum el 15 de agosto de 1999; 17 veredas | https://www.caldas.gov.co/media/pdf/2014/infomunicipios/INFORMACION%20DE%20NORCASIA.pdf | — | Expediente |
| Relieve | Copernicus DEM de 30 m; SRTM | https://registry.opendata.aws/copernicus-dem/ | Gratuito con atribución; SRTM, dominio público | Sombreado y curvas. Necesita conversión |
| HDX, geoBoundaries | Copias de los límites del DANE | https://data.humdata.org/dataset/cod-ab-col | CC BY | No añaden nada al DANE |
| GADM | Límites | https://gadm.org/license.html | Prohíbe redistribuir | **No sirve** |

## 5. Lo que las fuentes no resuelven
- **El texto de la Ordenanza 327 de 1999** no se halló en línea. Hay que pedirlo a la Asamblea de Caldas o al archivo de la Gobernación.
- **Los límites de los corregimientos San Diego y Berlín** no están publicados.
- **Las veredas de Samaná:** el DANE trae 36 polígonos, y ninguno se llama San Diego, Berlín ni Florencia. No hay esquema de ordenamiento publicado en el sitio de la alcaldía.

## 6. Datos que no coinciden entre fuentes
Se anotan como están; no se corrigen (regla 6).

| Asunto | Versiones |
|---|---|
| Veredas de Samaná | 36 polígonos en el DANE. Una cartilla de la Unidad de Víctimas habla de 167 (vista solo en un resultado de búsqueda). La planeación da 32 para San Diego y 14 para Berlín |
| Veredas de Norcasia | 17 en el DANE (incluye El Edén) y 17 en la Gobernación (incluye Kilómetro 40 y no El Edén) |
| Área de Samaná | 757,68 km² (IGAC y DANE); 761,02 (alcaldía) |
| Área de Norcasia | 227,38 km² (IGAC y DANE); 223 (Gobernación) |
| Antes y después | 757,68 + 227,38 = 985,06 km², casi igual a los 985,08 de Samaná en 1993 |
| Creación de Samaná | Decreto 1181 del 20 de octubre de 1908 según el DANE; la alcaldía habla del 5 de agosto de 1908 |
| Nombre del embalse | El IGAC 1:25.000 lo rotula La Miel o Miel I; la Gobernación y OpenStreetMap, Amaní |
| Norcasia en el IGAC 1:25.000 | La hoja 188-I-D todavía la rotula «Corregimiento de Norcasia» |

## 7. Orden recomendado para reemplazar lo provisional
1. **IGAC 1:25.000 por hojas** para hidrografía, topónimos y relieve. Necesita QGIS para convertir.
2. **OpenStreetMap** se queda para vías y caminos, como capa aparte.
3. **Límites municipales del IGAC**, ya descargados: verificarlos contra la Ordenanza 327.
4. **Marco Geoestadístico de 1993** para N1: bajarlo a mano.
5. **Veredas del DANE** solo como referencia, mientras la alcaldía entrega las suyas.
6. **Corregimientos:** pedirlos a la Alcaldía de Samaná.
