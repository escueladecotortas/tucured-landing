// Archivo: scripts/verify_bloque3b_polish.js
// Compuerta Bloque 3B (@Argus): Vidrio Pastel, Turnero Mobile, Tarjetas L2 y Seeds Limpios (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9285, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const JS_FILES = [
  'js/components/features.js', 'js/landing_features_deck.js',
  'public/js/admin_shared/turnero_steps_ui.js', 'public/js/admin_l2/admin_l2_calendar.js',
  'public/js/admin_shared/admin_demo_seed.js', 'public/js/admin_shared/admin_demo_guard.js'
];
const ALL_FILES = ['css/landing_sections.css', 'public/turnero.html', 'public/admin_l2.html', ...JS_FILES, 'scripts/verify_bloque3b_polish.js'];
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
  async goto(u, w = 1280, h = 800, mob = false, readyExpr = "document.readyState === 'complete'") {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 70; i++) { await wait(70); if (await this.evalJs(readyExpr).catch(() => false)) break; }
    await wait(250);
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, NO-UNDEF) ===');
  const badLen = [], badAst = [];
  for (const rel of ALL_FILES) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) {
      try {
        execSync(`node --check "${abs}"`, { stdio: 'pipe' });
        if (!rel.startsWith('scripts/')) new Function(txt.replace(/import\s+[\s\S]*?from\s+['"][^'"]+['"];?/g, '').replace(/\bexport\s+\{[^}]*\};?/g, '').replace(/\bexport\s+(?=(async\s+)?function|const|let|var|class)/g, ''));
      } catch { badAst.push(rel); }
    }
  }
  ok(badLen.length === 0, `Todos <200L y con header Archivo: OK (fallos=${badLen.join(',') || '0'})`);
  ok(badAst.length === 0, `AST node --check y parse ES6 OK (fallos=${badAst.join(',') || '0'})`);
}

