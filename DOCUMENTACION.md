# La Noche es Nuestra — documentación del proyecto

Juego web erótico-sugerente para parejas: tablero de 36 casillas + dado + cartas, en el navegador, sin cuentas, sin servidor y sin conexión una vez instalado. Todo lo que la pareja escribe queda sólo en su dispositivo.

> **Aviso de skills activadas.** Este proyecto se construyó con tres skills cargadas explícitamente:
>
> - **`ghostwriter`** — escritura creativa: define la voz del juego (rioplatense íntima, sugerente, nunca explícita ni vulgar), el tono de las 93 cartas originales y los textos de interfaz.
> - **`modern-web-guidance`** — obligatoria para HTML/CSS/JS de cliente: guías de `dialog`, `motion`, `accessibility`, `security` e `install-web-app` recuperadas y aplicadas (ver sección dedicada, con citas textuales).
> - **`tdd-workflow`** — tests primero (fase RED), implementación después (GREEN) y cobertura ≥ 80 % como meta.

---

## 1. Concepto

**«La Noche es Nuestra»**: un tablero, un dado y ganas de quedarse despiertos.

- Dos jugadores, dos fichas, una misma noche. No hay perdedores: las **chispas** se suman entre los dos.
- El contenido es **+18, sugerente y no explícito**. Lo explícito, si la pareja lo quiere, lo agregan ellos en sus propias cartas (editor incluido). El juego nunca sube de tono solo: hay un techo de intensidad elegido al empezar.
- Seguridad ante todo: **puerta de edad**, **palabra clave** acordada, botón **Pausa** siempre visible (también sobre una carta), tecla **Esc**, y **modo discreto** (título neutro «Noche», paleta sobria) por si alguien mira la pantalla.
- Privacidad total: `localStorage` del navegador. Sin cuentas, sin servidor, sin analítica, sin red. La PWA funciona offline tras la primera carga.

Inspiración técnica: elgritosagrado.com — JS vanilla con módulos ES, Canvas/DOM, CSS propio, `localStorage` y PWA. Acá se mantuvo la misma receta (cero dependencias de runtime, cero build) con la lógica separada de la interfaz para poder testearla con Node.

## 2. Tono y escritura (ghostwriter)

La skill `ghostwriter` calibró la voz en tres capas:

- **Interfaz** — voseo rioplatense, cálido y cómplice, sin eufemismos pudorosos ni vulgaridad: «Tirá el dado», «Si algo no les copa, Paso y sigue el otro turno».
- **Cartas** — cortas, concretas, actuables en el acto (una acción, no una escena). Nivel 1 coquetea, nivel 2 invita, nivel 3 sugiere sin describir. Nada de anatomía explícita: el cuerpo lo ponen los jugadores.
- **Seguridad** — los textos de pausa y consentimiento son directos y sin rodeos: «Cualquiera de los dos puede frenar en cualquier momento, sin dar motivos».

## 3. Reglas del juego

| Elemento | Regla |
|---|---|
| Tablero | 36 casillas (0 = Inicio, 35 = Final), recorrido en serpiente 6×6. |
| Dado | 1–6. Cada turno se tira una vez; la ficha avanza y la casilla manda. |
| Llegada | No hace falta número exacto: pasarse de la meta también cuenta como llegada. |
| Categorías | `verdad` Confesión · `reto` Desafío · `beso` · `caricia` · `charla` Brindis · `sorpresa`. |
| Encuentro | Caer en la casilla de la pareja abre carta de Encuentro (se juega de a dos) y suma **+1 chispa extra** al hacerla. |
| Final | La casilla 35 reparte la carta de cierre «La noche es nuestra» (usa el nivel máximo elegido). Hacerla o pasarla cierra la noche. |

### Intensidad (la temperatura sube sola)

- Tres tramos según la ficha líder: casillas 0–11 → nivel 1, 12–23 → nivel 2, 24–35 → nivel 3.
- **Techo elegido por la pareja** (`nivelMax`): 1 Coqueto · 2 Picante · 3 Íntimo. Nunca salen cartas por encima del techo, salvo que el mazo propio no tenga ninguna carta válida (fallback deliberado para no trabar la noche; ver `elegirCarta`).
- Al sortear, las cartas del nivel del techo pesan ×3, las del nivel anterior ×2 y las restantes ×1.
- La carta final se sortea siempre hasta el techo elegido, no hasta el tramo.

