// Datos fijos copiados de las fuentes de la tesis. No se edita a mano sin citar el documento.
// Fuentes: Planeacion_Prototipo_Fronteras_V1_Documento_Tecnico.docx (PL),
// Categorias_Cartografia.docx (CC), Marco_Logico_Norcasia_Arias.docx (ML).

export const LOCALIDADES = [
  { id: 'SD', nombre: 'San Diego', simbolo: '▲', municipio: 'Samaná', lugar: 'Corregimiento de Samaná; subunidad comparable' },
  { id: 'BE', nombre: 'Berlín', simbolo: '◆', municipio: 'Samaná', lugar: 'Corregimiento de Samaná; subunidad comparable' },
  { id: 'NO', nombre: 'Norcasia', simbolo: '●', municipio: 'Norcasia', lugar: 'Municipio desde 1999; vecino funcional' },
  { id: 'SA', nombre: 'Samaná', simbolo: '■', municipio: 'Samaná', lugar: 'Municipio de adscripción; cabecera' },
];

// PL §6 — dimensiones del prototipo
export const DIM_PROTOTIPO = [
  { id: 'normativa', nombre: 'Normativa', pregunta: '¿Qué dice la norma?', quien: 'El equipo, desde fuentes oficiales' },
  { id: 'vivida', nombre: 'Vivida', pregunta: '¿Cómo se habita?', quien: 'La comunidad' },
  { id: 'sistemica', nombre: 'Sistémica', pregunta: '¿Cómo se conecta?', quien: 'La comunidad, con apoyo del giga-mapa' },
  { id: 'mediacion', nombre: 'De mediación', pregunta: '¿Quién decide y con qué legitimidad?', quien: 'Comunidad e instituciones' },
];

// PL §6.1 + PL Mapas §6 — lecturas: término del investigador y frase llana
export const LECTURAS = [
  { id: 'correspondencia', llano: 'Aquí coincide', corto: 'coincide', forma: 'circulo' },
  { id: 'tension', llano: 'Aquí choca', corto: 'choca', forma: 'triangulo' },
  { id: 'omision', llano: 'Esto no aparece', corto: 'no aparece', forma: 'cuadro' },
  { id: 'apropiacion', llano: 'Esto lo usamos a nuestro modo', corto: 'a nuestro modo', forma: 'rombo' },
];
export const SIN_LECTURA = { id: 'sin_lectura', llano: 'No sabemos dónde ponerlo', corto: 'sin lectura', forma: 'interrogacion' };

export const DIM_CARTO = [
  { id: 'funcional', nombre: 'Funcional y material', sesion: 'A', tono: 'var(--d-funcional)' },
  { id: 'simbolica', nombre: 'Simbólica, afectiva y cultural', sesion: 'B', tono: 'var(--d-simbolica)' },
  { id: 'politica', nombre: 'Política, institucional y de seguridad', sesion: 'C', tono: 'var(--d-politica)' },
];

