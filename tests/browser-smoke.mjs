// Opens the built site in a real browser: the menu, each game that the menu offers, and the way back.
//   npm run build && node tests/browser-smoke.mjs      (needs Playwright and its Chromium)
// What it proves: the site builds, the pages render and a game scene starts without a script error.
// What it does not prove: that a game can be played or won. Other sites are cut off during the run.
import {chromium} from 'playwright';
import http from 'node:http';
import {readFileSync, existsSync, statSync} from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const dist = path.resolve(import.meta.dirname, '../dist');
assert.ok(existsSync(path.join(dist, 'index.html')), 'dist/ is missing: run `npm run build` first');
// The site is served with the security policy of dist/_headers, as the host does.
const policy = readFileSync(path.join(dist, '_headers'), 'utf8').match(/Content-Security-Policy: (.+)/)[1];
const scripts = policy.match(/script-src ([^;]+)/)[1];
assert.doesNotMatch(scripts, /unsafe/, 'no inline script or eval is allowed');
assert.deepEqual(scripts.split(' ').filter(source => /^https?:/.test(source)), ['https://cdn.gpteng.co'], 'the editor script is the only script from another site');
assert.doesNotMatch(readFileSync(path.join(dist, 'index.html'), 'utf8'), /fonts\.googleapis|fonts\.gstatic/, 'the font is served by this site');
const types = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2'};
// A single-page application: an address that is not a file is answered with index.html, as the host does.
const server = http.createServer((request, response) => {
  let file = path.join(dist, decodeURIComponent(new URL(request.url, 'http://x').pathname));
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) file = path.join(dist, 'index.html');
  response.writeHead(200, {'content-type': types[path.extname(file)] ?? 'application/octet-stream', 'content-security-policy': policy}).end(readFileSync(file));
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
const page = await browser.newPage({viewport: {width: 1280, height: 800}});
const errors = [];
page.on('pageerror', error => errors.push(error.message));
// A refusal by the policy is an error too, except for the editor script cut off with the other sites.
page.on('console', message => { if (/Content Security Policy/.test(message.text())) errors.push(message.text()); });
await page.route(url => !url.href.startsWith(base) && !/^(data|blob):/.test(url.href), route => route.abort());

try {
  await page.goto(base + '/');
  await page.getByRole('heading', {level: 1}).waitFor();
  const cards = await page.locator('h2').allTextContents();
  assert.ok(cards.includes('Mode Survie') && cards.includes('Battle Royale'), `menu: ${cards.join(', ')}`);

  // Every game the menu offers as available opens a scene with a canvas, and leads back to the menu.
  const buttons = page.locator('button:not([disabled])');
  const available = await buttons.count();
  assert.ok(available >= 1, 'no game is available from the menu');
  let opened = 0;
  for (let index = 0; index < available; index++) {
    await page.goto(base + '/');
    await page.getByRole('heading', {level: 1}).waitFor();
    await buttons.nth(index).click();
    if (!new URL(page.url()).pathname.startsWith('/game/')) continue;
    await page.locator('canvas').first().waitFor({timeout: 15000});
    await page.waitForTimeout(800);
    await page.keyboard.press('KeyW');
    await page.getByText('Retour au menu').click();
    await page.getByRole('heading', {level: 1}).waitFor();
    assert.equal(new URL(page.url()).pathname, '/');
    opened++;
  }
  assert.ok(opened >= 1, 'no available game opened a scene');

  // An address typed by hand (deep link) shows the application, not a blank page.
  await page.goto(base + '/game/survival');
  await page.locator('canvas').first().waitFor({timeout: 15000});
  await page.getByText('Retour au menu').waitFor();

  assert.deepEqual(errors, []);
  console.log(`PASS: menu (${cards.length} modes), ${opened} game scene(s) opened and closed, deep link, no script error`);
} finally {
  await browser.close();
  server.close();
}
