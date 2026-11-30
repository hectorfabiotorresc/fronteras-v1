// Tipos del modelo de datos de Fronteras V1 (prompt 3; docs/02-modelo-de-datos.md).
// La plataforma corre en JavaScript sin compilar: este archivo documenta la forma exacta de cada registro
// y sirve de contrato para el back de V2. Las reglas que no caben en un tipo están en js/store.js (validar.*).
// Solo contiene tipos: se puede revisar la sintaxis con `node tipos/modelo.ts`.

// ---------- dimensiones que el modelo sostiene a la vez ----------
/** 4 dimensiones del prototipo (PL §6). */
export type DimensionPrototipo = 'normativa' | 'vivida' | 'sistemica' | 'mediacion';
/** 3 dimensiones de cartografía (CC). */
export type DimensionCartografia = 'funcional' | 'simbolica' | 'politica';
/** 10 categorías; las 5 del marco lógico son núcleo (1, 2, 3, 4, 8); la 10 es sensible y voluntaria. «otra» abre la puerta a lo que el instrumento no previó (H3). */
export type NumeroCategoria = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type Categoria = NumeroCategoria | 'otra';
export interface CategoriaCartografia {
  n: NumeroCategoria; dim: DimensionCartografia; nucleo: boolean; sensible?: true;
  submapa: CodigoSubmapaVivido; proto: DimensionPrototipo[];
  nombre: string; foco: string;
  /** 5 preguntas copiadas palabra por palabra de CC (prueba automática contra el .docx). */
  preguntas: [string, string, string, string, string];
}
/** 4 lecturas (ML §4.3). «sin_lectura» registra un quiebre que el grupo no logra ubicar: es evidencia para H2. */
export type Lectura = 'correspondencia' | 'tension' | 'omision' | 'apropiacion';
export type LecturaFicha = Lectura | 'sin_lectura';
/** 6 capas del giga-mapa (ML §4.2, Tabla 3). */
export type CapaGiga = 'Base oficial' | 'Hídrica-ambiental' | 'Movilidad y servicios' | 'Socioeconómica' | 'Emocional-funcional' | 'Actores y gobernanza';
/** Validación: 4 niveles × 3 dimensiones × 7 indicadores (Candidatura; diseño metodológico adaptado). */
export type NivelValidacion = 'instrumentos' | 'interpretacion' | 'dispositivo' | 'metodologia';
export type DimensionValidacion = 'comunidad' | 'instituciones' | 'pares';
export type IndicadorValidacion = 'Comprensibilidad' | 'Pertinencia' | 'Representatividad' | 'Aplicabilidad' | 'Legitimidad procedimental' | 'Capacidad de mediación' | 'Transferibilidad';

// ---------- comunes ----------
export type Localidad = 'SD' | 'BE' | 'NO' | 'SA';
export type Rol = 'facilitador' | 'relator' | 'investigador' | 'director' | 'participante' | 'comite' | 'funcionario' | 'experto' | 'publico';
export type Visibilidad = 'grupo' | 'comunidad' | 'publico';
export type Posicion = 'favorable' | 'critica' | 'no_definida' | 'no_declaro';
export type Version = 'V1' | 'V2' | 'V3';
export type FechaISO = string;   // 2026-09-12 o 2026-09-12T08:07:00.000Z
export type MesISO = string;     // 2026-10
export type CodigoSubmapaVivido = `S${'01' | '02' | '03' | '04' | '05' | '06' | '07' | '08' | '09' | '10'}`;
export type CodigoSubmapa = `N${1 | 2 | 3 | 4}` | CodigoSubmapaVivido | `T${1 | 2 | 3 | 4}` | `H${1 | 2 | 3 | 4 | 5 | 6 | 7}`;

/** Quién firma: código y rol, nunca nombre. */
export interface Firma { codigo: string; rol: Rol | 'sistema'; }
/** Todo registro guarda quién lo escribió, cuándo y en qué sesión (regla 9). */
export interface Registro {
  id: string;
  creado: { por: Firma; ts: FechaISO; sesion: string | null };
  /** Dato de prueba: se muestra con el sello EJEMPLO en toda pantalla y exportación. */
  ejemplo?: boolean;
}
/** Zona de la matriz: celda de la cuadrícula, lugar nombrado o relación entre dos lugares. */
export interface Zona { tipo: 'celda' | 'lugar' | 'relacion'; valor: string; }
/** Una marca puede no tener coordenadas: geometría nula = relato sin lugar. La zona difusa no guarda puntos. */
export type Geometria =
  | { tipo: 'punto'; puntos: [[number, number]] }
  | { tipo: 'linea' | 'trazo'; puntos: [number, number][] }
  | { tipo: 'area'; puntos: [number, number][] }
  | { tipo: 'difusa'; puntos?: never }
  | null;