// CC — diez categorías y cincuenta preguntas, copiadas textualmente.
export const CATEGORIAS = [
  { n: 1, dim: 'funcional', nucleo: true, submapa: 'S01', proto: ['vivida', 'sistemica'],
    nombre: 'Movilidad, flujos y accesibilidad cotidiana',
    foco: 'Tiempos, costos y rutas reales hacia las cabeceras y los servicios.',
    preguntas: [
      '¿A dónde van habitualmente para estudiar, atender su salud, hacer trámites o vender sus productos? Dibujen esos destinos y las rutas que usan.',
      '¿Cuánto tiempo y cuánto dinero les toma llegar a la cabecera de Samaná y cuánto a Norcasia? Marquen ambos recorridos y compárenlos.',
      '¿Qué caminos, puentes, trochas o transportes usan realmente, aunque no aparezcan en los mapas oficiales? Señálenlos.',
      '¿En qué épocas del año se dificulta o se corta la movilidad (lluvias, estado de las vías)? Dibujen esas zonas y qué queda incomunicado.',
      'Si comparan el mapa oficial con su recorrido diario, ¿qué conexiones faltan o sobran en el mapa oficial?',
    ] },
  { n: 2, dim: 'funcional', nucleo: true, submapa: 'S02', proto: ['vivida', 'sistemica'],
    nombre: 'Bienes comunes, ecosistemas y redes hídricas',
    foco: 'Embalse Amaní, Río Manso, Río Moro, Laguna de San Diego y bosques.',
    preguntas: [
      'Dibujen el Embalse Amaní, el Río Manso, el Río Moro y la Laguna de San Diego, y marquen quién usa cada uno y para qué.',
      '¿Qué fuentes de agua abastecen a su comunidad y de dónde vienen? Tracen su recorrido en el mapa.',
      '¿Qué lugares naturales cuidan, visitan o consideran importantes, aunque el mapa oficial no los nombre?',
      '¿Dónde ocurren conflictos o acuerdos por el uso del agua, el bosque, la pesca o el embalse? Señálenlos.',
      '¿Los límites administrativos coinciden con la forma en que se manejan estos bienes comunes? Marquen dónde no coinciden.',
    ] },
  { n: 3, dim: 'funcional', nucleo: true, submapa: 'S03', proto: ['sistemica'],
    nombre: 'Dinámicas socioeconómicas y agropecuarias',
    foco: 'Circuitos de cacao, ganadería y turismo ecológico.',
    preguntas: [
      'Dibujen las zonas de cacao, de ganadería y de turismo, y hacia dónde sale cada producto para venderse.',
      '¿En qué pueblo compran insumos, reciben asistencia técnica, guardan o cobran? Marquen esos lugares.',
      '¿Qué ferias, mercados o rutas comerciales conectan a San Diego, Berlín y Norcasia? Trácenlas.',
      '¿Qué actividades económicas dependen de servicios, vías o mercados que están en otro municipio? Señálenlas.',
      'Al mirar el mapa oficial, ¿reconoce la economía real de su territorio? ¿Qué le falta representar?',
    ] },
  { n: 4, dim: 'simbolica', nucleo: true, submapa: 'S04', proto: ['vivida'],
    nombre: 'Memoria intergeneracional, historia y pertenencia',
    foco: 'Identidad colectiva, historia de luchas y sentido de pertenencia.',
    preguntas: [
      'Marquen los lugares que guardan recuerdos importantes para la comunidad (fundación, luchas, duelos, logros).',
      '¿A qué municipio sienten que pertenecen y por qué? Dibujen la frontera que ustedes reconocen como propia.',
      '¿Qué historias cuentan los mayores sobre por qué quedaron separados de Norcasia en 1999?',
      '¿Qué lugares son importantes para los jóvenes y para los niños? ¿Coinciden con los de los mayores?',
      'Si tuvieran que explicar a alguien de afuera “hasta dónde llega nuestro territorio”, ¿qué dibujarían?',
    ] },
  { n: 5, dim: 'simbolica', nucleo: false, submapa: 'S05', proto: ['vivida'],
    nombre: 'Cultura, tradiciones y religiosidad',
    foco: 'Fiestas, ritos, prácticas religiosas, saberes, oficios y celebraciones.',
    preguntas: [
      'Dibujen los lugares donde celebran las fiestas patronales, ferias y celebraciones más importantes, y quiénes participan.',
      '¿A qué iglesias, capillas o lugares de culto asisten, y dónde quedan? Marquen las procesiones o romerías que recorren.',
      '¿Qué tradiciones, oficios, comidas, músicas o artesanías identifican como propias de San Diego, Berlín o Norcasia?',
      '¿Qué lugares consideran sagrados, de devoción o de respeto, aunque no aparezcan en el mapa oficial?',
      '¿Con qué municipio comparten fiestas, patrono o celebraciones religiosas: con Samaná o con Norcasia? Márquenlo.',
    ] },
  { n: 6, dim: 'simbolica', nucleo: false, submapa: 'S06', proto: ['vivida'],
    nombre: 'Paisaje, afectos y estética territorial',
    foco: 'Lugares que emocionan, paisajes valorados y vínculos afectivos.',
    preguntas: [
      'Marquen los paisajes o lugares que más quieren o que los enorgullecen (miradores, ríos, montañas, caminos).',
      '¿Qué lugares les producen alegría, tranquilidad, tristeza o temor? Dibújenlos e indiquen ese sentimiento.',
      '¿Dónde se reúnen para compartir, descansar o encontrarse con otras personas?',
      '¿Qué lugares de su niñez siguen siendo importantes hoy?',
      'Si tuvieran que mostrar “la cara más bonita” de su territorio a un visitante, ¿qué dibujarían y por qué?',
    ] },
  { n: 7, dim: 'simbolica', nucleo: false, submapa: 'S07', proto: ['vivida'],
    nombre: 'Símbolos, nombres e identidad territorial',
    foco: 'Toponimia propia, símbolos, expresiones y formas de nombrarse.',
    preguntas: [
      '¿Qué nombres le dan ustedes a los lugares, aunque en el mapa oficial tengan otro nombre o no aparezcan?',
      '¿Qué símbolos, colores, imágenes o expresiones representan a su comunidad?',
      '¿Cómo se enteran de lo que pasa en el territorio (radio, WhatsApp, voz a voz, carteleras)? Marquen esos medios y lugares.',
      '¿Qué palabra o frase usarían para definir “quiénes somos” como territorio?',
      'Si comparan cómo los nombran “desde afuera” (Samaná) y cómo se nombran ustedes, ¿qué diferencias hay?',
    ] },
  { n: 8, dim: 'politica', nucleo: true, submapa: 'S08', proto: ['mediacion'],
    nombre: 'Institucionalidad, presencia estatal y gobernanza',
    foco: 'Servicios, trámites y organizaciones comunitarias.',
    preguntas: [
      '¿Dónde está la presencia del Estado que sí funciona para ustedes (escuela, puesto de salud, policía, registraduría)? Márquenla.',
      '¿Qué trámites deben hacer en Samaná y cuáles resuelven en Norcasia? Señalen cada uno y su dificultad.',
      '¿Qué decisiones sobre su territorio se toman sin consultarles, y dónde se toman?',
      '¿Qué organizaciones comunitarias (JAC, comité, asociaciones) los representan y qué territorio abarcan? Dibújenlo.',
      '¿Dónde sienten que el municipio “no llega” o los deja por fuera? Marquen esas zonas de ausencia.',
    ] },
  { n: 9, dim: 'politica', nucleo: false, submapa: 'S09', proto: ['mediacion'],
    nombre: 'Sistema político, poder y participación',
    foco: 'Liderazgos, decisiones, historia política y capacidad de incidencia.',
    preguntas: [
      '¿Quiénes toman las decisiones importantes sobre su territorio y dónde? Dibujen esos lugares, personas u organizaciones.',
      '¿Qué liderazgos u organizaciones mueven los asuntos de la comunidad, y qué zona representan?',
      '¿Cómo recuerdan la decisión de 1999 que los dejó por fuera de Norcasia? ¿Quiénes participaron y quiénes no?',
      '¿En qué espacios pueden hacer valer su voz (juntas, mesas, votaciones) y en cuáles sienten que no cuentan?',
      '¿Qué alianzas o tensiones políticas conectan o separan a San Diego, Berlín, Norcasia y Samaná?',
    ] },
  { n: 10, dim: 'politica', nucleo: false, sensible: true, submapa: 'S10', proto: ['vivida'],
    nombre: 'Seguridad, conflicto y protección',
    foco: 'Percepción de seguridad, memoria del territorio y redes de protección.',
    preguntas: [
      '¿Qué lugares sienten seguros y en cuáles se sienten inseguros, de día o de noche? Márquenlos.',
      '¿Qué caminos o rutas prefieren o evitan por razones de seguridad?',
      '¿Qué lugares guardan memoria de hechos difíciles vividos por la comunidad y que hoy quieren recordar o cuidar? (participación voluntaria)',
      '¿A quién o a qué lugar acuden cuando necesitan protección o ayuda urgente? Márquenlos.',
      '¿Cómo influye pertenecer a Samaná o a Norcasia en la atención de seguridad y emergencias (respuesta, tiempos, cercanía)?',
    ] },
];

export const NOTA_ETICA_C10 = 'Esta categoría toca temas sensibles en un territorio reconocido como víctima colectiva del conflicto. Su aplicación es voluntaria: no se obliga a relatar hechos dolorosos, no se piden datos que identifiquen a personas o responsables, se cuida de no revictimizar y se ofrece acompañamiento o remisión a apoyo cuando sea necesario. El foco es el territorio (lugares, rutas, percepción y redes de protección), no el testimonio traumático.';