### Puntos («chispas»)

- Compartidas entre los dos. Al tocar **«Hecho»** se suma el nivel de la carta (1, 2 o 3) más el bono de encuentro si aplica.
- **«Paso»** no suma ni penaliza: el turno pasa al otro. Sin preguntas.
- Las estadísticas (noches jugadas, chispas totales, récord por noche, última fecha) se cierran una sola vez al terminar la noche, con `cerrarNoche()`.

### Pausa y seguridad

- Botón **Pausa** en la cabecera durante el juego, palabra clave hablada en voz alta, o tecla **Esc** en la pantalla de juego.
- La pausa se abre incluso **encima de una carta** (`showModal()` anidado). Desde ahí: «Seguimos» (reanuda; si había una carta pendiente, vuelve a abrirse) o «Terminar por hoy» (cierra la noche sin resolver la carta en juego).
- El diálogo de pausa usa `closedby="none"` con botones explícitos: salir de una pausa debe ser una decisión, no un Esc accidental. La guarda real vive en el handler de `cancel` (degradación elegante donde `closedby` no existe; ver guía citada en la sección modern-web-guidance).

## 4. Contenido

- **93 cartas originales** en `js/datos.js`: verdad 15 · reto 15 · beso 12 · caricia 12 · charla 12 · sorpresa 12 · encuentro 9 · final 6. IDs con prefijo por tipo (`ver-1-01`, …). 17 cartas llevan `segundos` (temporizador opcional en pantalla, con botón Iniciar/Pausar).
- **Cartas propias**: editor en «Nuestras cartas». Se validan con `normalizarPropia()` (tipo válido, nivel 1–3, texto recortado a 180 caracteres), se guardan con `propia: true` y se mezclan en el mazo. Con «Sólo nuestras cartas» activado, el mazo original se ignora. Límite de seguridad: 300 cartas propias.
- Si un mazo se queda sin cartas para una casilla, la tirada pasa el turno con un aviso («No hay cartas disponibles…»), nunca rompe la partida.
- Las cartas ya usadas no se repiten hasta agotar el pool; al agotarse, el pool se reinicia.

## 5. Arquitectura

Sin framework, sin build, sin dependencias de runtime. Módulos ES nativos.

```
la-noche-es-nuestra/
├── index.html              # Shell: pantallas + <dialog>s + CSP. Una sola página.
├── css/
│   └── estilos.css         # Tema nocturno burdeos/dorado, mobile-first, modo discreto.
├── js/
│   ├── datos.js            # CATEGORIAS, NIVELES, TABLERO (36) y las 93 cartas.
│   ├── juego.js            # Lógica pura y testeable (sin DOM ni storage).
│   ├── estado.js           # Persistencia localStorage con fallback en memoria.
│   ├── app.js              # Interfaz: pantallas, eventos, diálogos, reloj, toasts.
│   ├── iconos.js           # SVG inline armados con DOM (sin innerHTML).
│   └── sonido.js           # WebAudio: tonos sintetizados (dado, carta, chispa…).
├── iconos/                 # PWA: svg + png 180/192/512 + maskable (generados con PIL).
├── manifest.webmanifest
├── sw.js                   # Cache-first offline (caché «noche-v1»).
├── tests/
│   ├── juego.test.mjs      # 24 tests unitarios de la lógica (node --test).
│   └── e2e.mjs             # Flujo completo con Playwright + capturas.
├── package.json            # scripts: test · coverage · start · e2e
├── README.md
└── DOCUMENTACION.md        # Este archivo.
```

### Separación lógica / interfaz

`js/juego.js` es **función pura**: entra estado, sale estado nuevo, sin mutaciones ni efectos. Eso permitió escribir los tests antes que la interfaz (TDD) y deja la puerta abierta a empaquetar el mismo núcleo como app el día de mañana.