// ---------- entidades mínimas (prompt 3) ----------
export interface Sesion extends Registro {
  localidad: Localidad; lugar: string; fecha: FechaISO;
  /** A, B o C según la dimensión de cartografía; «institucional» para la prueba con instituciones. */
  tipo: 'A' | 'B' | 'C' | 'institucional' | 'piloto';
  /** Modo piloto: la sesión es prueba de instrumentos (IM-06). */
  piloto: boolean;
  roles: { facilitador: string; relator: string; cartografo?: string };
  categorias: NumeroCategoria[];
  /** La categoría 10 solo se abre si el grupo lo decide. */
  c10Abierta: boolean;
  estado: 'preparacion' | 'abierta' | 'cerrada';
  momento: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  grupos: string[];
}
export interface Participante extends Registro {
  localidad: Localidad; generacion?: string; grupo?: string;
  sesiones: string[];
  /** La posición frente al proceso se declara en cada sesión y puede cambiar (RF-08). */
  asistencias: Record<string, { posicion: Posicion }>;
  /** Prohibido: los participantes se registran por código. */
  nombre?: never;
}
export interface Consentimiento extends Registro {
  sesion: string; forma: 'verbal' | 'firmado'; textoLeido: true; participantes: string[]; grabacion: boolean;
}
/** Foto del papel: el trazo pertenece a quien dibuja; la plataforma guarda la imagen y la transcripción. */
export interface Lamina extends Registro {
  /** id = SESION-SUBMAPA-GRUPO */
  sesion: string; submapa: CodigoSubmapa; grupo: string; foto: string | null; nota?: string;
}
export interface Marca extends Registro {
  /** id = SESION-SUBMAPA-GRUPO-Mnn */
  sesion: string; submapa: CodigoSubmapa; grupo: string;
  /** Triple: dimensión del prototipo, categoría y lectura. La lectura de la marca llega con las fichas que la citan (momento 5). */
  dimension?: DimensionPrototipo; categoria: Categoria; pregunta?: 1 | 2 | 3 | 4 | 5;
  tipoMarca: 'punto' | 'linea' | 'area' | 'frontera' | 'libre' | 'difusa' | 'relato';
  /** Evidencia obligatoria: relato, foto o audio. */
  relato?: string; media?: string; audio?: string;
  zona?: Zona; geometria: Geometria;
  visibilidad: Visibilidad;
  /** Códigos de participantes; el retiro de consentimiento los quita. */
  aportantes?: string[];
}
/** La norma es una capa con autor, fecha y fuente; nunca el fondo neutro del mapa (regla 1). */
export interface ElementoNormativo extends Registro {
  submapa: `N${1 | 2 | 3 | 4}`; nombre: string;
  documento: string; autoridad: string; fecha: FechaISO; articulo: string; archivo: string;
  escala?: 'Veredal' | 'Corregimental' | 'Municipal' | 'Departamental' | 'Ambiental regional' | 'Nacional';
  dice?: string; geometria?: Geometria;
}
/** Campos exactos de ML §4.1. */
export interface FichaDeContraste extends Registro {
  // Identificación
  sesion: string; fecha: FechaISO; lugar: string; actores: string;
  // Elemento normativo (en una omisión la norma «no lo dice»: puede faltar)
  normativo: string | null;
  // Elemento vivido con su evidencia
  vivido: string; marcas: string[];
  // Tipo de quiebre
  lectura: LecturaFicha;
  // Descripción, intensidad y alcance
  descripcion: string; intensidad: 'alta' | 'media' | 'baja'; alcance: 'localizado' | 'extendido';
  // Decisión de diseño
  decisionDiseno: string;
  // Trazabilidad
  version: Version;
  zona: Zona; categorias: NumeroCategoria[]; dimensiones: DimensionPrototipo[];
  lecturaDe?: 'comunitaria' | 'institucional';
  visibilidad?: Visibilidad;
}
/** Celda de la matriz: no se guarda, se calcula desde las fichas (zona × lectura). Dos grupos en desacuerdo = dos fichas en la misma fila. */
export interface CeldaDeMatriz { zona: Zona; lectura: LecturaFicha; fichas: string[]; }
export type EstadoVariable = 'nombrada' | 'respaldada' | 'triangulada' | 'en disputa' | 'validada' | 'retirada';
export interface VariableEmergente extends Registro {
  /** El nombre que le dio el grupo. No se edita nunca. */
  nombreComunitario: string;
  /** Codificación posterior del investigador: campo aparte, nunca sobrescribe al nombre comunitario. */
  codigoInvestigador: string;
  comoReconocer: string; lectura: Lectura; fichas: string[]; sesionOrigen: string;
  dimension: DimensionPrototipo; categoria: Categoria;
  /** De qué variables viene (fusión o división acordada con los grupos). */
  linaje: string[];
  retirada?: boolean; motivoRetiro?: string;
  /** Quién la contradice y cómo, con sus palabras. */
  disputa?: string;
  /** El estado no se guarda: se calcula desde la evidencia («validada» llega en V2). */
}
export interface RegistroDeAccesibilidad extends Registro {
  sesion: string; localidad: Localidad; grupo: string;
  servicio: 'Salud' | 'Educación' | 'Trámites' | 'Mercado' | 'Justicia' | 'Emergencias';
  destino: string; minutos: number | null; costo: number | null; medio: string; frecuencia: number | null;
  epoca: 'seca' | 'lluvias'; origenDato: 'declarado' | 'medido';
}
export interface HipotesisDeDiseno extends Registro {
  /** id = H1…H8 (las ocho de la planeación, PL §9). */
  n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  estado: 'abierta' | 'sostenida' | 'refutada' | 'modificada';
  nota: string;
}
export interface DecisionDeDiseno extends Registro {
  sesion: string;
  hallazgo: string;
  /** Ids de fichas, marcas, segmentos, diarios o fallas. */
  evidencia: string[];
  decision: string; cambio: string; version: Version;
  nuevaPrueba?: string; hipotesis?: HipotesisDeDiseno['n'];
}
export interface FallaDelPrototipo extends Registro {
  sesion: string; tipoFalla: string; que: string; pantalla?: string;
  hipotesis?: HipotesisDeDiseno['n']; ficha?: string;
}
export interface Acta extends Registro {
  sesion: string; acuerdos: string;
  /** Los desacuerdos se escriben con las versiones de cada grupo; ninguna se impone. */
  desacuerdos: string; cambiosInstrumento: string;
  /** Sin fecha de devolución la sesión no se cierra. */
  fechaDevolucion: FechaISO; leida: boolean;
}