// PL Mapas §3–5, §10
export const SUBMAPAS = [
  { cod: 'N1', grupo: 'normativo', nombre: 'Delimitación de 1999', contenido: 'Límite de Samaná antes de la Ordenanza 327; territorio con que se erigió Norcasia; lo que quedó por fuera', fuente: 'Expediente de la Ordenanza 327; cartografía oficial de la época', contrasta: ['S04', 'S07', 'S09', 'T1'] },
  { cod: 'N2', grupo: 'normativo', nombre: 'División administrativa vigente', contenido: 'Límites municipales; corregimientos; veredas; cabeceras', fuente: 'IGAC; fuente oficial de división veredal', contrasta: ['S01', 'S02', 'S03', 'S04', 'S05', 'S06', 'S07', 'S08', 'S09', 'S10'] },
  { cod: 'N3', grupo: 'normativo', nombre: 'Ordenamiento', contenido: 'Clasificación y usos del suelo; áreas protegidas; determinantes sobre agua y bosque', fuente: 'Instrumentos de ordenamiento de Samaná y Norcasia', contrasta: ['S02', 'S03', 'S06'] },
  { cod: 'N4', grupo: 'normativo', nombre: 'Presencia institucional oficial', contenido: 'Sedes y equipamientos de salud, educación, justicia, registro y seguridad; jurisdicción de cada servicio', fuente: 'Entidades prestadoras; alcaldías', contrasta: ['S01', 'S08', 'S10', 'T4'] },
  { cod: 'S01', grupo: 'vivido', cat: 1, trazo: 'Líneas y puntos', dibuja: 'Destinos habituales; rutas reales; caminos y pasos que no están en el mapa oficial; tramos que se cortan en lluvias', proto: 'Vivida y sistémica' },
  { cod: 'S02', grupo: 'vivido', cat: 2, trazo: 'Áreas y líneas', dibuja: 'Embalse, ríos y laguna con sus usos; fuentes de agua; lugares que se cuidan; conflictos y acuerdos', proto: 'Vivida y sistémica' },
  { cod: 'S03', grupo: 'vivido', cat: 3, trazo: 'Áreas y flechas', dibuja: 'Zonas de cacao, ganadería y turismo; salida de productos; compra de insumos; ferias y mercados', proto: 'Sistémica' },
  { cod: 'S04', grupo: 'vivido', cat: 4, trazo: 'Áreas, puntos y límite propio', dibuja: 'Lugares de memoria; la frontera que el grupo reconoce como propia; lugares de jóvenes y de mayores', proto: 'Vivida' },
  { cod: 'S05', grupo: 'vivido', cat: 5, trazo: 'Puntos y recorridos', dibuja: 'Fiestas y ferias; lugares de culto; recorridos de procesiones; con qué municipio se celebra', proto: 'Vivida' },
  { cod: 'S06', grupo: 'vivido', cat: 6, trazo: 'Puntos con sentimiento', dibuja: 'Lugares queridos; lugares de alegría, tranquilidad, tristeza o temor; sitios de encuentro', proto: 'Vivida' },
  { cod: 'S07', grupo: 'vivido', cat: 7, trazo: 'Rótulos sobre el mapa', dibuja: 'Nombres propios de los lugares; símbolos; medios por los que circula la información', proto: 'Vivida' },
  { cod: 'S08', grupo: 'vivido', cat: 8, trazo: 'Puntos y áreas de ausencia', dibuja: 'Presencia del Estado que sí funciona; trámites en Samaná y en Norcasia; zonas donde el municipio no llega', proto: 'De mediación' },
  { cod: 'S09', grupo: 'vivido', cat: 9, trazo: 'Puntos, áreas y relaciones', dibuja: 'Dónde y quién decide; liderazgos y su zona; espacios donde la voz cuenta y donde no', proto: 'De mediación' },
  { cod: 'S10', grupo: 'vivido', cat: 10, trazo: 'Zonas difusas, sin ubicación exacta', dibuja: 'Lugares seguros e inseguros; rutas preferidas o evitadas; redes de protección', proto: 'Vivida; voluntario' },
  { cod: 'T1', grupo: 'transversal', nombre: 'Línea de tiempo territorial', contenido: 'Hitos del territorio antes, durante y después de 1999, hasta la iniciativa de 2022', como: 'Tira de papel con años; el grupo ubica hechos y los enlaza con lugares del mapa', aporta: 'Lee la segunda causa del árbol; contrasta con N1' },
  { cod: 'T2', grupo: 'transversal', nombre: 'Recorrido', contenido: 'Trayecto real a pie o en transporte con habitantes, entre un centro poblado y cada cabecera o un servicio', como: 'Caminata o viaje acompañado, con diario de campo, fotos y tiempos', aporta: 'Verifica en terreno lo dibujado en S01; observación participante' },
  { cod: 'T3', grupo: 'transversal', nombre: 'Actores y relaciones', contenido: 'Quiénes inciden sobre el territorio, con qué poder e interés, y cómo se relacionan', como: 'Tarjetas por actor sobre un plano de dos ejes; líneas de alianza y de tensión', aporta: 'Dimensión de mediación; actualiza la matriz de involucrados' },
  { cod: 'T4', grupo: 'transversal', nombre: 'Accesibilidad', contenido: 'Tiempo, costo, medio y frecuencia hacia Samaná y hacia Norcasia, por servicio y por época del año', como: 'Planilla llenada con el grupo sobre el submapa S01', aporta: 'Única variable cuantitativa; índice de asimetría' },
  { cod: 'H1', grupo: 'hito', nombre: 'Embalse Amaní y ríos Moro y La Miel', cubre: 'Orillas, accesos, usos, turismo, pesca y relación con la central', localidades: ['BE', 'NO'], normativos: ['N2', 'N3'], vividos: ['S02', 'S03', 'S06'], tipo: 'Hídrico-energético', sesion: 'A' },
  { cod: 'H2', grupo: 'hito', nombre: 'Río Manso, puente y trasvase', cubre: 'Límite entre Berlín y San Diego; obra del trasvase; balneario', localidades: ['BE', 'SD', 'NO'], normativos: ['N2', 'N3'], vividos: ['S02', 'S04', 'S09'], tipo: 'Hídrico-energético', sesion: 'A' },
  { cod: 'H3', grupo: 'hito', nombre: 'Laguna, volcán y cerro de San Diego', cubre: 'Distrito de manejo, termales, miradores, turismo y riesgo', localidades: ['SD'], normativos: ['N3'], vividos: ['S02', 'S05', 'S06', 'S07'], tipo: 'Geológico-ambiental', sesion: 'B' },
  { cod: 'H4', grupo: 'hito', nombre: 'Corredor Florencia–Berlín–Norcasia–La Dorada y vía San Diego–Berlín', cubre: 'Tramos, estado, transporte y destinos reales', localidades: ['SD', 'BE', 'NO'], normativos: ['N2', 'N4'], vividos: ['S01', 'S03', 'T4'], tipo: 'Vial', sesion: 'A' },
  { cod: 'H5', grupo: 'hito', nombre: 'Camino a la cabecera y Selva de Florencia', cubre: 'Trayecto hacia Samaná, parque nacional y tramos difíciles', localidades: ['SD', 'BE', 'SA'], normativos: ['N2', 'N3', 'N4'], vividos: ['S01', 'S08', 'T2'], tipo: 'Área protegida', sesion: 'C' },
  { cod: 'H6', grupo: 'hito', nombre: 'Río Samaná Sur y borde con Antioquia', cubre: 'Vereda La Alejandría y relaciones con Argelia', localidades: ['SD'], normativos: ['N2'], vividos: ['S01', 'S03', 'S04'], tipo: 'Hídrico', sesion: 'C' },
  { cod: 'H7', grupo: 'hito', nombre: 'Centros poblados', cubre: 'Plano de San Diego, Berlín, Norcasia y la cabecera de Samaná, con sus equipamientos', localidades: ['SD', 'BE', 'NO', 'SA'], normativos: ['N4'], vividos: ['S05', 'S07', 'S08'], tipo: 'Poblado', sesion: 'B' },
];