| Función | Qué hace |
|---|---|
| `tirarDado(rng)` | Entero 1–6; RNG inyectable para tests. |
| `nivelPorTramo(pos)` / `nivelEfectivo(estado)` | Tramo de temperatura y techo efectivo. |
| `cartasActivas(originales, propias, soloPropias)` | Arma el mazo de la noche. |
| `elegirCarta({tipo, techo, cartas, usadas, rng})` | Sorteo ponderado con fallbacks y anti-repetición. |
| `crearPartida({nombres, nivelMax, palabra})` | Estado inicial limpio (nombres recortados, turno al azar). |
| `esPartidaValida(p)` | Valida una partida reanudada desde `localStorage` antes de confiar en ella. |
| `aplicarTirada(estado, dado, cartas)` | Mueve la ficha, resuelve casilla (final/encuentro/tipo) y reparte carta. |
| `resolverCarta(estado, hecho)` | «Hecho» suma chispas; «Paso» no. Pasa el turno o cierra la noche. |
| `terminarNoche(estado)` | Corte por pausa/cansancio: `fase: 'terminada'`, `finalizada: false`. |
| `normalizarPropia(datos)` | Valida y normaliza una carta escrita por la pareja. |
| `cerrarNoche(stats, estado, fecha)` | Acumula estadísticas sin mutar las anteriores. |

Estados de `fase`: `turno` → `carta` → `turno` … → `final` → `terminada`. Al resolver la carta final se marca `finalizada: true`; al cortar con `terminarNoche`, `false`. La pantalla final distingue ambos cierres.

### Modelo de datos (localStorage, prefijo `noche.`)

| Clave | Contenido |
|---|---|
| `noche.ajustes` | `{ edadConfirmada, discreto, sonido }` |
| `noche.perfil` | `{ nombres: [a, b], nivelMax, palabra, soloPropias }` |
| `noche.partida` | Partida en curso (se borra al cerrar la noche). |
| `noche.propias` | Cartas propias escritas por la pareja. |
| `noche.stats` | `{ noches, chispas, record, ultima }` |

`estado.js` envuelve `localStorage` con try/catch y una copia en memoria (`Map`): si el navegador bloquea el almacenamiento (modo privado, cuota), el juego sigue funcionando durante la sesión. Todo dato que viene del storage se revalida al leer (partida con `esPartidaValida`, cartas propias filtradas por tipo/nivel/texto, números acotados).

### Pantallas y diálogos (`index.html` + `app.js`)

Pantallas (sección única visible, foco al título): `inicio` (con «Continuar la noche» si hay partida), `preparar`, `juego` (tablero serpiente 6×6 con fichas, dado animado, termómetro de tramo y leyenda de casillas), `final`, `mazos`, `opciones`, `salida`.

Diálogos nativos `<dialog>` con `showModal()`:

- `dlg-edad` — puerta +18 (`closedby="none"`; Esc no la saltea). «No, gracias» lleva a la pantalla de salida.
- `dlg-carta` — la carta del turno, con llamas de intensidad, marca «De ustedes» si es propia, temporizador opcional y botones «Hecho · +N chispas» / «Paso». Esc abre la pausa encima en vez de cerrar.
- `dlg-pausa` — palabra clave acordada, «Seguimos» / «Terminar por hoy».
- `dlg-como` — las reglas, cortas (`closedby="any"`: es el único descartable con Esc).
- `dlg-confirmar` — confirmación genérica (empezar de nuevo, borrar carta/datos) con `autofocus` en la acción segura.

### Sonido e íconos

- `sonido.js`: WebAudio, sin archivos. El contexto se crea con el primer gesto (política de autoplay) y respeta el ajuste de sonido. Tonos para dado, carta, chispa, pausa, fin de tiempo y cierre de noche.
- `iconos.js`: SVG armados nodo a nodo con `createElementNS` — ningún `innerHTML`, ningún sprite externo. Los íconos PNG de la PWA se generaron con PIL (`/tmp/opencode/hacer_iconos.py`): luna dorada sobre fondo burdeos, versión *maskable* con zona segura al 80 %.

## 6. Seguridad y privacidad

