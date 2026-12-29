// «La Noche es Nuestra» — aplicación: pantallas, juego, mazos propios y opciones.
// Toda la lógica de reglas vive en juego.js; acá sólo se orquesta la interfaz.

import {
  CATEGORIAS, NIVELES, TABLERO, META, CARTAS, CARTAS_REMOTAS, TEXTO_MAX,
  tirarDado, nivelEfectivo, cartasActivas, crearPartida, aplicarTirada,
  resolverCarta, terminarNoche, normalizarPropia, cerrarNoche, esPartidaValida, normalizarAvatar,
} from './juego.js';
import {
  leer, guardar, borrar, borrarTodo,
  AJUSTES_INICIALES, PERFIL_INICIAL, STATS_INICIALES,
} from './estado.js';
import { icono, pintarIconos, avatar } from './iconos.js';
import { crearSonido } from './sonido.js';
import { iniciarAmbiente } from './ambiente.js';
import { crearConexion, generarCodigo } from './remoto.js';

// ── Atajos de DOM ────────────────────────────────────────────────────────
const $ = (selector, raiz = document) => raiz.querySelector(selector);
const $$ = (selector, raiz = document) => [...raiz.querySelectorAll(selector)];
const esperar = (ms) => new Promise((resolver) => setTimeout(resolver, ms));
const prefiereReducido = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ── Estado de la aplicación ──────────────────────────────────────────────
let ajustes = { ...AJUSTES_INICIALES, ...leer('ajustes', {}) };
let perfil = { ...PERFIL_INICIAL, ...leer('perfil', {}) };
if (!Array.isArray(perfil.nombres) || perfil.nombres.length !== 2) perfil.nombres = ['', ''];
perfil.nombres = perfil.nombres.map((n) => String(n ?? ''));
if (![1, 2, 3].includes(perfil.nivelMax)) perfil.nivelMax = 2;
if (typeof perfil.palabra !== 'string' || !perfil.palabra.trim()) perfil.palabra = 'Pausa';
perfil.avatares = [normalizarAvatar(perfil.avatares?.[0], 0), normalizarAvatar(perfil.avatares?.[1], 1)];
let soloPropias = Boolean(perfil.soloPropias);
delete perfil.soloPropias; // se persiste con guardarPerfil(), pero la fuente en memoria es esta bandera

let stats = { ...STATS_INICIALES, ...leer('stats', {}) };
if (!Number.isFinite(stats.noches) || stats.noches < 0) stats.noches = 0;
if (!Number.isFinite(stats.chispas) || stats.chispas < 0) stats.chispas = 0;
if (!Number.isFinite(stats.record) || stats.record < 0) stats.record = 0;

let propias = leer('propias', []);
if (!Array.isArray(propias)) propias = [];
propias = propias.filter((c) => (
  c && typeof c.id === 'string' && typeof c.texto === 'string' && c.texto.trim()
  && CATEGORIAS[c.tipo] && [1, 2, 3].includes(c.nivel)
));

const partidaCruda = leer('partida', null);
let partida = esPartidaValida(partidaCruda) ? partidaCruda : null;
if (partidaCruda && !partida) borrar('partida');

let pantallaActual = 'inicio';
let volverA = 'inicio';
let resultadoFinal = null;
let girando = false;
let cartaPendiente = false;
let ignorarCierreCarta = false;
let ignorarCierrePausa = false;

// Reloj de carta
let relojTotal = 0;
let relojRestante = 0;
let relojFin = 0;
let relojIntervalo = 0;
let relojCorriendo = false;

const sonido = crearSonido(() => Boolean(ajustes.sonido));

// Modo a distancia: el anfitrión es la autoridad (su JS corre las reglas); el invitado envía acciones.
let modoRemoto = false;
let soyAnfitrion = false;
let conexion = null;
let codigoRemoto = '';
let configAnfitrion = null;
let nombreInvitadoPropio = '';
let avatarInvitadoPropio = 'mujer';

// Chat de la sala a distancia (se guarda sólo en este teléfono, por código de sala).
let chatDatos = leer('chat', { codigo: '', mensajes: [] });
if (!chatDatos || typeof chatDatos !== 'object') chatDatos = { codigo: '', mensajes: [] };
if (!Array.isArray(chatDatos.mensajes)) chatDatos.mensajes = [];
let chatMensajes = chatDatos.mensajes.filter((m) => m && typeof m.texto === 'string' && m.texto.trim());
let chatSinLeer = 0;

const PANTALLAS = {
  inicio: $('#pantalla-inicio'),
  preparar: $('#pantalla-preparar'),
  juego: $('#pantalla-juego'),
  final: $('#pantalla-final'),
  mazos: $('#pantalla-mazos'),
  opciones: $('#pantalla-opciones'),
  remoto: $('#pantalla-remoto'),
  salida: $('#pantalla-salida'),
};

// ── Utilidades de interfaz ───────────────────────────────────────────────
let toastTimer = 0;
let toastInterior = 0;
function anunciar(mensaje) {
  const t = $('#toast');
  t.classList.add('visible');
  clearTimeout(toastInterior);
  toastInterior = setTimeout(() => { t.textContent = mensaje; }, 30);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('visible'), 4400);
}

/** Avatar ilustrado ('mujer' | 'hombre') de un jugador; partidas viejas usan el valor por defecto. */
function avatarDe(jugador) {
  return normalizarAvatar(partida?.avatares?.[jugador], jugador);
}

/** Pinta el avatar ilustrado dentro de un contenedor redondo (medallón/ficha). */
function pintarAvatar(contenedor, genero) {
  if (!contenedor) return;
  contenedor.replaceChildren(avatar(genero));
  contenedor.classList.toggle('avatar-mujer', genero === 'mujer');
  contenedor.classList.toggle('avatar-hombre', genero !== 'mujer');
}

