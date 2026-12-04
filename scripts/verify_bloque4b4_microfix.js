// Archivo: scripts/verify_bloque4b4_microfix.js
// Compuerta Bloque 4B-4 (@Argus): arranque limpio /empezar.html, ?mp_return=1 intacto y #btn-goto-activar same-origin (< 150L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9293, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDIT_FILES = [
  'js/showcase_v11/showcase_state.js', 'js/components/funnel.js', 'js/components/pricing.js',
  'public/js/empezar/empezar_state.js', 'public/js/empezar/empezar_app.js',
  'public/js/empezar/empezar_submit.js', 'public/js/empezar_step11.js', 'scripts/verify_bloque4b4_microfix.js'
];
let pass = 0, fail = 0;
const ok = (c, m) => (c ? (pass++, console.log(`  [PASS] ${m}`)) : (fail++, console.error(`  [FAIL] ${m}`)));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const reqJson = (u) => new Promise((res, rej) => http.get(u, (r) => { let d = ''; r.on('data', (c) => d += c); r.on('end', () => res(JSON.parse(d || '{}'))); }).on('error', rej));

class Cdp {
  constructor(ws) { this.ws = new WebSocket(ws); this.id = 0; this.pending = new Map(); this.errors = []; this.httpBad = []; }
  async connect() {
    await new Promise((r, j) => { this.ws.addEventListener('open', r, { once: true }); this.ws.addEventListener('error', j, { once: true }); });
    this.ws.addEventListener('message', (ev) => {
      const m = JSON.parse(ev.data);
      if (m.id && this.pending.has(m.id)) { const p = this.pending.get(m.id); this.pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
      else if (m.method === 'Runtime.exceptionThrown') this.errors.push(m.params?.exceptionDetails?.text || 'Exception');
      else if (m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error' && String(m.params?.entry?.url || '').startsWith(BASE)) this.errors.push(m.params.entry.text);
      else if (m.method === 'Network.responseReceived' && m.params?.response?.url?.startsWith(BASE) && !m.params.response.url.endsWith('/favicon.ico') && m.params.response.status >= 400) this.httpBad.push(`${m.params.response.status} ${m.params.response.url}`);
    });
    await this.send('Page.enable'); await this.send('Runtime.enable'); await this.send('Network.enable'); await this.send('Log.enable');
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async evalJs(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails?.exception?.description || r.exceptionDetails.text || 'Eval error'); return r.result?.value; }
  async goto(u, w = 1280, h = 800, mob = false, waitExpr = 'Boolean(window.TucuEmpezarApp)') {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs(waitExpr).catch(() => false)) break; }
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, ENLACES LIMPIOS) ===');
  const badLen = [], badAst = [];
  for (const rel of EDIT_FILES) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); } catch { badAst.push(rel); }
  }
  const funnelTxt = fs.readFileSync(path.resolve('js/components/funnel.js'), 'utf8');
  ok(badLen.length === 0 && badAst.length === 0, `Todos <200L, header Archivo: y AST OK (len=${badLen.join(',') || '0'}, ast=${badAst.join(',') || '0'})`);
  ok(/function buildLaunchHref\(\)\s*\{\s*return '\/empezar\.html';/.test(funnelTxt), 'funnel.js buildLaunchHref retorna /empezar.html limpio OK');
}

async function checkDesktop(cdp) {
  console.log('\n=== 2. DESKTOP 1280x800 (URL LIMPIA, MP_RETURN INTACTO, SAME-ORIGIN, LANDING CTAs) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await cdp.goto('/empezar.html', 1280, 800, false);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/empezar.html?plan=l2&rubro=peluqueria', 1280, 800, false);
  await wait(250);

  const clean = await cdp.evalJs(`(() => {
    const s = window.TucuEmpezarApp.getState();
    const neutral = document.querySelector('#empezar-live-preview img')?.dataset?.neutralBackdrop === '1';
    return { path: location.pathname, search: location.search, rubro: s.rubro, rubroSelected: s.rubroSelected, neutral };
  })()`);
  ok(clean.path === '/empezar.html' && clean.search === '' && clean.rubro === '' && clean.rubroSelected === false && clean.neutral, 'URL ?plan=l2&rubro=peluqueria limpiada a /empezar.html, rubroSelected=false y preview neutro OK');

  await cdp.goto('/empezar.html?mp_return=1&slug=qa-test', 1280, 800, false);
  await wait(200);
  const mp = await cdp.evalJs(`({ search: location.search })`);
  ok(mp.search.includes('mp_return=1') && mp.search.includes('slug=qa-test'), 'Retorno ?mp_return=1&slug=qa-test preservado sin replaceState OK');

  const p11 = await cdp.evalJs(`(() => {
    const s = window.TucuEmpezarApp.getState();
    s.slug = 'qa-test'; s.comercio = 'QA Test'; s.shortActivarUrl = 'https://tucured.ar/activar.html?s=qa-test';
    s.submitted = true; s.step = 11;
    window.TucuEmpezarApp.renderAll(window.TucuEmpezarSubmit.buildLocalActivarHref(s));
    return document.getElementById('btn-goto-activar')?.getAttribute('href') || '';
  })()`);
  ok(p11 === '/activar.html?s=qa-test', `#btn-goto-activar usa ruta relativa same-origin (${p11}) OK`);

  await cdp.goto('/', 1280, 800, false, 'Boolean(document.getElementById("btn-showroom-activate") && document.querySelector("[data-pricing-cta]"))');
  await wait(200);
  const land = await cdp.evalJs(`(() => {
    const showHref = document.getElementById('btn-showroom-activate')?.getAttribute('href') || '';
    const priceHrefs = [...document.querySelectorAll('[data-pricing-cta]')].map(a => a.getAttribute('href'));
    return { showHref, priceHrefs };
  })()`);
  ok(land.showHref === '/empezar.html' && land.priceHrefs.length === 3 && land.priceHrefs.every((h) => h === '/empezar.html'), 'Landing CTAs (Showroom y 3 Planes) enlazan limpiamente a /empezar.html OK');
}

async function checkMobile(cdp) {
  console.log('\n=== 3. MOBILE 375x667 (URL LIMPIA, LANDING CTAs Y 0 OVERFLOW) ===');
  await cdp.goto('/empezar.html', 375, 667, true);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/empezar.html?plan=l3&rubro=salud', 375, 667, true);
  await wait(250);
  const m1 = await cdp.evalJs(`({ search: location.search, sel: window.TucuEmpezarApp.getState().rubroSelected, ov: document.documentElement.scrollWidth > window.innerWidth })`);
  await cdp.goto('/', 375, 667, true, 'Boolean(document.getElementById("btn-showroom-activate") && document.querySelector("[data-pricing-cta]"))');
  await wait(200);
  const m2 = await cdp.evalJs(`({ showHref: document.getElementById('btn-showroom-activate')?.getAttribute('href'), ov: document.documentElement.scrollWidth > window.innerWidth })`);
  ok(m1.search === '' && m1.sel === false && !m1.ov && m2.showHref === '/empezar.html' && !m2.ov, 'Mobile 375x667 arranque limpio, CTA landing limpio y 0 overflow OK');
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b4b4-'));
  let chr, cdp;
  try {
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await checkDesktop(cdp);
    await checkMobile(cdp);
  } finally {
    cdp?.close();
    try { if (chr?.pid) execSync(`taskkill /PID ${chr.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  console.log(`\nRESUMEN: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
