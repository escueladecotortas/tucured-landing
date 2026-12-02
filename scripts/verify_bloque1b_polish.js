// Archivo: scripts/verify_bloque1b_polish.js
// Compuerta mecanica Bloque 1B (@Argus): 6 Gates en Chrome CDP Mobile (375x667) + Desktop (1280x800) (< 195L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import vm from 'vm';
import { execSync, spawn } from 'child_process';

const PORT_APP = 4220, PORT_CDP = 9280, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TOUCHED = [
  'public/js/admin_shared/turnero_steps_ui.js', 'public/js/admin_shared/turnero_ticket_inline.js',
  'public/js/admin_shared/turnero_catalog.js', 'public/js/admin_shared/turnero_cover_ui.js',
  'public/js/admin_shared/turnero_app.js', 'js/showcase_v11/showcase_modal_mobile.js',
  'public/admin_l2.html', 'public/js/admin_l2/admin_l2_calendar.js'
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
  async goto(u, w = 375, h = 667, mob = true) {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 40; i++) { await wait(120); if (await this.evalJs("document.readyState === 'complete'").catch(() => false)) break; }
    await wait(280);
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, NO-UNDEF, CERO PAX) ===');
  const badLen = [], badAst = [];
  for (const rel of [...TOUCHED, 'scripts/verify_bloque1b_polish.js']) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.split(/\r?\n/);
    if (lines.length >= 200 || (!rel.endsWith('.html') && !/Archivo:/i.test(lines[0]))) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) { try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); } catch { badAst.push(rel); } }
  }
  ok(badLen.length === 0 && badAst.length === 0, `Todos <200L, header Archivo y AST OK (len=${badLen.length}, ast=${badAst.length})`);

  const win = { location: { search: '?rubro=estetica&embed=1' }, matchMedia: () => ({ matches: false }) }; win.window = win;
  const ctx = vm.createContext({ window: win, document: { readyState: 'loading', addEventListener: () => {} }, navigator: {}, URLSearchParams, localStorage: { getItem: (k) => (k === 'tucu_l1_alias' ? 'peluqueria.central.mp' : null), setItem: () => {}, length: 0, key: () => '' }, setTimeout, clearTimeout });
  let undef = 0;
  for (const rel of ['public/js/admin_shared/turnero_catalog.js', 'public/js/admin_shared/turnero_steps_ui.js', 'public/js/admin_shared/turnero_ticket_inline.js', 'public/js/admin_shared/turnero_cover_ui.js', 'public/js/admin_shared/turnero_app.js']) {
    try { vm.runInContext(fs.readFileSync(path.resolve(rel), 'utf8'), ctx, { filename: rel }); } catch (e) { undef++; console.error(e); }
  }
  const aliasIsolated = win.TucuTicketInline.resolveBankData('l1', 'estetica').alias === 'siena.estetica.mp';
  ok(undef === 0 && aliasIsolated, 'no-undef=0 y resolveBankData aisla estetica frente a tucu_l1_alias contaminado');
}

const OVERLAP_HELPER = `
  const overlap = (a, b) => !(a.right <= b.left + 0.5 || a.left >= b.right - 0.5 || a.bottom <= b.top + 0.5 || a.top >= b.bottom - 0.5);
`;