async function checkLandingGlass(cdp) {
  console.log('\n=== 2. DIFERENCIALES VIDRIO PASTEL (DESKTOP 1280x800 + MOBILE 375x667) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await cdp.goto('/', 1280, 800, false, "Boolean(window.TucuFeaturesDeck)");
  const desk = await cdp.evalJs(`(() => {
    document.getElementById('certezas')?.scrollIntoView({ block: 'center' });
    const cards = [...document.querySelectorAll('#features-deck-grid [data-deck-card]')];
    const tones = cards.map(c => c.dataset.featureTone), accents = cards.map(c => c.dataset.featureAccent);
    const glassOk = cards.every(c => {
      const cs = getComputedStyle(c), g = c.querySelector('.wg-feature-glass'), gs = g ? getComputedStyle(g) : null;
      const bf = (cs.backdropFilter || cs.webkitBackdropFilter || gs?.backdropFilter || gs?.webkitBackdropFilter || 'none');
      return bf !== 'none' && bf.includes('blur');
    });
    return { count: cards.length, uniqueTones: new Set(tones).size, accents, glassOk };
  })()`);
  ok(desk.count === 6 && desk.uniqueTones === 6 && desk.glassOk, `Desktop 3x2: 6 tonos pastel únicos con backdrop-filter blur OK (${desk.accents.join(',')})`);

  await cdp.goto('/', 375, 667, true, "Boolean(window.TucuFeaturesDeck)");
  await cdp.evalJs(`document.getElementById('certezas')?.scrollIntoView({ block: 'center' })`);
  await wait(300);
  const mob1 = await cdp.evalJs(`(() => {
    const st = document.querySelector('[data-deck-status]'), cs = st ? getComputedStyle(st) : null;
    const active = document.querySelector('#features-deck-grid .wg-feature-card.is-deck-active');
    const g = active?.querySelector('.wg-feature-glass'), gs = g ? getComputedStyle(g) : null;
    const bf = gs?.backdropFilter || gs?.webkitBackdropFilter || getComputedStyle(active).backdropFilter || 'none';
    const accentVar = getComputedStyle(document.getElementById('certezas')).getPropertyValue('--deck-active-accent').trim();
    return { statusHidden: Boolean(st?.classList.contains('hidden') && cs?.display === 'none'), bfOk: bf.includes('blur'), accentVar };
  })()`);
  ok(mob1.statusHidden && mob1.bfOk && mob1.accentVar === '#EA580C', `Mobile Stories arranque limpio: En pausa oculto, blur pastel y acento #EA580C OK`);

  await cdp.evalJs(`(() => {
    const g = document.getElementById('features-deck-grid'), r = g.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    g.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: cx, clientY: cy }));
    g.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: cx, clientY: cy }));
  })()`);
  await wait(80);
  const pausedVis = await cdp.evalJs(`getComputedStyle(document.querySelector('[data-deck-status]')).display !== 'none'`);
  await cdp.evalJs(`document.querySelector('[data-deck-next]').click()`);
  await wait(80);
  const nextAccent = await cdp.evalJs(`getComputedStyle(document.getElementById('certezas')).getPropertyValue('--deck-active-accent').trim()`);
  ok(pausedVis && nextAccent === '#D97706', `Tap central muestra En pausa y avanzar sincroniza barra a #D97706 OK`);
}

async function checkTurneroMobile(cdp) {
  console.log('\n=== 3. TURNERO PASO 1 MOBILE 375x667 ===');
  for (const [lvl, rub, expectedBadges] of [['l1', 'peluqueria', ['1', '2', '3']], ['l3', 'deportes', ['1', '2', '3', '4']]]) {
    await cdp.goto(`/turnero.html?rubro=${rub}&level=${lvl}`, 375, 667, true, "Boolean(window.TucuTurneroApp)");
    await cdp.evalJs(`localStorage.clear(); window.TucuTurneroApp.enterBooking();`);
    await wait(250);
    const res = await cdp.evalJs(`(() => {
      const ov = document.documentElement.scrollWidth > window.innerWidth;
      const badges = [...document.querySelectorAll('[data-step-badge]')].map(b => b.textContent.trim());
      const srv = document.querySelector('[data-step-block="service"]')?.getBoundingClientRect();
      const dt = document.querySelector('[data-step-block="date"]'), dtr = dt?.getBoundingClientRect();
      const tm = document.querySelector('[data-step-block="time"]'), tmr = tm?.getBoundingClientRect();
      const sepOk = dt && tm && getComputedStyle(dt).borderTopWidth !== '0px' && getComputedStyle(tm).borderTopWidth !== '0px' && (dtr.top - srv.bottom >= 10) && (tmr.top - dtr.bottom >= 10);
      const srvs = [...document.querySelectorAll('#turnero-services-list [data-srv-id]')].map(el => el.getBoundingClientRect());
      let noOv = true;
      for (let i = 1; i < srvs.length; i++) if (srvs[i].top < srvs[i - 1].bottom - 0.5) noOv = false;
      return { ov, badges, sepOk, noOv, srvCount: srvs.length };
    })()`);
    ok(!res.ov && JSON.stringify(res.badges) === JSON.stringify(expectedBadges) && res.sepOk && res.noOv && res.srvCount >= 3, `Turnero ${lvl.toUpperCase()} (${rub}) badges ${expectedBadges.join(',')}, separadores y 0 overflow/solapamiento OK`);
  }
}

async function checkAdminsAndSeeds(cdp) {
  console.log('\n=== 4. ADMIN L2 TARJETAS + SEEDS DEMO LIMPIOS (L1/L2/L3) ===');
  await cdp.goto('/admin_l2.html?embed=true&rubro=estetica', 1280, 800, false, "Boolean(window.adminL2Calendar)");
  await cdp.evalJs(`localStorage.clear(); window.adminL2Calendar.resetDemoBookings();`);
  await wait(200);
  const l2 = await cdp.evalJs(`(() => {
    const box = document.getElementById('calendar-bookings-container');
    const noDivide = !box?.classList.contains('divide-y');
    const cards = [...box.querySelectorAll('[data-l2-booking-card]')];
    const rects = cards.map(c => c.getBoundingClientRect());
    const gapOk = rects.length >= 2 && (rects[1].top - rects[0].bottom >= 8);
    const cs = cards[0] ? getComputedStyle(cards[0]) : null;
    const cardStyleOk = Boolean(cs && cs.borderTopWidth !== '0px' && parseFloat(cs.borderRadius) >= 12);
    const hasPax = cards.some(c => /persona/.test(c.querySelector('[data-l2-pax]')?.textContent || ''));
    const hasBtns = cards.every(c => c.querySelectorAll('button').length >= 1);
    const bks = window.adminL2Calendar.getBookings();
    const keys = bks.map(b => window.AdminBookingEngine.normalizeKey(b.status));
    const kpiDep = document.getElementById('metric-deposit-total')?.textContent;
    return { noDivide, count: cards.length, gapOk, cardStyleOk, hasPax, hasBtns, uniqueKeys: new Set(keys).size, keys, kpiDep };
  })()`);
  ok(l2.noDivide && l2.gapOk && l2.cardStyleOk && l2.hasPax && l2.hasBtns, `Admin L2 tarjetas separadas, borde/radio propios, pill Personas y acciones OK (cards=${l2.count})`);
  ok(l2.count >= 3 && l2.count <= 4 && l2.uniqueKeys === l2.count && l2.kpiDep !== '$0', `Admin L2 seed limpio sin estados repetidos OK (${l2.keys.join(',')}, seña=${l2.kpiDep})`);

  await cdp.goto('/admin_l1.html?embed=true&rubro=peluqueria', 1280, 800, false, "Boolean(window.adminL1Agenda)");
  await cdp.evalJs(`localStorage.clear(); window.adminL1Agenda.resetDemoBookings('demo-peluqueria');`);
  await wait(200);
  const l1 = await cdp.evalJs(`(() => {
    const cards = document.querySelectorAll('#bookingsListContainer article').length;
    const raw = JSON.parse(localStorage.getItem('tucu_l1_bookings_peluqueria') || '[]');
    const keys = raw.map(b => window.AdminBookingEngine.normalizeKey(b.status));
    return { cards, n: raw.length, unique: new Set(keys).size, keys, dep: document.getElementById('kpi-deposit-total')?.textContent };
  })()`);
  ok(l1.cards === l1.n && l1.n >= 3 && l1.n <= 4 && l1.unique === l1.n && l1.dep !== '$0', `Admin L1 seed limpio y resetDemoBookings OK (${l1.keys.join(',')}, seña=${l1.dep})`);

  await cdp.goto('/admin_l3.html?embed=true&rubro=deportes', 1280, 800, false, "Boolean(window.AdminL3Core)");
  await cdp.evalJs(`localStorage.clear(); window.AdminL3Core.resetDemoBookings();`);
  await wait(200);
  const l3 = await cdp.evalJs(`(() => {
    const bks = (window.AdminL3Core.state.bookings || []).filter(b => b.rubroId === window.AdminL3Core.state.rubro);
    const keys = bks.map(b => window.AdminBookingEngine.normalizeKey(b.status));
    return { n: bks.length, unique: new Set(keys).size, keys, dep: document.getElementById('l3-kpi-deposit-total')?.textContent };
  })()`);
  ok(l3.n >= 3 && l3.n <= 4 && l3.unique === l3.n && l3.dep !== '$0', `Admin L3 seed limpio y KPIs OK (${l3.keys.join(',')}, seña=${l3.dep})`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 en toda la suite (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b3b-'));
  let chr, cdp;
  try {
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await checkLandingGlass(cdp);
    await checkTurneroMobile(cdp);
    await checkAdminsAndSeeds(cdp);
  } finally {
    cdp?.close();
    try { if (chr?.pid) execSync(`taskkill /PID ${chr.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  console.log(`\nRESUMEN: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