// ---------- registros que la plataforma añadió después (prompts 12 a 24) ----------
export interface Valoracion extends Registro {
  sesion: string; forma: 'oral y visual'; nota?: string;
  /** Uno o varios niveles por parte. Varios = «sin acuerdo»; nada se promedia. */
  partes: Partial<Record<'preguntas' | 'mapas' | 'ficha' | 'acta', ('se entendió' | 'a medias' | 'no se entendió')[]>>;
}
export interface EvaluacionExperto extends Registro {
  /** id = EV-EXPERTO-ITEM */
  experto: string; item: string; version: number;
  suficiencia?: 1 | 2 | 3 | 4; claridad?: 1 | 2 | 3 | 4; coherencia?: 1 | 2 | 3 | 4; relevancia?: 1 | 2 | 3 | 4;
  esencial?: 'esencial' | 'útil pero no esencial' | 'no necesario'; comentario?: string;
}
/** Un ítem ajustado conserva su historia: la versión 0 es la fuente; cada ajuste es un registro nuevo. */
export interface AjusteItem extends Registro { item: string; n: number; versionAnterior: string; versionCorregida: string; motivo: string; }
export interface LecturaInstitucional extends Registro { ficha: string; entidad: string; reconoce: 'si' | 'no' | 'en_parte'; aplicabilidad?: string; comentario?: string; }
export interface Entrevista extends Registro {
  tipoEntrevista: 'EP' | 'EI' | 'EN' | 'GF' | 'OB'; localidad: Localidad; fecha: FechaISO; lugar: string; duracion: number;
  perfil: string; generacion?: string; posicion: Posicion; entrevistador: string;
  consentimiento: { forma: 'verbal' | 'firmado'; grabacion: boolean; visibilidad: Visibilidad };
  sintesis: string; codigosNuevos?: boolean; notas?: string; nombre?: never;
}
export interface Segmento extends Registro {
  entrevista: string; texto: string;
  dimension: DimensionPrototipo; categoria: Categoria; lectura: Lectura;
  codigosAbiertos: string[]; fichas: string[]; relacion: 'apoya' | 'contradice';
}
export interface Relacion extends Registro {
  origen: { nombre: string; tipo: string; municipio: string }; destino: { nombre: string; tipo: string; municipio: string };
  tipoRel: 'flujo' | 'servicio' | 'actor'; etiqueta: string; marca: string | null; capa: CapaGiga;
}
export interface Actividad extends Registro { nombre: string; mesPrevisto: MesISO; fechaCierre?: FechaISO; }
export interface Actor extends Registro { tipo: string; descripcion: string; localidad: Localidad; posicionesEsperadas?: Posicion[]; }

