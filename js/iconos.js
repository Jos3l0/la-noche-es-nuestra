// Íconos SVG armados con nodos del DOM (sin innerHTML), para no depender de fuentes externas.
// Las ilustraciones de categoría son trazos múltiples con detalles de relleno (estilo grabado dorado).

const NS = 'http://www.w3.org/2000/svg';
const circulo = (cx, cy, r, relleno = false) => ['circle', relleno
  ? { cx, cy, r, fill: 'currentColor', stroke: 'none' }
  : { cx, cy, r }];
const linea = (x1, y1, x2, y2) => ['path', { d: `M${x1} ${y1}L${x2} ${y2}` }];

const ICONOS = {
  // Interfaz
  luna: [['path', { d: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z' }]],
  pausa: [['path', { d: 'M9 5v14M15 5v14' }]],
  ajustes: [
    ['path', { d: 'M4 7h9M18 7h2M4 17h2M11 17h9' }],
    circulo(16, 7, 2.2),
    circulo(8, 17, 2.2),
  ],
  mazo: [
    ['rect', { x: 4, y: 6, width: 11, height: 14, rx: 2 }],
    ['path', { d: 'M8 6V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2' }],
  ],
  libro: [
    ['path', { d: 'M12 6c-2-1.5-4.5-2-8-1.5v13c3.5-.5 6 0 8 1.5 2-1.5 4.5-2 8-1.5v-13c-3.5-.5-6 0-8 1.5z' }],
    linea(12, 6, 12, 19),
  ],
  escudo: [
    ['path', { d: 'M12 3l7 2.8v5.4c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V5.8z' }],
    ['path', { d: 'M9 12l2 2 4-4' }],
  ],
  check: [['path', { d: 'M20 6 9 17l-5-5' }]],
  paso: [['path', { d: 'M5 12h14M13 6l6 6-6 6' }]],
  basura: [['path', { d: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3' }]],
  mas: [['path', { d: 'M12 5v14M5 12h14' }]],
  reloj: [circulo(12, 12, 8.5), ['path', { d: 'M12 7.5V12l3 2' }]],
  dado: [
    ['rect', { x: 4, y: 4, width: 16, height: 16, rx: 4 }],
    circulo(9, 9, 1.2, true), circulo(15, 9, 1.2, true), circulo(12, 12, 1.2, true),
    circulo(9, 15, 1.2, true), circulo(15, 15, 1.2, true),
  ],
  llama: [
    ['path', { d: 'M12 22c4 0 7-3 7-7 0-3-2-5-4-8-1 2-2 3-3 3 0-3-1-6-3-8 0 4-4 6-4 11 0 5 3 9 7 9z' }],
  ],
  play: [['path', { d: 'M8 5l11 7-11 7z' }]],

  // Categorías del tablero (ilustraciones de línea con detalles de relleno)
  inicio: [
    ['path', { d: 'M5 21V5' }],
    circulo(5, 3.6, 1.3, true),
    ['path', { d: 'M5 5.5h12l-2.4 4L17 13.5H5' }],
    ['path', { d: 'M3.2 21h3.6' }],
  ],
  verdad: [
    ['path', { d: 'M2.5 12.5s3.8-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.8 6.5-9.5 6.5-9.5-6.5-9.5-6.5z' }],
    circulo(12, 12.5, 2.7, true),
    ['path', { d: 'M5 7Q12 3.8 19 7' }],
    linea(12, 4.2, 12, 2.4),
    linea(6.2, 5.2, 5.4, 3.6),
    linea(17.8, 5.2, 18.6, 3.6),
  ],
  reto: [
    ['path', { d: 'M13.5 2.5 4.5 13.8h5.6L9 21.5l9-11.3h-5.6z', fill: 'currentColor', stroke: 'none', opacity: '.92' }],
    linea(19.5, 3, 20.3, 5),
    linea(3.5, 8.5, 5.5, 9),
    linea(19.8, 14, 17.8, 14.6),
    circulo(20.2, 8.2, 1, true),
  ],
  beso: [
    ['path', { d: 'M12 20.5S5.2 16.4 2.9 12.2C1.2 9.1 3 5.6 6.4 5.6c2 0 3.5 1.1 5.6 3.4 2.1-2.3 3.6-3.4 5.6-3.4 3.4 0 5.2 3.5 3.5 6.6C18.8 16.4 12 20.5 12 20.5z' }],
    ['path', { d: 'M7.6 11Q8.8 9.4 10.6 9.2' }],
    circulo(19.4, 4.6, 1, true),
    ['path', { d: 'M4.6 4.2l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z', fill: 'currentColor', stroke: 'none' }],
  ],
  caricia: [
    ['path', { d: 'M8 13.5V5.2a1.5 1.5 0 0 1 3 0v5.8' }],
    ['path', { d: 'M11 11V4a1.5 1.5 0 0 1 3 0v7' }],
    ['path', { d: 'M14 11.5V6a1.5 1.5 0 0 1 3 0v7.5a6.5 6.5 0 0 1-6.5 6.5h-.8A7 7 0 0 1 4 13v-2.8a1.5 1.5 0 0 1 3 0v2.3' }],
    ['path', { d: 'M5.2 16.8q2.3 1.2 4.8 1' }],
    ['path', { d: 'M19.2 2.6l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z', fill: 'currentColor', stroke: 'none' }],
  ],
  charla: [
    ['path', { d: 'M20.5 11.5a8 8 0 0 1-11.4 7.3L3.8 20.2l1.2-4.1A8 8 0 1 1 20.5 11.5z' }],
    linea(8.2, 10, 15.8, 10),
    linea(8.2, 13.4, 12.6, 13.4),
    circulo(17.8, 17.6, 1.1, true),
  ],
  sorpresa: [
    ['path', { d: 'M11 3l1.7 5 5 1.7-5 1.7L11 16.4l-1.7-5-5-1.7 5-1.7z', fill: 'currentColor', stroke: 'none', opacity: '.95' }],
    ['path', { d: 'M18.6 13.6l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1z' }],
    circulo(5.2, 17.6, 1.1, true),
    circulo(18.8, 5.4, 1, true),
  ],
  encuentro: [
    circulo(9, 13, 5.2),
    circulo(15, 13, 5.2),
    ['path', { d: 'M12.7 7.4 15 4.6l2.3 2.8L15 10.4z', fill: 'currentColor', stroke: 'none' }],
    circulo(15, 13, 1, true),
  ],
  final: [
    ['path', { d: 'M19.5 14.8A8.3 8.3 0 1 1 9.8 4.6a6.8 6.8 0 0 0 9.7 10.2z', fill: 'currentColor', stroke: 'none', opacity: '.95' }],
    ['path', { d: 'M18.4 2.8l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z', fill: 'currentColor', stroke: 'none' }],
    ['ellipse', { cx: 12, cy: 13, rx: 10, ry: 4.2, transform: 'rotate(-18 12 13)', 'stroke-dasharray': '2.4 2.6' }],
  ],
};

const ORO = '#eec27d';
const ORO_SUAVE = '#f0c98f';

/** Atajo para los trazos de los avatares (mismos atributos que los íconos). */
const trazo = (d, extra = {}) => ['path', { d, fill: 'none', stroke: ORO_SUAVE, 'stroke-width': 1.3, 'stroke-linecap': 'round', ...extra }];

/**
 * Avatar ilustrado de un jugador: silueta busto en línea dorada estilo deco.
 * 'mujer': pelo ondulado con rodete, aros, labios rosados y collar de perlas doradas.
 * 'hombre': corte corto, barba marcada, camisa abierta y cadena dorada.
 */
const AVATARES = {
  mujer: [
    ['path', {
      d: 'M32 4.5C18.5 4.5 11.5 15 12.5 27.5C13.2 36 10.5 43 7.5 49C12 47.5 15 49 16.5 53H47.5C49 49 52 47.5 56.5 49C53.5 43 50.8 36 51.5 27.5C52.5 15 45.5 4.5 32 4.5Z',
      fill: '#2e1220', stroke: ORO, 'stroke-width': 1.2, 'stroke-linejoin': 'round',
    }],
    ['path', {
      d: 'M27.5 34H36.5L37 44Q32 47 27 44Z',
      fill: '#d99e73', stroke: 'none',
    }],
    ['path', {
      d: 'M14 53C16 47 22 43.5 27.5 42L28 38H36L36.5 42C42 43.5 48 47 50 53Z',
      fill: '#8c1d44', stroke: ORO, 'stroke-width': 1.2, 'stroke-linejoin': 'round',
    }],
    ['path', {
      d: 'M32 12C39.5 12 43.5 17.5 43.5 25C43.5 31.5 40 37 36.5 39.5C34 41.3 30 41.3 27.5 39.5C24 37 20.5 31.5 20.5 25C20.5 17.5 24.5 12 32 12Z',
      fill: '#eebd97', stroke: '#8a5638', 'stroke-width': 1, 'stroke-linejoin': 'round',
    }],
    ['path', {
      d: 'M20.5 24C20 14.5 25 9.5 32.5 9.8C40.5 10 44 15.5 43.6 24.5C41.5 18 37.5 15 32 15.2C26 15.4 22 18.5 20.5 24Z',
      fill: '#2e1220', stroke: 'none',
    }],
    ['path', { d: 'M20.8 25C19.5 31 20.5 37 23 41L25.5 39.5C23.8 35 23.3 30 24 25.5Z', fill: '#2e1220', stroke: 'none' }],
    ['path', { d: 'M43.2 25C44.5 31 43.5 37 41 41L38.5 39.5C40.2 35 40.7 30 40 25.5Z', fill: '#2e1220', stroke: 'none' }],
    ['circle', { cx: 25.5, cy: 32, r: 2.4, fill: '#e56b8a', stroke: 'none', opacity: '.35' }],
    ['circle', { cx: 38.5, cy: 32, r: 2.4, fill: '#e56b8a', stroke: 'none', opacity: '.35' }],
    trazo('M24.8 24Q27.2 22.8 29.6 24', { stroke: '#3a2118', 'stroke-width': 1.3 }),
    trazo('M34.4 24Q36.8 22.8 39.2 24', { stroke: '#3a2118', 'stroke-width': 1.3 }),
    trazo('M25.2 27Q27.2 28.6 29.2 27', { stroke: '#3a2118', 'stroke-width': 1.2 }),
    trazo('M34.8 27Q36.8 28.6 38.8 27', { stroke: '#3a2118', 'stroke-width': 1.2 }),
    trazo('M32 28L31.2 31.5Q32 32.3 33 31.8', { stroke: '#b07a52', 'stroke-width': 1 }),
    ['path', { d: 'M28 35Q32 37.8 36 35Q32 36.4 28 35Z', fill: '#c93a5e', stroke: 'none' }],
    trazo('M29.5 35.6Q32 37.2 34.5 35.6', { stroke: '#e56b8a', 'stroke-width': 1 }),
    trazo('M20.8 29v5.5', { stroke: ORO, 'stroke-width': 1.2 }),
    ['circle', { cx: 20.8, cy: 36.3, r: 1.6, fill: ORO, stroke: '#7a4d16', 'stroke-width': .6 }],
    trazo('M43.2 29v5.5', { stroke: ORO, 'stroke-width': 1.2 }),
    ['circle', { cx: 43.2, cy: 36.3, r: 1.6, fill: ORO, stroke: '#7a4d16', 'stroke-width': .6 }],
    trazo('M27 44.5Q32 49.5 37 44.5', { stroke: ORO, 'stroke-width': 2.2, 'stroke-dasharray': '0.1 3.2' }),
    ['circle', { cx: 32, cy: 49.4, r: 1.7, fill: ORO, stroke: 'none' }],
    trazo('M20 53Q32 59 44 53', { stroke: ORO, 'stroke-width': 1.3, opacity: '.9' }),
    ['circle', { cx: 27, cy: 56.5, r: .8, fill: ORO, stroke: 'none', opacity: '.8' }],
    ['circle', { cx: 37, cy: 56.5, r: .8, fill: ORO, stroke: 'none', opacity: '.8' }],
  ],
  hombre: [
    ['path', {
      d: 'M12 53C14 47 20.5 43.5 27.5 42L28 38H36L36.5 42C43.5 43.5 50 47 52 53Z',
      fill: '#22304f', stroke: ORO, 'stroke-width': 1.2, 'stroke-linejoin': 'round',
    }],
    ['path', { d: 'M28 34H36L36.5 44.5Q32 47 27.5 44.5Z', fill: '#c68a5c', stroke: 'none' }],
    ['path', {
      d: 'M32 11.5C39.5 11.5 43.8 17 43.8 24.5C43.8 30.5 40.5 36.5 36.8 39.4C34.2 41.4 29.8 41.4 27.2 39.4C23.5 36.5 20.2 30.5 20.2 24.5C20.2 17 24.5 11.5 32 11.5Z',
      fill: '#dda878', stroke: '#7c4a2d', 'stroke-width': 1, 'stroke-linejoin': 'round',
    }],
    ['path', {
      d: 'M23 30C25 37 28.5 40.5 32 40.8C35.5 40.5 39 37 41 30C40 34.5 37.5 36.8 34 37.3H30C26.5 36.8 24 34.5 23 30Z',
      fill: '#241611', stroke: 'none', opacity: '.92',
    }],
    ['path', {
      d: 'M20.2 23C20 13.5 24.8 9 32.5 9.2C40.5 9.4 44 14 43.8 23C42 17 38.5 14.8 32 15C25.5 15.2 21.8 17.8 20.2 23Z',
      fill: '#17100d', stroke: ORO, 'stroke-width': .7, 'stroke-linejoin': 'round',
    }],
    ['path', { d: 'M20.4 22.5h2.6l-.6 8.5-2.2-1Z', fill: '#17100d', stroke: 'none' }],
    ['path', { d: 'M43.6 22.5h-2.6l.6 8.5 2.2-1Z', fill: '#17100d', stroke: 'none' }],
    trazo('M24.6 25.2L29.6 24.6', { stroke: '#241611', 'stroke-width': 1.8 }),
    trazo('M34.4 24.6L39.4 25.2', { stroke: '#241611', 'stroke-width': 1.8 }),
    ['circle', { cx: 27.2, cy: 28.2, r: 1, fill: '#241611', stroke: 'none' }],
    ['circle', { cx: 36.8, cy: 28.2, r: 1, fill: '#241611', stroke: 'none' }],
    trazo('M25.4 28.4Q27.2 27.2 29 28.4', { stroke: '#241611', 'stroke-width': 1.1 }),
    trazo('M35 28.4Q36.8 27.2 38.6 28.4', { stroke: '#241611', 'stroke-width': 1.1 }),
    trazo('M32 27.5L31.3 31Q32.2 31.8 33.2 31.3', { stroke: '#a06a42', 'stroke-width': 1 }),
    trazo('M29 34.2Q32 35.6 35 34.2', { stroke: '#e8b48c', 'stroke-width': 1.2 }),
    ['path', { d: 'M29.8 45.5L32 50.5 34.2 45.5Z', fill: '#c68a5c', stroke: 'none' }],
    trazo('M26.8 43.8L32 51.5 37.2 43.8', { stroke: '#cfd6e4', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }),
    trazo('M28.5 46Q32 51 35.5 46', { stroke: ORO, 'stroke-width': 2.2, 'stroke-dasharray': '0.1 2.8' }),
    trazo('M19 50Q24 47.5 28 47', { stroke: ORO, 'stroke-width': 1, opacity: '.55' }),
    trazo('M45 50Q40 47.5 36 47', { stroke: ORO, 'stroke-width': 1, opacity: '.55' }),
  ],
};

/** SVG del avatar ilustrado ('mujer' | 'hombre'); cualquier otro valor cae en 'mujer'. */
export function avatar(genero, clase = '') {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('class', `avatar-svg ${clase}`.trim());
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [etiqueta, atributos] of (AVATARES[genero] || AVATARES.mujer)) {
    const nodo = document.createElementNS(NS, etiqueta);
    for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, String(valor));
    svg.append(nodo);
  }
  return svg;
}

export function icono(nombre, clase = '') {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', `icono ${clase}`.trim());
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [etiqueta, atributos] of (ICONOS[nombre] || [])) {
    const nodo = document.createElementNS(NS, etiqueta);
    for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, String(valor));
    svg.append(nodo);
  }
  return svg;
}

/** Rellena los huecos `<span data-icono="nombre"></span>` del documento (una sola vez cada uno). */
export function pintarIconos(raiz = document) {
  for (const hueco of raiz.querySelectorAll('[data-icono]')) {
    if (hueco.dataset.pintado === '1') continue;
    hueco.dataset.pintado = '1';
    hueco.prepend(icono(hueco.dataset.icono));
  }
}