// PL Mapas §7 — plan de sesiones
export const PLAN_SESIONES = {
  piloto: { nombre: 'Piloto', vividos: ['S01'], transversal: 'T4', normativos: ['N2', 'N4'], hitos: [], cats: [1] },
  A: { nombre: 'A. Funcional y material', vividos: ['S01', 'S02', 'S03'], transversal: 'T4', normativos: ['N2', 'N3', 'N4'], hitos: ['H1', 'H2', 'H4'], cats: [1, 2, 3] },
  B: { nombre: 'B. Simbólica, afectiva y cultural', vividos: ['S04', 'S05', 'S06', 'S07'], transversal: 'T1', normativos: ['N1', 'N2'], hitos: ['H3', 'H7'], cats: [4, 5, 6, 7] },
  C: { nombre: 'C. Política, institucional y de seguridad', vividos: ['S08', 'S09', 'S10'], transversal: 'T3', normativos: ['N1', 'N2', 'N4'], hitos: ['H5', 'H6'], cats: [8, 9, 10] },
  institucional: { nombre: 'Institucional', vividos: [], transversal: 'T3', normativos: ['N1', 'N2', 'N3', 'N4'], hitos: [], cats: [] },
};

// PL §8 — flujo de una sesión
export const MOMENTOS = [
  { n: 1, nombre: 'Preparación', comunidad: 'Llega y conoce el propósito', equipo: 'Dispone mapa base, láminas y plataforma', queda: 'Sesión, lugar, roles' },
  { n: 2, nombre: 'Presentación', comunidad: 'Acepta o no participar', equipo: 'Explica objetivos, reglas y alcance; aclara que no se anticipa ninguna decisión jurídica', queda: 'Consentimiento; asistentes por código' },
  { n: 3, nombre: 'Dibujo', comunidad: 'Dibuja y relata sobre las láminas', equipo: 'Muestra las preguntas; transcribe marcas y relatos', queda: 'Marcas con categoría, autoría y evidencia' },
  { n: 4, nombre: 'Superposición', comunidad: 'Compara su dibujo con la capa oficial', equipo: 'Enciende la capa normativa', queda: 'Quiebres localizados' },
  { n: 5, nombre: 'Fichas y matriz', comunidad: 'Describe cada quiebre', equipo: 'Llena la ficha y la ubica en la matriz', queda: 'Ficha y celda de la matriz' },
  { n: 6, nombre: 'Nombrar', comunidad: 'Pone nombre a lo que apareció y acuerda cómo reconocerlo', equipo: 'Escribe el nombre con las palabras del grupo', queda: 'Variable emergente' },
  { n: 7, nombre: 'Decisiones', comunidad: 'Dice qué cambiaría del instrumento', equipo: 'Anota hallazgo, decisión y cambio', queda: 'Insumo para V2' },
  { n: 8, nombre: 'Prueba institucional', comunidad: 'No aplica', equipo: 'Repite el contraste con instituciones', queda: 'Lectura institucional' },
  { n: 9, nombre: 'Cierre', comunidad: 'Acuerda la fecha de devolución', equipo: 'Lee el acta en voz alta', queda: 'Acta de acuerdos y desacuerdos' },
];

// PL §9 — hipótesis de diseño
export const HIPOTESIS = [
  { n: 1, conjetura: 'Dibujar antes de ver la capa oficial produce un mapa vivido más propio', refutacion: 'El grupo pide ver el mapa oficial para poder empezar', v2: 'Orden del taller; tipo de mapa base' },
  { n: 2, conjetura: 'Las cuatro lecturas bastan para clasificar los quiebres', refutacion: 'Aparecen quiebres que el grupo no logra ubicar en ninguna', v2: 'Tipología de lecturas' },
  { n: 3, conjetura: 'Las diez categorías cubren lo que la comunidad quiere decir', refutacion: 'Uso frecuente de «otra» o temas recurrentes sin categoría', v2: 'Sistema de categorías' },
  { n: 4, conjetura: 'Una dimensión por sesión evita la saturación', refutacion: 'Sesiones que no alcanzan o participantes que se retiran', v2: 'Duración y agrupación de categorías' },
  { n: 5, conjetura: 'La comunidad puede nombrar las variables en la misma sesión', refutacion: 'El grupo describe pero no nombra, o delega el nombre en el equipo', v2: 'Momento y forma de nombrar' },
  { n: 6, conjetura: 'El papel primero conserva la autoría del trazo', refutacion: 'El grupo pide dibujar directamente en pantalla', v2: 'Modo de captura' },
  { n: 7, conjetura: 'El mismo material es legible para comunidad e institución', refutacion: 'Las instituciones no reconocen los quiebres o piden otro formato', v2: 'Vista institucional' },
  { n: 8, conjetura: 'Mostrar la norma como capa con autor no se percibe como toma de partido', refutacion: 'Algún sector lee el dispositivo como argumento de una de las partes', v2: 'Presentación de la capa normativa; protocolo de presentación' },
];

// PL §5 — matriz de marco lógico del prototipo
export const MATRIZ_ML_PROTOTIPO = [
  { nivel: 'Fin', resumen: 'Aportar a un modelo de co-diseño territorial validado que medie la correspondencia norma–territorialidad', ind: 'V1 entrega a V2 hallazgos trazables', mv: 'Registro de decisiones de diseño; versiones documentadas', sup: 'Se mantiene la participación de comunidad e instituciones' },
  { nivel: 'Propósito', resumen: 'Disponer de un dispositivo que permita a comunidades e instituciones contrastar la norma con la territorialidad vivida y registrar lo que ocurre', ind: 'V1 lista para campo en M5; usada en las cuatro localidades; contraste registrado en cada sesión', mv: 'Actas de sesión; fichas; matriz de correspondencia', sup: 'Acceso al territorio; aval ético vigente' },
  { nivel: 'Componente 1', resumen: 'Capa normativa documentada', ind: 'Todos los elementos con fuente, autoridad y fecha; ningún límite sin archivo oficial de respaldo', mv: 'Expediente normativo; archivos del IGAC y de los instrumentos de ordenamiento', sup: 'Se obtienen el expediente de la Ordenanza 327 y la cartografía oficial' },
  { nivel: 'Componente 2', resumen: 'Instrumento de cartografía validado', ind: 'Categorías y preguntas revisadas por juicio de expertos; ajustes incorporados', mv: 'Informe de validez de contenido (Lawshe, 1975; Polit y Beck, 2006)', sup: 'Disponibilidad del panel de expertos (número por definir)' },
  { nivel: 'Componente 3', resumen: 'Dispositivo de contraste', ind: 'Ficha, matriz y pantalla de superposición probadas en sesión piloto', mv: 'Registro del piloto; lista de fallas y ajustes', sup: 'Una vereda acepta ser sitio piloto' },
  { nivel: 'Componente 4', resumen: 'Registro y trazabilidad', ind: 'Cada hallazgo enlazado a evidencia, decisión y cambio; hipótesis de diseño con estado', mv: 'Bitácora; registro de hipótesis; bitácora de fallas del prototipo', sup: 'El equipo registra durante la sesión, no después' },
  { nivel: 'Componente 5', resumen: 'Protocolo de campo y de ética', ind: 'Consentimiento aplicado en todas las sesiones; equipo formado en el protocolo', mv: 'Consentimientos; guía del facilitador; acta de formación', sup: 'Condiciones de seguridad y logística' },
  { nivel: 'Actividades', resumen: 'Análisis normativo, diseño, construcción, validación de instrumentos, piloto, ajuste, sesiones de campo', ind: 'Cumplimiento del cronograma M3 a M9', mv: 'Cronograma; evidencias por actividad', sup: 'Equipos y materiales disponibles' },
];

