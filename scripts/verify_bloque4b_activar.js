// Archivo: scripts/verify_bloque4b_activar.js
// Compuerta Bloque 4B-2 (@Argus): /activar.html 4 pasos Warm Glass, Lumi Libre, L2/L3 y wa-activation Desktop+Mobile (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9291, BASE = `http://127.0.0.1:${PORT_APP}`, ENG = 'http://127.0.0.1:5006';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ACT_JS = [
  'netlify/functions/wa-activation.js', 'public/js/activar/activar_data.js', 'public/js/activar/activar_geo.js',
  'public/js/activar/activar_logo.js', 'public/js/activar/activar_schedule.js', 'public/js/activar/activar_steps_1_2.js',
  'public/js/activar/activar_steps_3_4.js', 'public/js/activar/activar_markup.js', 'public/js/activar/activar_submit.js',
  'public/js/activar/activar_app.js'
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
      else if (m.method === 'Network.responseReceived' && (m.params?.response?.url?.startsWith(BASE) || m.params?.response?.url?.startsWith(ENG)) && !m.params.response.url.endsWith('/favicon.ico') && m.params.response.status >= 400) this.httpBad.push(`${m.params.response.status} ${m.params.response.url}`);
    });
    await this.send('Page.enable'); await this.send('Runtime.enable'); await this.send('Network.enable'); await this.send('Log.enable');
  }
  send(method, params = {}) { const id = ++this.id; return new Promise((res, rej) => { this.pending.set(id, { res, rej }); this.ws.send(JSON.stringify({ id, method, params })); }); }
  async evalJs(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails?.exception?.description || r.exceptionDetails.text || 'Eval error'); return r.result?.value; }
  async goto(u, w = 1280, h = 800, mob = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs("Boolean(window.TucuActivarApp)").catch(() => false)) break; }
  }
  close() { try { this.ws.close(); } catch {} }
}

async function startTempEngineIfDown() {
  const store = new Map();
  try { const r = await fetch(`${ENG}/api/payments/mp-config`); if (r.ok) return { srv: null, count: () => store.size }; } catch {}
  const srv = http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*'); res.setHeader('Access-Control-Allow-Methods', 'GET,POST,DELETE,OPTIONS'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
    const u = req.url.split('?')[0], m = u.match(/^\/api\/portal\/activations\/([^/]+)$/);
    if (req.method === 'POST' && u === '/api/portal/activations') {
      let b = ''; req.on('data', (c) => b += c); req.on('end', () => { const d = JSON.parse(b || '{}'); if (d.slug) store.set(d.slug, d); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true, shortUrl: `https://tucured.ar/activar.html?s=${d.slug}` })); }); return;
    }
    if (m && req.method === 'GET') { const it = store.get(m[1]); res.writeHead(it ? 200 : 404, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(it ? { ok: true, data: it } : { ok: false })); }
    if (m && req.method === 'DELETE') { store.delete(m[1]); res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ ok: true })); }
    res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ ok: true }));
  });
  await new Promise((r) => srv.listen(5006, '127.0.0.1', r));
  return { srv, count: () => store.size };
}

async function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, WA-ACTIVATION BFF) ===');
  const srcFiles = ['public/activar.html', 'public/css/activar_wizard.css', ...ACT_JS];
  const all = [...srcFiles, 'scripts/verify_bloque4b_activar.js'];
  const badLen = [], badAst = [], gHits = [];
  for (const rel of all) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (srcFiles.includes(rel) && /gastronom/i.test(txt)) gHits.push(rel);
    if (rel.endsWith('.js')) {
      try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); if (rel.startsWith('public/')) new Function(txt); }
      catch { badAst.push(rel); }
    }
  }
  const mod = await import(`../netlify/functions/wa-activation.js?t=${Date.now()}`);
  const wel = await import(`../netlify/functions/wa-welcome.js?t=${Date.now()}`);
  mod.__resetRateLimits(); wel.__resetRateLimits();
  await wel.handler({ httpMethod: 'POST', headers: { origin: 'http://localhost:5174', 'x-forwarded-for': '9.9.9.9' }, body: JSON.stringify({ nombre: 'A', slug: 'a', activarUrl: 'https://tucured.ar/activar.html?s=a', whatsapp: '3815554321' }) });
  const r503 = await mod.handler({ httpMethod: 'POST', headers: { origin: 'http://localhost:5174', 'x-forwarded-for': '9.9.9.9' }, body: JSON.stringify({ comercio: 'Test', slug: 't', whatsapp: '3815554321' }) });
  ok(badLen.length === 0 && badAst.length === 0 && gHits.length === 0, `Todos <200L, AST OK y 0 restos viejos (len=${badLen.join(',') || '0'}, ast=${badAst.join(',') || '0'}, g=${gHits.join(',') || '0'})`);
  ok(r503.statusCode === 503 && JSON.parse(r503.body).fallback === true, 'wa-activation.js rate-limit independiente y fallback:true (503) OK');
}

