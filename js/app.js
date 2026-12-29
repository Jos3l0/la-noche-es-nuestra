// «La Noche es Nuestra» — aplicación: pantallas, juego, mazos propios y opciones.
// Toda la lógica de reglas vive en juego.js; acá sólo se orquesta la interfaz.

import {
  CATEGORIAS, NIVELES, TABLERO, META, CARTAS, TEXTO_MAX,
  tirarDado, nivelEfectivo, cartasActivas, crearPartida, aplicarTirada,
  resolverCarta, terminarNoche, normalizarPropia, cerrarNoche, esPartidaValida,
} from './juego.js';
import {
  leer, guardar, borrar, borrarTodo,
  AJUSTES_INICIALES, PERFIL_INICIAL, STATS_INICIALES,
} from './estado.js';
import { icono, pintarIconos } from './iconos.js';
import { crearSonido } from './sonido.js';
import { iniciarAmbiente } from './ambiente.js';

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

// Reloj de carta
let relojTotal = 0;
let relojRestante = 0;
let relojFin = 0;
let relojIntervalo = 0;
let relojCorriendo = false;

const sonido = crearSonido(() => Boolean(ajustes.sonido));

const PANTALLAS = {
  inicio: $('#pantalla-inicio'),
  preparar: $('#pantalla-preparar'),
  juego: $('#pantalla-juego'),
  final: $('#pantalla-final'),
  mazos: $('#pantalla-mazos'),
  opciones: $('#pantalla-opciones'),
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

function inicial(nombre) {
  const letra = String(nombre || '').trim().charAt(0);
  return letra ? letra.toLocaleUpperCase('es') : '?';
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
  guardar('perfil', { nombres: perfil.nombres, nivelMax: perfil.nivelMax, palabra: perfil.palabra, soloPropias });
}
function guardarAjustes() {
  guardar('ajustes', { edadConfirmada: Boolean(ajustes.edadConfirmada), discreto: Boolean(ajustes.discreto), sonido: Boolean(ajustes.sonido) });
}

function aplicarDiscreto() {
  const d = Boolean(ajustes.discreto);
  document.documentElement.dataset.discreto = d ? 'true' : 'false';
  document.title = d ? 'Noche' : 'La Noche es Nuestra';
  $('#marca-texto').textContent = d ? 'Noche' : 'La Noche es Nuestra';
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
  return cartasActivas(CARTAS, propias, soloPropias);
}

function renderJuego() {
  if (!partida) { mostrar('inicio'); return; }
  const turno = partida.turno;
  $('#titulo-turno').textContent = partida.nombres[turno];
  $('#turno-etiqueta').textContent = 'Le toca a';

  const efectivo = nivelEfectivo(partida);
  const nivel = NIVELES[efectivo - 1];
  $('#turno-ayuda').textContent = efectivo < partida.nivelMax
    ? `Tirá el dado. Este tramo va hasta ${nivel.nombre}.`
    : 'Tirá el dado y avanzá por el tablero.';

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

  $('#btn-dado').disabled = girando || partida.fase !== 'turno';

  const avance = Math.max(partida.tokens[0], partida.tokens[1]) / META;
  const porcentaje = Math.round(avance * 100);
  $('#termometro-relleno').style.width = `${porcentaje}%`;
  $('#termometro-barra').setAttribute('aria-valuenow', String(porcentaje));
  $('#termometro-texto').textContent = `Tramo ${efectivo} de 3 · ${nivel.nombre} (hasta ${NIVELES[partida.nivelMax - 1].nombre})`;

  $('#fichas-resumen').textContent = `${partida.nombres[0]}: casilla ${partida.tokens[0]}. ${partida.nombres[1]}: casilla ${partida.tokens[1]}. Le toca a ${partida.nombres[turno]}.`;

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
    casilla.append(numero, icono(tipo));

    const aqui = [];
    if (partida.tokens[0] === i) aqui.push(0);
    if (partida.tokens[1] === i) aqui.push(1);
    if (aqui.length) {
      const caja = document.createElement('div');
      caja.className = 'fichas';
      for (const jugador of aqui) {
        const ficha = document.createElement('span');
        const activa = partida.turno === jugador && partida.fase === 'turno' && i !== META;
        ficha.className = `ficha ficha-${jugador}${activa ? ' activa' : ''}`;
        ficha.textContent = inicial(partida.nombres[jugador]);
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

async function tirar() {
  if (!partida || partida.fase !== 'turno' || girando) return;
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
  partida = nueva;
  guardar('partida', partida);
  renderJuego();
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
  if (partida.fase === 'final') {
    $('#carta-turno').textContent = `Cierre de la noche · la carta final la lee ${quien}`;
  } else if (c.tipo === 'encuentro') {
    $('#carta-turno').textContent = `Encuentro de ${partida.nombres[0]} y ${partida.nombres[1]}`;
  } else {
    $('#carta-turno').textContent = `Le toca a ${quien}`;
  }

  $('#carta-texto').textContent = c.texto;

  const ganancia = c.nivel + (c.bono || 0);
  const chispas = ganancia === 1 ? 'chispa' : 'chispas';
  $('#btn-hecho').textContent = partida.fase === 'final'
    ? `Hecho y cerramos · +${ganancia} ${chispas}`
    : `Hecho · +${ganancia} ${chispas}`;
  $('#btn-paso').textContent = partida.fase === 'final' ? 'Paso y cerramos' : 'Paso';
  $('#carta-pista').textContent = partida.fase === 'final'
    ? 'Cuando terminen, toquen «Hecho» para cerrar la noche. Si prefieren cerrar ya, «Paso y cerramos».'
    : 'Cuando terminen, toquen «Hecho» y suman chispas. Si algo no les copa, «Paso» y sigue el otro turno.';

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

function finalizarNoche(finalizada) {
  if (!partida) return;
  const { chispas } = partida;
  resultadoFinal = { chispas, finalizada, nombres: partida.nombres.slice() };
  stats = cerrarNoche(stats, partida);
  guardar('stats', stats);
  borrar('partida');
  partida = null;
  girando = false;
  cartaPendiente = false;
  detenerReloj();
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
  $('#final-chispas').textContent = String(r.chispas);
  $('#final-chispas-txt').textContent = r.chispas === 1 ? 'chispa esta noche' : 'chispas esta noche';
  pintarStats($('#final-stats'), stats);
}

// ── Pausa y seguridad ────────────────────────────────────────────────────
function abrirPausa() {
  if (!partida || $('#dlg-pausa').open || $('#dlg-edad').open) return;
  $('#pausa-palabra').textContent = `«${partida.palabra}»`;
  sonido.pausa();
  $('#dlg-pausa').showModal();
  $('#dlg-pausa').querySelector('[value="seguir"]').focus();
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
    guardarPerfil();
    partida = crearPartida({ nombres: [n0, n1], nivelMax: perfil.nivelMax, palabra });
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
    const hecho = valor === 'hecho';
    const antes = partida.chispas;
    const resuelta = resolverCarta(partida, hecho);
    if (!resuelta) return;
    partida = resuelta;
    const ganadas = partida.chispas - antes;
    if (partida.fase === 'terminada') {
      finalizarNoche(Boolean(partida.finalizada));
      return;
    }
    guardar('partida', partida);
    renderJuego();
    const quien = partida.nombres[1 - partida.turno];
    const siguiente = partida.nombres[partida.turno];
    if (ganadas > 0) {
      sonido.chispa();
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
    if (valor === 'terminar') { terminarPorPausa(); return; }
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
function iniciar() {
  pintarIconos();
  iniciarAmbiente();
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
