// Lógica pura de «La Noche es Nuestra».
// Sin DOM, sin almacenamiento y sin efectos secundarios: todo entra y sale por parámetros.
// Esto permite probarla con `node --test` y reutilizarla si algún día se empaqueta como app.

import { CATEGORIAS, CARTAS, CARTAS_REMOTAS, NIVELES, TABLERO } from './datos.js';

export { CATEGORIAS, CARTAS, CARTAS_REMOTAS, NIVELES, TABLERO };

export const CASILLAS = TABLERO.length; // 36
export const META = CASILLAS - 1;       // 35
export const TEXTO_MAX = 180;            // largo máximo de una carta propia
export const TIPOS_PROPIOS = Object.keys(CATEGORIAS);

const FASES = new Set(['turno', 'carta', 'final', 'terminada']);
const TIPOS_JUEGO = new Set(['verdad', 'reto', 'beso', 'caricia', 'charla', 'sorpresa', 'encuentro', 'final']);

// ── Utilitarios ──────────────────────────────────────────────────────────

function esEntero(n) {
  return Number.isInteger(n);
}

function limpio(texto, max = 24) {
  return String(texto ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

// ── Dado y avance ────────────────────────────────────────────────────────

/** Devuelve un entero de 1 a 6 usando el generador recibido (inyectable en pruebas). */
export function tirarDado(rng = Math.random) {
  return 1 + Math.min(5, Math.floor(rng() * 6));
}

/** Tramo de temperatura según la casilla de la ficha más adelantada: 1, 2 o 3. */
export function nivelPorTramo(pos) {
  const avance = Math.min(Math.max(Number(pos) || 0, 0), META) / META;
  if (avance < 1 / 3) return 1;
  if (avance < 2 / 3) return 2;
  return 3;
}

/** Techo de intensidad efectivo: el tramo del tablero, nunca por encima del máximo elegido. */
export function nivelEfectivo(estado) {
  const lider = Math.max(estado?.tokens?.[0] ?? 0, estado?.tokens?.[1] ?? 0);
  const maximo = [1, 2, 3].includes(estado?.nivelMax) ? estado.nivelMax : 2;
  return Math.min(maximo, nivelPorTramo(lider));
}

// ── Mazo ─────────────────────────────────────────────────────────────────

/** Arma el mazo de la noche: originales + propias, o sólo las propias. Devuelve una copia. */
export function cartasActivas(originales, propias, soloPropias = false) {
  const ajenas = Array.isArray(propias) ? propias : [];
  if (soloPropias) return ajenas.slice();
  return [...originales, ...ajenas];
}

function sortear(pool, techo, rng) {
  // Las cartas del nivel del techo tienen más peso; las de dos niveles abajo, menos.
  const pesos = pool.map((c) => (c.nivel === techo ? 3 : c.nivel === techo - 1 ? 2 : 1));
  const total = pesos.reduce((a, b) => a + b, 0);
  let r = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= pesos[i];
    if (r < 0) return pool[i];
  }
  return pool[pool.length - 1];
}

/**
 * Elige una carta para una casilla.
 * Prioridad: mismo tipo y nivel ≤ techo → otra categoría (nunca la final) ≤ techo →
 * otra categoría aunque supere el techo (para no trabar un mazo propio) → null.
 * En la casilla final: carta final ≤ techo → final de cualquier nivel → otra categoría.
 * Evita repetir cartas ya usadas (`usadas`); si se agotaron, reinicia e informa `reinicio: true`.
 */
export function elegirCarta({ tipo, techo, cartas, usadas = [], rng = Math.random }) {
  const validas = (cartas || []).filter((c) => (
    c && TIPOS_JUEGO.has(c.tipo) && [1, 2, 3].includes(c.nivel) && typeof c.texto === 'string'
  ));
  if (!validas.length) return null;

  let pool;
  if (tipo === 'final') {
    pool = validas.filter((c) => c.tipo === 'final' && c.nivel <= techo);
    if (!pool.length) pool = validas.filter((c) => c.tipo === 'final');
    if (!pool.length) pool = validas.filter((c) => c.tipo !== 'final' && c.nivel <= techo);
    if (!pool.length) pool = validas.filter((c) => c.tipo !== 'final');
  } else {
    pool = validas.filter((c) => c.tipo === tipo && c.nivel <= techo);
    if (!pool.length) pool = validas.filter((c) => c.tipo !== 'final' && c.nivel <= techo);
    if (!pool.length) pool = validas.filter((c) => c.tipo !== 'final');
  }
  if (!pool.length) return null;

  const usadasSet = new Set(usadas);
  const libres = pool.filter((c) => !usadasSet.has(c.id));
  const reinicio = libres.length === 0;
  return { carta: sortear(reinicio ? pool : libres, techo, rng), reinicio };
}

// ── Partida ──────────────────────────────────────────────────────────────

const AVATARES = new Set(['mujer', 'hombre']);

/** Avatar fotográfico de un jugador: 'mujer' u 'hombre' (por defecto, hombre para el 1.º y mujer para el 2.º). */
export function normalizarAvatar(valor, indice) {
  return AVATARES.has(valor) ? valor : (indice === 0 ? 'hombre' : 'mujer');
}

/** Crea una partida nueva con los datos de la pareja. */
export function crearPartida({ nombres = [], nivelMax = 2, palabra = '', avatares = [] } = {}, rng = Math.random) {
  const nombre0 = limpio(nombres?.[0]) || 'Jugador 1';
  const nombre1 = limpio(nombres?.[1]) || 'Jugador 2';
  const nivel = [1, 2, 3].includes(Number(nivelMax)) ? Number(nivelMax) : 2;
  return {
    version: 1,
    nombres: [nombre0, nombre1],
    avatares: [normalizarAvatar(avatares?.[0], 0), normalizarAvatar(avatares?.[1], 1)],
    nivelMax: nivel,
    palabra: limpio(palabra) || 'Pausa',
    tokens: [0, 0],
    turno: rng() < 0.5 ? 0 : 1,
    chispas: 0,
    usadas: [],
    dado: null,
    fase: 'turno',
    cartaActual: null,
    iniciada: Date.now(),
  };
}

/** Revisa que una partida cargada desde el almacenamiento sea confiable antes de retomarla. */
export function esPartidaValida(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return false;
  if (!Array.isArray(p.tokens) || p.tokens.length !== 2) return false;
  if (!p.tokens.every((t) => esEntero(t) && t >= 0 && t <= META)) return false;
  if (!Array.isArray(p.nombres) || p.nombres.length !== 2) return false;
  if (!p.nombres.every((n) => typeof n === 'string' && n.trim().length > 0)) return false;
  if (!FASES.has(p.fase) || p.fase === 'terminada') return false;
  if (![1, 2, 3].includes(p.nivelMax)) return false;
  if (!esEntero(p.chispas) || p.chispas < 0) return false;
  if (!Array.isArray(p.usadas) || !p.usadas.every((u) => typeof u === 'string')) return false;
  if (p.turno !== 0 && p.turno !== 1) return false;
  if (typeof p.palabra !== 'string' || !p.palabra.trim()) return false;
  // Partidas viejas no traen avatares: se aceptan y la interfaz usa los valores por defecto.
  if (p.avatares !== undefined && (!Array.isArray(p.avatares) || p.avatares.length !== 2
    || !p.avatares.every((a) => AVATARES.has(a)))) return false;
  if (p.fase === 'carta' || p.fase === 'final') {
    const c = p.cartaActual;
    if (!c || typeof c.texto !== 'string' || !TIPOS_JUEGO.has(c.tipo)) return false;
    if (![1, 2, 3].includes(c.nivel)) return false;
  }
  return true;
}

/**
 * Aplica una tirada: mueve la ficha, decide la casilla y reparte la carta.
 * Devuelve un estado nuevo (no muta el recibido) o null si no es momento de tirar.
 */
export function aplicarTirada(estado, dado, cartas, rng = Math.random) {
  if (!estado || estado.fase !== 'turno') return null;
  if (!esEntero(dado) || dado < 1 || dado > 6) return null;

  const turno = estado.turno === 0 ? 0 : 1;
  const hasta = Math.min(META, estado.tokens[turno] + dado);
  const tokens = estado.tokens.slice();
  tokens[turno] = hasta;
  const otro = tokens[1 - turno];

  let tipo;
  if (hasta === META) tipo = 'final';
  else if (hasta === otro) tipo = 'encuentro';
  else tipo = TABLERO[hasta];

  const techo = tipo === 'final'
    ? estado.nivelMax
    : Math.min(estado.nivelMax, nivelPorTramo(Math.max(tokens[0], tokens[1])));

  const eleccion = elegirCarta({ tipo, techo, cartas, usadas: estado.usadas || [], rng });
  if (!eleccion) {
    return {
      ...estado, tokens, dado, turno: 1 - turno, fase: 'turno', cartaActual: null,
      mensaje: 'No hay cartas disponibles para esta casilla. Pasamos el turno.',
    };
  }

  const { carta, reinicio } = eleccion;
  const usadas = reinicio ? [carta.id] : [...(estado.usadas || []), carta.id];
  const bono = tipo === 'encuentro' && carta.tipo === 'encuentro' ? 1 : 0;
  const cartaActual = {
    id: carta.id,
    tipo: carta.tipo,
    nivel: carta.nivel,
    texto: carta.texto,
    ...(carta.segundos ? { segundos: carta.segundos } : {}),
    propia: Boolean(carta.propia),
    techo,
    bono,
    pedida: tipo,
  };
  return {
    ...estado, tokens, dado, usadas, cartaActual,
    fase: tipo === 'final' ? 'final' : 'carta', mensaje: null,
  };
}

/**
 * Resuelve la carta en juego: «hecho» suma chispas (nivel de la carta + bono de encuentro)
 * y «paso» no suma nada. Después pasa el turno, salvo que sea la carta final: ahí termina la noche.
 */
export function resolverCarta(estado, hecho) {
  if (!estado || (estado.fase !== 'carta' && estado.fase !== 'final')) return null;
  const c = estado.cartaActual;
  if (!c) return null;
  const ganadas = hecho ? c.nivel + (c.bono || 0) : 0;
  const chispas = estado.chispas + ganadas;
  if (estado.fase === 'final') {
    return { ...estado, chispas, cartaActual: null, dado: null, fase: 'terminada', finalizada: true };
  }
  return {
    ...estado, chispas, cartaActual: null, dado: null, fase: 'turno',
    turno: estado.turno === 0 ? 1 : 0, finalizada: false,
  };
}

/** Corta la noche cuando la pareja elige terminar (pausa, cansancio, lo que sea). */
export function terminarNoche(estado) {
  return { ...estado, fase: 'terminada', finalizada: false, cartaActual: null, dado: null };
}

// ── Cartas propias y estadísticas ────────────────────────────────────────

let secuenciaPropia = 0;

/** Valida y normaliza una carta escrita por la pareja. Devuelve null si no sirve. */
export function normalizarPropia(datos, ahora = Date.now, azar = Math.random) {
  if (!datos || typeof datos !== 'object') return null;
  const tipo = String(datos.tipo || '');
  if (!TIPOS_PROPIOS.includes(tipo)) return null;
  const nivel = Number(datos.nivel);
  if (![1, 2, 3].includes(nivel)) return null;
  if (typeof datos.texto !== 'string') return null;
  const texto = datos.texto.replace(/\s+/g, ' ').trim().slice(0, TEXTO_MAX);
  if (!texto) return null;
  secuenciaPropia = (secuenciaPropia + 1) % 0xFFFF;
  const id = `p-${ahora().toString(36)}-${secuenciaPropia.toString(36)}${Math.floor(azar() * 0xFFFF).toString(36)}`;
  return { id, tipo, nivel, texto, propia: true };
}

/** Suma una noche a las estadísticas acumuladas (sin mutar las anteriores). */
export function cerrarNoche(stats, estado, fecha = new Date().toISOString().slice(0, 10)) {
  const base = { noches: 0, chispas: 0, record: 0, ultima: null, ...(stats || {}) };
  const ganadas = Math.max(0, Number(estado?.chispas) || 0);
  return {
    noches: base.noches + 1,
    chispas: base.chispas + ganadas,
    record: Math.max(base.record, ganadas),
    ultima: fecha,
  };
}
