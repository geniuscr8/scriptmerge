#!/usr/bin/env node
// Marketing capture (template): real screenshots + short walkthrough
// videos of a live site, for product pages and marketing use.
//
//   node capture.mjs [options]
//
// What it does, in order:
//   1. Starts the dev server from `capture.config.mjs` (`server` command)
//      if nothing already answers on the base URL, waits until it does,
//      and stops the server it started when done. An already-running
//      server is reused and left alone.
//   2. For each persona in the config (guest / user / admin / ...):
//      - signs in with the persona's demo account, if any (human-paced
//        typing + a configurable minimum fill time, so antibot forms
//        that reject "too quick" submits still pass),
//      - captures FULL-PAGE screenshots of the persona's pages on
//        desktop (1440x900) and mobile (390x844),
//      - records ONE short WebM walkthrough video (desktop) gliding
//        through the persona's main pages.
//   3. Writes output/index.html (browsable gallery) and output/manifest.json.
//
// All per-site settings live in capture.config.mjs next to this script.
// Demo accounts can be overridden by env vars (see config comments).
//
// Options:
//   --sets guest,user,admin     personas to capture (default: config.defaultSets or all)
//   --base http://127.0.0.1:8000  base URL (overrides config.base / $CAPTURE_BASE)
//   --port 8001                   shorthand: base http://127.0.0.1:8001
//   --server "npm run dev"        dev-server command (overrides config.server / $CAPTURE_SERVER)
//   --server-cwd <dir>            cwd for the server command (default: config.serverCwd or "..")
//   --no-server                   never spawn a server; require one already running
//   --viewport 1440x900           desktop viewport (WxH)
//   --no-mobile                   skip mobile screenshots
//   --no-video                    skip walkthrough videos
//   --routes /,/pricing           override the guest (or first) persona's screenshot routes
//   --headed                      show the browser window
//   --out <dir>                   output dir (default: ./output next to this script)
//
// Browser: uses $CHROME_PATH when set, else Playwright's bundled
// Chromium. One-time setup in the folder that contains this script:
//   npm install
//   npx playwright-core install chromium-headless-shell ffmpeg
//   npx playwright-core install-deps chromium-headless-shell   (Linux system libs)
import { mkdirSync, existsSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';
import { homedir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));

// ---- per-site config -------------------------------------------------
const configPath = join(HERE, 'capture.config.mjs');
if (!existsSync(configPath)) {
  throw new Error(`Missing ${configPath} — copy capture.config.mjs from this template and set your server, base URL, personas and routes.`);
}
const config = (await import(pathToFileURL(configPath).href)).default;
if (!config || typeof config !== 'object' || !config.personas || !Object.keys(config.personas).length) {
  throw new Error('capture.config.mjs must export a default object with a non-empty `personas` map. See the comments in the template config.');
}
for (const [name, persona] of Object.entries(config.personas)) {
  if (!Array.isArray(persona.routes) || !persona.routes.length) {
    throw new Error(`capture.config.mjs: personas.${name}.routes must be a non-empty array of paths.`);
  }
}

async function loadPlaywright() {
  // playwright-core throws "Unsupported platform: android" at import on
  // Android devices; with an explicit/bundled executable the registry
  // cache is not needed, so report linux instead.
  if (process.platform === 'android') {
    try { Object.defineProperty(process, 'platform', { value: 'linux' }); } catch { /* ignore */ }
  }
  try {
    return await import('playwright-core');
  } catch {
    const candidates = [
      process.env.PLAYWRIGHT_CORE_PATH,
      join(homedir(), 'qa-deps', 'node_modules', 'playwright-core', 'index.mjs'),
      '/data/user/0/com.oc.ide/files/qa-deps/node_modules/playwright-core/index.mjs',
    ].filter(Boolean);
    for (const candidate of candidates) {
      if (existsSync(candidate)) return import(pathToFileURL(candidate).href);
    }
    throw new Error(
      'playwright-core not found. Run `npm install` next to capture.mjs, ' +
      'or set PLAYWRIGHT_CORE_PATH to its index.mjs.'
    );
  }
}

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const has = (name) => args.includes(name);