- **CSP por meta** en `index.html`: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; … object-src 'none'; base-uri 'none'; form-action 'self'`.
- **Sin `innerHTML` con datos del usuario**: nombres y cartas propias se pintan con `textContent`. Los íconos se construyen con nodos DOM.
- **Sin red**: cero `fetch` de datos, cero cuentas, cero telemetría. El único tráfico es pedir los propios archivos estáticos.
- La puerta de edad es un gesto de consentimiento, no una verificación real (no hay servidor que verifique nada — esa es justamente la virtud de privacidad del diseño).
- «Borrar todos mis datos» en Opciones limpia las claves `noche.*` (con confirmación) y recarga.

## 7. PWA / offline

- `manifest.webmanifest`: nombre «La Noche es Nuestra», `display: standalone`, `theme_color #150a1b`, íconos 192/512 + maskable.
- `sw.js`: cachea todo el shell al instalar (`cache.addAll`), estrategia **cache-first** con actualización perezosa de lo que falte; las navegaciones sin red caen a `index.html` cacheado. Versión de caché `noche-v1` (subirla al cambiar archivos del shell; las cachés viejas se borran en `activate`).
- El registro del SW sólo ocurre en `https:` o `localhost`/`127.0.0.1` (requisito de contextos seguros); en cualquier otro caso el juego funciona igual, sin offline.

## 8. Pruebas y evidencias

Flujo TDD (`tdd-workflow`): primero los 24 tests en RED, después la implementación hasta GREEN.

```bash
npm test        # node --test tests/juego.test.mjs  → 24/24 OK
npm run coverage # juego.js: 98 % líneas · datos.js: 100 % · total 99,39 % líneas
npm run e2e     # Playwright: flujo completo + capturas en tests/
npm start       # python3 -m http.server 4173
```

El E2E (`tests/e2e.mjs`) levanta su propio servidor estático efímero y verifica en Chromium real: puerta de edad → preparar (Ana/Leo) → tablero de 36 casillas → tirar dado → carta en modal → «Hecho» suma chispas → pausa por botón y por Esc → modo discreto → carta propia guardada y persistida en `localStorage`, sin errores de consola. Deja capturas `captura-carta.png`, `captura-inicio-movil.png` y `captura-inicio-desktop.png` en `tests/`.

Nota de entorno: si la versión de Playwright instalada no coincide con el navegador descargado en `~/.cache/ms-playwright`, el script busca y usa explícitamente el binario de Chromium presente (sin descargar nada).

## 9. Modern Web Guidance aplicada

Guías recuperadas con la skill `modern-web-guidance` (`dialog`, `motion`, `accessibility`, `security`, `install-web-app`) y aplicadas así:

- **`dialog`** — Diálogos nativos con `showModal()`; sin `role="dialog"`, `aria-modal` ni focus trap propios.
  > "Use the native `<dialog>` element for modal and non-modal dialogs. It provides the accessibility semantics, focus handling, top-layer rendering and `Esc` handling that custom overlays have to rebuild by hand."
  > "**DON'T** add `role="dialog"`, `aria-modal`, a focus trap, `inert` toggling or an `Esc` handler."
  > "**DO** put `autofocus` on the safe action (such as Cancel or Keep) in a destructive confirmation."
  > "**DO** choose `closedby` deliberately: `any` (light dismiss and `Esc`), `closerequest` (`Esc` only, the modal default) or `none` (developer-controlled close only)."
  Además: `dialog:modal { overscroll-behavior: contain }` y `dialog::backdrop { overflow: hidden; overscroll-behavior: contain }`, lectura de `returnValue` en `close` con reseteo, y guardas en `cancel` para que la protección no dependa sólo de `closedby`:
  > "`closedby="none"` is ignored the same way: `Esc` fires `cancel` and then closes the dialog. Keep the unsaved-changes guard in a `cancel` handler, not in `closedby="none"` alone, so it also protects where `closedby` is missing."
- **`motion`** — Toda animación vive dentro de `@media (prefers-reduced-motion: no-preference)`; si el sistema pide reducir movimiento, el dado no gira ni espera (la carta se abre al instante, porque `app.js` consulta `matchMedia` antes de animar).
  > "Use `@media (prefers-reduced-motion: no-preference)` when the reduced-motion strategy is to **not have the animation at all** (apply the animation only where needed rather than declaring it broadly and canceling it with `animation: none`)."
