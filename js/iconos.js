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
  mundo: [
    circulo(12, 12, 8.5),
    ['path', { d: 'M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z' }],
  ],
  chat: [
    ['path', { d: 'M20.5 11.5a8 8 0 0 1-11.4 7.3L3.8 20.2l1.2-4.1A8 8 0 1 1 20.5 11.5z' }],
    circulo(8.4, 11.4, 1.15, true),
    circulo(12, 11.4, 1.15, true),
    circulo(15.6, 11.4, 1.15, true),
  ],

  // Categorías del tablero: emblemas rellenos estilo sello dorado (siluetas con detalle oscuro)
  inicio: [
    ['path', { d: 'M5 21V5.2' }],
    circulo(5, 3.8, 1.4, true),
    ['path', { d: 'M5 5.6h12l-2.6 4L17 13.6H5Z', fill: 'currentColor', stroke: 'none', opacity: '.95' }],
    ['path', { d: 'M3 21h4' }],
  ],
  verdad: [
    ['path', { d: 'M11 11l8.5 8.5M17.5 16.5l3-3M20 19.5l2-2', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round', fill: 'none' }],
    ['circle', { cx: 7.5, cy: 7.5, r: 4.6, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.8 }],
    circulo(7.5, 7.5, 1.5, true),
    circulo(18.6, 5.6, 1.1, true),
  ],
  reto: [
    ['path', { d: 'M12.2 2.4C13.2 6 17.2 8.6 17.2 13.6A5.6 5.6 0 1 1 6.4 13.6C6.4 10 8.6 7.9 10.1 5.9C10.4 8 11.1 9.3 12.2 10.1C11.5 7.4 11.7 4.6 12.2 2.4Z', fill: 'currentColor', stroke: 'none', opacity: '.95' }],
    ['path', { d: 'M12.1 11.6C13.1 13.1 14.6 14.4 14.6 16.3A2.8 2.8 0 1 1 9 16.3C9 14.2 10.9 13 12.1 11.6Z', fill: '#170812', stroke: 'none', opacity: '.4' }],
    circulo(19.6, 6.4, 1, true),
    circulo(4.2, 9.4, .9, true),
  ],
  beso: [
    ['path', { d: 'M2.4 12Q6.8 5.4 12 9.8Q17.2 5.4 21.6 12Q17.2 17.8 12 18.4Q6.8 17.8 2.4 12Z', fill: 'currentColor', stroke: 'none', opacity: '.95' }],
    ['path', { d: 'M4.2 12.4Q12 15 19.8 12.4', stroke: '#170812', 'stroke-width': 1.3, fill: 'none', opacity: '.55' }],
    ['ellipse', { cx: 9, cy: 9.2, rx: 2.1, ry: 1, transform: 'rotate(-18 9 9.2)', fill: '#ffffff', stroke: 'none', opacity: '.4' }],
    circulo(19.8, 4.4, 1, true),
  ],
  caricia: [
    ['path', { d: 'M20.2 3.2C12.2 3.8 5.6 8.4 4.2 16.4C3.8 18.9 4.4 20.9 4.4 20.9C4.4 20.9 7 20.6 9.6 19.2C16.6 15.7 20.2 9.4 20.2 3.2Z', fill: 'currentColor', stroke: 'none', opacity: '.95' }],
    ['path', { d: 'M5.8 19.4C9.2 13 13.8 8.2 18.6 5.1', stroke: '#170812', 'stroke-width': 1.3, fill: 'none', opacity: '.55' }],
    ['path', { d: 'M8.6 14.6l3.4.2M11.4 10.8l3.2.4M14.6 7.2l2.8.6', stroke: '#170812', 'stroke-width': 1, fill: 'none', opacity: '.45' }],
  ],
  charla: [
    ['path', { d: 'M3.2 3.4h8.6c0 3.8-2 6.4-4.3 6.4S3.2 7.2 3.2 3.4Z', fill: 'currentColor', stroke: 'none', opacity: '.95' }],
    ['path', { d: 'M12.2 3.4h8.6c0 3.8-2 6.4-4.3 6.4s-4.3-2.6-4.3-6.4Z', fill: 'currentColor', stroke: 'none', opacity: '.85' }],
    ['path', { d: 'M7.5 9.8v5.4M4.6 16.4h5.8M16.5 9.8v5.4M13.6 16.4h5.8', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', fill: 'none' }],
    linea(5, 20.4, 10, 20.4),
    linea(14, 20.4, 19, 20.4),
    circulo(9.2, 5.6, .9, true),
    circulo(14.6, 6.2, .7, true),
    ['path', { d: 'M12 1.6l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z', fill: 'currentColor', stroke: 'none' }],
  ],
  sorpresa: [
    ['path', { d: 'M11.6 6.8C11 4.4 9.4 2.9 7.2 2.2M12.4 6.6C12.6 4 13.8 2.4 15.8 1.6M12 6.4V2.6', stroke: 'currentColor', 'stroke-width': 1.5, fill: 'none', 'stroke-linecap': 'round' }],
    ['path', { d: 'M2.8 9.2C5.8 6.4 9.4 5.9 12 8.1C14.6 5.9 18.2 6.4 21.2 9.2C20.3 13.8 17.6 16.9 14.6 17.2C13.4 15.8 10.6 15.8 9.4 17.2C6.4 16.9 3.7 13.8 2.8 9.2Z', fill: 'currentColor', stroke: 'none', opacity: '.95' }],
    ['ellipse', { cx: 8, cy: 11.2, rx: 1.9, ry: 1.15, fill: '#170812', stroke: 'none' }],
    ['ellipse', { cx: 16, cy: 11.2, rx: 1.9, ry: 1.15, fill: '#170812', stroke: 'none' }],
    circulo(12, 20.4, 1, true),
  ],
  encuentro: [
    ['circle', { cx: 9, cy: 13.5, r: 5.4, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6 }],
    ['circle', { cx: 15, cy: 13.5, r: 5.4, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6 }],
    ['path', { d: 'M12.6 7.6 15 4.6l2.4 3L15 10.6z', fill: 'currentColor', stroke: 'none' }],
    circulo(9, 18.6, 1, true),
  ],
  final: [
    ['path', { d: 'M19.5 14.8A8.3 8.3 0 1 1 9.8 4.6a6.8 6.8 0 0 0 9.7 10.2z', fill: 'currentColor', stroke: 'none', opacity: '.95' }],
    ['path', { d: 'M18.4 2.8l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z', fill: 'currentColor', stroke: 'none' }],
    ['ellipse', { cx: 12, cy: 13, rx: 10, ry: 4.2, transform: 'rotate(-18 12 13)', 'stroke-dasharray': '2.4 2.6' }],
  ],

};

// Fotografía real (Pexels, licencia libre) para emblemas de categoría y avatares.
// Si una imagen no carga, icono()/avatar() caen a la versión SVG de respaldo.
const FOTOS_CATEGORIA = {
  inicio: 'iconos/foto-inicio.jpg',
  verdad: 'iconos/foto-verdad.jpg',
  reto: 'iconos/foto-reto.jpg',
  beso: 'iconos/foto-beso.jpg',
  caricia: 'iconos/foto-caricia.jpg',
  charla: 'iconos/foto-charla.jpg',
  sorpresa: 'iconos/foto-sorpresa.jpg',
  encuentro: 'iconos/foto-encuentro.jpg',
  final: 'iconos/foto-final.jpg',
};

const FOTOS_AVATAR = {
  mujer: 'iconos/avatar-mujer.jpg',
  hombre: 'iconos/avatar-hombre.jpg',
};

/** Avatar fotográfico de un jugador ('mujer' | 'hombre'); con respaldo SVG si la foto no carga. */
export function avatar(genero, clase = '') {
  const archivo = FOTOS_AVATAR[genero] || FOTOS_AVATAR.mujer;
  const img = document.createElement('img');
  img.src = archivo;
  img.alt = '';
  img.setAttribute('aria-hidden', 'true');
  img.className = `avatar-svg ${clase}`.trim();
  img.loading = 'lazy';
  img.decoding = 'async';
  img.addEventListener('error', () => {
    img.replaceWith(avatarSvg(genero, clase));
  }, { once: true });
  return img;
}

function avatarSvg(genero, clase = '') {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('class', `avatar-svg ${clase}`.trim());
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  for (const [etiqueta, atributos] of (AVATARES_SVG[genero] || AVATARES_SVG.mujer)) {
    const nodo = document.createElementNS(NS, etiqueta);
    for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, String(valor));
    svg.append(nodo);
  }
  return svg;
}

const ORO = '#eec27d';
const ORO_SUAVE = '#f0c98f';
const trazo = (d, extra = {}) => ['path', { d, fill: 'none', stroke: ORO_SUAVE, 'stroke-width': 1.3, 'stroke-linecap': 'round', ...extra }];

/** Respaldo vectorial de los avatares (sólo si la fotografía no carga). */
const AVATARES_SVG = {
  mujer: [
    ['circle', { cx: 32, cy: 9.5, r: 4.2, fill: '#3a1128', stroke: ORO, 'stroke-width': 1.4 }],
    ['path', {
      d: 'M32 11C39.5 11 44.5 16.5 44.5 24.5C44.5 29.5 42.8 33.5 40 36.8C38.6 38.4 37.6 40.4 37.2 42.6C42 44.4 47.5 47.6 50.6 52.6C52 55 51.4 58.5 49.5 60H14.5C12.6 58.5 12 55 13.4 52.6C16.5 47.6 22 44.4 26.8 42.6C26.4 40.4 25.4 38.4 24 36.8C21.2 33.5 19.5 29.5 19.5 24.5C19.5 16.5 24.5 11 32 11Z',
      fill: '#3a1128', stroke: ORO, 'stroke-width': 1.5, 'stroke-linejoin': 'round',
    }],
    trazo('M21 22C21.5 14.5 26.5 10 33 10.5C40.5 11 44 16.5 43.8 23.5', { opacity: '.85' }),
    trazo('M28.2 33.2Q32 35.8 35.8 33.2Q32 34.6 28.2 33.2Z', { stroke: 'none', fill: '#e56b8a' }),
  ],
  hombre: [
    ['path', {
      d: 'M32 10.5C39.5 10.5 44 15.5 44 23C44 26 43.4 28.6 42.3 31C41 34.6 38.4 37.8 36.2 39.6V44.5C41.5 46.2 47.5 49.6 50.4 54.4C51.7 56.7 51 59.6 48.8 60.5H15.2C13 59.6 12.3 56.7 13.6 54.4C16.5 49.6 22.5 46.2 27.8 44.5V39.6C25.6 37.8 23 34.6 21.7 31C20.6 28.6 20 26 20 23C20 15.5 24.5 10.5 32 10.5Z',
      fill: '#131a2c', stroke: ORO, 'stroke-width': 1.5, 'stroke-linejoin': 'round',
    }],
    trazo('M25 34.5Q32 40.5 39 34.5', { opacity: '.75' }),
    trazo('M26.8 45.5L32 54L37.2 45.5', { 'stroke-linejoin': 'round' }),
  ],
};

export function icono(nombre, clase = '') {
  // Las categorías del tablero usan fotografía real; si no carga, se dibuja el SVG de respaldo.
  if (FOTOS_CATEGORIA[nombre]) {
    const img = document.createElement('img');
    img.src = FOTOS_CATEGORIA[nombre];
    img.alt = '';
    img.setAttribute('aria-hidden', 'true');
    img.className = `icono icono-foto ${clase}`.trim();
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', () => {
      const svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('class', img.className);
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      for (const [etiqueta, atributos] of (ICONOS[nombre] || [])) {
        const nodo = document.createElementNS(NS, etiqueta);
        for (const [clave, valor] of Object.entries(atributos)) nodo.setAttribute(clave, String(valor));
        svg.append(nodo);
      }
      img.replaceWith(svg);
    }, { once: true });
    return img;
  }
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