/** Estallido de chispas doradas/rosas desde el panel de turno (al hacer una carta). */
function estallido() {
  if (prefiereReducido()) return;
  const panel = $('.panel-turno');
  const r = panel ? panel.getBoundingClientRect() : null;
  const cx = r ? r.left + r.width / 2 : window.innerWidth / 2;
  const cy = r ? r.top + r.height / 2 : window.innerHeight / 2;
  for (let i = 0; i < 22; i++) {
    const p = document.createElement('span');
    p.className = 'chispa-p';
    const tam = 3 + Math.random() * 6;
    p.style.width = `${tam}px`;
    p.style.height = `${tam}px`;
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.background = i % 3 ? '#eec27d' : '#ff7d9c';
    if (i % 4 === 0) p.classList.add('redonda');
    document.body.append(p);
    const angulo = Math.random() * Math.PI * 2;
    const distancia = 70 + Math.random() * 150;
    const x = Math.cos(angulo) * distancia;
    const y = Math.sin(angulo) * distancia + 60;
    const giro = Math.round(Math.random() * 320 - 160);
    const animacion = p.animate([
      { transform: 'translate(-50%, -50%) rotate(0deg) scale(1)', opacity: 1 },
      { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${giro}deg) scale(.2)`, opacity: 0 },
    ], { duration: 750 + Math.random() * 450, easing: 'cubic-bezier(.16,.8,.3,1)' });
    animacion.onfinish = () => p.remove();
  }
}

function pintarLlamas(destino, nivel, total = 3) {
  destino.replaceChildren();
  for (let i = 1; i <= total; i++) destino.append(icono('llama', i <= nivel ? 'llama' : 'llama apagada'));
}

function pintarStats(contenedor, datos) {
  contenedor.replaceChildren();
  const filas = [['Noches', datos.noches], ['Chispas', datos.chispas], ['Récord', datos.record]];
  for (const [etiqueta, valor] of filas) {
    const caja = document.createElement('div');
    caja.className = 'stat';
    const dt = document.createElement('dt');
    dt.textContent = etiqueta;
    const dd = document.createElement('dd');
    dd.textContent = String(valor);
    caja.append(dt, dd); // orden semántico; el CSS los muestra con el número arriba
    contenedor.append(caja);
  }
}

function guardarPerfil() {
  guardar('perfil', { nombres: perfil.nombres, nivelMax: perfil.nivelMax, palabra: perfil.palabra, avatares: perfil.avatares, soloPropias });
}
function guardarAjustes() {
  guardar('ajustes', { edadConfirmada: Boolean(ajustes.edadConfirmada), discreto: Boolean(ajustes.discreto), sonido: Boolean(ajustes.sonido) });
}

function aplicarDiscreto() {
  const d = Boolean(ajustes.discreto);
  document.documentElement.dataset.discreto = d ? 'true' : 'false';
  document.title = d ? 'Noche' : 'La Noche es Nuestra';
  const marcaTexto = $('#marca-texto');
  marcaTexto.textContent = d ? 'Noche' : 'La Noche';
  if (!d) {
    // En pantallas angostas el CSS oculta el resto para que la cabecera nunca desborde.
    const resto = document.createElement('span');
    resto.className = 'marca-resto';
    resto.textContent = ' es Nuestra';
    marcaTexto.append(resto);
  }
  $('#titulo-a').textContent = d ? 'Noche' : 'La Noche';
  const tb = $('#titulo-b');
  tb.hidden = d;
  if (!d) tb.textContent = 'es Nuestra';
  $('#bajada-inicio').textContent = d ? 'Un juego para dos.' : 'Un tablero, un dado y ganas de quedarse despiertos.';
  $('#aviso-texto').textContent = d
    ? 'Sólo para mayores de 18. Jueguen con permiso: cualquiera puede frenar cuando quiera.'
    : 'Sólo para mayores de 18. Jueguen con ganas y con permiso: cualquiera de los dos puede frenar cuando quiera.';
  $('#pie-texto').textContent = d ? 'Datos guardados sólo en este dispositivo.' : 'Hecho para dos. Sin cuentas, sin servidores, sin vueltas.';
}

// ── Navegación entre pantallas ───────────────────────────────────────────
function mostrar(nombre) {
  if (!PANTALLAS[nombre]) nombre = 'inicio';
  if (nombre === 'mazos' || nombre === 'opciones') {
    if (pantallaActual !== 'mazos' && pantallaActual !== 'opciones') volverA = pantallaActual;
  }
  for (const [clave, seccion] of Object.entries(PANTALLAS)) seccion.hidden = clave !== nombre;
  pantallaActual = nombre;
  $('#btn-pausa').hidden = nombre !== 'juego';

  if (nombre === 'inicio') renderInicio();
  else if (nombre === 'juego') renderJuego();
  else if (nombre === 'final') renderFinal();
  else if (nombre === 'mazos') renderMazos();
  else if (nombre === 'opciones') renderOpciones();

  const destino = PANTALLAS[nombre].querySelector('h1, h2');
  if (destino) {
    destino.setAttribute('tabindex', '-1');
    destino.focus({ preventScroll: true });
  }
  window.scrollTo(0, 0);
}

function volverAlOrigen() {
  const destino = PANTALLAS[volverA] ? volverA : 'inicio';
  if (destino === 'juego') {
    if (partida && esPartidaValida(partida)) {
      mostrar('juego');
      if (cartaPendiente || (partida.fase !== 'turno' && partida.cartaActual)) abrirCarta();
    } else mostrar('inicio');
    return;
  }
  if (destino === 'final' && !resultadoFinal) { mostrar('inicio'); return; }
  if (destino === 'salida') { mostrar('inicio'); return; }
  mostrar(destino);
}

// ── Pantalla de inicio ───────────────────────────────────────────────────
function renderInicio() {
  aplicarDiscreto();
  const hay = Boolean(partida && esPartidaValida(partida));
  $('#btn-continuar').hidden = !hay;
  const btnEmpezar = $('#btn-empezar');
  btnEmpezar.textContent = hay ? 'Empezar de nuevo' : 'Empezar la noche';
  btnEmpezar.classList.toggle('btn-primario', !hay);
  btnEmpezar.classList.toggle('btn-fantasma', hay);
  btnEmpezar.classList.toggle('btn-grande', !hay);
  const resumen = $('#resumen-partida');
  resumen.hidden = !hay;
  if (hay) {
    const turno = partida.nombres[partida.turno] || 'alguien';
    resumen.textContent = `${partida.nombres[0]} y ${partida.nombres[1]} · ${partida.chispas} ${partida.chispas === 1 ? 'chispa' : 'chispas'} · Le toca a ${turno}`;
  }
  const cajaStats = $('#stats-inicio');
  cajaStats.hidden = !(stats.noches > 0);
  if (stats.noches > 0) pintarStats(cajaStats, stats);
}

function abrirPreparar() {
  $('#nombre-0').value = perfil.nombres[0] || '';
  $('#nombre-1').value = perfil.nombres[1] || '';
  $('#avatar-0').value = perfil.avatares[0];
  $('#avatar-1').value = perfil.avatares[1];
  $('#palabra').value = perfil.palabra || 'Pausa';
  for (const radio of $$('input[name="nivel"]')) radio.checked = Number(radio.value) === (perfil.nivelMax || 2);
  $('#error-preparar').hidden = true;
  mostrar('preparar');
  $('#nombre-0').focus();
}

function construirNiveles() {
  const caja = $('#niveles');
  for (const n of NIVELES) {
    const etiqueta = document.createElement('label');
    etiqueta.className = 'nivel';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'nivel';
    input.value = String(n.n);
    input.className = 'sr-only';
    const visual = document.createElement('span');
    visual.className = 'nivel-caja';
    const fila = document.createElement('span');
    fila.className = 'nivel-top';
    const nombre = document.createElement('span');
    nombre.className = 'nivel-nombre';
    nombre.textContent = n.nombre;
    const llamas = document.createElement('span');
    llamas.className = 'nivel-llamas';
    llamas.setAttribute('aria-hidden', 'true');
    pintarLlamas(llamas, n.n);
    fila.append(nombre, llamas);
    const resumen = document.createElement('span');
    resumen.className = 'nivel-resumen';
    resumen.textContent = n.resumen;
    visual.append(fila, resumen);
    etiqueta.append(input, visual);
    caja.append(etiqueta);
  }
}

// ── Juego ────────────────────────────────────────────────────────────────
function mazoDeLaNoche() {
  // A distancia las cartas son otras: preguntas profundas, confesiones y
  // acciones que se cumplen por mensaje, audio o videollamada (sin contacto físico).
  return cartasActivas(modoRemoto ? CARTAS_REMOTAS : CARTAS, propias, soloPropias);
}

/** Placas de ambos jugadores (avatar, nombre y avance) con el turno resaltado en dorado. */
function pintarJugadores() {
  const caja = $('#jugadores');
  if (!caja || !partida) return;
  caja.replaceChildren();
  for (let j = 0; j < 2; j++) {
    const activo = partida.turno === j && partida.fase === 'turno';
    const placa = document.createElement('button');
    placa.type = 'button';
    placa.className = `jugador-placa${activo ? ' activa' : ''}`;
    placa.title = `Tocar para cambiar el avatar de ${partida.nombres[j]}`;
    placa.setAttribute('aria-label', `Cambiar avatar de ${partida.nombres[j]}`);
    placa.addEventListener('click', () => {
      if (!partida) return;
      const actuales = [avatarDe(0), avatarDe(1)];
      actuales[j] = actuales[j] === 'mujer' ? 'hombre' : 'mujer';
      partida = { ...partida, avatares: actuales };
      perfil.avatares = actuales.slice();
      guardarPerfil();
      guardar('partida', partida);
      renderJuego();
      anunciar(`${partida.nombres[j]} ahora juega con el avatar de ${actuales[j] === 'mujer' ? 'ella' : 'él'}.`);
    });

    const disco = document.createElement('span');
    disco.className = 'avatar-disc jugador-avatar';
    pintarAvatar(disco, avatarDe(j));
    disco.setAttribute('aria-hidden', 'true');

    const datos = document.createElement('div');
    datos.className = 'jugador-datos';
    const nombre = document.createElement('strong');
    nombre.className = 'jugador-nombre';
    nombre.textContent = partida.nombres[j];
    const posicion = document.createElement('small');
    posicion.className = 'jugador-pos';
    posicion.textContent = `Casilla ${partida.tokens[j]}`;
    const barra = document.createElement('div');
    barra.className = 'jugador-barra';
    barra.setAttribute('role', 'progressbar');
    barra.setAttribute('aria-label', `Avance de ${partida.nombres[j]}`);
    barra.setAttribute('aria-valuemin', '0');
    barra.setAttribute('aria-valuemax', String(META));
    barra.setAttribute('aria-valuenow', String(partida.tokens[j]));
    const relleno = document.createElement('div');
    relleno.className = 'jugador-relleno';
    relleno.style.width = `${Math.round((partida.tokens[j] / META) * 100)}%`;
    barra.append(relleno);
    datos.append(nombre, posicion, barra);
    placa.append(disco, datos);
    caja.append(placa);
  }
}

function renderJuego() {
  if (!partida) { mostrar('inicio'); return; }
  const turno = partida.turno;
  $('#titulo-turno').textContent = partida.nombres[turno];
  $('#turno-etiqueta').textContent = 'Le toca a';
  pintarAvatar($('#turno-avatar'), avatarDe(turno));

  const efectivo = nivelEfectivo(partida);
  const nivel = NIVELES[efectivo - 1];
  $('#turno-ayuda').textContent = efectivo < partida.nivelMax
    ? `Tirá el dado. Este tramo va hasta ${nivel.nombre}.`
    : 'Tirá el dado y avanzá por el tablero.';
  if (modoRemoto) {
    $('#turno-ayuda').textContent = esMiTurno()
      ? '¡Tu turno! Tirala cuando quieras.'
      : `Turno de ${partida.nombres[turno]} — está pensando…`;
  }
  pintarRemotoEstado();
  const btnChat = $('#btn-chat');
  if (btnChat) btnChat.hidden = !modoRemoto;

  $('#chispas-noche').textContent = String(partida.chispas);
  $('#nivel-actual').textContent = String(efectivo);
  $('#nivel-actual-txt').textContent = nivel.nombre;

  const dado = $('#dado');
  if (partida.dado) {
    dado.textContent = String(partida.dado);
    dado.classList.add('con-valor');
    dado.setAttribute('aria-label', `Dado: ${partida.dado}`);
  } else {
    dado.textContent = '?';
    dado.classList.remove('con-valor');
    dado.setAttribute('aria-label', 'Dado sin tirar');
  }

  $('#btn-dado').disabled = girando || partida.fase !== 'turno' || (modoRemoto && !esMiTurno());

  const avance = Math.max(partida.tokens[0], partida.tokens[1]) / META;
  const porcentaje = Math.round(avance * 100);
  $('#termometro-relleno').style.width = `${porcentaje}%`;
  $('#termometro-barra').setAttribute('aria-valuenow', String(porcentaje));
  $('#termometro-texto').textContent = `Tramo ${efectivo} de 3 · ${nivel.nombre} (hasta ${NIVELES[partida.nivelMax - 1].nombre})`;

  $('#fichas-resumen').textContent = `${partida.nombres[0]}: casilla ${partida.tokens[0]}. ${partida.nombres[1]}: casilla ${partida.tokens[1]}. Le toca a ${partida.nombres[turno]}.`;

  pintarJugadores();
  pintarTablero();
}

function pintarTablero() {
  const tablero = $('#tablero');
  tablero.replaceChildren();
  const fragmento = document.createDocumentFragment();
  TABLERO.forEach((tipo, i) => {
    const fila = Math.floor(i / 6) + 1;
    const columna = (Math.floor(i / 6) % 2 === 0) ? (i % 6) + 1 : 6 - (i % 6);
    const casilla = document.createElement('div');
    casilla.className = `casilla tipo-${tipo}`;
    casilla.style.gridRow = String(fila);
    casilla.style.gridColumn = String(columna);

    const numero = document.createElement('span');
    numero.className = 'casilla-num';
    numero.textContent = String(i);
    const etiqueta = document.createElement('span');
    etiqueta.className = 'casilla-nombre';
    etiqueta.textContent = tipo === 'inicio' ? 'Inicio' : tipo === 'final' ? 'Final' : (CATEGORIAS[tipo]?.nombre || '');
    casilla.append(numero, etiqueta, icono(tipo));

    const aqui = [];
    if (partida.tokens[0] === i) aqui.push(0);
    if (partida.tokens[1] === i) aqui.push(1);
    if (aqui.length) {
      const caja = document.createElement('div');
      caja.className = 'fichas';
      for (const jugador of aqui) {
        const ficha = document.createElement('span');
        const activa = partida.turno === jugador && partida.fase === 'turno' && i !== META;
        ficha.className = `ficha ficha-${jugador} avatar-${avatarDe(jugador)}${activa ? ' activa' : ''}`;
        ficha.append(avatar(avatarDe(jugador)));
        ficha.title = partida.nombres[jugador];
        caja.append(ficha);
      }
      casilla.append(caja);
    }

    const nombreCasilla = tipo === 'inicio' ? 'Inicio' : (CATEGORIAS[tipo]?.nombre || tipo);
    const quienes = aqui.map((j) => partida.nombres[j]).join(' y ');
    casilla.setAttribute('role', 'img');
    casilla.setAttribute('aria-label', `Casilla ${i}: ${nombreCasilla}${quienes ? `. Ficha de ${quienes}` : ''}`);
    fragmento.append(casilla);
  });
  tablero.append(fragmento);
}

/** Vuela la ficha del jugador casilla por casilla hasta su destino (con estela en el camino). */
async function viajarFicha(jugador, desde, hasta) {
  const caja = $('.tablero-caja');
  const tablero = $('#tablero');
  if (!caja || !tablero) return;
  const casillas = tablero.children;
  if (!casillas[desde]) return;

  const voladora = document.createElement('div');
  voladora.className = 'ficha-voladora';
  voladora.append(avatar(avatarDe(jugador)));
  caja.append(voladora);

  const base = caja.getBoundingClientRect();
  const tamAncho = casillas[desde].getBoundingClientRect().width;
  const tam = Math.max(26, Math.min(40, tamAncho * 0.66));
  voladora.style.width = `${tam}px`;
  voladora.style.height = `${tam}px`;

  const puntos = [];
  for (let i = desde; i <= hasta; i++) {
    const celda = casillas[i];
    if (!celda) continue;
    celda.classList.add('casilla-camino');
    const r = celda.getBoundingClientRect();
    const ultimo = i === hasta;
    puntos.push({
      x: r.left - base.left + r.width / 2,
      y: r.top - base.top + r.height * 0.64 - (ultimo ? 0 : 7),
    });
  }
  if (puntos.length < 2) {
    voladora.remove();
    for (const celda of casillas) celda.classList.remove('casilla-camino');
    return;
  }

  const p0 = puntos[0];
  voladora.style.transform = `translate(${p0.x - tam / 2}px, ${p0.y - tam / 2}px)`;
  const fotogramas = puntos.map((p, i) => ({
    transform: `translate(${p.x - tam / 2}px, ${p.y - tam / 2}px) scale(${i === puntos.length - 1 ? 1 : 1.14})`,
  }));
  const animacion = voladora.animate(fotogramas, {
    duration: 190 * (hasta - desde) + 160,
    easing: 'cubic-bezier(.45,.05,.35,1)',
    fill: 'forwards',
  });
  try {
    await animacion.finished;
  } catch {
    // animación cancelada (p. ej. elemento fuera del árbol): seguimos en destino
  }
  voladora.remove();
  for (const celda of casillas) celda.classList.remove('casilla-camino');
}

async function tirar() {
  if (!partida || partida.fase !== 'turno' || girando) return;
  // En remoto, el invitado no tira localmente: el anfitrión tira por él y difunde el estado.
  if (modoRemoto && !soyAnfitrion) {
    conexion?.enviar({ tipo: 'accion', accion: 'tirar' });
    anunciar('Tiraste el dado. Esperando que llegue tu carta…');
    return;
  }
  girando = true;
  const boton = $('#btn-dado');
  boton.disabled = true;
  const dado = $('#dado');
  const valor = tirarDado();
  const reducido = prefiereReducido();

  if (!reducido) {
    dado.classList.add('girando');
    for (let i = 0; i < 9; i++) {
      dado.textContent = String(1 + Math.floor(Math.random() * 6));
      await esperar(55 + i * 10);
    }
    dado.classList.remove('girando');
  }
  dado.textContent = String(valor);
  dado.classList.add('con-valor');
  dado.setAttribute('aria-label', `Dado: ${valor}`);
  sonido.dado();
  if (!reducido) await esperar(380);

  // Si mientras giraba se abrió una pausa o el jugador salió a otra pantalla, esperamos.
  if (!partida || partida.fase !== 'turno' || pantallaActual !== 'juego' || $('#dlg-pausa').open) {
    girando = false;
    if (partida) renderJuego();
    // La tirada se resuelve igual: el estado queda pendiente de aplicarse cuando vuelva.
    await esperar(0);
    if (!partida || partida.fase !== 'turno') return;
  }

  const nueva = aplicarTirada(partida, valor, mazoDeLaNoche());
  girando = false;
  if (!nueva) { renderJuego(); return; }
  // La ficha viaja casilla por casilla antes de posarse en el destino (con movimiento reducido, no).
  const jugador = partida.turno;
  const desde = partida.tokens[jugador];
  const hasta = nueva.tokens[jugador];
  partida = { ...nueva, tokens: partida.tokens.slice() };
  guardar('partida', partida);
  renderJuego();
  if (!reducido && hasta > desde) await viajarFicha(jugador, desde, hasta);
  partida = nueva;
  guardar('partida', partida);
  renderJuego();
  difundirEstado();
  if (modoRemoto) {
    enviarMensajeSistema(partida.cartaActual
      ? `Tirada de ${partida.nombres[jugador]}: salió ${valor} y cayó en la casilla ${hasta}. Consigna: ${partida.cartaActual.texto}`
      : `Tirada de ${partida.nombres[jugador]}: salió ${valor} y avanzó a la casilla ${hasta}.`);
  }
  if (partida.cartaActual) {
    if (!reducido) await esperar(140);
    cartaPendiente = true;
    abrirCarta();
  } else {
    anunciar(partida.mensaje || 'Pasamos el turno.');
    renderJuego();
  }
}

function setBotonReloj(texto) {
  const boton = $('#btn-reloj');
  boton.replaceChildren(icono('reloj'), document.createTextNode(` ${texto}`));
}

function pintarReloj() {
  const segundos = Math.max(0, Math.ceil(relojRestante));
  const mm = String(Math.floor(segundos / 60)).padStart(2, '0');
  const ss = String(segundos % 60).padStart(2, '0');
  $('#reloj-num').textContent = `${mm}:${ss}`;
}

function detenerReloj() {
  clearInterval(relojIntervalo);
  relojIntervalo = 0;
  relojCorriendo = false;
}

function resetReloj() {
  detenerReloj();
  relojTotal = 0;
  relojRestante = 0;
  relojFin = 0;
  $('#carta-reloj').hidden = true;
  const boton = $('#btn-reloj');
  boton.disabled = false;
  setBotonReloj('Iniciar tiempo');
}

function alternarReloj() {
  const boton = $('#btn-reloj');
  if (relojCorriendo) {
    detenerReloj();
    setBotonReloj('Seguir tiempo');
    return;
  }
  if (relojRestante <= 0) relojRestante = relojTotal;
  if (relojRestante <= 0) return;
  relojCorriendo = true;
  boton.disabled = false;
  setBotonReloj('Pausar tiempo');
  relojFin = performance.now() + relojRestante * 1000;
  clearInterval(relojIntervalo);
  relojIntervalo = setInterval(() => {
    relojRestante = Math.max(0, (relojFin - performance.now()) / 1000);
    pintarReloj();
    if (relojRestante <= 0) {
      detenerReloj();
      $('#reloj-num').textContent = '¡Tiempo!';
      setBotonReloj('Listo');
      boton.disabled = true;
      sonido.tiempo();
    }
  }, 200);
}

function llenarCarta() {
  const c = partida.cartaActual;
  const dialogo = $('#dlg-carta');
  const tipo = CATEGORIAS[c.tipo] ? c.tipo : 'sorpresa';
  dialogo.dataset.tipo = tipo;
  dialogo.style.setProperty('--cat', `var(--cat-${tipo})`);

  $('#carta-tipo-icono').replaceChildren(icono(tipo));
  $('#carta-tipo-nombre').textContent = CATEGORIAS[tipo].nombre;
  $('#carta-propia').hidden = !c.propia;

  const llamas = $('#carta-nivel');
  pintarLlamas(llamas, c.nivel);
  llamas.setAttribute('aria-label', `Intensidad ${c.nivel} de 3: ${NIVELES[c.nivel - 1].nombre}`);

  const quien = partida.nombres[partida.turno];
  pintarAvatar($('#carta-avatar'), avatarDe(partida.turno));
  $('#btn-carta-chat').hidden = !modoRemoto;
  if (partida.fase === 'final') {
    $('#carta-turno-txt').textContent = `Cierre de la noche · la carta final la lee ${quien}`;
  } else if (c.tipo === 'encuentro') {
    $('#carta-turno-txt').textContent = `Encuentro de ${partida.nombres[0]} y ${partida.nombres[1]}`;
  } else {
    $('#carta-turno-txt').textContent = `Le toca a ${quien}`;
  }

  $('#carta-texto').textContent = c.texto;

  const ganancia = c.nivel + (c.bono || 0);
  const chispas = ganancia === 1 ? 'chispa' : 'chispas';
  $('#btn-hecho').textContent = partida.fase === 'final'
    ? `Hecho y cerramos · +${ganancia} ${chispas}`
    : `Hecho · +${ganancia} ${chispas}`;
  $('#btn-paso').textContent = partida.fase === 'final' ? 'Paso y cerramos' : 'Paso';
  $('#carta-pista').textContent = partida.fase === 'final'
    ? (modoRemoto
      ? 'Cuando terminen de compartirlo, toquen «Hecho» para cerrar la noche a distancia.'
      : 'Cuando terminen, toquen «Hecho» para cerrar la noche. Si prefieren cerrar ya, «Paso y cerramos».')
    : (modoRemoto
      ? 'A distancia no se toca: se cuenta, se manda o se imagina en voz alta — y todo eso va calentando para cuando se vean. Cuando esté compartida, «Hecho» suma chispas.'
      : 'Cuando terminen, toquen «Hecho» y suman chispas. Si algo no les copa, «Paso» y sigue el otro turno.');

  const reloj = $('#carta-reloj');
  if (c.segundos) {
    reloj.hidden = false;
    relojTotal = c.segundos;
    relojRestante = c.segundos;
    const boton = $('#btn-reloj');
    boton.disabled = false;
    setBotonReloj('Iniciar tiempo');
    pintarReloj();
  } else {
    reloj.hidden = true;
  }
}

function abrirCarta() {
  if (!partida || !partida.cartaActual) return;
  const ocupado = pantallaActual !== 'juego' || $('#dlg-pausa').open || $('#dlg-edad').open || $('#dlg-confirmar').open;
  if (ocupado) { cartaPendiente = true; return; }
  if ($('#dlg-carta').open) return;
  cartaPendiente = false;
  llenarCarta();
  $('#dlg-carta').showModal();
  $('#btn-hecho').focus();
  sonido.carta();
}

// ── Modo a distancia ─────────────────────────────────────────────────────
// El anfitrión corre las reglas y difunde el estado; el invitado envía acciones
// (tirar, resolver, terminar) y aplica los estados que recibe.

function esMiTurno() {
  if (!partida) return false;
  return !modoRemoto || partida.turno === (soyAnfitrion ? 0 : 1);
}

function difundirEstado() {
  if (modoRemoto && soyAnfitrion && partida) {
    conexion?.enviar({ tipo: 'estado', partida });
  }
}

function cortarRemoto() {
  try { conexion?.cerrar(); } catch { /* ya estaba cerrada */ }
  conexion = null;
  modoRemoto = false;
  soyAnfitrion = false;
  codigoRemoto = '';
  configAnfitrion = null;
  const btnChat = $('#btn-chat');
  if (btnChat) btnChat.hidden = true;
}

function pintarRemotoEstado() {
  const etiqueta = $('#remoto-estado');
  if (!etiqueta) return;
  etiqueta.hidden = !modoRemoto;
  if (!modoRemoto) return;
  etiqueta.textContent = conexion?.abierta
    ? `A distancia · sala ${codigoRemoto}`
    : 'A distancia · conexión cortada';
}

/** Aplica una acción del invitado (o propia, si soy el anfitrión) y difunde el estado. */
function aplicarAccionEntrante(mensaje) {
  if (!partida || !mensaje) return;
  if (mensaje.accion === 'tirar') {
    if (partida.fase !== 'turno') return;
    const valor = tirarDado();
    const quienTira = partida.nombres[partida.turno];
    const nueva = aplicarTirada(partida, valor, mazoDeLaNoche());
    if (!nueva) return;
    partida = nueva;
    guardar('partida', partida);
    if (pantallaActual === 'juego') renderJuego();
    difundirEstado();
    enviarMensajeSistema(partida.cartaActual
      ? `Tirada de ${quienTira}: salió ${valor} y cayó en la casilla ${partida.tokens[partida.turno]}. Consigna: ${partida.cartaActual.texto}`
      : `Tirada de ${quienTira}: salió ${valor} y avanzó a la casilla ${partida.tokens[partida.turno]}.`);
    if (partida.cartaActual) abrirCarta();
  } else if (mensaje.accion === 'resolver') {
    if (partida.fase !== 'carta' && partida.fase !== 'final') return;
    const antes = partida.chispas;
    const quienResuelve = partida.nombres[partida.turno];
    const resuelta = resolverCarta(partida, Boolean(mensaje.hecho));
    if (!resuelta) return;
    partida = resuelta;
    // Si este teléfono tenía la carta abierta por el estado remoto, cerrarla sin resolverla de nuevo.
    if ($('#dlg-carta').open) {
      ignorarCierreCarta = true;
      $('#dlg-carta').close('remoto');
    }
    if (partida.fase === 'terminada') {
      difundirEstado();
      enviarMensajeSistema(mensaje.hecho
        ? `${quienResuelve} cumplió la consigna y sumó ${partida.chispas - antes} chispas. Noche cerrada.`
        : `${quienResuelve} pasó la consigna. Noche cerrada.`);
      if (partida.chispas > antes) estallido();
      finalizarNoche(Boolean(partida.finalizada));
      return;
    }
    guardar('partida', partida);
    if (pantallaActual === 'juego') renderJuego();
    difundirEstado();
    enviarMensajeSistema(mensaje.hecho
      ? `${quienResuelve} cumplió la consigna y sumó ${partida.chispas - antes} chispas.`
      : `${quienResuelve} pasó la consigna.`);
    if (partida.chispas > antes) {
      sonido.chispa();
      estallido();
    }
  } else if (mensaje.accion === 'terminar') {
    if ($('#dlg-carta').open) {
      ignorarCierreCarta = true;
      $('#dlg-carta').close('pausa');
    }
    partida = terminarNoche(partida);
    difundirEstado();
    finalizarNoche(false);
  }
}

/** Recibe el estado completo del anfitrión (invitado) y lo aplica en pantalla. */
function aplicarEstadoRemoto(nueva) {
  if (!nueva || typeof nueva !== 'object') return;
  const anterior = partida;
  partida = nueva;
  if (nueva.fase === 'terminada') {
    if ($('#dlg-carta').open) {
      ignorarCierreCarta = true;
      $('#dlg-carta').close('remoto');
    }
    finalizarNoche(Boolean(nueva.finalizada));
    if ($('#dlg-pausa').open) {
      ignorarCierrePausa = true;
      $('#dlg-pausa').close('remoto');
    }
    return;
  }
  // Si el anfitrión ya resolvió la carta, este teléfono todavía puede tenerla abierta: cerrarla.
  if (nueva.fase === 'turno' && $('#dlg-carta').open) {
    ignorarCierreCarta = true;
    $('#dlg-carta').close('remoto');
  }
  guardar('partida', partida);
  if (pantallaActual !== 'juego') mostrar('juego');
  else renderJuego();
  if (anterior && nueva.chispas > anterior.chispas) {
    sonido.chispa();
    estallido();
  }
  if ((nueva.fase === 'carta' || nueva.fase === 'final') && nueva.cartaActual) {
    if ($('#dlg-carta').open) llenarCarta();
    else abrirCarta();
  }
}

/** Arma la partida cuando el invitado se presenta (anfitrión). */
function iniciarPartidaRemota(mensajeInvitado) {
  if (!configAnfitrion) return;
  const nombreInvitado = String(mensajeInvitado.nombre || '').replace(/\s+/g, ' ').trim().slice(0, 24) || 'Invitado';
  const avatarInvitado = normalizarAvatar(mensajeInvitado.avatar, 1);
  perfil.nombres = [configAnfitrion.nombre, nombreInvitado];
  perfil.avatares = [configAnfitrion.avatar, avatarInvitado];
  perfil.nivelMax = configAnfitrion.nivelMax;
  perfil.palabra = configAnfitrion.palabra;
  guardarPerfil();
  configAnfitrion = null;
  partida = crearPartida({
    nombres: perfil.nombres, nivelMax: perfil.nivelMax, palabra: perfil.palabra, avatares: perfil.avatares,
  });
  guardar('partida', partida);
  resultadoFinal = null;
  mostrar('juego');
  difundirEstado();
  anunciar(`Se conectó ${nombreInvitado}. ¡Empieza ${partida.nombres[partida.turno]}!`);
}

function alRecibirRemoto(mensaje) {
  if (!mensaje || typeof mensaje !== 'object') return;
  if (mensaje.tipo === 'sistema') {
    if (mensaje.evento === 'par-entró') anunciar('Tu pareja se conectó a la sala.');
    if (mensaje.evento === 'par-salió') {
      anunciar('Tu pareja se desconectó.');
      pintarRemotoEstado();
    }
    return;
  }
  if (mensaje.tipo === 'pausa') {
    abrirPausa(true);
    return;
  }
  if (mensaje.tipo === 'chat') {
    agregarChat(mensaje, false);
    return;
  }
  if (mensaje.tipo === 'pausa-cierre') {
    if ($('#dlg-pausa').open) {
      ignorarCierrePausa = true;
      $('#dlg-pausa').close('seguir');
    }
    return;
  }
  if (soyAnfitrion) {
    if (mensaje.tipo === 'hola') iniciarPartidaRemota(mensaje);
    else if (mensaje.tipo === 'accion') aplicarAccionEntrante(mensaje);
  } else if (mensaje.tipo === 'estado') {
    aplicarEstadoRemoto(mensaje.partida);
  }
}

function errorRemoto(texto) {
  const caja = $('#error-remoto');
  caja.hidden = !texto;
  caja.textContent = texto || '';
}

function abrirRemoto() {
  $('#remi-nombre').value = perfil.nombres[0] || '';
  $('#remi-avatar').value = perfil.avatares[0];
  $('#remi-nivel').value = String(perfil.nivelMax || 2);
  $('#remi-palabra').value = perfil.palabra || 'Pausa';
  $('#remu-nombre').value = perfil.nombres[1] || '';
  $('#remu-avatar').value = perfil.avatares[1];
  $('#remu-codigo').value = '';
  $('#rem-sala-espera').hidden = true;
  $('#btn-cancelar-sala').hidden = true;
  errorRemoto(null);
  mostrar('remoto');
}

function conectarACodigo(codigo, esAnfitrion) {
  modoRemoto = true;
  soyAnfitrion = esAnfitrion;
  codigoRemoto = codigo;
  if (chatDatos.codigo && chatDatos.codigo !== codigo) {
    chatMensajes = [];
    chatSinLeer = 0;
    actualizarBadgeChat();
  }
  chatDatos.codigo = codigo;
  guardarChat();
  conexion = crearConexion(codigo, {
    alRecibir: alRecibirRemoto,
    alCambiarEstado: (estado) => {
      if (estado === 'abierta') {
        $('#btn-cancelar-sala').hidden = false;
        if (esAnfitrion) {
          $('#rem-espera-texto').textContent = 'Sala creada. Esperando a que se conecte…';
        } else {
          $('#rem-unirse-texto').textContent = 'Conectado. Esperando que el anfitrión empiece…';
          conexion?.enviar({ tipo: 'hola', nombre: nombreInvitadoPropio, avatar: avatarInvitadoPropio });
        }
      }
      if (estado === 'cerrada' && modoRemoto) {
        anunciar('Se cortó la conexión con la sala.');
      }
      pintarRemotoEstado();
    },
  });
}

// ── Chat de la sala (sólo a distancia) ───────────────────────────────────
// Los mensajes viajan por el mismo WebSocket de la sala; los avisos del sistema
// (tirada, consigna, Hecho/Paso) los genera el anfitrión para seguir el hilo.

function miIndiceRemoto() {
  return soyAnfitrion ? 0 : 1;
}

function guardarChat() {
  guardar('chat', { codigo: codigoRemoto, mensajes: chatMensajes.slice(-120) });
}

function actualizarBadgeChat() {
  const insignia = $('#chat-badge');
  if (!insignia) return;
  insignia.hidden = chatSinLeer === 0;
  insignia.textContent = chatSinLeer > 9 ? '9+' : String(chatSinLeer);
  $('#btn-chat')?.setAttribute(
    'aria-label',
    chatSinLeer > 0 ? `Abrir el chat de la noche, ${chatSinLeer} sin leer` : 'Abrir el chat de la noche',
  );
}

function pintarChat() {
  const lista = $('#chat-lista');
  if (!lista) return;
  lista.replaceChildren();
  if (!chatMensajes.length) {
    constpVacio();
    return;
  }
  for (const m of chatMensajes) {
    const burbuja = document.createElement('div');
    burbuja.className = m.sistema ? 'chat-msg sistema' : (m.propia ? 'chat-msg propia' : 'chat-msg otra');
    if (!m.sistema) {
      const cabecera = document.createElement('div');
      cabecera.className = 'chat-msg-cab';
      const disco = document.createElement('span');
      disco.className = `avatar-disc avatar-mini avatar-${m.avatar === 'hombre' ? 'hombre' : 'mujer'}`;
      disco.append(avatar(m.avatar));
      disco.setAttribute('aria-hidden', 'true');
      const nombre = document.createElement('strong');
      nombre.textContent = m.de || '';
      const hora = document.createElement('small');
      hora.textContent = new Date(m.ts || Date.now()).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
      cabecera.append(disco, nombre, hora);
      burbuja.append(cabecera);
    }
    const texto = document.createElement('p');
    texto.className = 'chat-texto';
    texto.textContent = m.texto;
    burbuja.append(texto);
    lista.append(burbuja);
  }
  lista.scrollTop = lista.scrollHeight;

  function constpVacio() {
    const vacio = document.createElement('p');
    vacio.className = 'chat-vacio';
    vacio.textContent = 'Todavía no hay mensajes. La primera respuesta a la consigna va acá.';
    lista.append(vacio);
  }
}

function agregarChat(mensaje, propia) {
  const m = {
    de: String(mensaje.de || '').slice(0, 24),
    avatar: mensaje.avatar === 'hombre' ? 'hombre' : 'mujer',
    texto: String(mensaje.texto || '').replace(/\s+/g, ' ').trim().slice(0, 300),
    sistema: Boolean(mensaje.sistema),
    ts: Number(mensaje.ts) || Date.now(),
    propia: Boolean(propia),
  };
  if (!m.texto) return;
  chatMensajes.push(m);
  if (chatMensajes.length > 120) chatMensajes = chatMensajes.slice(-120);
  guardarChat();
  if ($('#dlg-chat')?.open) pintarChat();
  else if (!m.propia) {
    chatSinLeer += 1;
    actualizarBadgeChat();
  }
}

/** Mensaje del sistema que sólo difunde el anfitrión (tiradas y resoluciones). */
function enviarMensajeSistema(texto) {
  const m = { de: 'La noche', sistema: true, texto, ts: Date.now() };
  agregarChat(m, true);
  conexion?.enviar({ tipo: 'chat', de: m.de, sistema: true, texto: m.texto, ts: m.ts });
}

function enviarChatPropio(texto) {
  const idx = miIndiceRemoto();
  const m = {
    de: partida?.nombres?.[idx] || nombreInvitadoPropio || 'Vos',
    avatar: avatarDe(idx),
    texto,
    ts: Date.now(),
  };
  agregarChat(m, true);
  conexion?.enviar({ tipo: 'chat', de: m.de, avatar: m.avatar, texto: m.texto, ts: m.ts });
}

function abrirChat() {
  pintarChat();
  chatSinLeer = 0;
  actualizarBadgeChat();
  const dialogo = $('#dlg-chat');
  if (dialogo && !dialogo.open) dialogo.showModal();
  requestAnimationFrame(() => {
    $('#chat-input')?.focus();
    const lista = $('#chat-lista');
    if (lista) lista.scrollTop = lista.scrollHeight;
  });
}

function finalizarNoche(finalizada) {
  if (!partida) return;
  const { chispas } = partida;
  resultadoFinal = { chispas, finalizada, nombres: partida.nombres.slice(), avatares: [avatarDe(0), avatarDe(1)] };
  stats = cerrarNoche(stats, partida);
  guardar('stats', stats);
  borrar('partida');
  partida = null;
  girando = false;
  cartaPendiente = false;
  detenerReloj();
  cortarRemoto();
  sonido.final();
  mostrar('final');
  anunciar(finalizada
    ? `Llegaron al final. Esta noche juntaron ${chispas} ${chispas === 1 ? 'chispa' : 'chispas'}.`
    : `Noche cerrada con ${chispas} ${chispas === 1 ? 'chispa' : 'chispas'}.`);
}

function renderFinal() {
  const r = resultadoFinal;
  if (!r) { mostrar('inicio'); return; }
  const d = Boolean(ajustes.discreto);
  $('#final-etiqueta').textContent = r.finalizada ? 'Llegaron al final' : 'Fin de la noche';
  $('#final-titulo-a').textContent = d ? 'Noche' : (r.finalizada ? 'La noche' : 'Hasta la próxima');
  const tb = $('#final-titulo-b');
  tb.hidden = d || !r.finalizada;
  tb.textContent = 'es de ustedes';
  $('#final-texto').textContent = d
    ? (r.finalizada ? 'La partida terminó. La noche sigue cuando ustedes quieran.' : 'La partida se cortó cuando quisieron.')
    : (r.finalizada
      ? `${r.nombres[0]} y ${r.nombres[1]} llegaron al final del tablero, con la carta de cierre cumplida. La noche queda para ustedes: el resto lo escriben ustedes.`
      : `La noche se cortó cuando quisieron. Lo jugado queda como recuerdo y la próxima empieza de cero.`);
  const cajaAvatares = $('#final-avatares');
  cajaAvatares.replaceChildren();
  (r.avatares || ['hombre', 'mujer']).forEach((genero, i) => {
    const disco = document.createElement('span');
    disco.className = `avatar-disc avatar-${genero}`;
    disco.append(avatar(genero));
    disco.title = r.nombres[i] || '';
    cajaAvatares.append(disco);
  });
  $('#final-chispas').textContent = String(r.chispas);
  $('#final-chispas-txt').textContent = r.chispas === 1 ? 'chispa esta noche' : 'chispas esta noche';
  pintarStats($('#final-stats'), stats);
}

// ── Pausa y seguridad ────────────────────────────────────────────────────
function abrirPausa(origenRemoto = false) {
  if (!partida || $('#dlg-pausa').open || $('#dlg-edad').open) return;
  $('#pausa-palabra').textContent = `«${partida.palabra}»`;
  sonido.pausa();
  $('#dlg-pausa').showModal();
  $('#dlg-pausa').querySelector('[value="seguir"]').focus();
  if (modoRemoto && origenRemoto !== true) conexion?.enviar({ tipo: 'pausa' });
}

function terminarPorPausa() {
  if (!partida) return;
  if ($('#dlg-carta').open) {
    ignorarCierreCarta = true;
    $('#dlg-carta').close('pausa');
  }
  partida = terminarNoche(partida);
  finalizarNoche(false);
}

// ── Diálogo de confirmación ──────────────────────────────────────────────
function confirmar({ titulo, texto, si = 'Sí', no = 'Cancelar' }) {
  return new Promise((resolver) => {
    const dialogo = $('#dlg-confirmar');
    $('#confirmar-titulo').textContent = titulo;
    $('#confirmar-texto').textContent = texto;
    const botonNo = dialogo.querySelector('[value="no"]');
    const botonSi = dialogo.querySelector('[value="si"]');
    botonNo.textContent = no;
    botonSi.textContent = si;
    const alCerrar = () => {
      dialogo.removeEventListener('close', alCerrar);
      const valor = dialogo.returnValue;
      dialogo.returnValue = '';
      resolver(valor === 'si');
    };
    dialogo.addEventListener('close', alCerrar);
    dialogo.showModal();
    botonNo.focus();
  });
}

// ── Nuestras cartas ──────────────────────────────────────────────────────
function actualizarAyudaTipo() {
  const tipo = $('#propia-tipo').value;
  $('#propia-tipo-ayuda').textContent = CATEGORIAS[tipo]?.descripcion || '';
}

function actualizarContador() {
  $('#propia-contador').textContent = String($('#propia-texto').value.length);
}

function construirSelectsPropias() {
  const selTipo = $('#propia-tipo');
  for (const tipo of ['verdad', 'reto', 'beso', 'caricia', 'charla', 'sorpresa', 'encuentro', 'final']) {
    selTipo.append(new Option(CATEGORIAS[tipo].nombre, tipo));
  }
  const selNivel = $('#propia-nivel');
  for (const n of NIVELES) selNivel.append(new Option(`${n.n} · ${n.nombre}`, String(n.n)));
  selTipo.value = 'reto';
  selNivel.value = String(perfil.nivelMax || 2);
  actualizarAyudaTipo();
}

function renderMazos() {
  actualizarContador();
  pintarPropias();
}

function pintarPropias() {
  const lista = $('#lista-propias');
  lista.replaceChildren();
  $('#propias-cantidad').textContent = String(propias.length);
  $('#propias-vacio').hidden = propias.length > 0;
  for (const c of [...propias].reverse()) {
    const item = document.createElement('li');
    item.className = 'propia';
    const cabecera = document.createElement('div');
    cabecera.className = 'propia-cab';

    const badge = document.createElement('span');
    badge.className = `badge tipo-${c.tipo}`;
    badge.append(icono(c.tipo), document.createTextNode(CATEGORIAS[c.tipo].nombre));

    const nivel = document.createElement('span');
    nivel.className = 'propia-nivel';
    nivel.setAttribute('aria-label', `Intensidad ${c.nivel} de 3: ${NIVELES[c.nivel - 1].nombre}`);
    pintarLlamas(nivel, c.nivel);

    const borrar = document.createElement('button');
    borrar.type = 'button';
    borrar.className = 'btn-icono btn-borrar';
    borrar.setAttribute('aria-label', `Borrar carta: ${c.texto}`);
    borrar.title = 'Borrar carta';
    borrar.append(icono('basura'));
    borrar.addEventListener('click', async () => {
      const seguro = await confirmar({ titulo: '¿Borrar esta carta?', texto: c.texto, si: 'Borrar', no: 'Dejarla' });
      if (!seguro) return;
      propias = propias.filter((p) => p.id !== c.id);
      guardar('propias', propias);
      pintarPropias();
      anunciar('Carta borrada.');
    });

    cabecera.append(badge, nivel, borrar);
    const texto = document.createElement('p');
    texto.className = 'propia-texto';
    texto.textContent = c.texto;
    item.append(cabecera, texto);
    lista.append(item);
  }
}

// ── Opciones ─────────────────────────────────────────────────────────────
function renderOpciones() {
  $('#opt-discreto').checked = Boolean(ajustes.discreto);
  $('#opt-sonido').checked = Boolean(ajustes.sonido);
  $('#opt-solo-propias').checked = soloPropias;
  $('#opt-nivel').value = String(perfil.nivelMax);
  $('#opt-nivel-nota').textContent = partida && pantallaActual !== 'juego'
    ? 'Se aplica desde el próximo turno de esta noche.'
    : 'Se usa como valor inicial al preparar la noche.';
}

// ── Tablero: leyenda ─────────────────────────────────────────────────────
function construirLeyenda() {
  const lista = $('#leyenda-lista');
  const orden = ['verdad', 'reto', 'beso', 'caricia', 'charla', 'sorpresa', 'encuentro', 'final'];
  for (const tipo of orden) {
    const item = document.createElement('li');
    item.className = `tipo-${tipo}`;
    item.append(icono(tipo));
    const texto = document.createElement('span');
    const fuerte = document.createElement('strong');
    fuerte.textContent = CATEGORIAS[tipo].nombre;
    texto.append(fuerte, document.createTextNode(` — ${CATEGORIAS[tipo].descripcion}`));
    item.append(texto);
    lista.append(item);
  }
}

// ── Eventos ──────────────────────────────────────────────────────────────
function conectarEventos() {
  // Cabecera
  $('#marca').addEventListener('click', () => {
    if (pantallaActual === 'juego' && partida) { abrirPausa(); return; }
    if (pantallaActual === 'salida') { location.reload(); return; }
    if (pantallaActual !== 'inicio') { mostrar('inicio'); return; }
    window.scrollTo({ top: 0, behavior: prefiereReducido() ? 'auto' : 'smooth' });
  });
  $('#btn-opciones').addEventListener('click', () => {
    if ($('#dlg-edad').open) return;
    mostrar('opciones');
  });
  $('#btn-pausa').addEventListener('click', abrirPausa);

  // Inicio
  $('#btn-empezar').addEventListener('click', async () => {
    if (partida && esPartidaValida(partida)) {
      const seguro = await confirmar({
        titulo: '¿Empezar una noche nueva?',
        texto: `La partida de ${partida.nombres[0]} y ${partida.nombres[1]} que tienen a medias se pierde.`,
        si: 'Sí, empezar', no: 'Seguir con la actual',
      });
      if (!seguro) return;
      borrar('partida');
      partida = null;
    }
    abrirPreparar();
  });
  $('#btn-continuar').addEventListener('click', () => {
    if (!partida) { mostrar('inicio'); return; }
    mostrar('juego');
    if (partida.fase !== 'turno' && partida.cartaActual) abrirCarta();
  });
  $('#btn-mazos').addEventListener('click', () => mostrar('mazos'));
  $('#btn-remoto').addEventListener('click', abrirRemoto);

  // A distancia: crear sala (anfitrión) y unirse con código (invitado)
  $('#btn-crear-sala').addEventListener('click', () => {
    configAnfitrion = {
      nombre: $('#remi-nombre').value.replace(/\s+/g, ' ').trim().slice(0, 24) || 'Anfitrión',
      avatar: normalizarAvatar($('#remi-avatar').value, 0),
      nivelMax: [1, 2, 3].includes(Number($('#remi-nivel').value)) ? Number($('#remi-nivel').value) : 2,
      palabra: $('#remi-palabra').value.trim() || 'Pausa',
    };
    errorRemoto(null);
    $('#rem-sala-espera').hidden = false;
    $('#rem-espera-texto').textContent = 'Conectando con el servidor…';
    conectarACodigo(generarCodigo(), true);
    $('#rem-codigo-grande').textContent = codigoRemoto;
  });
  $('#btn-unirse').addEventListener('click', () => {
    const codigo = $('#remu-codigo').value.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(codigo)) {
      errorRemoto('Escribí un código de 6 caracteres, como el que te compartió tu pareja.');
      $('#remu-codigo').focus();
      return;
    }
    errorRemoto(null);
    nombreInvitadoPropio = $('#remu-nombre').value.replace(/\s+/g, ' ').trim().slice(0, 24) || 'Invitado';
    avatarInvitadoPropio = normalizarAvatar($('#remu-avatar').value, 1);
    perfil.nombres[1] = nombreInvitadoPropio;
    perfil.avatares[1] = avatarInvitadoPropio;
    guardarPerfil();
    $('#rem-unirse-texto').textContent = 'Conectando con la sala…';
    conectarACodigo(codigo, false);
  });
  $('#btn-cancelar-sala').addEventListener('click', () => {
    cortarRemoto();
    $('#rem-sala-espera').hidden = true;
    $('#btn-cancelar-sala').hidden = true;
    $('#rem-espera-texto').textContent = 'Esperando a que se conecte…';
    $('#rem-unirse-texto').textContent = 'Escribí el código que te compartió tu pareja y entrá.';
    pintarRemotoEstado();
    anunciar('Sala cancelada.');
  });

  // Chat de la sala: botón flotante, acceso desde la carta y envío de mensajes
  $('#btn-chat').addEventListener('click', abrirChat);
  $('#btn-carta-chat').addEventListener('click', abrirChat);
  $('#form-chat').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const entrada = $('#chat-input');
    const texto = entrada.value.trim();
    if (!texto) return;
    enviarChatPropio(texto);
    entrada.value = '';
    entrada.focus();
  });
  $('#btn-como').addEventListener('click', () => {
    const d = $('#dlg-como');
    if (!d.open) { d.showModal(); d.querySelector('[autofocus]')?.focus(); }
  });

  // Preparar
  $('#form-preparar').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const n0 = $('#nombre-0').value.trim();
    const n1 = $('#nombre-1').value.trim();
    const error = $('#error-preparar');
    if (!n0 || !n1) {
      error.hidden = false;
      error.textContent = 'Escriban un nombre para cada uno (o un apodo).';
      (!n0 ? $('#nombre-0') : $('#nombre-1')).focus();
      return;
    }
    if (n0.toLocaleLowerCase('es') === n1.toLocaleLowerCase('es')) {
      error.hidden = false;
      error.textContent = 'Cada uno necesita su propio nombre o apodo, así sabemos a quién le toca.';
      $('#nombre-1').focus();
      return;
    }
    error.hidden = true;
    const elegido = $('input[name="nivel"]:checked');
    const nivel = elegido ? Number(elegido.value) : 2;
    const palabra = $('#palabra').value.trim() || 'Pausa';
    perfil.nombres = [n0, n1];
    perfil.nivelMax = [1, 2, 3].includes(nivel) ? nivel : 2;
    perfil.palabra = palabra;
    perfil.avatares = [normalizarAvatar($('#avatar-0').value, 0), normalizarAvatar($('#avatar-1').value, 1)];
    guardarPerfil();
    partida = crearPartida({ nombres: [n0, n1], nivelMax: perfil.nivelMax, palabra, avatares: perfil.avatares });
    guardar('partida', partida);
    resultadoFinal = null;
    mostrar('juego');
    anunciar(`Empieza ${partida.nombres[partida.turno]}.`);
  });

  // Juego
  $('#btn-dado').addEventListener('click', tirar);

  // Final
  $('#btn-otra').addEventListener('click', abrirPreparar);
  $('#btn-inicio').addEventListener('click', () => mostrar('inicio'));

  // Volver desde pantallas secundarias
  for (const boton of $$('[data-volver]')) {
    boton.addEventListener('click', () => {
      if (boton.dataset.volver === 'inicio') mostrar('inicio');
      else volverAlOrigen();
    });
  }

  // Nuestras cartas
  $('#propia-tipo').addEventListener('change', actualizarAyudaTipo);
  $('#propia-texto').addEventListener('input', actualizarContador);
  $('#form-propia').addEventListener('submit', (evento) => {
    evento.preventDefault();
    const campo = $('#propia-texto');
    const error = $('#error-propia');
    if (propias.length >= 300) {
      error.hidden = false;
      error.textContent = 'Ya tienen 300 cartas propias. Borren alguna para agregar más.';
      return;
    }
    const nueva = normalizarPropia({ tipo: $('#propia-tipo').value, nivel: Number($('#propia-nivel').value), texto: campo.value });
    if (!nueva) {
      error.hidden = false;
      error.textContent = 'Escriban el texto de la carta antes de agregarla.';
      campo.focus();
      return;
    }
    error.hidden = true;
    propias.push(nueva);
    guardar('propias', propias);
    campo.value = '';
    actualizarContador();
    pintarPropias();
    anunciar('Carta agregada. Se mezcla en la próxima tirada.');
    campo.focus();
  });

  // Opciones
  $('#opt-discreto').addEventListener('change', (evento) => {
    ajustes.discreto = evento.target.checked;
    guardarAjustes();
    aplicarDiscreto();
    if (pantallaActual === 'final') renderFinal();
    anunciar(ajustes.discreto ? 'Modo discreto activado.' : 'Modo discreto desactivado.');
  });
  $('#opt-sonido').addEventListener('change', (evento) => {
    ajustes.sonido = evento.target.checked;
    guardarAjustes();
    if (ajustes.sonido) sonido.chispa();
    anunciar(ajustes.sonido ? 'Sonidos activados.' : 'Sonidos desactivados.');
  });
  $('#opt-solo-propias').addEventListener('change', (evento) => {
    soloPropias = evento.target.checked;
    guardarPerfil();
    anunciar(soloPropias
      ? (propias.length ? 'Se juega sólo con las cartas de ustedes.' : 'Se juega sólo con cartas propias, pero todavía no escribieron ninguna.')
      : 'Se juega con el mazo original y las cartas de ustedes.');
  });
  $('#opt-nivel').addEventListener('change', (evento) => {
    const nivel = Number(evento.target.value);
    perfil.nivelMax = [1, 2, 3].includes(nivel) ? nivel : 2;
    guardarPerfil();
    if (partida && esPartidaValida(partida)) {
      const fase = partida.fase;
      partida = { ...partida, nivelMax: perfil.nivelMax };
      if (fase === 'turno') guardar('partida', partida);
      anunciar(`Nivel máximo: ${NIVELES[perfil.nivelMax - 1].nombre}. Se aplica desde el próximo turno.`);
    } else {
      anunciar(`Nivel máximo: ${NIVELES[perfil.nivelMax - 1].nombre}.`);
    }
  });
  $('#btn-borrar-todo').addEventListener('click', async () => {
    const seguro = await confirmar({
      titulo: '¿Borrar todos los datos?',
      texto: 'Se borran la partida a medias, las cartas propias, las estadísticas y las opciones de este dispositivo. No se puede deshacer.',
      si: 'Borrar todo', no: 'Cancelar',
    });
    if (!seguro) return;
    borrarTodo();
    location.reload();
  });

  // ── Diálogos ──
  const dlgEdad = $('#dlg-edad');
  dlgEdad.addEventListener('cancel', (evento) => evento.preventDefault());
  dlgEdad.addEventListener('close', () => {
    const valor = dlgEdad.returnValue;
    dlgEdad.returnValue = '';
    if (valor === 'entrar') {
      ajustes.edadConfirmada = true;
      guardarAjustes();
      mostrar('inicio');
    } else if (valor === 'salir') {
      for (const [clave, seccion] of Object.entries(PANTALLAS)) seccion.hidden = clave !== 'salida';
      pantallaActual = 'salida';
      $('#btn-pausa').hidden = true;
      const titulo = PANTALLAS.salida.querySelector('h2');
      titulo?.focus({ preventScroll: true });
    }
  });

  const dlgCarta = $('#dlg-carta');
  dlgCarta.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    abrirPausa();
  });
  dlgCarta.addEventListener('close', () => {
    const valor = dlgCarta.returnValue;
    dlgCarta.returnValue = '';
    resetReloj();
    if (ignorarCierreCarta) { ignorarCierreCarta = false; return; }
    if (!partida || (partida.fase !== 'carta' && partida.fase !== 'final')) return;
    if (modoRemoto) {
      // En remoto no se resuelve en este teléfono: la autoridad es el anfitrión.
      const hechoRemoto = valor === 'hecho';
      if (soyAnfitrion) aplicarAccionEntrante({ accion: 'resolver', hecho: hechoRemoto });
      else conexion?.enviar({ tipo: 'accion', accion: 'resolver', hecho: hechoRemoto });
      return;
    }
    const hecho = valor === 'hecho';
    const antes = partida.chispas;
    const resuelta = resolverCarta(partida, hecho);
    if (!resuelta) return;
    partida = resuelta;
    const ganadas = partida.chispas - antes;
    if (partida.fase === 'terminada') {
      if (ganadas > 0) estallido();
      finalizarNoche(Boolean(partida.finalizada));
      return;
    }
    guardar('partida', partida);
    renderJuego();
    const quien = partida.nombres[1 - partida.turno];
    const siguiente = partida.nombres[partida.turno];
    if (ganadas > 0) {
      sonido.chispa();
      estallido();
      anunciar(`${quien} sumó ${ganadas} ${ganadas === 1 ? 'chispa' : 'chispas'}. Le toca a ${siguiente}.`);
    } else {
      anunciar(`Pasó. Le toca a ${siguiente}.`);
    }
  });
  $('#btn-reloj').addEventListener('click', alternarReloj);

  const dlgPausa = $('#dlg-pausa');
  dlgPausa.addEventListener('cancel', (evento) => {
    evento.preventDefault();
    dlgPausa.close('seguir');
  });
  dlgPausa.addEventListener('close', () => {
    const valor = dlgPausa.returnValue;
    dlgPausa.returnValue = '';
    const cierreRemoto = ignorarCierrePausa;
    ignorarCierrePausa = false;
    // Al seguir jugando se avisa al otro teléfono para que cierre su pausa también.
    if (modoRemoto && !cierreRemoto && valor !== 'terminar') {
      conexion?.enviar({ tipo: 'pausa-cierre' });
    }
    if (valor === 'terminar') {
      if (modoRemoto && soyAnfitrion) { aplicarAccionEntrante({ accion: 'terminar' }); return; }
      if (modoRemoto && !soyAnfitrion && conexion?.abierta) {
        conexion.enviar({ tipo: 'accion', accion: 'terminar' });
        return;
      }
      terminarPorPausa();
      return;
    }
    if (pantallaActual === 'juego') {
      if (cartaPendiente) abrirCarta();
      else renderJuego();
    }
  });

  // Esc en la pantalla de juego abre la pausa (los diálogos manejan su propio cancel)
  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') return;
    if (document.querySelector('dialog[open]')) return;
    if (pantallaActual === 'juego' && partida) {
      evento.preventDefault();
      abrirPausa();
    }
  });
}

// ── Arranque ─────────────────────────────────────────────────────────────
// Altura visible real (teclado abierto incluido) para que el chat móvil nunca desborde.
function seguirVistaMovil() {
  const vv = window.visualViewport;
  if (!vv) return;
  const aplicar = () => {
    document.documentElement.style.setProperty('--vvh', `${Math.round(vv.height)}px`);
  };
  vv.addEventListener('resize', aplicar);
  vv.addEventListener('scroll', aplicar);
  aplicar();
}

function iniciar() {
  pintarIconos();
  iniciarAmbiente();
  seguirVistaMovil();
  construirNiveles();
  construirSelectsPropias();
  construirLeyenda();
  aplicarDiscreto();
  conectarEventos();
  mostrar('inicio');
  if (!ajustes.edadConfirmada) {
    const dlg = $('#dlg-edad');
    dlg.showModal();
    dlg.querySelector('[value="entrar"]')?.focus();
  }
  registrarServiceWorker();
}

function registrarServiceWorker() {
  const seguro = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
  if (!('serviceWorker' in navigator) || !seguro) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => { /* sin PWA: el juego funciona igual */ });
  });
}

iniciar();
