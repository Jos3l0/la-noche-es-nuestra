// Cliente de sala a distancia: WebSocket contra el Durable Object /sala/CODIGO.
// El servidor es un relé ciego; el anfitrión lleva la autoridad del juego (ver app.js).

const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/** Código de sala de 6 caracteres (sin caracteres ambiguos como 0/O o 1/I). */
export function generarCodigo() {
  let codigo = '';
  for (let i = 0; i < 6; i++) {
    codigo += ALFABETO[Math.floor(Math.random() * ALFABETO.length)];
  }
  return codigo;
}

/** Abre la conexión con la sala y devuelve { enviar, cerrar, abierta }. */
export function crearConexion(codigo, { alRecibir, alCambiarEstado } = {}) {
  const protocolo = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const ws = new WebSocket(`${protocolo}//${location.host}/sala/${codigo}`);

  ws.addEventListener('open', () => alCambiarEstado?.('abierta'));
  ws.addEventListener('message', (evento) => {
    try {
      const mensaje = JSON.parse(evento.data);
      alRecibir?.(mensaje);
    } catch {
      // mensaje no-JSON: el relé deja pasar todo, acá sólo importa nuestro protocolo
    }
  });
  ws.addEventListener('close', () => alCambiarEstado?.('cerrada'));
  ws.addEventListener('error', () => alCambiarEstado?.('error'));

  return {
    enviar(objeto) {
      if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(objeto));
      return ws.readyState === WebSocket.OPEN;
    },
    cerrar() {
      try { ws.close(); } catch { /* ya estaba cerrada */ }
    },
    get abierta() {
      return ws.readyState === WebSocket.OPEN;
    },
  };
}