// PL §11 — riesgos
export const RIESGOS = [
  ['El instrumento preestructura lo vivido', 'La cartografía confirma las categorías del investigador', 'Capas vividas vacías; dibujo antes de superposición; opción «otra»; bitácora de fallas'],
  ['Una narrativa domina los talleres', 'El resultado refleja solo la posición del comité promotor o solo la institucional', 'Convocatoria plural; registro de la posición de cada participante; sesiones en Samaná'],
  ['Se cree que la plataforma decide la segregación', 'Expectativas que la tesis no puede cumplir; pérdida de confianza', 'Aclaración obligatoria en la presentación; ninguna pantalla recomienda'],
  ['La capa normativa tiene errores', 'El contraste parte de una norma mal representada', 'Solo archivos oficiales; cada elemento con fuente; lo no verificado se rotula'],
  ['Fallan equipos o conectividad', 'Se pierde el registro de una sesión', 'Funcionamiento sin conexión; formatos impresos de respaldo; copia al cierre'],
  ['Revictimización en la categoría 10', 'Daño a participantes', 'Categoría voluntaria; sin nombres ni responsables; sin coordenada exacta; ruta de remisión'],
  ['Dificultad de acceso al territorio', 'Menos sesiones de las previstas', 'Planeación logística; apoyo institucional; ventanas alternativas'],
  ['Baja disponibilidad de actores', 'Grupos incompletos o sin voces divergentes', 'Convocatoria temprana; agenda flexible'],
  ['Retraso del aval ético', 'V1 no puede probarse con personas en M5', 'Gestión anticipada en M1 a M3'],
  ['El prototipo no converge en tres iteraciones', 'V2 y V3 se alargan', 'Criterios de cierre escritos de antemano (sección 13); alcance acotado por versión'],
];

// PL Mapas §10 — línea de tiempo de referencia (hechos documentados con fuente)
export const LINEA_TIEMPO = [
  { anio: 1903, hecho: 'Fundación de San Diego', tipo: 'Poblamiento', fuente: 'Cartilla Senderitos, Unidad para las Víctimas' },
  { anio: 1997, hecho: 'Empieza la construcción de la presa de Miel I', tipo: 'Energético', fuente: 'UPME' },
  { anio: 1999, hecho: 'La Ordenanza 327 erige a Norcasia como municipio el 30 de junio; un referéndum la ratifica el 15 de agosto; San Diego y Berlín siguen en Samaná', tipo: 'Político-administrativo', fuente: 'Ficha municipal, Gobernación de Caldas' },
  { anio: 2002, hecho: 'Se llena el embalse en abril; Miel I entra en operación comercial en diciembre', tipo: 'Energético', fuente: 'Palabras presidenciales del llenado del embalse; UPME' },
  { anio: 2005, hecho: 'Se declara el Parque Nacional Natural Selva de Florencia', tipo: 'Ambiental', fuente: 'Parques Nacionales' },
  { anio: 2010, hecho: 'Entra en operación comercial el trasvase del río Guarinó', tipo: 'Energético', fuente: 'Memoria empresarial, EAFIT' },
  { anio: 2013, hecho: 'Entra en operación el trasvase del río Manso, en límites de Samaná y Norcasia', tipo: 'Energético', fuente: 'Memoria empresarial, EAFIT' },
  { anio: 2022, hecho: 'Un comité promotor reconocido por la Registraduría pide segregar San Diego y Berlín de Samaná y agregarlos a Norcasia', tipo: 'Político-administrativo', fuente: 'Documento de Candidatura' },
];

// PL Mapas §8 — cifras que no coinciden (se muestran, no se corrigen)
export const DISCREPANCIAS = [
  { asunto: 'Veredas de Samaná', versiones: '167 en la cartilla; 170 en los borradores del caso', resuelve: 'División veredal oficial y esquema de ordenamiento' },
  { asunto: 'Veredas de San Diego', versiones: '32 en la cartilla; 34 en un borrador del caso', resuelve: 'Esquema de ordenamiento de Samaná' },
  { asunto: 'Veredas que pasaron a Norcasia en 1999', versiones: '7 en un borrador; 4 de San Diego y 2 de Berlín en otro', resuelve: 'Expediente de la Ordenanza 327' },
  { asunto: 'Tiempos de viaje', versiones: 'Berlín a Norcasia, unos 15 minutos; San Diego a Norcasia, unos 40; a Samaná, entre tres y cuatro horas, según los borradores', resuelve: 'Submapa T4 y recorridos T2' },
];

// PL Plataforma §2 — roles
export const ROLES = [
  { id: 'facilitador', nombre: 'Facilitador', quien: 'Conduce el taller', modo: 'taller', color: 'var(--r-facilitador)', desde: 'V1' },
  { id: 'relator', nombre: 'Relator y cartógrafo', quien: 'Registran en el taller', modo: 'taller', color: 'var(--r-relator)', desde: 'V1' },
  { id: 'investigador', nombre: 'Investigador', quien: 'El candidato', modo: 'analisis', color: 'var(--r-investigador)', desde: 'V1' },
  { id: 'director', nombre: 'Director y pares', quien: 'Director de tesis y evaluadores', modo: 'analisis', color: 'var(--r-director)', desde: 'V1' },
  { id: 'participante', nombre: 'Ciudadano participante', quien: 'Habitante que asistió a un taller o entrevista', modo: 'consulta', color: 'var(--r-participante)', desde: 'V1 lectura' },
  { id: 'comite', nombre: 'Comité promotor', quien: 'Integrantes del comité', modo: 'consulta', color: 'var(--r-comite)', desde: 'V1 lectura' },
  { id: 'funcionario', nombre: 'Funcionario público', quien: 'Alcaldías, concejos, entidades', modo: 'consulta', color: 'var(--r-funcionario)', desde: 'V1' },
  { id: 'experto', nombre: 'Experto', quien: 'Panel de validez de contenido', modo: 'analisis', color: 'var(--r-experto)', desde: 'V1' },
  { id: 'publico', nombre: 'Público', quien: 'Cualquier persona', modo: 'consulta', color: 'var(--r-publico)', desde: 'V3' },
];