/** Evento firmado: lo único que se guarda. El estado se calcula reproduciendo los eventos. */
export interface Evento<T = unknown> {
  id: string; ts: FechaISO;
  op: 'crear' | 'cambiar' | 'retiro';
  tipo: string | null; objId: string;
  actor: Firma; sesion?: string | null;
  antes: T | null; despues: T;
}

/** Cadena de trazabilidad que la plataforma reconstruye desde cualquier decisión (store.cadena). */
export interface Cadena {
  decision: string; sesion: string | null; hipotesis: number | null;
  hallazgo: string;
  evidencia: { id: string; tipo: string | null; existe: boolean; sesion: string | null; marcas?: { id: string; lamina: string | null; sesion: string }[]; normativo?: string | null; lectura?: LecturaFicha; lamina?: string | null }[];
  decisionTomada: string; cambio: string | null; version: Version | null; nuevaPrueba: string | null;
  completa: boolean;
}

// ---------- ampliación del 2026-11-30 (prompts 4 a 25; docs/02 §10) ----------
/** Cada evento lleva el equipo que lo escribió. Además de crear, cambiar y retiro: restaurar, importar, fusionar y reiniciar. */
export interface EventoDeEquipo<T = unknown> extends Omit<Evento<T>, 'op'> { dispositivo: string; op: 'crear' | 'cambiar' | 'retiro' | 'restaurar' | 'importar' | 'fusionar' | 'reiniciar'; }
export interface Codigo extends Registro { codigo: string; familia: string; definicion: string; ejemplo: string; incluye: string; excluye: string; tema?: string; }
export interface Perfil extends Registro { perfil: string; localidad: Localidad; cerrado: true; entrevistas: string[]; posiciones: Posicion[]; }
export interface NotaDeAnalisis extends Registro { vista: string; filtros: Record<string, string>; texto: string; nEventos: number; }
export interface Invitacion { rol: Rol; nota: string; huella: string; creado: FechaISO; revocada?: FechaISO; }
export type NivelMapa = 'equipo' | 'comunidad' | 'publico';
export interface MapaDeLaTesis { id: string; titulo: string; archivo: string; ancho: number; alto: number; original: string; muestra: string; propuesta?: true; aviso?: string; }
export interface Configuracion extends Registro { avalEtico: string; actaFormacion: string; pruebaSinConexion: string; custodio: string; conservacion: string; umbralCVR?: string; umbralICVI?: string; nExpertos?: string; invitaciones?: Invitacion[]; mapasTesis?: Record<string, NivelMapa>; }
export interface Conflicto { clase: 'cambio simultáneo' | 'mismo código'; tipo: string; objId: string; eventos: [string, string]; versiones: [unknown, unknown]; vigente: string; }
export interface Asimetria { localidad: Localidad; servicio: string; epoca: string; origenDato: 'declarado' | 'medido'; tSamana: number | null; tNorcasia: number | null; cSamana: number | null; cNorcasia: number | null; asimetriaTiempo: number | null; asimetriaCosto: number | null; registros: string[]; }

