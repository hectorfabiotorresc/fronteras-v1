// Geometría de los archivos oficiales (GeoJSON), sin pantalla: sirve al núcleo, al mapa y a las pruebas.
// No se reproyecta nada: las coordenadas se usan tal como vienen, en el sistema de referencia que el archivo declara.
// Para dibujarlas se encuadran en el plano de la mesa con una escala única (misma en x y en y) y el norte arriba.

// Todas las coordenadas [x, y] de una geometría GeoJSON.
export function coordsDe(g) {
  if (!g) return [];
  if (g.type === 'GeometryCollection') return (g.geometries || []).flatMap(coordsDe);
  const aplanar = (c, prof) => (prof === 0 ? [c] : (c || []).flatMap(x => aplanar(x, prof - 1)));
  const prof = { Point: 0, MultiPoint: 1, LineString: 1, MultiLineString: 2, Polygon: 2, MultiPolygon: 3 }[g.type];
  return prof == null ? [] : aplanar(g.coordinates, prof).filter(c => Array.isArray(c) && Number.isFinite(c[0]) && Number.isFinite(c[1]));
}

// Caja que contiene varias geometrías: [minX, minY, maxX, maxY]. Null si no hay coordenadas.
export function cajaDe(geoms) {
  const cs = geoms.flatMap(coordsDe);
  if (!cs.length) return null;
  const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

// Trazos dibujables de una geometría: puntos, líneas y áreas (anillo exterior).
export function trazosDe(g) {
  if (!g) return [];
  const sinCierre = r => (r.length > 1 && r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1] ? r.slice(0, -1) : r);
  switch (g.type) {
    case 'Point': return [{ tipo: 'punto', puntos: [g.coordinates] }];
    case 'MultiPoint': return g.coordinates.map(c => ({ tipo: 'punto', puntos: [c] }));
    case 'LineString': return [{ tipo: 'linea', puntos: g.coordinates }];
    case 'MultiLineString': return g.coordinates.map(l => ({ tipo: 'linea', puntos: l }));
    case 'Polygon': return [{ tipo: 'area', puntos: sinCierre(g.coordinates[0] || []) }];
    case 'MultiPolygon': return g.coordinates.map(p => ({ tipo: 'area', puntos: sinCierre(p[0] || []) }));
    case 'GeometryCollection': return (g.geometries || []).flatMap(trazosDe);
    default: return [];
  }
}

// Paso de coordenadas reales al plano de la mesa y de vuelta. Una sola escala; el eje y se invierte (norte arriba).
export function transformacion(caja, ancho = 800, alto = 560, margen = 36) {
  const [x0, y0, x1, y1] = caja;
  const dx = Math.max(x1 - x0, 1e-9), dy = Math.max(y1 - y0, 1e-9);
  const k = Math.min((ancho - 2 * margen) / dx, (alto - 2 * margen) / dy);
  const ox = (ancho - dx * k) / 2, oy = (alto - dy * k) / 2;
  return {
    escala: k,
    aPlano: ([x, y]) => [Math.round((ox + (x - x0) * k) * 10) / 10, Math.round((alto - oy - (y - y0) * k) * 10) / 10],
    aReal: ([px, py]) => [x0 + (px - ox) / k, y0 + (alto - oy - py) / k],
  };
}
