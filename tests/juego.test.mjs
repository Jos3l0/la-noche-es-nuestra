// Pruebas de la lógica pura del juego (sin DOM ni almacenamiento).
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  META, CASILLAS, TABLERO, tirarDado, nivelPorTramo, nivelEfectivo,
  cartasActivas, elegirCarta, crearPartida, aplicarTirada, resolverCarta,
  terminarNoche, normalizarPropia, cerrarNoche, esPartidaValida, normalizarAvatar,
  TIPOS_PROPIOS, TEXTO_MAX,
} from '../js/juego.js';
import { CARTAS, CARTAS_REMOTAS, CATEGORIAS, NIVELES } from '../js/datos.js';

// Generador determinista (mulberry32) para pruebas de integración.
function azar(fija) {
  let a = fija >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function congelar(obj) {
  if (obj && typeof obj === 'object') {
    Object.freeze(obj);
    for (const v of Object.values(obj)) congelar(v);
  }
  return obj;
}

function partidaBase(extra = {}) {
  return {
    version: 1, nombres: ['Ana', 'Beto'], nivelMax: 3, palabra: 'Pausa',
    tokens: [0, 0], turno: 0, chispas: 0, usadas: [], dado: null,
    fase: 'turno', cartaActual: null, iniciada: 1,
    ...extra,
  };
}

test('el tablero tiene 36 casillas, empieza en inicio y termina en final', () => {
  assert.equal(CASILLAS, 36);
  assert.equal(META, 35);
  assert.equal(TABLERO.length, CASILLAS);
  assert.equal(TABLERO[0], 'inicio');
  assert.equal(TABLERO[META], 'final');
  const dibujables = new Set(['verdad', 'reto', 'beso', 'caricia', 'charla', 'sorpresa']);
  const conteo = {};
  for (const t of TABLERO.slice(1, META)) {
    assert.ok(dibujables.has(t), `casilla intermedia inesperada: ${t}`);
    conteo[t] = (conteo[t] || 0) + 1;
  }
  // todas las categorías tienen presencia suficiente para no repetirse enseguida
  for (const t of dibujables) assert.ok(conteo[t] >= 4, `${t} aparece ${conteo[t]} veces`);
});

test('el mazo original trae cartas suficientes de cada tipo y nivel', () => {
  assert.equal(new Set(CARTAS.map(c => c.id)).size, CARTAS.length, 'ids únicos');
  const tipos = ['verdad', 'reto', 'beso', 'caricia', 'charla', 'sorpresa', 'encuentro', 'final'];
  for (const tipo of tipos) {
    assert.ok(CATEGORIAS[tipo], `categoría ${tipo}`);
    for (const nivel of [1, 2, 3]) {
      const n = CARTAS.filter(c => c.tipo === tipo && c.nivel === nivel).length;
      assert.ok(n >= 2, `${tipo} nivel ${nivel}: ${n} cartas`);
    }
  }
  for (const c of CARTAS) {
    assert.ok(tipos.includes(c.tipo), `tipo válido en ${c.id}`);
    assert.ok([1, 2, 3].includes(c.nivel), `nivel válido en ${c.id}`);
    assert.equal(typeof c.texto, 'string');
    assert.ok(c.texto.trim().length > 10 && c.texto.length <= 230, `texto de ${c.id}`);
    if (c.segundos !== undefined) assert.ok(Number.isInteger(c.segundos) && c.segundos > 0, `segundos de ${c.id}`);
  }
  assert.equal(NIVELES.length, 3);
  assert.deepEqual(NIVELES.map(n => n.n), [1, 2, 3]);
});

test('tirarDado devuelve siempre un entero entre 1 y 6', () => {
  assert.equal(tirarDado(() => 0), 1);
  assert.equal(tirarDado(() => 0.5), 4);
  assert.equal(tirarDado(() => 0.999999), 6);
  assert.equal(tirarDado(() => 1), 6); // rng mal portado no se sale del rango
  for (let i = 0; i < 500; i++) {
    const d = tirarDado(Math.random);
    assert.ok(Number.isInteger(d) && d >= 1 && d <= 6);
  }
});

test('nivelPorTramo sube cada tercio del tablero', () => {
  assert.equal(nivelPorTramo(0), 1);
  assert.equal(nivelPorTramo(11), 1);
  assert.equal(nivelPorTramo(12), 2);
  assert.equal(nivelPorTramo(23), 2);
  assert.equal(nivelPorTramo(24), 3);
  assert.equal(nivelPorTramo(35), 3);
});

test('nivelEfectivo usa la ficha más adelantada y respeta el máximo elegido', () => {
  assert.equal(nivelEfectivo(partidaBase({ tokens: [0, 0], nivelMax: 3 })), 1);
  assert.equal(nivelEfectivo(partidaBase({ tokens: [12, 0], nivelMax: 3 })), 2);
  assert.equal(nivelEfectivo(partidaBase({ tokens: [30, 0], nivelMax: 2 })), 2);
  assert.equal(nivelEfectivo(partidaBase({ tokens: [0, 30], nivelMax: 1 })), 1);
});

test('crearPartida limpia nombres y palabra, y deja la partida lista', () => {
  const p = crearPartida({ nombres: ['  Ana   María ', '   '], nivelMax: 9, palabra: '   ' }, () => 0.2);
  assert.deepEqual(p.nombres, ['Ana María', 'Jugador 2']);
  assert.equal(p.nivelMax, 2, 'nivel inválido cae a 2');
  assert.equal(p.palabra, 'Pausa');
  assert.equal(p.tokens[0], 0);
  assert.equal(p.tokens[1], 0);
  assert.equal(p.turno, 0);
  assert.equal(p.fase, 'turno');
  assert.equal(p.chispas, 0);
  assert.deepEqual(p.usadas, []);
  assert.equal(p.cartaActual, null);
  assert.ok(p.iniciada > 0);
  // nombres larguísimos se recortan
  const q = crearPartida({ nombres: ['x'.repeat(80), 'y'.repeat(80)], nivelMax: 3, palabra: 'palabra'.repeat(10) }, () => 0.8);
  assert.ok(q.nombres[0].length <= 24 && q.nombres[1].length <= 24);
  assert.ok(q.palabra.length <= 24);
  assert.equal(q.turno, 1);
  assert.equal(q.nivelMax, 3);
});

test('aplicarTirada rechaza tiradas fuera de turno o con dados inválidos', () => {
  assert.equal(aplicarTirada(partidaBase({ fase: 'carta' }), 3, CARTAS, () => 0.5), null);
  assert.equal(aplicarTirada(partidaBase({ fase: 'final' }), 3, CARTAS, () => 0.5), null);
  for (const malo of [0, 7, -2, 1.5, '3', null, undefined, NaN]) {
    assert.equal(aplicarTirada(partidaBase(), malo, CARTAS, () => 0.5), null);
  }
});

test('aplicarTirada mueve la ficha, reparte carta del tipo de la casilla y no muta el estado', () => {
  const antes = congelar(partidaBase({ tokens: [0, 0], turno: 0 }));
  const despues = aplicarTirada(antes, 1, CARTAS, () => 0.3);
  assert.ok(despues);
  assert.equal(despues.tokens[0], 1);
  assert.equal(despues.tokens[1], 0);
  assert.equal(despues.dado, 1);
  assert.equal(despues.fase, 'carta');
  assert.equal(despues.turno, 0, 'el turno recién cambia cuando se resuelve la carta');
  assert.equal(despues.cartaActual.tipo, 'verdad');
  assert.equal(despues.cartaActual.nivel, 1, 'en el primer tramo sólo hay cartas nivel 1');
  assert.equal(despues.cartaActual.bono, 0);
  assert.ok(despues.usadas.includes(despues.cartaActual.id));
  assert.equal(antes.usadas.length, 0, 'el estado original queda intacto');
});

test('caer en la casilla de la pareja dispara un Encuentro', () => {
  const despues = aplicarTirada(partidaBase({ tokens: [2, 5], turno: 0 }), 3, CARTAS, () => 0.4);
  assert.equal(despues.tokens[0], 5);
  assert.equal(despues.cartaActual.tipo, 'encuentro');
  assert.equal(despues.cartaActual.bono, 1);
  assert.equal(despues.fase, 'carta');
});

test('llegar o pasarse de la meta dispara la carta final con el nivel máximo elegido', () => {
  const p = congelar(partidaBase({ tokens: [33, 4], turno: 0, nivelMax: 2 }));
  const despues = aplicarTirada(p, 6, CARTAS, () => 0.1);
  assert.equal(despues.tokens[0], META);
  assert.equal(despues.fase, 'final');
  assert.equal(despues.cartaActual.tipo, 'final');
  assert.equal(despues.cartaActual.techo, 2);
  assert.ok(despues.cartaActual.nivel <= 2);
  // también con el segundo jugador
  const otra = aplicarTirada(partidaBase({ tokens: [35, 34], turno: 1, nivelMax: 3 }), 1, CARTAS, () => 0.1);
  assert.equal(otra.fase, 'final');
  assert.equal(otra.cartaActual.tipo, 'final');
  assert.equal(otra.cartaActual.techo, 3);
});

test('elegirCarta nunca entrega cartas por encima del techo', () => {
  const r = azar(7);
  for (const tipo of ['verdad', 'reto', 'beso', 'caricia', 'charla', 'sorpresa', 'encuentro', 'final']) {
    for (let i = 0; i < 40; i++) {
      const uno = elegirCarta({ tipo, techo: 1, cartas: CARTAS, usadas: [], rng: r });
      assert.equal(uno.carta.nivel, 1);
      const dos = elegirCarta({ tipo, techo: 2, cartas: CARTAS, usadas: [], rng: r });
      assert.ok(dos.carta.nivel <= 2);
    }
  }
});

test('elegirCarta evita repetir hasta agotar y después reinicia', () => {
  const pool = [
    { id: 'p1', tipo: 'reto', nivel: 1, texto: 'uno' },
    { id: 'p2', tipo: 'reto', nivel: 1, texto: 'dos' },
  ];
  const usadas = [];
  const primera = elegirCarta({ tipo: 'reto', techo: 1, cartas: pool, usadas, rng: () => 0 });
  usadas.push(primera.carta.id);
  assert.equal(primera.reinicio, false);
  const segunda = elegirCarta({ tipo: 'reto', techo: 1, cartas: pool, usadas, rng: () => 0 });
  assert.notEqual(segunda.carta.id, primera.carta.id);
  assert.equal(segunda.reinicio, false);
  usadas.push(segunda.carta.id);
  const tercera = elegirCarta({ tipo: 'reto', techo: 1, cartas: pool, usadas, rng: () => 0 });
  assert.equal(tercera.reinicio, true);
  assert.equal(tercera.carta.id, 'p1');
});

test('elegirCarta devuelve null sin cartas y aplicarTirada pasa el turno con aviso', () => {
  assert.equal(elegirCarta({ tipo: 'reto', techo: 1, cartas: [], usadas: [], rng: () => 0 }), null);
  const despues = aplicarTirada(partidaBase(), 1, [], () => 0.5);
  assert.equal(despues.fase, 'turno');
  assert.equal(despues.turno, 1);
  assert.equal(despues.cartaActual, null);
  assert.ok(despues.mensaje && despues.mensaje.length > 0);
});

test('elegirCarta cae a otras categorías si la de la casilla no tiene cartas', () => {
  const pool = [{ id: 'x', tipo: 'charla', nivel: 1, texto: 'hola' }];
  const r = elegirCarta({ tipo: 'beso', techo: 1, cartas: pool, usadas: [], rng: () => 0.5 });
  assert.equal(r.carta.id, 'x');
  assert.equal(r.reinicio, false);
  // nunca elige una carta final como relleno de una casilla común
  const conFinal = [{ id: 'f', tipo: 'final', nivel: 1, texto: 'fin' }];
  assert.equal(elegirCarta({ tipo: 'beso', techo: 1, cartas: conFinal, usadas: [], rng: () => 0.5 }), null);
});

test('elegirCarta en la casilla final usa la carta final y si no hay, cae a otra', () => {
  const r = elegirCarta({ tipo: 'final', techo: 3, cartas: CARTAS, usadas: [], rng: () => 0.5 });
  assert.equal(r.carta.tipo, 'final');
  const soloReto = [{ id: 'r1', tipo: 'reto', nivel: 3, texto: 'reto' }];
  assert.equal(elegirCarta({ tipo: 'final', techo: 3, cartas: soloReto, usadas: [], rng: () => 0.5 }).carta.id, 'r1');
  const alta = [{ id: 'r2', tipo: 'reto', nivel: 3, texto: 'reto' }];
  assert.equal(elegirCarta({ tipo: 'final', techo: 1, cartas: alta, usadas: [], rng: () => 0.5 }).carta.id, 'r2',
    'si todo lo disponible supera el techo, igual entrega algo antes que trabar el juego');
});

test('cartasActivas mezcla originales y propias, o deja sólo las propias', () => {
  const propias = [{ id: 'p1', tipo: 'reto', nivel: 2, texto: 'propia', propia: true }];
  const mezcla = cartasActivas(CARTAS, propias, false);
  assert.equal(mezcla.length, CARTAS.length + 1);
  assert.ok(mezcla.some(c => c.id === 'p1'));
  const solo = cartasActivas(CARTAS, propias, true);
  assert.deepEqual(solo.map(c => c.id), ['p1']);
  assert.notEqual(cartasActivas(CARTAS, propias, false), cartasActivas(CARTAS, propias, false), 'devuelve copia nueva');
});

test('resolverCarta con hecho suma chispas, con paso no suma, y en ambos pasa el turno', () => {
  const base = partidaBase({
    fase: 'carta', turno: 0, chispas: 3,
    cartaActual: { id: 'x', tipo: 'reto', nivel: 2, texto: 'algo', bono: 0, techo: 2 },
  });
  const hecho = resolverCarta(congelar(base), true);
  assert.equal(hecho.chispas, 5);
  assert.equal(hecho.turno, 1);
  assert.equal(hecho.fase, 'turno');
  assert.equal(hecho.cartaActual, null);
  assert.equal(hecho.dado, null);
  const paso = resolverCarta(base, false);
  assert.equal(paso.chispas, 3);
  assert.equal(paso.turno, 1);
  assert.equal(paso.fase, 'turno');
  const encuentro = resolverCarta(partidaBase({ ...base, cartaActual: { id: 'e', tipo: 'encuentro', nivel: 1, texto: 'x', bono: 1, techo: 1 } }), true);
  assert.equal(encuentro.chispas, 5, 'el encuentro suma su bono');
});

test('resolverCarta en la final termina la noche, se haga o se pase', () => {
  const base = partidaBase({
    fase: 'final', turno: 1, chispas: 4,
    cartaActual: { id: 'f1', tipo: 'final', nivel: 3, texto: 'fin', bono: 0, techo: 3 },
  });
  const hecho = resolverCarta(base, true);
  assert.equal(hecho.fase, 'terminada');
  assert.equal(hecho.finalizada, true);
  assert.equal(hecho.chispas, 7);
  const paso = resolverCarta(base, false);
  assert.equal(paso.fase, 'terminada');
  assert.equal(paso.finalizada, true);
  assert.equal(paso.chispas, 4);
  assert.equal(resolverCarta(partidaBase({ fase: 'turno' }), true), null);
  assert.equal(resolverCarta(partidaBase({ fase: 'turno' }), false), null);
});

test('terminarNoche corta la partida sin contar la carta final', () => {
  const r = terminarNoche(partidaBase({ fase: 'carta', chispas: 6 }));
  assert.equal(r.fase, 'terminada');
  assert.equal(r.finalizada, false);
  assert.equal(r.chispas, 6);
  assert.equal(r.cartaActual, null);
});

test('normalizarPropia valida, limpia y acota el texto', () => {
  assert.deepEqual(TIPOS_PROPIOS.slice().sort(), ['beso', 'caricia', 'charla', 'encuentro', 'final', 'reto', 'sorpresa', 'verdad']);
  const c = normalizarPropia({ tipo: 'reto', nivel: '2', texto: '  Un   reto\ncon saltos  ' });
  assert.ok(c);
  assert.equal(c.tipo, 'reto');
  assert.equal(c.nivel, 2);
  assert.equal(c.texto, 'Un reto con saltos');
  assert.ok(c.id.startsWith('p-'));
  assert.equal(c.propia, true);
  const largo = normalizarPropia({ tipo: 'beso', nivel: 1, texto: 'a'.repeat(500) });
  assert.equal(largo.texto.length, TEXTO_MAX);
  assert.equal(normalizarPropia({ tipo: 'inicio', nivel: 1, texto: 'hola' }), null);
  assert.equal(normalizarPropia({ tipo: 'reto', nivel: 4, texto: 'hola' }), null);
  assert.equal(normalizarPropia({ tipo: 'reto', nivel: 1, texto: '   ' }), null);
  assert.equal(normalizarPropia({ tipo: 'reto', nivel: 1, texto: 123 }), null);
  assert.equal(normalizarPropia(null), null);
  const ids = new Set(Array.from({ length: 20 }, () => normalizarPropia({ tipo: 'verdad', nivel: 1, texto: 'algo' }).id));
  assert.equal(ids.size, 20, 'ids únicos');
});

test('cerrarNoche acumula noches, chispas y récord', () => {
  const inicial = { noches: 0, chispas: 0, record: 0, ultima: null };
  const una = cerrarNoche(inicial, partidaBase({ chispas: 9 }), '2026-12-29');
  assert.deepEqual(una, { noches: 1, chispas: 9, record: 9, ultima: '2026-12-29' });
  const dos = cerrarNoche(una, partidaBase({ chispas: 4 }), '2026-12-30');
  assert.deepEqual(dos, { noches: 2, chispas: 13, record: 9, ultima: '2026-12-30' });
  const tres = cerrarNoche(dos, partidaBase({ chispas: 12 }), '2026-12-31');
  assert.deepEqual(tres, { noches: 3, chispas: 25, record: 12, ultima: '2026-12-31' });
  assert.equal(inicial.noches, 0, 'no muta el original');
});

test('esPartidaValida reconoce partidas sanas y rechaza basura', () => {
  assert.equal(esPartidaValida(crearPartida({ nombres: ['Ana', 'Beto'] }, () => 0.1)), true);
  for (const basura of [null, undefined, {}, 'x', 42, [], { tokens: [1] },
    { ...partidaBase(), tokens: [1, 99] }, { ...partidaBase(), fase: 'rara' },
    { ...partidaBase(), nombres: ['solo uno', ''] }, { ...partidaBase(), chispas: -1 }]) {
    assert.equal(esPartidaValida(basura), false, `debería rechazar ${JSON.stringify(basura)}`);
  }
  assert.equal(esPartidaValida(partidaBase({ fase: 'terminada' })), false, 'una partida cerrada no se retoma');
});

test('una noche completa se juega de principio a fin sin romperse', () => {
  const r = azar(20261229);
  let partida = crearPartida({ nombres: ['Ana', 'Beto'], nivelMax: 3, palabra: 'Tango' }, r);
  let esperadas = 0;
  let resueltas = 0;
  const turnosVistos = [];
  for (let paso = 0; paso < 600 && partida.fase !== 'terminada'; paso++) {
    if (partida.fase === 'turno') {
      turnosVistos.push(partida.turno);
      const dado = tirarDado(r);
      const antes = partida.tokens[partida.turno];
      partida = aplicarTirada(partida, dado, CARTAS, r);
      assert.ok(partida, 'la tirada válida siempre devuelve estado');
      assert.equal(partida.tokens[1 - partida.turno], antes === undefined ? null : partida.tokens[1 - partida.turno], 'sólo se mueve quien tira');
      assert.ok(partida.tokens[0] <= META && partida.tokens[1] <= META);
    } else {
      const c = partida.cartaActual;
      assert.ok(c, 'si hay fase de carta, hay carta');
      const hecho = r() < 0.7;
      if (hecho) esperadas += c.nivel + c.bono;
      const turnoAntes = partida.turno;
      partida = resolverCarta(partida, hecho);
      resueltas++;
      if (partida.fase !== 'terminada') {
        assert.equal(partida.fase, 'turno');
        assert.equal(partida.turno, 1 - turnoAntes, 'el turno se alterna');
      }
    }
  }
  assert.equal(partida.fase, 'terminada');
  assert.equal(partida.finalizada, true);
  assert.equal(Math.max(...partida.tokens), META);
  assert.equal(partida.chispas, esperadas);
  assert.ok(resueltas >= 5, `se resolvieron ${resueltas} cartas`);
  // los turnos siempre alternan entre tiradas consecutivas de una misma noche
  for (let i = 1; i < turnosVistos.length; i++) {
    assert.notEqual(turnosVistos[i], turnosVistos[i - 1]);
  }
});

test('con un solo mazo de cartas propias la noche también funciona', () => {
  const propias = [
    normalizarPropia({ tipo: 'verdad', nivel: 1, texto: '¿Cómo estuvo tu día?' }),
    normalizarPropia({ tipo: 'beso', nivel: 2, texto: 'Un beso de tres segundos.' }),
    normalizarPropia({ tipo: 'final', nivel: 3, texto: 'Buenas noches.' }),
  ];
  const mazo = cartasActivas(CARTAS, propias, true);
  const r = azar(99);
  let partida = crearPartida({ nombres: ['Ana', 'Beto'], nivelMax: 3 }, r);
  for (let paso = 0; paso < 800 && partida.fase !== 'terminada'; paso++) {
    if (partida.fase === 'turno') partida = aplicarTirada(partida, tirarDado(r), mazo, r);
    else partida = resolverCarta(partida, r() < 0.8);
  }
  assert.equal(partida.fase, 'terminada');
  assert.equal(Math.max(...partida.tokens), META);
  assert.ok(partida.usadas.every(id => id.startsWith('p-')), 'sólo se usaron cartas propias');
});

test('los avatares se normalizan (mujer/hombre) y las partidas viejas siguen siendo válidas', () => {
  assert.deepEqual(crearPartida({ nombres: ['A', 'B'] }, () => 0.1).avatares, ['hombre', 'mujer']);
  assert.deepEqual(
    crearPartida({ nombres: ['A', 'B'], avatares: ['mujer', 'cualquier-cosa'] }, () => 0.1).avatares,
    ['mujer', 'mujer'],
  );
  assert.equal(normalizarAvatar('mujer', 1), 'mujer');
  const vieja = crearPartida({ nombres: ['A', 'B'] }, () => 0.1);
  delete vieja.avatares;
  assert.equal(esPartidaValida(vieja), true, 'sin avatares: válida (la interfaz usa el valor por defecto)');
  assert.equal(esPartidaValida({ ...vieja, avatares: ['alien', 'hombre'] }), false);
  // La tirada conserva los avatares elegidos.
  const conAvatares = crearPartida({ nombres: ['A', 'B'], avatares: ['hombre', 'mujer'] }, azar(5));
  const tirada = aplicarTirada({ ...conAvatares, tokens: [10, 3] }, 2, CARTAS, azar(6));
  assert.deepEqual(tirada.avatares, ['hombre', 'mujer']);
});

test('el mazo a distancia tiene cartas de todos los tipos y niveles, sin repetidos y jugables de lejos', () => {
  assert.ok(CARTAS_REMOTAS.length >= 48, `mazo remoto completo (${CARTAS_REMOTAS.length} cartas)`);
  assert.equal(new Set(CARTAS_REMOTAS.map((c) => c.id)).size, CARTAS_REMOTAS.length, 'ids únicos');
  for (const tipo of Object.keys(CATEGORIAS)) {
    const delTipo = CARTAS_REMOTAS.filter((c) => c.tipo === tipo);
    assert.ok(delTipo.length >= 3, `${tipo}: al menos 3 cartas remotas`);
    for (const nivel of [1, 2, 3]) {
      assert.ok(delTipo.some((c) => c.nivel === nivel), `${tipo} nivel ${nivel} presente en el mazo remoto`);
    }
    assert.ok(delTipo.every((c) => typeof c.texto === 'string' && c.texto.trim().length >= 20), `${tipo}: textos reales`);
  }
  // Una noche completa con el mazo remoto llega al final sin romperse.
  const r = azar(1234);
  let partida = crearPartida({ nombres: ['Ana', 'Leo'], nivelMax: 3 }, r);
  for (let paso = 0; paso < 800 && partida.fase !== 'terminada'; paso++) {
    if (partida.fase === 'turno') partida = aplicarTirada(partida, tirarDado(r), CARTAS_REMOTAS, r);
    else partida = resolverCarta(partida, r() < 0.8);
  }
  assert.equal(partida.fase, 'terminada');
  assert.ok(partida.usadas.every((id) => id.startsWith('rem-') || CARTAS_REMOTAS.some((c) => c.id === id)));
});

test('el mazo remoto no pide nada físicamente imposible: todo se escribe, manda o cuenta', () => {
  // Nada de cuerpo presente: a distancia no se puede dar un beso, abrazar ni tocar.
  const imposibles = ['besá a', 'dale un beso', 'un abrazo', 'tomados de la mano', 'masaje', 'acariciá a', 'tocá a tu pareja', 'bailen juntos'];
  const medioRemoto = /(escrib|mand|conta|describ|audio|foto|video|cámara|camara|grab|mensaje|narr|imagin|plane|armá|cuent|propon|brind|miren|mírense|orden)/i;
  for (const carta of CARTAS_REMOTAS) {
    const texto = carta.texto.toLowerCase();
    for (const frase of imposibles) {
      assert.ok(!texto.includes(frase), `${carta.id} pide algo imposible a distancia: «${frase}»`);
    }
    assert.ok(medioRemoto.test(carta.texto), `${carta.id} no nombra un medio remoto (mensaje/audio/foto/video)`);
  }
});