// PL Plataforma §7 — libro de códigos
export const FAMILIAS = [
  { id: 'dim_proto', nombre: 'Dimensión del prototipo', cats: 'Normativa, vivida, sistémica, de mediación', origen: 'tesis', aplica: 'Todo registro' },
  { id: 'cat_carto', nombre: 'Categoría de cartografía', cats: 'Las diez, en tres dimensiones', origen: 'tesis', aplica: 'Marcas, segmentos' },
  { id: 'lectura', nombre: 'Lectura', cats: 'Correspondencia, tensión, omisión, apropiación', origen: 'tesis', aplica: 'Fichas, variables' },
  { id: 'intensidad', nombre: 'Intensidad y alcance', cats: 'Alta, media, baja; localizado, extendido', origen: 'tesis', aplica: 'Fichas' },
  { id: 'validacion', nombre: 'Validación', cats: 'Siete indicadores en tres dimensiones', origen: 'tesis', aplica: 'Valoraciones' },
  { id: 'plano', nombre: 'Plano del espacio', cats: 'Concebido, percibido, vivido', origen: 'Propuesta, desde Lefebvre', aplica: 'Marcas, segmentos' },
  { id: 'justicia', nombre: 'Justicia espacial', cats: 'Acceso, centralidad, reconocimiento, representación', origen: 'Propuesta, desde Soja y los borradores del caso', aplica: 'Fichas, segmentos' },
  { id: 'escala', nombre: 'Escala de la norma', cats: 'Veredal, corregimental, municipal, departamental, ambiental regional, nacional', origen: 'Propuesta, desde los hitos', aplica: 'Elementos normativos, fichas' },
  { id: 'tipo_hito', nombre: 'Tipo de hito', cats: 'Hídrico-energético, geológico-ambiental, área protegida, vial, poblado, productivo, memoria', origen: 'Propuesta, desde los hitos', aplica: 'Lugares' },
  { id: 'periodo', nombre: 'Periodo', cats: 'Antes de 1999; de 1999 a 2021; desde 2022', origen: 'Propuesta, desde la línea de tiempo', aplica: 'Relatos, incidentes' },
  { id: 'enunciador', nombre: 'Enunciador', cats: 'Rol, localidad, generación, posición declarada', origen: 'Propuesta, desde el muestreo', aplica: 'Todo aporte' },
  { id: 'tipo_fuente', nombre: 'Tipo de fuente', cats: 'Mapa, relato de taller, entrevista, documento, observación', origen: 'Propuesta, desde la triangulación', aplica: 'Evidencias' },
];

export const CRUCES = [
  ['Lectura por categoría y localidad', 'Dónde se concentran las omisiones y las tensiones'],
  ['Lectura por escala de la norma', 'Qué nivel del Estado produce más quiebres'],
  ['Categoría por generación', 'Qué cambia entre quienes vivieron 1999 y quienes crecieron después'],
  ['Lectura por posición declarada', 'Si favorables y críticos ven quiebres distintos'],
  ['Tipo de hito por dimensión del prototipo', 'Qué hitos acumulan más normas y más usos'],
  ['Lectura comunitaria frente a institucional', 'Dónde ambos mundos reconocen el mismo quiebre y dónde no'],
];

// PL Entrevistas
export const TIPOS_ENTREVISTA = [
  { id: 'EP', nombre: 'Profundidad' }, { id: 'EI', nombre: 'Incidentes críticos' }, { id: 'EN', nombre: 'Institucional' },
  { id: 'GF', nombre: 'Grupo focal' }, { id: 'OB', nombre: 'Observación' },
];
export const PERFILES = [
  'Mayores que vivieron la decisión de 1999', 'Actores políticos y promotores de la municipalización de 1999', 'Integrantes del comité promotor',
  'Habitantes con posición crítica o no definida', 'Líderes de juntas de acción comunal', 'Productores de cacao, ganadería y turismo',
  'Docentes y personal de salud', 'Personas con un episodio reciente de trámite o urgencia', 'Autoridades y funcionarios de Samaná',
  'Autoridades y funcionarios de Norcasia', 'Jóvenes', 'Habitantes de la cabecera de Samaná', 'Expertos en ordenamiento territorial',
];
export const GUIAS = {
  EP: { titulo: 'Entrevista a profundidad', bloques: [
    ['1. Trayectoria', 'Vínculo de la persona con el territorio', '«Cuénteme cómo llegó usted o su familia a vivir aquí.»'],
    ['2. Vida cotidiana', 'Desplazamientos, servicios, mercado', '«Piense en la última semana: ¿a dónde tuvo que ir y para qué?»'],
    ['3. Pertenencia', 'Frontera reconocida y sentido de lugar', '«Si alguien de afuera le pregunta de dónde es, ¿qué responde?»'],
    ['4. Instituciones', 'Presencia y ausencia del Estado', '«¿Cuándo fue la última vez que necesitó algo de la alcaldía y qué pasó?»'],
    ['5. El proceso', 'Lectura propia de la segregación y agregación', '«¿Qué ha oído sobre la propuesta de pasar a Norcasia y qué piensa la gente?»'],
    ['6. Futuro', 'Lo que se espera y lo que se teme', '«¿Cómo se imagina este lugar en diez años?»'],
  ] },
  EI: { titulo: 'Entrevista de incidentes críticos', juegos: [
    ['A. La decisión de 1999', 'El momento en que supo que San Diego y Berlín quedaban por fuera de Norcasia', 'Mayores; actores políticos de la época'],
    ['B. Un viaje obligado', 'La última vez que tuvo que ir a la cabecera de Samaná por un trámite o una urgencia', 'Habitantes de San Diego y Berlín'],
    ['C. La iniciativa de 2022', 'El momento en que se decidió conformar el comité o en que supo de él', 'Comité promotor; líderes; habitantes'],
  ], pasos: ['¿Qué pasó exactamente y cuándo?', '¿Dónde ocurrió? Señálelo en el mapa.', '¿Quiénes estaban y quiénes no?', '¿Qué hizo usted y qué hicieron los demás?', '¿Qué consecuencias tuvo?', '¿Qué habría hecho falta para que saliera distinto?'] },
  EN: { titulo: 'Entrevista institucional', bloques: [
    ['1. Competencias', 'Qué le corresponde a la entidad en San Diego y Berlín', ''],
    ['2. Instrumentos', 'Qué dicen el plan o esquema de ordenamiento y el plan de desarrollo sobre esos corregimientos', ''],
    ['3. Atención real', 'Cómo se prestan hoy salud, educación, trámites y emergencias', ''],
    ['4. Lectura de quiebres', 'Reacción ante los quiebres que la comunidad autorizó mostrar (solo en M8 y M9)', ''],
    ['5. Aplicabilidad', 'Qué necesitaría la entidad para usar este material', ''],
  ] },
  GF: { titulo: 'Grupo focal', bloques: [
    ['Apertura', 'Propósito, reglas de palabra y consentimiento', ''],
    ['Estímulo', 'Se muestra un material: el mapa de fronteras reconocidas o la línea de tiempo', ''],
    ['Discusión', '«Qué reconocen, qué les sorprende, qué falta»', ''],
    ['Contraste', 'Se invita a decir dónde no están de acuerdo entre sí', ''],
    ['Cierre', 'Lo que el grupo quiere que quede escrito, leído en voz alta', ''],
  ] },
  OB: { titulo: 'Observación participante', bloques: [
    ['Visto', 'Lo que se vio', ''], ['Oído', 'Lo que se oyó', ''], ['Interpretado', 'Lo que se interpreta', ''], ['Sentido', 'Lo que se sintió', ''],
  ] },
};