async function runBrowserGates(cdp) {
  console.log('\n=== 2. GATES MOBILE 375x667 & DESKTOP 1280x800 ===');
  await cdp.goto('/turnero.html?rubro=peluqueria&level=l1&embed=1', 375, 667, true);
  await cdp.evalJs(`localStorage.setItem('tucu_client_profile_v1', JSON.stringify({ nombre: 'Leo', apellido: 'Andrade', whatsapp: '3815551234' }))`);
  await cdp.goto('/turnero.html?rubro=peluqueria&level=l1&embed=1', 375, 667, true);
  const gHola = await cdp.evalJs(`(() => {
    const el = document.getElementById('cover-client-greeting'), cs = el ? getComputedStyle(el) : null;
    return { txt: el?.innerText?.trim(), pl: parseFloat(cs?.paddingLeft || 0), pr: parseFloat(cs?.paddingRight || 0), fit: el ? el.scrollWidth <= el.clientWidth + 1 : false };
  })()`);
  ok(gHola.txt === 'Hola, Leo' && gHola.pl >= 12 && gHola.pr >= 12 && gHola.fit, `Gate Hola Leo: "${gHola.txt}" pad=(${gHola.pl}/${gHola.pr}px) fit=${gHola.fit}`);

  // Gate Navegacion 2 ciclos + completo + Encabezado Paso 1
  await cdp.evalJs(`document.getElementById('btn-cover-reservar')?.click()`); await wait(300);
  const c1 = await cdp.evalJs(`!document.getElementById('turnero-booking-stage').classList.contains('hidden') && Boolean(document.getElementById('btn-step1-next'))`);
  await cdp.evalJs(`document.getElementById('btn-back-cover')?.click()`); await wait(200);
  await cdp.evalJs(`document.getElementById('btn-cover-reservar')?.click()`); await wait(300);
  const c2 = await cdp.evalJs(`!document.getElementById('turnero-booking-stage').classList.contains('hidden') && Boolean(document.getElementById('btn-step1-next'))`);
  const hStep1 = await cdp.evalJs(`(() => { ${OVERLAP_HELPER}
    const ids = ['btn-back-cover', 'turnero-step-indicator', 'turnero-header-logo', 'turnero-biz-name'];
    const rects = ids.map(id => document.getElementById(id)?.getBoundingClientRect()).filter(Boolean);
    let hit = false; for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) if (overlap(rects[i], rects[j])) hit = true;
    const bz = document.getElementById('turnero-biz-name');
    return { hit, full: bz && bz.scrollWidth <= bz.clientWidth + 1, txt: bz?.innerText?.trim() };
  })()`);
  ok(c1 && c2, 'Gate Navegacion: Reservar turno -> Inicio -> Reservar turno OK en 2 ciclos');
  ok(!hStep1.hit && hStep1.full && hStep1.txt === 'Brava Barbería', `Gate Header Paso 1 sin solapamiento ni recorte ("${hStep1.txt}")`);

  // Gate Ticket Header + Ciclo Ticket -> Inicio -> Reservar turno
  await cdp.evalJs(`document.getElementById('btn-step1-next')?.click()`); await wait(180);
  await cdp.evalJs(`document.getElementById('btn-confirm-booking')?.click()`); await wait(220);
  const gTick = await cdp.evalJs(`(() => { ${OVERLAP_HELPER}
    const ids = ['btn-back-cover', 'ticket-status-badge', 'turnero-header-logo', 'turnero-biz-name', 'ticket-code-badge'];
    const rects = ids.map(id => document.getElementById(id)?.getBoundingClientRect()).filter(Boolean);
    let hit = false; for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) if (overlap(rects[i], rects[j])) hit = true;
    const bz = document.getElementById('turnero-biz-name'), cd = document.getElementById('ticket-code-badge');
    return { hit, bzTxt: bz?.innerText?.trim(), cdTxt: cd?.innerText?.trim(), bzFull: bz && bz.scrollWidth <= bz.clientWidth + 1, cdFull: cd && cd.scrollWidth <= cd.clientWidth + 1 };
  })()`);
  ok(!gTick.hit && gTick.bzFull && gTick.cdFull && gTick.bzTxt.startsWith('Comprobante') && /^#TK-/.test(gTick.cdTxt), `Gate Header Ticket OK (${gTick.bzTxt} / ${gTick.cdTxt})`);
  await cdp.evalJs(`document.getElementById('btn-back-cover')?.click()`); await wait(200);
  await cdp.evalJs(`document.getElementById('btn-cover-reservar')?.click()`); await wait(300);
  const c3 = await cdp.evalJs(`Boolean(document.getElementById('btn-step1-next'))`);
  ok(c3, 'Gate Navegacion completa Ticket -> Inicio -> Reservar turno abre Paso 1');

  // Gate Alias por Rubro 5/5 con localStorage contaminado
  const expected = [['peluqueria', 'brava.barberia.mp'], ['estetica', 'siena.estetica.mp'], ['deportes', 'norte.padel.mp'], ['salud', 'vital.salud.mp'], ['servicios', 'vertice.estudio.mp']];
  const aliasRes = [];
  for (const [r, expAlias] of expected) {
    await cdp.goto(`/turnero.html?rubro=${r}&level=l1&embed=1&skipCover=1`, 375, 667, true);
    await cdp.evalJs(`localStorage.setItem('tucu_l1_alias', 'peluqueria.central.mp'); localStorage.setItem('tucu_l1_cfg_ext', JSON.stringify({ alias: 'peluqueria.central.mp' })); localStorage.setItem('tucu_client_profile_v1', JSON.stringify({ nombre: 'Leo', apellido: 'Andrade', whatsapp: '3815551234' }));`);
    await cdp.goto(`/turnero.html?rubro=${r}&level=l1&embed=1&skipCover=1`, 375, 667, true);
    await cdp.evalJs(`document.getElementById('btn-step1-next')?.click()`); await wait(160);
    await cdp.evalJs(`document.getElementById('btn-confirm-booking')?.click()`); await wait(180);
    const al = await cdp.evalJs(`document.getElementById('ticket-alias-val')?.innerText?.trim() || ''`);
    aliasRes.push({ r, al, ok: al === expAlias && !al.includes('peluqueria.central.mp') });
  }
  ok(aliasRes.every((x) => x.ok), `Gate Alias 5/5 aislados (${aliasRes.map(x => `${x.r}=${x.al}`).join(', ')})`);

  // Gate Cero Pax en Admin L2 (+ verificacion L1/L3)
  await cdp.goto('/admin_l2.html?slug=demo-estetica&embed=true&rubro=estetica', 375, 667, true);
  await cdp.evalJs(`adminL2Calendar.openManualBookingModal()`); await wait(150);
  const paxChk = await cdp.evalJs(`(() => {
    const m = document.getElementById('manual-booking-modal');
    const lbl = document.querySelector('label[for="manual-book-pax"]')?.innerText?.trim();
    const sel = document.getElementById('manual-book-pax');
    const opts = [...(sel?.options || [])].map(o => o.textContent.trim());
    return { noPax: !/\\bpax\\b/i.test(document.body.innerText) && !/\\bpax\\b/i.test(m.innerText), lbl, val: sel?.value, opt0: opts[0], opts };
  })()`);
  ok(paxChk.noPax && paxChk.lbl === 'Personas' && paxChk.val === '1' && paxChk.opt0 === '1 persona', `Gate Cero Pax OK (label=${paxChk.lbl}, val=${paxChk.val}, opts=${paxChk.opts.join('/')})`);

  // Gate Fullscreen + Desktop 1280x800
  await cdp.goto('/', 375, 667, true);
  await cdp.evalJs(`document.getElementById('btn-open-client-fullscreen')?.click()`); await wait(350);
  const fsChk = await cdp.evalJs(`(() => {
    const f = document.getElementById('showroom-mobile-iframe'), t = document.getElementById('showroom-modal-title');
    return { fOk: Boolean(f), titleHidden: t ? getComputedStyle(t).display === 'none' : false };
  })()`);
  ok(fsChk.fOk && fsChk.titleHidden, 'Modal Fullscreen mobile: titulo oculto en <640px y iframe cargado');

  await cdp.goto('/turnero.html?rubro=estetica&level=l1&skipCover=1', 1280, 800, false);
  const dBiz = await cdp.evalJs(`(() => { const b = document.getElementById('turnero-biz-name'); return { txt: b?.innerText?.trim(), full: b && b.scrollWidth <= b.clientWidth + 1 }; })()`);
  ok(dBiz.txt === 'Siena Estética' && dBiz.full, `Desktop 1280x800 Header Turnero completo ("${dBiz.txt}")`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b1b-'));
  let srv, chr, cdp;
  try {
    srv = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT_APP), '--host', '127.0.0.1'], { stdio: 'ignore' });
    for (let i = 0; i < 30; i++) { await wait(200); try { const r = await fetch(BASE); if (r.ok) break; } catch {} }
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await runBrowserGates(cdp);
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
