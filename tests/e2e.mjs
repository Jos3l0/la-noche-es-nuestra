// E2E con Playwright: levanta un servidor estático efímero y recorre el flujo completo.
// Uso: npm run e2e  (requiere playwright global o local; ver resolución abajo)

import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

function cargarPlaywright() {
  const candidatos = [
    'playwright',
    '/home/jose/.npm-global/lib/node_modules/playwright',
    process.env.PLAYWRIGHT_PATH,
  ].filter(Boolean);
  for (const c of candidatos) {
    try { return require(c); } catch { /* siguiente */ }
  }
  throw new Error('No se encontró playwright. Instalá: npm i -g playwright && npx playwright install chromium');
}

const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

function servidorEstatico() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      let ruta = decodeURIComponent(url.pathname);
      if (ruta === '/') ruta = '/index.html';
      const archivo = path.join(raiz, ruta);
      if (!archivo.startsWith(raiz) || !existsSync(archivo)) { res.writeHead(404).end('no'); return; }
      const datos = await readFile(archivo);
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
      res.end(datos);
    } catch (e) {
      res.writeHead(500).end(String(e));
    }
  });
}

function afirmar(condicion, mensaje) {
  if (!condicion) throw new Error(`E2E FALLÓ: ${mensaje}`);
  console.log(`  ok — ${mensaje}`);
}

const servidor = servidorEstatico();
await new Promise((r) => servidor.listen(0, '127.0.0.1', r));
const puerto = servidor.address().port;
const base = `http://127.0.0.1:${puerto}/`;

async function buscarChromium() {
  // Si la versión de Playwright instalada no coincide con el navegador descargado,
  // se usa explícitamente el binario presente en ~/.cache/ms-playwright.
  const base = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (!existsSync(base)) return undefined;
  const dirs = (await readdir(base)).sort().reverse();
  for (const d of dirs) {
    for (const rel of ['chrome-linux64/chrome', 'chrome-headless-shell-linux64/chrome-headless-shell']) {
      const candidato = path.join(base, d, rel);
      if (existsSync(candidato)) return candidato;
    }
  }
  return undefined;
}

const { chromium } = cargarPlaywright();
const ejecutable = await buscarChromium();
const errores = [];
let navegador;
try {
  navegador = await chromium.launch(ejecutable ? { executablePath: ejecutable } : {});
  const context = await navegador.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => errores.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errores.push(`console: ${m.text()}`); });

  console.log('1) Puerta de edad');
  await page.goto(base, { waitUntil: 'load' });
  afirmar(await page.evaluate(() => document.querySelector('#dlg-edad')?.open), 'el diálogo de edad abre al entrar');

  console.log('2) Entrar y preparar la noche');
  await page.click('#dlg-edad button[value="entrar"]');
  await page.waitForTimeout(300);
  afirmar(!(await page.evaluate(() => document.querySelector('#dlg-edad')?.open)), 'la puerta de edad se cierra');
  await page.click('#btn-empezar');
  await page.fill('#nombre-0', 'Ana');
  await page.fill('#nombre-1', 'Leo');
  await page.click('#form-preparar button[type="submit"]');
  await page.waitForSelector('#pantalla-juego:not([hidden])');
  afirmar(true, 'se llega a la pantalla de juego');
  afirmar((await page.locator('.casilla').count()) === 36, 'el tablero pinta 36 casillas');

  console.log('3) Tirar el dado y resolver una carta');
  await page.click('#btn-dado');
  await page.waitForSelector('#dlg-carta[open]', { timeout: 8000 });
  const textoCarta = await page.textContent('#carta-texto');
  afirmar(Boolean(textoCarta?.trim()), `hay una carta en juego: “${textoCarta.trim().slice(0, 60)}…”`);
  await page.screenshot({ path: path.join(raiz, 'tests', 'captura-carta.png') });
  await page.click('#btn-hecho');
  await page.waitForTimeout(400);
  afirmar(!(await page.evaluate(() => document.querySelector('#dlg-carta')?.open)), 'la carta se cierra al tocar Hecho');
  const chispas = Number(await page.textContent('#chispas-noche'));
  afirmar(chispas >= 1, `las chispas suman (quedaron en ${chispas})`);

  console.log('4) Pausa con botón y con Esc');
  await page.click('#btn-pausa');
  await page.waitForSelector('#dlg-pausa[open]');
  afirmar((await page.textContent('#pausa-palabra')).includes('Pausa'), 'la pausa muestra la palabra clave');
  await page.click('#dlg-pausa button[value="seguir"]');
  await page.waitForTimeout(300);
  afirmar(!(await page.evaluate(() => document.querySelector('#dlg-pausa')?.open)), '«Seguimos» cierra la pausa y sigue la noche');
  // Esc en la pantalla de juego (sin diálogos abiertos) abre la pausa:
  await page.keyboard.press('Escape');
  await page.waitForSelector('#dlg-pausa[open]', { timeout: 3000 }).catch(() => {});
  afirmar(await page.evaluate(() => document.querySelector('#dlg-pausa')?.open), 'Esc abre la pausa desde el juego');
  await page.click('#dlg-pausa button[value="seguir"]');
  await page.waitForTimeout(300);

  console.log('5) Carta propia');
  await page.click('#btn-opciones');
  await page.waitForSelector('#pantalla-opciones:not([hidden])');
  await page.check('#opt-discreto');
  afirmar(await page.evaluate(() => document.documentElement.dataset.discreto === 'true'), 'el modo discreto se activa');
  await page.uncheck('#opt-discreto');
  await page.click('#marca'); // vuelve al inicio desde opciones
  await page.waitForSelector('#pantalla-inicio:not([hidden])');
  await page.click('#btn-mazos');
  await page.waitForSelector('#pantalla-mazos:not([hidden])');
  await page.fill('#propia-texto', 'Carta de prueba E2E: compartan un secreto que nadie más sepa.');
  await page.click('#form-propia button[type="submit"]');
  await page.waitForTimeout(300);
  afirmar(await page.locator('#lista-propias .propia').count() >= 1, 'la carta propia queda guardada en la lista');
  afirmar((await page.evaluate(() => localStorage.getItem('noche.propias'))) !== null, 'la carta propia persiste en localStorage');

  console.log('6) Capturas');
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.click('#marca');
  await page.waitForSelector('#pantalla-inicio:not([hidden])');
  await page.screenshot({ path: path.join(raiz, 'tests', 'captura-inicio-desktop.png') });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(raiz, 'tests', 'captura-inicio-movil.png') });
  afirmar(existsSync(path.join(raiz, 'tests', 'captura-inicio-movil.png')), 'capturas guardadas en tests/');

  afirmar(errores.length === 0, `sin errores de página ni consola (${errores.join('; ') || 'ninguno'})`);
  console.log('\nE2E OK: el flujo completo funciona en el navegador.');
} finally {
  if (navegador) await navegador.close();
  servidor.close();
}