const portArg = opt('--port', '');
const base = (opt('--base', '') || process.env.CAPTURE_BASE || (portArg ? `http://127.0.0.1:${portArg}` : '') || config.base || 'http://127.0.0.1:8000').replace(/\/$/, '');
const serverCmd = opt('--server', '') || process.env.CAPTURE_SERVER || config.server || '';
const serverCwd = resolve(HERE, opt('--server-cwd', '') || process.env.CAPTURE_SERVER_CWD || config.serverCwd || '..');
const outDir = resolve(opt('--out', join(HERE, 'output')));
const wantMobile = !has('--no-mobile');
const wantVideo = !has('--no-video');
const headed = has('--headed');
const noServer = has('--no-server');
const sets = opt('--sets', '').split(',').map((s) => s.trim()).filter(Boolean);
const activeSets = sets.length ? sets : (config.defaultSets || Object.keys(config.personas));
const routesOverrideRaw = opt('--routes', '');
const routesOverride = routesOverrideRaw ? routesOverrideRaw.split(',').map((r) => r.trim()).filter(Boolean) : null;
const overridePersona = config.personas.guest ? 'guest' : activeSets[0];
const [desktopW, desktopH] = opt('--viewport', '1440x900').split('x').map(Number);
const DESKTOP = { width: desktopW || 1440, height: desktopH || 900 };
const MOBILE = { width: 390, height: 844 };
const TITLE = config.title || 'Marketing captures';
const cookieSelectors = config.cookieAcceptSelectors || [
  '#cookieBanner button', '#cookieBanner a.btn', '[data-cookie-accept]',
  '.cookie-accept', 'button[id*="cookie" i]',
];

const slugOf = (route) =>
  route.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home';

/* ---------------- dev server lifecycle ---------------- */

let spawnedServer = null;
let spawnedExited = null;

async function probe(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    return res.status < 600;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function ensureServer() {
  if (await probe(base + '/')) {
    console.log(`Server already answering at ${base} — reusing it.`);
    return;
  }
  if (noServer) {
    throw new Error(`Nothing is listening at ${base} and --no-server was given. Start the site yourself first.`);
  }
  if (!serverCmd) {
    throw new Error(
      `Nothing is listening at ${base} and no dev-server command is configured. ` +
      'Set `server` in capture.config.mjs (or CAPTURE_SERVER / --server), or start the site yourself.'
    );
  }
  console.log(`Starting dev server (cwd ${serverCwd}): ${serverCmd}`);
  let logTail = '';
  // detached: the command runs in its own process group so shutdown
  // can take down the whole tree (shell -> server), not just the shell.
  spawnedServer = spawn(serverCmd, { cwd: serverCwd, shell: true, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
  spawnedExited = new Promise((res) => spawnedServer.once('exit', (code) => res(code)));
  const sink = (d) => { logTail = (logTail + d.toString()).slice(-4000); };
  spawnedServer.stdout.on('data', sink);
  spawnedServer.stderr.on('data', sink);
  spawnedServer.once('error', (err) => { logTail += `\nspawn error: ${err.message}`; });

  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (await probe(base + '/')) {
      console.log('Dev server is up.');
      return;
    }
    const code = await Promise.race([spawnedExited, new Promise((r) => setTimeout(() => r('running'), 250))]);
    if (code !== 'running') {
      throw new Error(`Dev server exited early (code ${code}).\n${logTail.trim()}`);
    }
  }
  throw new Error(`Dev server did not answer at ${base} within 30s.\n${logTail.trim()}`);
}

async function stopSpawnedServer() {
  if (!spawnedServer) return;
  const killGroup = (signal) => {
    try { process.kill(-spawnedServer.pid, signal); }
    catch { try { spawnedServer.kill(signal); } catch { /* already gone */ } }
  };
  killGroup('SIGTERM');
  const done = await Promise.race([spawnedExited, new Promise((r) => setTimeout(() => r('timeout'), 2000))]);
  if (done === 'timeout') killGroup('SIGKILL');
  // Do not let inherited pipes keep this process alive if a grandchild lingers.
  spawnedServer.stdout?.destroy();
  spawnedServer.stderr?.destroy();
  console.log('Stopped the dev server this run started.');
  spawnedServer = null;
}
process.on('SIGINT', async () => { await stopSpawnedServer().catch(() => {}); process.exit(130); });

/* ---------------- page helpers ---------------- */

async function newContext(browser, options) {
  const ctx = await browser.newContext(options);
  const entries = config.initLocalStorage;
  if (entries && typeof entries === 'object' && Object.keys(entries).length > 0) {
    await ctx.addInitScript((values) => {
      try {
        if (location.protocol === 'http:' || location.protocol === 'https:') {
          for (const [key, value] of Object.entries(values)) localStorage.setItem(key, String(value));
        }
      } catch { /* storage may be blocked */ }
    }, entries);
  }
  return ctx;
}

async function dismissCookie(page) {
  for (const sel of cookieSelectors) {
    const loc = page.locator(sel).first();
    if (await loc.count().catch(() => 0)) {
      await loc.click().catch(() => {});
      return;
    }
  }
}

async function autoScroll(page, { dwell = 300 } = {}) {
  await page.evaluate(async (pause) => {
    await new Promise((done) => {
      let total = 0;
      const step = () => {
        window.scrollBy(0, Math.round(innerHeight * 0.8));
        total += Math.round(innerHeight * 0.8);
        if (total >= document.body.scrollHeight - innerHeight) { done(); return; }
        setTimeout(step, pause);
      };
      step();
    });
  }, dwell).catch(() => {});
}

function watchErrors(page, errors) {
  page.on('pageerror', (err) => errors.push(String(err).split('\n')[0]));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text().slice(0, 160)); });
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push(`HTTP ${res.status()} ${res.url().replace(base, '')}`);
  });
}

