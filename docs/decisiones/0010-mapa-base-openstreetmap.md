# 0010 · Mapa base de OpenStreetMap mientras llega el del IGAC

**Fecha:** 2026-11-30 · **Estado:** aceptada, sujeta a revisión del investigador · **Pedido:** «Bajar offline maps o algo por el estilo que permita hacer los mapas precisos»

## Contexto
La auditoría señaló que la superposición no podía hacerse con el territorio: el mapa base era inventado. La planeación pide un mapa base del IGAC, sin límites, que todavía no está en la tesis. Para convertir las descargas del IGAC (geodatabase o shapefile) hace falta un programa como GDAL o QGIS, que no está instalado en este equipo.

## Decisión
Descargar de OpenStreetMap, por la interfaz Overpass, la hidrografía, los cuerpos de agua, las vías, los caminos, los lugares con nombre y los cerros del área de Samaná y Norcasia. Guardarlos como GeoJSON en `mapas/base/`, con su procedencia, y dibujarlos como mapa base real. No se descargan límites administrativos. El investigador decide si la mesa trabaja sobre ese mapa.

## Alternativa considerada
- Cartografía básica del IGAC a 1:25.000 o 1:100.000.
- Teselas de imagen de un servicio de mapas.
- Calcar sobre Google Earth o Google Maps.

## Por qué se descarta
- **IGAC:** es la fuente correcta y la que pide la planeación, pero necesita un programa de conversión y la decisión de qué hojas usar. Queda como el reemplazo previsto.
- **Teselas de imagen:** pesan mucho, no dejan encender y apagar capas ni leer nombres, y casi todas prohíben guardarlas para uso sin conexión.
- **Google:** sus condiciones no permiten extraer ni calcar datos para armar un mapa propio.

## Riesgo que queda
- No es una fuente oficial: nombres y trazos pueden estar mal o faltar. Va rotulado «no oficial» en la pantalla y en lo impreso.
- La licencia ODbL obliga a dar crédito y a compartir igual una base de datos derivada que se publique. Las marcas de la comunidad son una capa aparte y no quedan cubiertas por esa obligación mientras no se fundan con los datos de OpenStreetMap.
- Si el mapa oficial llega en un sistema en metros, habrá que convertir uno de los dos: la plataforma no reproyecta.