// PL §13
export const CRITERIOS_CAMPO = [
  { id: 'c_norma', texto: 'La capa normativa está cargada desde archivos oficiales y cada elemento tiene fuente.' },
  { id: 'c_expertos', texto: 'Categorías, preguntas y ficha pasaron el juicio de expertos y los ajustes están incorporados.' },
  { id: 'c_piloto', texto: 'La sesión piloto se hizo y sus fallas están corregidas o registradas.' },
  { id: 'c_offline', texto: 'El flujo completo de una sesión funciona sin conexión.' },
  { id: 'c_hipotesis', texto: 'Las ocho hipótesis de diseño están escritas con su señal de refutación.' },
  { id: 'c_protocolo', texto: 'El equipo conoce el protocolo de campo y el de ética.' },
  { id: 'c_etica', texto: 'El aval ético está vigente.' },
];
export const CRITERIOS_CIERRE = [
  { id: 'k_localidades', texto: 'Se usó en las cuatro localidades y en la prueba institucional.' },
  { id: 'k_sesiones', texto: 'Cada sesión dejó acta, fichas y matriz con evidencia.' },
  { id: 'k_hipotesis', texto: 'Cada hipótesis de diseño tiene estado: sostenida, refutada o modificada.' },
  { id: 'k_fallas', texto: 'Las últimas sesiones ya no producen tipos nuevos de falla del instrumento.' },
  { id: 'k_valoracion', texto: 'Los participantes valoraron la comprensibilidad del dispositivo.' },
];

export const INDICADORES_VALIDACION = ['Comprensibilidad', 'Pertinencia', 'Representatividad', 'Aplicabilidad', 'Legitimidad procedimental', 'Capacidad de mediación', 'Transferibilidad'];

export const SERVICIOS = ['Salud', 'Educación', 'Trámites', 'Mercado', 'Justicia', 'Emergencias'];
export const MEDIOS = ['A pie', 'Bestia', 'Moto', 'Transporte público', 'Vehículo particular', 'Lancha'];
export const TIPOS_MARCA = [
  { id: 'punto', nombre: 'Punto', ayuda: 'Un lugar' },
  { id: 'linea', nombre: 'Línea', ayuda: 'Ruta o camino' },
  { id: 'area', nombre: 'Área', ayuda: 'Zona de uso o pertenencia' },
  { id: 'frontera', nombre: 'Frontera propia', ayuda: 'La que el grupo reconoce' },
  { id: 'libre', nombre: 'Trazo libre', ayuda: 'Otra forma' },
  { id: 'difusa', nombre: 'Zona difusa', ayuda: 'Sin borde exacto' },
  { id: 'relato', nombre: 'Relato sin lugar', ayuda: 'Solo palabra' },
];
export const POSICIONES = [
  { id: 'favorable', nombre: 'Favorable' }, { id: 'critica', nombre: 'Crítica' }, { id: 'no_definida', nombre: 'No definida' }, { id: 'no_declaro', nombre: 'No quiso decir' },
];
export const VISIBILIDAD = [
  { id: 'grupo', nombre: 'Solo el grupo', nivel: 0 }, { id: 'comunidad', nombre: 'La comunidad', nivel: 1 }, { id: 'publico', nombre: 'Público', nivel: 2 },
];
export const ESTADOS_VARIABLE = ['nombrada', 'respaldada', 'triangulada', 'en disputa', 'validada', 'retirada'];

export const TEXTO_PRESENTACION = {
  objetivos: 'Vamos a dibujar juntos cómo vivimos este territorio: por dónde andamos, qué cuidamos, qué recordamos y dónde llega o no llega el Estado. Después pondremos al lado lo que dice el mapa oficial, para ver dónde coincide, dónde falta algo y dónde choca.',
  reglas: 'El dibujo es de quien lo hace. El equipo escribe lo que ustedes dicen y lo lee en voz alta para que lo corrijan. Si no estamos de acuerdo, se anotan todas las versiones: nada se decide por mayoría. Nadie está obligado a responder.',
  alcance: 'Este trabajo es parte de una investigación de la Universidad de Caldas. No reemplaza ningún trámite jurídico ni anticipa ninguna decisión sobre el territorio, y no dice si conviene o no conviene que el territorio cambie de municipio.',
  registro: 'La plataforma guarda quién aportó qué, con un código y no con su nombre, para que cada aporte se pueda seguir y para que usted pueda verlo, corregirlo o retirarlo después. No usamos servicios de otras empresas que miren lo que usted hace.',
};

// Ítems que evalúa el panel de expertos (docs/08-validez.md): 50 preguntas, 7 campos de la ficha y los textos de presentación.
export const CAMPOS_FICHA_EXPERTOS = ['Identificación', 'Elemento normativo', 'Elemento vivido', 'Tipo de quiebre', 'Descripción, intensidad y alcance', 'Decisión de diseño', 'Trazabilidad'];
export function itemsExpertos() {
  return [...CATEGORIAS.flatMap(c => c.preguntas.map((p, i) => ({ id: `C${c.n}-P${i + 1}`, grupo: `${c.n}. ${c.nombre}`, texto: p }))),
    ...CAMPOS_FICHA_EXPERTOS.map((t, i) => ({ id: `F-${i + 1}`, grupo: 'Ficha de contraste', texto: t })),
    ...Object.entries(TEXTO_PRESENTACION).map(([k, t]) => ({ id: `T-${k}`, grupo: 'Textos de presentación', texto: t }))];
}

