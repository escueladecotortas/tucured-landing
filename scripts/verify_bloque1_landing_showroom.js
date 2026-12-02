// Archivo: scripts/verify_bloque1_landing_showroom.js
// Compuerta mecanica Bloque 1 (@Argus): AST/no-undef, <200L y verificacion Chrome CDP Desktop + Mobile (< 195L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import vm from 'vm';
import { execSync, spawn } from 'child_process';

const PORT_APP = 4219, PORT_CDP = 9279, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TOUCHED = [
  'js/components/hero_markup.js', 'js/components/pricing.js',
  'public/js/admin_shared/turnero_cover_ui.js', 'public/js/admin_shared/turnero_cover_data.js',
  'js/showcase_v11/showcase_state.js', 'css/showroom.css',
  'js/showcase_v11/showcase_v2_ui.js', 'js/showcase_v11/showcase_admin_ui.js',
  'js/showcase_v11/showcase_controller.js'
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
      else if (m.method === 'Log.entryAdded' && m.params?.entry?.level === 'error') this.errors.push(m.params.entry.text);
      else if (m.method === 'Network.responseReceived' && m.params?.response?.url?.startsWith(BASE) && !m.params.response.url.endsWith('/favicon.ico') && m.params.response.status >= 400) this.httpBad.push(`${m.params.response.status} ${m.params.response.url}`);
    });
    await this.send('Page.enable'); await this.send('Runtime.enable'); await this.send('Network.enable'); await this.send('Log.enable');
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async evalJs(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'Eval error'); return r.result?.value; }
  async goto(u, w = 1280, h = 800, mob = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 40; i++) { await wait(120); if (await this.evalJs("document.readyState === 'complete' && Boolean(document.getElementById('showroom-admin'))").catch(() => false)) break; }
    await wait(250);
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, NO-UNDEF, PARIDAD CTA) ===');
  const badLen = [], badAst = [];
  for (const rel of [...TOUCHED, 'scripts/verify_bloque1_landing_showroom.js']) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) { try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); } catch { badAst.push(rel); } }
  }
  ok(badLen.length === 0, `Todos <200L y con header // Archivo: (fallos=${badLen.join(',') || '0'})`);
  ok(badAst.length === 0, `Sintaxis AST node --check OK (fallos=${badAst.join(',') || '0'})`);

  const winCover = { location: { search: '' }, matchMedia: () => ({ matches: false }), TucuCoverData: null, TucuCoverUI: null, TucuEmpezarSpecialtyData: null };
  winCover.window = winCover;
  const ctxCover = vm.createContext({ window: winCover, document: {}, navigator: {}, URLSearchParams, localStorage: { getItem: () => null, setItem: () => {} }, setTimeout, clearTimeout });
  let undefErrors = 0;
  for (const rel of ['public/js/admin_shared/turnero_cover_data.js', 'public/js/admin_shared/turnero_cover_ui.js', 'public/js/empezar_specialty_data.js']) {
    try { vm.runInContext(fs.readFileSync(path.resolve(rel), 'utf8'), ctxCover, { filename: rel }); } catch (e) { undefErrors++; console.error(e); }
  }
  const verbs = ['peluqueria', 'estetica', 'deportes', 'salud', 'servicios'].map((r) => ({
    r, cov: winCover.TucuCoverData.VOCAB[r]?.ctaLabel, wiz: winCover.TucuEmpezarSpecialtyData.getCtaVerb(r)
  }));
  const parityOk = verbs.every((x) => x.cov && x.cov === x.wiz) && verbs.find((x) => x.r === 'servicios')?.cov === 'Reservar turno' && verbs.find((x) => x.r === 'salud')?.cov === 'Reservar consulta' && verbs.find((x) => x.r === 'deportes')?.cov === 'Reservar cancha';
  ok(undefErrors === 0 && parityOk, `no-undef=0 y paridad CTA 5 rubros OK (${verbs.map(v => `${v.r}=${v.cov}`).join(', ')})`);
}

async function waitIframeReady(cdp, iframeId, expectedSubstr) {
  for (let i = 0; i < 45; i++) {
    const st = await cdp.evalJs(`(() => {
      const f = document.getElementById(${JSON.stringify(iframeId)});
      const s = f ? f.getAttribute('src') || '' : '';
      const d = f?.contentDocument;
      const ready = Boolean(d && d.readyState === 'complete' && d.body && d.body.innerText.trim().length > 10);
      return { s, ready, textLen: d?.body?.innerText?.trim().length || 0 };
    })()`).catch(() => ({}));
    if (st.ready && (!expectedSubstr || st.s.includes(expectedSubstr))) return true;
    await wait(150);
  }
  return false;
}

