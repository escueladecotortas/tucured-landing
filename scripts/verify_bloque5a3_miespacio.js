// Archivo: scripts/verify_bloque5a3_miespacio.js
// Compuerta Bloque 5A-3 (@Argus): Navbar inteligente, Modal Bienvenida, Hub /mi-espacio.html y fixes 5A-2 (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9296, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDIT_FILES = [
  'index.html', 'js/main.js', 'js/components/navbar.js', 'js/components/return_welcome_modal.js',
  'public/mi-espacio.html', 'public/css/mi_espacio.css', 'public/js/miespacio/miespacio_api.js',
  'public/js/miespacio/miespacio_views.js', 'public/js/miespacio/miespacio_app.js',
  'public/js/activar/activar_steps_3_4.js', 'scripts/verify_bloque5a3_miespacio.js'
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
  async goto(u, w = 1280, h = 800, mob = false, waitExpr = 'document.readyState === "complete"') {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs(waitExpr).catch(() => false)) break; }
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, 0 BAILEYS, DIST/MI-ESPACIO.HTML) ===');
  const badLen = [], badAst = [], bai = [];
  for (const rel of EDIT_FILES) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (!rel.startsWith('scripts/') && /\bbaileys\b/i.test(txt)) bai.push(rel);
    if (rel.endsWith('.js')) { try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); } catch { badAst.push(rel); } }
  }
  const hasDistHtml = fs.existsSync(path.resolve('dist/mi-espacio.html'));
  ok(badLen.length === 0 && badAst.length === 0 && bai.length === 0 && hasDistHtml, `Todos <200L, AST OK, 0 Baileys y dist/mi-espacio.html=${hasDistHtml} (len=${badLen.join(',') || '0'})`);
}

