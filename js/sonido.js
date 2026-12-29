// Sonidos sintetizados con Web Audio: sin archivos, sin descargas y sin permisos.
// El contexto se crea recién con el primer gesto del usuario (política de autoplay de los navegadores).

export function crearSonido(estaActivo = () => true) {
  let ctx = null;

  function contexto() {
    if (ctx) return ctx;
    const Clase = window.AudioContext || window.webkitAudioContext;
    if (!Clase) return null;
    try {
      ctx = new Clase();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function tono(freq, duracion, { tipo = 'sine', volumen = 0.05, retraso = 0, desliz = 0 } = {}) {
    if (!estaActivo()) return;
    const ac = contexto();
    if (!ac) return;
    try {
      if (ac.state === 'suspended') ac.resume();
      const t0 = ac.currentTime + retraso;
      const osc = ac.createOscillator();
      const ganancia = ac.createGain();
      osc.type = tipo;
      osc.frequency.setValueAtTime(freq, t0);
      if (desliz) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + desliz), t0 + duracion);
      ganancia.gain.setValueAtTime(0.0001, t0);
      ganancia.gain.exponentialRampToValueAtTime(volumen, t0 + 0.012);
      ganancia.gain.exponentialRampToValueAtTime(0.0001, t0 + duracion);
      osc.connect(ganancia).connect(ac.destination);
      osc.start(t0);
      osc.stop(t0 + duracion + 0.03);
    } catch {
      // audio no disponible: seguimos en silencio
    }
  }

  return {
    /** Tintineo corto al tirar el dado. */
    dado() {
      tono(220, 0.05, { tipo: 'triangle', volumen: 0.05 });
      tono(330, 0.05, { tipo: 'triangle', volumen: 0.05, retraso: 0.07 });
      tono(440, 0.07, { tipo: 'triangle', volumen: 0.05, retraso: 0.14 });
    },
    /** Acorde suave al aparecer una carta. */
    carta() {
      tono(392, 0.35, { volumen: 0.035 });
      tono(587.33, 0.4, { volumen: 0.03, retraso: 0.06 });
    },
    /** Chispa al sumar puntos. */
    chispa() {
      tono(523.25, 0.12, { volumen: 0.045 });
      tono(659.25, 0.14, { volumen: 0.04, retraso: 0.08 });
      tono(783.99, 0.22, { volumen: 0.04, retraso: 0.16 });
    },
    /** Cierre de la noche. */
    final() {
      [392, 493.88, 587.33, 783.99].forEach((f, i) => {
        tono(f, 0.5, { volumen: 0.035, retraso: i * 0.11 });
      });
    },
    /** Pausa: dos notas graves y suaves. */
    pausa() {
      tono(196, 0.3, { tipo: 'sine', volumen: 0.04, desliz: -30 });
      tono(146.83, 0.45, { tipo: 'sine', volumen: 0.035, retraso: 0.14 });
    },
    /** Terminó el tiempo de una carta. */
    tiempo() {
      tono(880, 0.12, { tipo: 'triangle', volumen: 0.05 });
      tono(880, 0.18, { tipo: 'triangle', volumen: 0.05, retraso: 0.18 });
    },
  };
}