async function gotoSettled(page, route) {
  // 'load' + a settle pause, not 'networkidle': many pages poll
  // analytics/activity endpoints, so networkidle only fires at timeout.
  await page.goto(base + route, { waitUntil: 'load', timeout: 15000 }).catch(async () => {
    await page.waitForLoadState('load', { timeout: 10000 }).catch(() => {});
  });
  await page.waitForTimeout(900);
}

/* ---------------- auth ---------------- */

async function loginState(browser, personaName, persona) {
  const login = persona.login;
  if (!login) return { state: undefined, errors: [] };
  const errors = [];
  const loginUrl = login.url || '/login';
  const loginPath = new URL(loginUrl, base).pathname.replace(/\/$/, '') || '/login';
  const emailSel = login.emailSelector || 'input[name="email"], input[type="email"]';
  const passwordSel = login.passwordSelector || 'input[name="password"], input[type="password"]';
  const submitSel = login.submitSelector || 'form button[type="submit"], form input[type="submit"]';
  const typeDelay = login.typeDelayMs ?? config.typeDelayMs ?? 35;
  const minFillMs = login.minFillMs ?? config.loginWaitMs ?? 4500;
  const ctx = await newContext(browser, { viewport: DESKTOP });
  const page = await ctx.newPage();
  watchErrors(page, errors);
  try {
    const startedAt = Date.now();
    await page.goto(base + loginUrl, { waitUntil: 'load', timeout: 30000 });
    // Antibot forms often require a JS marker plus a minimum fill time
    // (instant fill+submit is rejected as "too quick"). Wait for the
    // marker when present, type at human pace, and honor minFillMs.
    if (await page.locator('input[data-ab-js]').count().catch(() => 0)) {
      await page.waitForFunction(
        () => document.querySelector('input[data-ab-js]')?.value === '1',
        undefined,
        { timeout: 5000 }
      ).catch(() => {});
    }
    const emailLoc = page.locator(emailSel).first();
    await emailLoc.click().catch(() => {});
    await page.keyboard.type(login.email || '', { delay: typeDelay });
    if ((await emailLoc.inputValue().catch(() => '')) !== (login.email || '')) {
      await emailLoc.fill(login.email || '').catch(() => {});
    }
    const pwLoc = page.locator(passwordSel).first();
    await pwLoc.click().catch(() => {});
    await page.keyboard.type(login.password || '', { delay: typeDelay });
    if ((await pwLoc.inputValue().catch(() => '')) !== (login.password || '')) {
      await pwLoc.fill(login.password || '').catch(() => {});
    }
    const waitMs = minFillMs - (Date.now() - startedAt);
    if (waitMs > 0) await page.waitForTimeout(waitMs);
    await Promise.all([
      page.waitForURL((u) => u.pathname.replace(/\/$/, '') !== loginPath, { timeout: 15000 }).catch(() => {}),
      page.locator(submitSel).first().click(),
    ]);
    await dismissCookie(page).catch(() => {});
    if (page.url().includes(loginPath)) {
      errors.push(`login failed for ${login.email} (still on ${page.url()})`);
      await ctx.close();
      return { state: undefined, errors, failed: true };
    }
    console.log(`  [${personaName}] signed in as ${login.email} -> ${page.url().replace(base, '')}`);
    const state = await ctx.storageState();
    await ctx.close();
    return { state, errors, failed: false };
  } catch (err) {
    errors.push(`login failed for ${login.email}: ${String(err).split('\n')[0]}`);
    await ctx.close().catch(() => {});
    return { state: undefined, errors, failed: true };
  }
}