async function checkDesktop(cdp) {
  console.log('\n=== 2. DESKTOP 1280x800 (NAVBAR, BIENVENIDA, /MI-ESPACIO.HTML Y FIXES 5A-2) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;

  await cdp.goto('/', 1280, 800, false, 'Boolean(document.getElementById("nav-cta-activate"))');
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/', 1280, 800, false, 'Boolean(document.getElementById("nav-cta-activate"))');
  await wait(200);
  const vis = await cdp.evalJs(`(() => ({
    noBanner: !document.getElementById('app-return-banner') && !document.getElementById('tucu-return-banner'),
    clientTxt: document.getElementById('nav-link-client')?.innerText.trim() || '',
    ctaTxt: document.getElementById('nav-cta-activate')?.innerText || '',
    noModal: !document.getElementById('tucu-welcome-modal')
  }))()`);
  ok(vis.noBanner && vis.clientTxt === 'Soy cliente' && /Activar por \$4\.999/.test(vis.ctaTxt) && vis.noModal, 'Visitante nuevo en /: sin barra superior, Soy cliente y sin modal de bienvenida OK');

  await cdp.evalJs(`localStorage.setItem('tucu_client_seed_v1', JSON.stringify({ slug: 'monitos', comercio: 'Moñitos' })); sessionStorage.clear();`);
  await cdp.goto('/', 1280, 800, false, 'Boolean(document.getElementById("tucu-welcome-modal"))');
  await wait(250);
  const wel = await cdp.evalJs(`(() => {
    const m = document.getElementById('tucu-welcome-modal'), lumi = document.getElementById('welcome-lumi-visual');
    const cs = lumi ? getComputedStyle(lumi) : null;
    const free = cs ? (cs.borderTopWidth === '0px' && cs.boxShadow === 'none' && cs.backgroundColor === 'rgba(0, 0, 0, 0)' && cs.pointerEvents === 'none') : false;
    const navTxt = document.getElementById('nav-cta-activate')?.innerText || '', title = document.getElementById('welcome-modal-title')?.innerText || '', mTxt = m?.innerText || '';
    const adm = document.getElementById('btn-welcome-open-admin')?.getAttribute('href') || '', trn = document.getElementById('btn-welcome-open-turnero')?.getAttribute('href') || '', spc = document.getElementById('btn-welcome-goto-space')?.getAttribute('href') || '';
    const noPills = !/1\\. Pago|2\\. Ficha|3\\. Online/.test(mTxt) && mTxt.includes('monitos.tucured.com.ar');
    document.getElementById('btn-welcome-see-web')?.click();
    return { free, navTxt, title, noPills, adm, trn, spc, closed: !document.getElementById('tucu-welcome-modal') };
  })()`);
  ok(wel.free && /Mi Espacio · Moñitos/.test(wel.navTxt) && /¡Hola de nuevo, Moñitos!/.test(wel.title) && wel.noPills && wel.adm === 'https://monitos.tucured.com.ar/admin' && wel.trn === 'https://monitos.tucured.com.ar' && wel.spc === '/mi-espacio.html' && wel.closed, 'Semillita monitos: Modal online limpio (sin pastillas, Admin+Turnero+links) + navbar + cierre OK');

  await cdp.goto('/', 1280, 800, false, 'Boolean(document.getElementById("nav-cta-activate"))');
  await wait(250);
  ok(await cdp.evalJs(`!document.getElementById('tucu-welcome-modal')`), 'Al recargar en misma sesión el modal no vuelve a interrumpir OK');

  await cdp.goto('/mi-espacio.html', 1280, 800, false, 'Boolean(window.TucuMiEspacioApp)');
  await cdp.evalJs(`localStorage.clear(); sessionStorage.clear();`);
  await cdp.goto('/mi-espacio.html', 1280, 800, false, 'Boolean(document.getElementById("me-login-form"))');
  const lk = await cdp.evalJs(`(async () => {
    const inp = document.getElementById('me-wa-input'); inp.value = '1140251745'; inp.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('btn-me-login').click();
    for (let i = 0; i < 40; i++) { if (document.getElementById('me-hub-view')) break; await new Promise(r => setTimeout(r, 80)); }
    const txt = document.getElementById('me-hub-view')?.innerText || '';
    const html = document.getElementById('me-hub-view')?.innerHTML || '';
    return { txt, html, hasView: Boolean(document.getElementById('me-state-online') || document.getElementById('me-tracker')), seed: JSON.parse(localStorage.getItem('tucu_client_seed_v1') || 'null')?.slug };
  })()`);
  ok(lk.hasView && Boolean(lk.seed) && lk.html.includes(`${lk.seed}.tucured.com.ar`) && !/baileys/i.test(lk.txt), `/mi-espacio.html login WhatsApp real (${lk.seed}) + vista online/hub + 0 Baileys OK`);

  const states = await cdp.evalJs(`(async () => {
    const app = window.TucuMiEspacioApp;
    app.renderStatusData({ found: true, slug: 'qa-tr', comercio: 'Barber TR', paymentMethod: 'transferencia', paymentStatus: 'pending_transfer', transferExpiresAt: Date.now() + 7200000, activationCompleted: false });
    const t0 = document.getElementById('me-countdown')?.innerText || '';
    document.getElementById('btn-me-copy-alias')?.click();
    await new Promise(r => setTimeout(r, 1250));
    const t1 = document.getElementById('me-countdown')?.innerText || '', copyTxt = document.getElementById('btn-me-copy-alias')?.innerText || '';
    app.renderStatusData({ found: true, slug: 'qa-tr', comercio: 'Barber TR', paymentMethod: 'transferencia', paymentStatus: 'pending_transfer', transferExpiresAt: Date.now() - 5000, activationCompleted: false });
    const expCleared = localStorage.getItem('tucu_client_seed_v1') === null && Boolean(document.getElementById('me-expired-view'));
    app.renderStatusData({ found: true, slug: 'qa-mp', comercio: 'Barber MP', paymentMethod: 'mp', paymentStatus: 'paid', activationCompleted: false });
    const mpCta = document.getElementById('btn-me-complete-act')?.getAttribute('href') || '';
    app.renderStatusData({ found: true, slug: 'qa-pend', comercio: 'Barber Pendiente', paymentMethod: 'transferencia', paymentStatus: 'pending_transfer', transferExpiresAt: Date.now() + 7200000, configCompleted: true, isLive: false });
    const pendHead = document.getElementById('me-hub-view')?.innerText || '';
    const d1 = document.querySelector('[data-step-num="1"] .me-step-dot'), d2 = document.querySelector('[data-step-num="2"] .me-step-dot');
    const pendOk = /¡Configuración guardada! Falta confirmar tu transferencia/.test(pendHead) && !/¡Todo listo!/.test(pendHead)
      && d1 && !d1.classList.contains('me-step-done') && !d1.innerText.includes('✓') && d1.classList.contains('me-step-active')
      && d2 && d2.classList.contains('me-step-done') && d2.innerText.includes('✓')
      && /Se publica automáticamente apenas acreditemos tu transferencia/.test(pendHead)
      && Boolean(document.getElementById('btn-me-send-receipt')) && Boolean(document.getElementById('me-countdown')) && /tucured/.test(pendHead);
    app.renderStatusData({ found: true, slug: 'qa-on', comercio: 'Barber ON', paymentMethod: 'mp', paymentStatus: 'approved', configCompleted: true, isLive: true });
    const onNoTracker = !document.getElementById('me-tracker') && /Tu espacio Barber ON · Online/.test(document.getElementById('me-hub-view')?.innerText || '');
    const onOrder = [...document.querySelectorAll('#me-state-online a, #me-state-online button')].map(el => el.id).join(',');
    const onAdmPrimary = document.getElementById('btn-me-open-admin')?.classList.contains('wg-btn-primary');
    document.getElementById('btn-me-switch-account')?.click();
    return { t0, t1, copyTxt, expCleared, mpCta, pendOk, onNoTracker, onOrder, onAdmPrimary, backLogin: Boolean(document.getElementById('me-login-view')) };
  })()`);
  ok(/\d{2}:\d{2}:\d{2}/.test(states.t0) && states.t0 !== states.t1 && /Copiado/.test(states.copyTxt) && states.expCleared, 'Hub estado A: reloj decrementa, Copiar alias OK y vencido limpia semillita OK');
  ok(states.pendOk, 'Hub estado pending_transfer + configCompleted=true: Paso 1 sin tilde verde, Paso 2 con tilde verde, CTA comprobante OK');
  ok(states.mpCta === '/activar.html?s=qa-mp' && states.onNoTracker && states.onOrder === 'btn-me-open-admin,btn-me-open-turnero,btn-me-copy-share' && states.onAdmPrimary && states.backLogin, 'Hub estados B (CTA activar), C2 online (sin stepper, Admin primero) y Cambiar de cuenta OK');

  await cdp.goto('/empezar.html', 1280, 800, false, 'Boolean(window.TucuEmpezarApp)');
  const p11Ok = await cdp.evalJs(`(() => {
    const s = window.TucuEmpezarApp.getState(); s.slug = 'qa-mp'; s.submitted = true; s.step = 11; s.paidViaMp = true; s.paymentStatus = 'paid';
    window.TucuEmpezarApp.renderAll('/activar.html?s=qa-mp');
    return !document.getElementById('btn-open-wa-now') && Boolean(document.getElementById('btn-goto-activar'));
  })()`);
  await cdp.goto('/activar.html?s=monitos', 1280, 800, false, 'Boolean(window.TucuActivarApp)');
  const actOk = await cdp.evalJs(`(() => {
    const s = window.TucuActivarApp.getState(); s.step = 2; window.TucuActivarApp.render();
    const im = document.getElementById('act-alias')?.getAttribute('inputmode');
    s.senaMode = 'porcentaje'; s.senaVal = '30';
    const p = window.TucuActivarSubmit.buildPayloads(s).enginePayload;
    s.submitted = true; window.TucuActivarApp.render();
    const goSpace = document.getElementById('btn-activar-goto-miespacio')?.getAttribute('href');
    return { im, depMode: p.depositMode, depVal: p.depositValue, goSpace };
  })()`);
  ok(p11Ok && actOk.im === 'url' && actOk.depMode === 'porcentaje' && actOk.depVal === '30' && actOk.goSpace === '/mi-espacio.html', 'Regresión 5A-2 + botón Ir a Mi Espacio en /activar.html OK');
}

async function checkMobile(cdp) {
  console.log('\n=== 3. MOBILE 375x667 (NAVBAR CLIENTE, MODAL BIENVENIDA, /MI-ESPACIO.HTML Y 0 OVERFLOW) ===');
  await cdp.evalJs(`localStorage.setItem('tucu_client_seed_v1', JSON.stringify({ slug: 'monitos', comercio: 'Moñitos' })); sessionStorage.clear();`);
  await cdp.goto('/', 375, 667, true, 'Boolean(document.getElementById("tucu-welcome-modal"))');
  await wait(250);
  const m1 = await cdp.evalJs(`(() => { const t = document.getElementById('tucu-welcome-modal')?.innerText || ''; return { nav: document.getElementById('nav-cta-mobile-bar')?.innerText || '', ov: document.documentElement.scrollWidth > window.innerWidth, modOk: Boolean(document.getElementById('btn-welcome-open-admin')) && !/1\\. Pago|3\\. Online/.test(t) }; })()`);
  await cdp.goto('/mi-espacio.html', 375, 667, true, 'Boolean(document.getElementById("me-hub-view"))');
  await wait(250);
  const m2 = await cdp.evalJs(`(() => {
    const ovHub = document.documentElement.scrollWidth > window.innerWidth;
    const onMobOk = !document.getElementById('me-tracker') && Boolean(document.getElementById('btn-me-open-admin'));
    window.TucuMiEspacioApp?.renderStatusData?.({ found: true, slug: 'qa-pend', comercio: 'Barber Pendiente', paymentMethod: 'transferencia', paymentStatus: 'pending_transfer', transferExpiresAt: Date.now() + 7200000, configCompleted: true, isLive: false });
    return { ovHub, onMobOk, ovPend: document.documentElement.scrollWidth > window.innerWidth };
  })()`);
  ok(/Mi Espacio · Moñitos/.test(m1.nav) && m1.modOk && !m1.ov && m2.onMobOk && !m2.ovHub && !m2.ovPend, 'Mobile 375x667 navbar, modal online sin pastillas y /mi-espacio.html (online + pending_transfer) con 0 overflow OK');
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-5a3-'));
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