async function checkDesktop(cdp) {
  console.log('\n=== 2. DESKTOP 1280x800 (HIDRATACIÓN, 4 PASOS, WA OK + FALLBACK) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await fetch(`${ENG}/api/portal/activations`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      slug: 'qa-b4b-activar', comercio: 'Atelier Norte QA', titularNombre: 'Lucía', titularApellido: 'Gómez',
      rubro: 'peluqueria', plan: 'l2', localidad: 'Yerba Buena', direccion: 'Av. Aconquija 1200', whatsapp: '+5493815554321',
      schedule: { mode: 'partido', days: 'lun_vie_sab_diff', open1: '09:00', close1: '13:00', open2: '17:00', close2: '21:00', satEnabled: true, satOpen: '09:00', satClose: '13:00' },
      services: [{ name: 'Diagnóstico', price: 0, duration: 0, noPrice: true, noTime: true, sena: false }, { name: 'Corte', price: 8500, duration: 30, noPrice: false, noTime: false, sena: true }]
    })
  });
  await cdp.goto('/activar.html?s=qa-b4b-activar', 1280, 800, false);
  await wait(250);

  const s1 = await cdp.evalJs(`(() => {
    const free = ['activar-lumi-dock', 'tucu-mascot-anchor', 'tucu-mascot-actor'].every(id => {
      const cs = getComputedStyle(document.getElementById(id));
      return cs.borderTopWidth === '0px' && cs.boxShadow === 'none' && cs.backgroundColor === 'rgba(0, 0, 0, 0)';
    });
    const ptr = getComputedStyle(document.getElementById('tucu-mascot-anchor')).pointerEvents === 'none';
    const sumTxt = document.getElementById('act-summary-card')?.innerText || '';
    document.getElementById('act-email').value = 'hola@atelier.ar'; document.getElementById('act-email').dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('act-admin-pin').value = '12'; document.getElementById('act-admin-pin').dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('btn-act-next').click();
    const badPinErr = document.getElementById('activar-error')?.innerText || '';
    document.getElementById('act-admin-pin').value = '4829'; document.getElementById('act-admin-pin').dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('btn-act-next').click();
    return { free, ptr, sumTxt, badPinErr, step: window.TucuActivarApp.getState().step };
  })()`);
  ok(s1.free && s1.ptr && /Atelier Norte QA/.test(s1.sumTxt) && /4 d[ií]gitos/i.test(s1.badPinErr) && s1.step === 2, 'P1 Warm Glass, Lumi Libre, resumen hidratado y validación PIN 4 dígitos OK');

  const s2_3_4 = await cdp.evalJs(`(async () => {
    const pms = [...document.querySelectorAll('[data-act-pm]')].map(b => b.dataset.actPm);
    const hasBaileys = Boolean(document.querySelector('[data-act-wa-mode="baileys"]')) && Boolean(document.querySelector('[data-act-wa-mode="manual"]'));
    document.querySelector('[data-act-wa-mode="manual"]')?.click();
    document.getElementById('act-alias').value = 'atelier.mp'; document.getElementById('act-alias').dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('btn-act-next').click();
    const collapsed = document.querySelectorAll('.act-day-item input[type="time"]').length === 0;
    document.querySelector('[data-act-day-expand="5"]')?.click();
    const satRowTxt = document.querySelector('.act-day-item[data-day-key="Sáb"]')?.innerText || '';
    document.getElementById('btn-act-next').click();
    const s = window.TucuActivarApp.getState(), l2Ok = s.step === 4 && Boolean(document.getElementById('act-l2-ready-card')) && !document.getElementById('act-l2-spaces');
    s.plan = 'l3'; window.TucuActivarApp.render();
    const l3Ok = Boolean(document.getElementById('act-l3-config')) && Boolean(document.getElementById('act-staff-list')) && Boolean(document.getElementById('act-res-list'));
    s.plan = 'l2'; window.TucuActivarApp.render();
    window.__forceRemoteWaActivation = true;
    const origFetch = window.fetch.bind(window);
    let mockMode = 'ok';
    window.fetch = async (u, o) => {
      if (String(u).includes('/api/wa-activation')) return mockMode === 'ok'
        ? new Response(JSON.stringify({ ok: true, sent: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
        : new Response(JSON.stringify({ ok: false, sent: false, fallback: true }), { status: 503, headers: { 'Content-Type': 'application/json' } });
      return origFetch(u, o);
    };
    document.getElementById('btn-activar-submit').click();
    for (let i = 0; i < 30; i++) { if (document.getElementById('act-success-view')) break; await new Promise(r => setTimeout(r, 80)); }
    const okAuto = Boolean(document.getElementById('act-wa-auto-ok')) && !document.getElementById('btn-activar-wa-fallback');
    mockMode = 'fail'; Object.assign(s, { submitted: false, step: 4 }); window.TucuActivarApp.render();
    document.getElementById('btn-activar-submit').click();
    for (let i = 0; i < 30; i++) { if (document.getElementById('act-success-view')) break; await new Promise(r => setTimeout(r, 80)); }
    const okFallback = Boolean(document.getElementById('btn-activar-wa-fallback'));
    window.fetch = origFetch;
    return { pms, hasBaileys, collapsed, satRowTxt, l2Ok, l3Ok, okAuto, okFallback };
  })()`);
  ok(s2_3_4.pms.includes('Mercado Pago') && s2_3_4.pms.length === 4 && s2_3_4.hasBaileys, 'P2 4 medios de pago (con Mercado Pago) + Baileys/Manual OK');
  ok(s2_3_4.collapsed && /09:00/.test(s2_3_4.satRowTxt) && s2_3_4.l2Ok && s2_3_4.l3Ok, 'P3 acordeón colapsado + Sábado diff + Sin precio pasa + P4 L2/L3 OK');
  ok(s2_3_4.okAuto && s2_3_4.okFallback, 'Cierre dual wa-activation OK (sin botón manual) y 503 (muestra respaldo wa.me) OK');
}