- **`accessibility`** — Salto al contenido con target `tabindex="-1"`, etiquetas `<label for>` explícitas, tablero expuesto como grupo con `aria-label` por casilla (incluye quién tiene la ficha), `aria-live` en toasts y resumen de fichas, foco :visible siempre.
  > "Explicitly associate `<label>` with its control via `for`/`id`"
  > "**Mandatory - Don't hide interactive elements from screen readers:** Do not apply `aria-hidden="true"` to interactive elements that receive focus, or to their parent elements. (4.1.2 Name, Role, Value (Level A))"
- **`security`** — CSP `default-src 'self'` con `object-src 'none'` y `base-uri 'none'`; datos del usuario siempre por `textContent`, nunca `innerHTML`.
- **`install-web-app`** — Manifest con íconos `any` + `maskable`, `theme_color` coincidente con `<meta name="theme-color">`, y SW registrado sólo en contexto seguro.

## 10. Roadmap posible

- [ ] Variantes de tablero / más casillas especiales (sorteo, comodín).
- [ ] Exportar/importar cartas propias (JSON) entre dispositivos.
- [ ] Modo «sin tablero»: mazo directo con temporizador (ideal para encuentros cortos).
- [ ] Estadísticas por categoría en la pantalla final.
- [ ] Subir la versión de caché del SW en cada release y nota de release automática.

## 11. Despliegue

