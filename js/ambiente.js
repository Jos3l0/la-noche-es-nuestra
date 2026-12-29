// Ambiente: brasas flotantes (rosas y doradas) sobre un canvas fijo detrás del contenido.
// Respeta prefers-reduced-motion (no anima) y el modo discreto (se apaga), y se pausa
// cuando la pestaña no está visible para no gastar batería.

const CANTIDAD = 42;
const COLORES = ['255, 92, 122', '240, 138, 164', '238, 194, 125', '255, 209, 138'];

export function iniciarAmbiente() {
  const canvas = document.querySelector('#ambiente');
  if (!canvas || canvas.getContext('2d') === null) return;
  const ctx = canvas.getContext('2d');
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let ancho = 0;
  let alto = 0;
  let raf = 0;
  let visible = !document.hidden;
  let particulas = [];

  function discreto() {
    return document.documentElement.dataset.discreto === 'true';
  }

  function crearParticulas() {
    particulas = Array.from({ length: CANTIDAD }, () => ({
      x: Math.random() * ancho,
      y: Math.random() * alto,
      r: 0.8 + Math.random() * 2.4,
      color: COLORES[Math.floor(Math.random() * COLORES.length)],
      velocidadY: 0.12 + Math.random() * 0.35,
      balanceo: Math.random() * Math.PI * 2,
      amplitud: 8 + Math.random() * 22,
      alfa: 0.25 + Math.random() * 0.55,
      pulso: Math.random() * Math.PI * 2,
    }));
  }

  function redimensionar() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    ancho = window.innerWidth;
    alto = window.innerHeight;
    canvas.width = Math.round(ancho * dpr);
    canvas.height = Math.round(alto * dpr);
    canvas.style.width = `${ancho}px`;
    canvas.style.height = `${alto}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    crearParticulas();
    if (reducido) pintar(0);
  }

  function pintar(tiempo) {
    ctx.clearRect(0, 0, ancho, alto);
    for (const p of particulas) {
      const x = p.x + Math.sin(p.balanceo + tiempo * 0.0004) * p.amplitud;
      const y = ((p.y - tiempo * 0.001 * p.velocidadY * 60) % (alto + 20) + alto + 20) % (alto + 20) - 10;
      const alfa = p.alfa * (0.7 + 0.3 * Math.sin(p.pulso + tiempo * 0.0012));
      const brillo = ctx.createRadialGradient(x, y, 0, x, y, p.r * 4);
      brillo.addColorStop(0, `rgba(${p.color},${alfa})`);
      brillo.addColorStop(1, `rgba(${p.color},0)`);
      ctx.fillStyle = brillo;
      ctx.beginPath();
      ctx.arc(x, y, p.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function paso(tiempo) {
    if (visible && !discreto()) pintar(tiempo);
    else ctx.clearRect(0, 0, ancho, alto);
    raf = requestAnimationFrame(paso);
  }

  if (reducido) {
    redimensionar();
    return;
  }

  redimensionar();
  window.addEventListener('resize', redimensionar, { passive: true });
  document.addEventListener('visibilitychange', () => {
    visible = !document.hidden;
  });
  raf = requestAnimationFrame(paso);
  // Sin cancelación: la página vive lo mismo que la sesión (SPA de una sola vista).
  void raf;
}