/* ---------------- capture passes ---------------- */

const manifest = { generatedAt: new Date().toISOString(), title: TITLE, base, files: [], errors: {} };

async function captureScreenshots(browser, personaName, persona, state, viewport, viewportName, isMobile) {
  const errors = [];
  const loginPath = persona.login ? (new URL(persona.login.url || '/login', base).pathname.replace(/\/$/, '') || '/login') : null;
  const ctx = await newContext(browser, {
    viewport,
    isMobile,
    hasTouch: isMobile,
    deviceScaleFactor: isMobile ? 2 : 1,
    ...(state ? { storageState: state } : {}),
  });
  const page = await ctx.newPage();
  watchErrors(page, errors);
  const dir = join(outDir, 'screenshots', personaName, viewportName);
  mkdirSync(dir, { recursive: true });
  for (const route of persona.routes) {
    try {
      await gotoSettled(page, route);
      await dismissCookie(page).catch(() => {});
      // Protected pages bounce guests to the login page — surface that
      // instead of silently screenshotting login under a wrong name.
      const landed = page.url().replace(base, '') || '/';
      if (loginPath && landed.startsWith(loginPath) && !route.startsWith(loginPath)) {
        errors.push(`${route} landed on ${landed} (not signed in?)`);
      }
      await autoScroll(page);
      await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
      await page.waitForTimeout(350);
      const file = join(dir, `${slugOf(route)}.png`);
      await page.screenshot({ path: file, fullPage: true });
      const bytes = statSync(file).size;
      manifest.files.push({ persona: personaName, viewport: viewportName, route, type: 'screenshot', path: relative(outDir, file), bytes });
      console.log(`  shot  [${personaName}/${viewportName}] ${route} -> ${relative(outDir, file)} (${Math.round(bytes / 1024)} KB)`);
    } catch (err) {
      errors.push(`${route}: ${String(err).split('\n')[0]}`);
      console.log(`  FAIL  [${personaName}/${viewportName}] ${route} — ${String(err).split('\n')[0]}`);
    }
  }
  await ctx.close();
  return errors;
}