- **GitHub**: [Jos3l0/la-noche-es-nuestra](https://github.com/Jos3l0/la-noche-es-nuestra) (público, rama `main`).
- **Cloudflare Pages** (hoy servido sobre Workers como asset estático, ver `wrangler.jsonc` con `assets.directory: ./dist`): https://la-noche-es-nuestra.jose-44b.workers.dev
- **Redeploy**: `npm run deploy` (corre `deploy.sh`: arma `dist/` sólo con el shell — `index.html`, `css/`, `js/`, `iconos/`, `manifest`, `sw.js`, `_headers` — y ejecuta `wrangler deploy`). Los tests y la documentación no se publican.
- `_headers` (raíz, se copia a `dist/`): `no-cache` para `/sw.js` y el manifest, `nosniff`, `Referrer-Policy` y `Permissions-Policy` restrictiva en todo el sitio. La CSP de la app sigue viajando en el `<meta>` de `index.html`.

## 12. Créditos de fotografía

Fotografías de Pexels (licencia libre, https://www.pexels.com/license), recortadas y optimizadas para el juego:

| Archivo | Foto | ID Pexels |
|---|---|---|
| `iconos/avatar-mujer.jpg` | Mujer con encaje negro sobre fondo bordeos | 34435265 |
| `iconos/avatar-hombre.jpg` | Hombre con camisa abierta, luz de estudio | 12567504 |
| `iconos/pareja-hero.jpg` | Pareja abrazada entre velas | 2950331 |
| `iconos/foto-inicio.jpg` | Farol de aceite vintage encendido | 36670068 |
| `iconos/foto-verdad.jpg` | Mano sosteniendo una llave antigua | 8391462 |
| `iconos/foto-reto.jpg` | Llama de vela en la oscuridad | 38489179 |
| `iconos/foto-beso.jpg` | Labios rojos con cristales de azúcar | 5946314 |
| `iconos/foto-caricia.jpg` | Pluma blanca sobre fondo negro | 20664823 |
| `iconos/foto-charla.jpg` | Copas de champagne brindando | 30538462 |
| `iconos/foto-sorpresa.jpg` | Máscaras venecianas doradas | 26707059 |
| `iconos/foto-encuentro.jpg` | Manos con anillos sobre rosas rojas | 29600958 |
| `iconos/foto-final.jpg` | Luna creciente en cielo oscuro | 35114615 |

## 13. Changelog

- **1.7.0** — Reescritura completa del mazo remoto con lógica propia (53 cartas): nada físicamente imposible a distancia. Reglas del mazo: (1) toda carta se cumple ahora por mensaje, audio, foto acordada o videollamada; (2) el erotismo viene de anticipar — imaginar y contar con detalle el próximo encuentro, darse órdenes remotas, prohibirse hasta verse y planear el regreso minuto a minuto; (3) cada carta espera respuesta de la otra persona (el chat es el escenario). Un test permanente audita que ningún texto remoto pida besos/abrazos/masajes presenciales y que cada carta nombre un medio remoto.
- **1.6.0** — Chat de sala en el modo a distancia: botón flotante con badge de no leídos, panel de conversación (diálogo nativo) accesible también desde la carta abierta («Responder en el chat») para contestar la consigna sin salir de ella. Los mensajes viajan por el mismo WebSocket de la sala; el anfitrión además publica avisos del sistema en el hilo (tirada con casilla y consigna, «cumplió la consigna y sumó N chispas», «pasó la consigna»). El historial se guarda sólo en cada teléfono, por código de sala (últimos 120 mensajes).
- **1.5.0** — Mazo a distancia (52 cartas, `CARTAS_REMOTAS` en `datos.js`): en remoto las actividades físicas no existen, así que cada categoría se reescribe para la distancia — confesiones y preguntas profundas e íntimas, deseos narrados con detalle, desafíos que se cumplen por mensaje/audio/foto acordada/videollamada, besos y caricias contados con palabras, encuentros por pantalla y cierre a distancia. La pista de la carta en remoto dice «A distancia no se toca: se cuenta». El modo local sigue usando el mazo presencial completo.
- **1.4.0** — Modo a distancia: salas por código de 6 caracteres sobre Cloudflare Workers + Durable Objects (`worker.js`, clase `Sala`, ruta `/sala/CODIGO`). El servidor es un relé ciego de WebSocket (no guarda estado del juego); el anfitrión corre las reglas con `juego.js` y difunde el estado completo tras cada acción, el invitado envía acciones (tirar/resolver/terminar) y aplica los estados recibidos. La pausa se sincroniza en ambos sentidos (abrir y seguir). Verificado con dos contextos de navegador jugando turnos cruzados y pausa sincronizada, en local (`wrangler dev`) y contra el despliegue.
- **1.3.1** — Avatares fotográficos más sensuales (ella de encaje negro sobre bordeos; él con la camisa abierta) y avatar por defecto invertido (jugador 1 = Él, jugador 2 = Ella) para que las partidas guardadas sin elección se vean correctas. Las placas de jugador alternan el avatar con un toque.
- **1.3.0** — Fotografía real en todo lo visual: retratos fotográficos de ella/él (reemplazan la ilustración SVG, que quedó de respaldo), emblemas fotográficos por categoría (farol, llave antigua, llama de vela, labios rojos, pluma, copas que brindan, máscaras venecianas, manos con anillos sobre rosas, luna creciente) y hero de pareja a la luz de las velas en el inicio. El generador de imágenes de la plataforma no tenía saldo, así que se usó fotografía de stock libre de Pexels (ver créditos abajo), recortada en cuadrados centrados en el sujeto y optimizada a JPEG liviano (~3–77 KB por pieza).
- **1.2.0** — Premium gold: avatares ilustrados de ella/él (`avatar()` en `js/iconos.js`, retratos deco en SVG con piel, pelo, barba, aros y joyería dorada; se eligen en Preparar y reemplazan la inicial en fichas, panel de turno, carta y final), tablero con filigrana de rombos y etiquetas de categoría, íconos de categoría más elaborados, ficha que viaja casilla por casilla con estela (WAAPI), dado con volteo 3D, estallido de chispas doradas al hacer una carta, grano fotográfico y entrada animada de pantallas. Todo movimiento respeta `prefers-reduced-motion`.
- **1.1.0** — Estética nocturna V2: brasas flotantes en canvas (`js/ambiente.js`, se apagan con `prefers-reduced-motion` y en modo discreto), medallón lunar en el inicio, cabecera de cristal fija, botones con barrido de luz, tablero glossy, carta con marco ornamental y volteo 3D, gradientes en `oklch`/`oklab`. Publicación en GitHub y Cloudflare Pages.
- **1.0.0** — Primera versión: tablero 36 + 93 cartas + editor de cartas propias + puerta +18 + pausa/palabra clave + modo discreto + PWA offline. 24 tests unitarios y E2E con Playwright en verde.
