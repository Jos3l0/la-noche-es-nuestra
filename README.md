# La Noche es Nuestra

Juego web para parejas: un tablero de 36 casillas, un dado y cartas de complicidad. Para mayores de 18. Sin cuentas, sin servidor, sin conexión una vez instalado — todo queda en el navegador de ustedes.

**Cómo se juega:** cada uno tira el dado y avanza su ficha. La casilla reparte una carta (Confesión, Desafío, Beso, Caricia, Brindis, Sorpresa); si caen juntos, un Encuentro. Al hacer una carta suman chispas compartidas; «Paso» nunca penaliza. La intensidad sube por tramos del tablero hasta el techo que elijan (Coqueto, Picante o Íntimo). Llegar a la casilla final cierra la noche. Pueden escribir sus propias cartas y mezclarlas con el mazo original. El botón **Pausa** (o Esc) frena todo, siempre.

## En vivo

- **Juego:** https://la-noche-es-nuestra.jose-44b.workers.dev (Cloudflare Pages)
- **Código:** https://github.com/Jos3l0/la-noche-es-nuestra
- **Redeploy:** `npm run deploy`

## Correrlo

```bash
npm start   # python3 -m http.server 4173 → http://localhost:4173
```

O serví la carpeta con cualquier servidor estático (nginx, Apache, `npx serve`). Para instalarla como PWA hace falta HTTPS o `localhost`.

## Probarlo

```bash
npm test         # 24 tests de la lógica (node --test)
npm run coverage # cobertura de juego.js / datos.js
npm run e2e      # flujo completo en Chromium (Playwright) + capturas
```

## Estructura

```
index.html          shell (pantallas, diálogos, CSP)
css/estilos.css     tema nocturno, mobile-first, modo discreto
js/juego.js         lógica pura de reglas (testeable con Node)
js/datos.js         tablero, categorías y las 93 cartas
js/app.js           interfaz, eventos y diálogos
js/estado.js        persistencia local (localStorage)
js/iconos.js        SVG inline · js/sonido.js  WebAudio
sw.js · manifest.webmanifest   PWA offline
tests/              unitarios + E2E
```

Documentación completa (concepto, reglas, arquitectura, seguridad, guías aplicadas y roadmap): [DOCUMENTACION.md](DOCUMENTACION.md).

Sin dependencias de runtime ni paso de build: JS vanilla con módulos ES, como elgritosagrado.com.