// Escala de comprensibilidad (pregunta 11, definida por el investigador el 2026-11-30).
// La da el grupo al cierre, en formato oral y visual, sin escala escrita obligatoria (Prompts, prompt 13).
// Tres niveles, una valoración por cada parte del dispositivo. Si el grupo no se pone de acuerdo
// se marcan todos los niveles dichos y queda «sin acuerdo»: nada se promedia (regla 3).
export const ESCALA_COMPRENSIBILIDAD = [
  { id: 'se entendió', nombre: 'Se entendió', simbolo: '☺' },
  { id: 'a medias', nombre: 'A medias', simbolo: '◐' },
  { id: 'no se entendió', nombre: 'No se entendió', simbolo: '☹' },
];
export const PARTES_DISPOSITIVO = [
  { id: 'preguntas', nombre: 'Las preguntas' },
  { id: 'mapas', nombre: 'Los mapas y las capas' },
  { id: 'ficha', nombre: 'La ficha y las cuatro lecturas' },
  { id: 'acta', nombre: 'El acta' },
];

// Umbrales de validez de contenido (IM-04; docs/08-validez.md). Fijados el 2026-11-30 a pedido del investigador
// («Definir las metas y los umbrales»). No son cifras del territorio: son criterios publicados de fuentes que la
// planeación ya cita (PL §15: Lawshe, 1975; Polit y Beck, 2006). El investigador puede cambiarlos en Juicio de expertos.
export const REGLA_VALIDEZ = {
  fecha: '2026-11-30',
  alfa: 0.05, icviMinPanelGrande: 0.78, scviAveMin: 0.90, minExpertos: 5,
  cvr: 'CVR mínimo según el número de expertos: el menor número de «esencial» que no se explica por azar (binomial exacta, una cola, α = 0,05). Es el criterio de Lawshe (1975) con el cálculo exacto de Ayre y Scally (2014).',
  icvi: 'I-CVI de 1,00 con 3 a 5 expertos; de 0,78 o más con 6 o más (Lynn, 1986, retomado por Polit y Beck, 2006). Se redondea a dos decimales, como en la tabla de Lynn: 7 de 9 = 0,78.',
  scvi: 'S-CVI/Ave de 0,90 o más para el instrumento completo (Polit y Beck, 2006). Se informa como referencia; no entra en IM-04.',
  supera: 'Un ítem supera el umbral cuando cumple las dos condiciones a la vez: CVR e I-CVI.',
  panel: 'Con menos de 5 expertos ningún ítem puede superar el CVR mínimo; con 6 o más el I-CVI admite un desacuerdo.',
};

// Metas que la planeación dejaba «por definir» (PL Marco lógico §7). Fijadas el 2026-11-30 a pedido del investigador.
export const METAS_FIJADAS = {
  'IM-04': { meta: '100 % de los ítems sobre el umbral, después del ajuste', razon: 'PL §5 (C2) y criterio de campo: «Categorías, preguntas y ficha pasaron el juicio de expertos y los ajustes están incorporados». Un ítem que no supera el umbral se ajusta y se vuelve a evaluar.' },
  'IM-12': { meta: '100 %: cada actividad cerrada en su mes', razon: 'Igual que las demás metas de la matriz (100 %, todas, 4 de 4). Un retraso no se borra: la actividad cuenta como tarde y el director anota la causa en la revisión mensual.' },
};

// Seis capas del giga-mapa (ML §4.2, Tabla 3; PL §6). Nombres tal como en la fuente.
export const CAPAS_GIGA = [
  { id: 'Base oficial', contenido: 'Límites administrativos, veredas, cabeceras', origen: 'IGAC / POT' },
  { id: 'Hídrica-ambiental', contenido: 'Embalse Amaní, ríos Manso y Moro, Laguna de San Diego, bosques', origen: 'Oficial + comunidad' },
  { id: 'Movilidad y servicios', contenido: 'Rutas reales, tiempos, salud, educación, trámites', origen: 'Comunidad' },
  { id: 'Socioeconómica', contenido: 'Cacao, ganadería, turismo, mercados y circuitos', origen: 'Comunidad' },
  { id: 'Emocional-funcional', contenido: 'Lugares de memoria, pertenencia y frontera vivida', origen: 'Comunidad' },
  { id: 'Actores y gobernanza', contenido: 'JAC, comité, instituciones y controversias', origen: 'Comunidad + oficial' },
];

// Mapas de la tesis (carpeta Mapas, tres imágenes fechadas el 2026-06-05). Traen límites y veredas, así que NO son el mapa
// base (PL Mapas §3: «los límites son una capa aparte»). Entran como capa de referencia con su procedencia a la vista.
// Los archivos no declaran autor, fecha de elaboración ni fuente cartográfica: quedan como DATO POR VERIFICAR (regla 6).
// La descripción dice solo lo que la imagen muestra.
export const MAPAS_TESIS = [
  { id: 'general', titulo: 'Mapa general', archivo: 'mapas/general.jpg', ancho: 1959, alto: 1974, original: 'Mapas/General.jpg',
    muestra: 'Samaná completo, con sus veredas agrupadas por colores, y Norcasia en amarillo. Rotula los centros poblados San Diego, Berlín, Florencia, Encimadas y Los Pomos, y las cabeceras urbanas de Samaná y Norcasia. Siete veredas (San Esteban, Santa María, Manizalitos, Las Delicias, La Samaria, Montebello y La Hermita) llevan la misma letra que las de Norcasia, pero el color de las zonas rotuladas San Diego y Berlín. El mapa no explica por qué.' },
  { id: 'norcasia-segregada', titulo: 'Norcasia segregada', archivo: 'mapas/norcasia-segregada.jpg', ancho: 1478, alto: 974, original: 'Mapas/Norcasia_segregada.jpg',
    muestra: 'A la izquierda, Samaná sin Norcasia. A la derecha, Norcasia por separado, con sus veredas.' },
  { id: 'proposicion-proyectual', titulo: 'Proposición proyectual', archivo: 'mapas/proposicion-proyectual.jpg', ancho: 2200, alto: 1519, original: 'Mapas/Proposición_proyectual.jpg', propuesta: true,
    muestra: 'A la izquierda, Samaná sin las dos zonas que en el mapa general llevan los rótulos de San Diego (azul) y Berlín (rojo). A la derecha, esas dos zonas junto a Norcasia, dentro de un solo contorno verde.',
    aviso: 'Este mapa dibuja una proposición, no una norma vigente. La plataforma no la recomienda ni la descarta: la muestra como una voz más, con su procedencia (reglas 1 y 5).' },
];
export const PROCEDENCIA_MAPAS_TESIS = 'Carpeta «Mapas» de la tesis; archivo fechado el 2026-06-05. El archivo no declara autor, fecha de elaboración ni fuente cartográfica.';
// Quién ve cada mapa: por defecto solo el equipo. El investigador decide si se muestra a la comunidad o al público.
export const NIVELES_MAPA = [{ id: 'equipo', nombre: 'Solo el equipo' }, { id: 'comunidad', nombre: 'La comunidad' }, { id: 'publico', nombre: 'Público' }];