async function captureVideo(browser, personaName, persona, state) {
  const errors = [];
  const videoRoutes = persona.videoRoutes?.length ? persona.videoRoutes : persona.routes.slice(0, 4);
  const rawDir = join(outDir, 'videos', `.raw-${personaName}`);
  mkdirSync(rawDir, { recursive: true });
  const ctx = await newContext(browser, {
    viewport: DESKTOP,
    ...(state ? { storageState: state } : {}),
    recordVideo: { dir: rawDir, size: DESKTOP },
  });
  const page = await ctx.newPage();
  watchErrors(page, errors);
  for (const route of videoRoutes) {
    await page.goto(base + route, { waitUntil: 'load', timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1000);
    await dismissCookie(page).catch(() => {});
    await autoScroll(page, { dwell: 600 });
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
    await page.waitForTimeout(300);
  }
  let rawPath = null;
  try { rawPath = await page.video()?.path(); } catch { /* no video recorded */ }
  await ctx.close();
  const outFile = join(outDir, 'videos', `${personaName}-walkthrough.webm`);
  if (rawPath && existsSync(rawPath)) {
    renameSync(rawPath, outFile);
    const bytes = statSync(outFile).size;
    manifest.files.push({ persona: personaName, viewport: 'desktop', route: videoRoutes.join(' -> '), type: 'video', path: relative(outDir, outFile), bytes });
    console.log(`  video [${personaName}] walkthrough -> ${relative(outDir, outFile)} (${(bytes / 1048576).toFixed(1)} MB)`);
  } else {
    errors.push('video recording produced no file (is ffmpeg available? run the one-time browser install from the README)');
  }
  rmSync(rawDir, { recursive: true, force: true });
  return errors;
}

function writeGallery() {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const shots = manifest.files.filter((f) => f.type === 'screenshot');
  const videos = manifest.files.filter((f) => f.type === 'video');
  const section = (title, body) => body ? `<h2>${esc(title)}</h2>${body}` : '';
  const videoHtml = videos.map((f) =>
    `<figure><video controls preload="metadata" src="${esc(f.path)}"></video><figcaption>${esc(f.persona)} walkthrough (${(f.bytes / 1048576).toFixed(1)} MB)</figcaption></figure>`).join('\n');
  const shotHtml = shots.map((f) =>
    `<figure><a href="${esc(f.path)}"><img loading="lazy" src="${esc(f.path)}" alt="${esc(f.persona)} ${esc(f.route)}"></a><figcaption>${esc(f.persona)} · ${esc(f.viewport)} · ${esc(f.route)}</figcaption></figure>`).join('\n');
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(TITLE)} — ${esc(manifest.generatedAt)}</title>
<style>body{margin:0;font:15px system-ui;background:#0b0f19;color:#e5e7eb}main{max-width:1440px;margin:auto;padding:24px}
h1{font-size:22px}h2{margin:28px 0 12px;font-size:17px;color:#f9fafb}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:16px}
figure{margin:0;background:#111827;border:1px solid #263248;border-radius:12px;overflow:hidden}
img,video{width:100%;height:auto;display:block;background:#111827}
figcaption{padding:8px 10px;font-size:12.5px;color:#9ca3af}
video{aspect-ratio:16/10;object-fit:cover}</style></head>
<body><main><h1>${esc(TITLE)}</h1>
<p>Generated ${esc(manifest.generatedAt)} from ${esc(base)} · ${shots.length} screenshots · ${videos.length} videos · see manifest.json</p>
${section('Walkthrough videos', `<div class="grid">${videoHtml}</div>`)}
${section('Screenshots', `<div class="grid">${shotHtml}</div>`)}
</main></body></html>
`;
  writeFileSync(join(outDir, 'index.html'), html);
}

/* ---------------- main ---------------- */

const { chromium } = await loadPlaywright();
let exitCode = 0;
try {
  await ensureServer();

  const executablePath = process.env.CHROME_PATH || undefined;
  console.log(`Launching Chromium${executablePath ? ` (${executablePath})` : ''}${headed ? ' (headed)' : ''} ...`);
  const browser = await chromium.launch({
    executablePath,
    headless: !headed,
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  });

  try {
    for (const personaName of activeSets) {
      const rawPersona = config.personas[personaName];
      if (!rawPersona) {
        console.log(`Unknown persona "${personaName}" (config defines: ${Object.keys(config.personas).join(', ')})`);
        exitCode = 1;
        continue;
      }
      const persona = (routesOverride && personaName === overridePersona)
        ? { ...rawPersona, routes: routesOverride }
        : rawPersona;
      console.log(`\n== persona: ${personaName} (${persona.routes.length} pages${persona.login ? ', signed in' : ''}) ==`);
      const { state, errors: loginErrors, failed } = await loginState(browser, personaName, persona);
      manifest.errors[personaName] = [...loginErrors];
      if (failed) exitCode = 1;

      manifest.errors[personaName].push(...await captureScreenshots(browser, personaName, persona, state, DESKTOP, 'desktop', false));
      if (wantMobile) {
        manifest.errors[personaName].push(...await captureScreenshots(browser, personaName, persona, state, MOBILE, 'mobile', true));
      }
      if (wantVideo) {
        manifest.errors[personaName].push(...await captureVideo(browser, personaName, persona, state));
      }
    }
  } finally {
    await browser.close().catch(() => {});
  }
} finally {
  await stopSpawnedServer().catch(() => {});
}

mkdirSync(outDir, { recursive: true });
writeGallery();
writeFileSync(join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

const shots = manifest.files.filter((f) => f.type === 'screenshot');
const videos = manifest.files.filter((f) => f.type === 'video');
console.log(`\nDone: ${shots.length} screenshots, ${videos.length} videos`);
console.log(`Gallery: ${join(outDir, 'index.html')}`);
console.log(`Manifest: ${join(outDir, 'manifest.json')}`);
for (const [name, errs] of Object.entries(manifest.errors)) {
  const unique = [...new Set(errs)];
  if (unique.length) console.log(`  console/page errors [${name}] (${unique.length}):\n    ${unique.join('\n    ')}`);
}
if (exitCode !== 0) process.exit(exitCode);