async function runBrowserChecks(cdp) {
  console.log('\n=== 2. DESKTOP 1280x800 ===');
  await cdp.goto('/', 1280, 800, false);
  const dInfo = await cdp.evalJs(`(() => ({
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    noTrust: !document.getElementById('hero-trust-note'),
    noChk: !document.getElementById('chk-client-multistaff'),
    noBadge: !document.getElementById('pricing-featured-badge') && !document.body.innerText.includes('Más elegido'),
    badge3: document.querySelector('[data-hero-float-card="3"] span:last-child')?.innerText?.trim()
  }))()`);
  ok(!dInfo.overflow, 'Desktop 0 overflow horizontal');
  ok(dInfo.noTrust && dInfo.noChk && dInfo.noBadge, 'Desktop sin #hero-trust-note, #chk-client-multistaff ni #pricing-featured-badge / Más elegido');
  ok(dInfo.badge3 === 'Recordatorios automáticos por WhatsApp', `Badge 3 exacto: "${dInfo.badge3}"`);

  console.log('\n=== 3. MOBILE 375x667 (IFRAMES EN VIVO + PORTADA UNIFICADA) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await cdp.goto('/', 375, 667, true);
  const mBase = await cdp.evalJs(`(() => ({
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    noTrust: !document.getElementById('hero-trust-note'),
    noChk: !document.getElementById('chk-client-multistaff'),
    noBadge: !document.getElementById('pricing-featured-badge') && !document.body.innerText.includes('Más elegido'),
    badge3: document.querySelector('[data-hero-float-card="3"] span:last-child')?.innerText?.trim()
  }))()`);
  ok(!mBase.overflow && mBase.noTrust && mBase.noChk && mBase.noBadge && mBase.badge3 === 'Recordatorios automáticos por WhatsApp', 'Mobile base OK (0 overflow, sin elementos removidos, badge 3 exacto)');

  await cdp.evalJs(`document.getElementById('showroom-client-desktop-viewer')?.scrollIntoView({ block: 'center' })`);
  const cliLoaded = await waitIframeReady(cdp, 'showroom-client-iframe', 'turnero.html');
  const cli = await cdp.evalJs(`(() => {
    const v = document.getElementById('showroom-client-desktop-viewer');
    const f = document.getElementById('showroom-client-iframe');
    const b = document.getElementById('btn-open-client-fullscreen');
    const vr = v.getBoundingClientRect(), fr = f.getBoundingClientRect(), br = b.getBoundingClientRect();
    const hit = document.elementFromPoint(fr.left + fr.width / 2, fr.top + fr.height / 2);
    const idoc = f.contentDocument, ih = f.clientHeight;
    const biz = idoc?.getElementById('cover-biz-name')?.getBoundingClientRect();
    const tag = idoc?.getElementById('cover-tagline')?.getBoundingClientRect();
    const cta = idoc?.getElementById('btn-cover-reservar')?.getBoundingClientRect();
    const covText = idoc?.getElementById('turnero-cover-stage')?.innerText || '';
    const hasLogo = Boolean(idoc?.querySelector('#turnero-cover-stage img[src*="logos"]'));
    return {
      w: fr.width, h: fr.height, op: getComputedStyle(f).opacity,
      hitOk: hit === f, btnBelow: br.top >= vr.bottom - 1 && br.height > 20,
      bizTopOk: biz && biz.top < ih * 0.45, tagTopOk: tag && tag.top < ih * 0.45,
      ctaBotOk: cta && cta.height > 30 && cta.top > ih * 0.45,
      cleanCover: !hasLogo && !covText.toLowerCase().includes('peluquería')
    };
  })()`);
  ok(cliLoaded && cli.w > 280 && cli.h > 400 && cli.op === '1' && cli.hitOk, `Mobile Turnero iframe vivo visible sin oclusión (${Math.round(cli.w)}x${Math.round(cli.h)})`);
  ok(cli.btnBelow, 'Botón Probar en pantalla completa ubicado afuera y debajo del marco cliente');
  ok(cli.bizTopOk && cli.tagTopOk && cli.ctaBotOk && cli.cleanCover, 'Portada Turnero unificada: Nombre+Slogan arriba, CTA abajo, sin logo ni tag de rubro');

  await cdp.evalJs(`document.getElementById('showroom-admin-desktop-viewer')?.scrollIntoView({ block: 'center' })`);
  const admL1 = await waitIframeReady(cdp, 'showroom-admin-iframe', 'admin_l1.html');
  const adm = await cdp.evalJs(`(() => {
    const v = document.getElementById('showroom-admin-desktop-viewer');
    const f = document.getElementById('showroom-admin-iframe');
    const b = document.getElementById('btn-open-admin-fullscreen');
    const vr = v.getBoundingClientRect(), fr = f.getBoundingClientRect(), br = b.getBoundingClientRect();
    const hit = document.elementFromPoint(fr.left + fr.width / 2, fr.top + fr.height / 2);
    return { w: fr.width, h: fr.height, op: getComputedStyle(f).opacity, hitOk: hit === f, btnBelow: br.top >= vr.bottom - 1 && br.height > 20 };
  })()`);
  ok(admL1 && adm.w > 280 && adm.h > 400 && adm.op === '1' && adm.hitOk && adm.btnBelow, `Mobile Admin iframe vivo visible (${Math.round(adm.w)}x${Math.round(adm.h)}) y botón externo debajo`);

  await cdp.evalJs(`document.getElementById('btn-showroom-level-l2')?.click()`);
  const admL2 = await waitIframeReady(cdp, 'showroom-admin-iframe', 'admin_l2.html');
  const lbl2 = await cdp.evalJs(`document.getElementById('btn-open-admin-fullscreen')?.innerText?.trim()`);
  await cdp.evalJs(`document.getElementById('btn-showroom-level-l3')?.click()`);
  const admL3 = await waitIframeReady(cdp, 'showroom-admin-iframe', 'admin_l3.html');
  const lbl3 = await cdp.evalJs(`document.getElementById('btn-open-admin-fullscreen')?.innerText?.trim()`);
  ok(admL2 && lbl2.includes('Gestión') && admL3 && lbl3.includes('Equipos'), `Tabs Gestión/Equipos cambian iframe a admin_l2.html y admin_l3.html ("${lbl2}" -> "${lbl3}")`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b1-'));
  let srv, chr, cdp;
  try {
    srv = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT_APP), '--host', '127.0.0.1'], { stdio: 'ignore' });
    for (let i = 0; i < 30; i++) { await wait(200); try { const r = await fetch(BASE); if (r.ok) break; } catch {} }
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await runBrowserChecks(cdp);
  } finally {
    cdp?.close();
    try { if (chr?.pid) execSync(`taskkill /PID ${chr.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { if (srv?.pid) execSync(`taskkill /PID ${srv.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  console.log(`\nRESUMEN: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
