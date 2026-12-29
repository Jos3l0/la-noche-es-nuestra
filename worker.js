// Worker de «La Noche es Nuestra»: sirve el juego (assets) y puentea las salas a distancia.
// Cada sala es un Durable Object con un WebSocket por jugador: reenvía cada mensaje
// al otro teléfono, sin guardar estado del juego ni ver el contenido (relé ciego).

export class Sala {
  constructor(ctx) {
    this.ctx = ctx;
    this.sockets = new Set();
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('La Noche es Nuestra — sala a distancia', { status: 426 });
    }
    const pareja = new WebSocketPair();
    const cliente = pareja[0];
    const servidor = pareja[1];
    servidor.accept();

    const yaHabia = this.sockets.size > 0;
    this.sockets.add(servidor);
    if (yaHabia) {
      for (const otro of this.sockets) {
        if (otro !== servidor) {
          try { otro.send(JSON.stringify({ tipo: 'sistema', evento: 'par-entró' })); } catch { /* ya se fue */ }
        }
      }
    }

    servidor.addEventListener('message', (evento) => {
      for (const otro of this.sockets) {
        if (otro !== servidor) {
          try { otro.send(evento.data); } catch { /* ya se fue */ }
        }
      }
    });

    servidor.addEventListener('close', () => {
      this.sockets.delete(servidor);
      for (const otro of this.sockets) {
        try { otro.send(JSON.stringify({ tipo: 'sistema', evento: 'par-salió' })); } catch { /* ya se fue */ }
      }
    });

    return new Response(null, { status: 101, webSocket: cliente });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.startsWith('/sala/')) {
      const codigo = (url.pathname.split('/')[2] || '').toUpperCase();
      if (!/^[A-Z0-9]{6}$/.test(codigo)) {
        return new Response('Código de sala inválido', { status: 400 });
      }
      const id = env.SALA.idFromName(codigo);
      return env.SALA.get(id).fetch(request);
    }

    return env.ASSETS.fetch(request);
  },
};