async function checkMobile(cdp) {
  console.log('\n=== 3. MOBILE 375x667 (ACORDEÓN, BOTÓN X COMPACTO, 0 OVERFLOW) ===');
  await cdp.goto('/activar.html?s=qa-b4b-activar', 375, 667, true);
  await wait(250);
  const m = await cdp.evalJs(`(() => {
    const ov = () => document.documentElement.scrollWidth > window.innerWidth, s = window.TucuActivarApp.getState();
    const ov1 = ov(); s.step = 2; window.TucuActivarApp.render(); const ov2 = ov();
    s.step = 3; window.TucuActivarApp.render();
    const ov3 = ov(), col3 = document.querySelectorAll('.act-day-item input[type="time"]').length === 0;
    const delW = document.querySelector('.act-del-btn')?.getBoundingClientRect()?.width || 999;
    s.step = 4; s.plan = 'l3'; window.TucuActivarApp.render(); const ov4 = ov();
    return { ov1, ov2, ov3, ov4, col3, delW };
  })()`);
  ok(!m.ov1 && !m.ov2 && !m.ov3 && !m.ov4 && m.col3 && m.delW <= 44, `Mobile 375x667 0 overflow, días colapsados y botón X compacto (${m.delW}px) OK`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  const eng = await startTempEngineIfDown();
  await runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b4b-'));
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
    try { await fetch(`${ENG}/api/portal/activations/qa-b4b-activar`, { method: 'DELETE' }); } catch {}
    console.log(`  [CLEANUP] portal_activations QA COUNT: ${eng.count()}`);
    if (eng.srv) eng.srv.close();
    try { if (chr?.pid) execSync(`taskkill /PID ${chr.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  console.log(`\nRESUMEN: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
