// Íconos SVG armados con nodos del DOM (sin innerHTML), para no depender de fuentes externas.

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

  // Categorías del tablero
  inicio: [
    ['path', { d: 'M5 21V4' }],
    ['path', { d: 'M5 5h12l-2 4 2 4H5' }],
  ],
  verdad: [
    ['path', { d: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z' }],
    circulo(12, 12, 3),
  ],
  reto: [['path', { d: 'M13 2 4 14h6l-1 8 9-12h-6z' }]],
  beso: [['path', { d: 'M12 21s-7-4.35-9.5-8.5C.6 9.3 2.6 5.5 6.3 5.5c2 0 3.4 1 4.7 2.6C12.3 6.5 13.7 5.5 15.7 5.5c3.7 0 5.7 3.8 3.8 7-2.5 4.15-9.5 8.5-9.5 8.5z' }]],
  caricia: [
    ['path', { d: 'M8 13V5a1.5 1.5 0 0 1 3 0v6' }],
    ['path', { d: 'M11 11V4a1.5 1.5 0 0 1 3 0v7' }],
    ['path', { d: 'M14 11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6v-3a1.5 1.5 0 0 1 3 0v2' }],
  ],
  charla: [['path', { d: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z' }]],
  sorpresa: [
    ['path', { d: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z' }],
    ['path', { d: 'M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z' }],
  ],
  encuentro: [circulo(9, 12, 5), circulo(15, 12, 5)],
  final: [
    ['path', { d: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z' }],
    ['path', { d: 'M18 3l.7 1.8L20.5 5.5l-1.8.7L18 8l-.7-1.8-1.8-.7 1.8-.7z' }],
  ],
};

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
