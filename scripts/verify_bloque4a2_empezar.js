// Archivo: scripts/verify_bloque4a2_empezar.js
// Compuerta Bloque 4A-2 (@Argus): Lumi Libre en /empezar.html, Intro 2s, Planes Paso 8 y Payload (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9287, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const JS_FILES = [
  'public/js/empezar_mascot.js', 'public/js/empezar_mascot_stage.js',
  'public/js/empezar/empezar_state.js', 'public/js/empezar/empezar_submit.js',
  'netlify/functions/wa-welcome.js'
];
const ALL_FILES = ['public/css/empezar_mascot.css', ...JS_FILES, 'scripts/verify_bloque4a2_empezar.js'];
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
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs("Boolean(window.TucuEmpezarApp) && Boolean(window.TucuMascotStage)").catch(() => false)) break; }
    return Date.now();
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, NO-UNDEF, CERO GASTRONOMÍA) ===');
  const badLen = [], badAst = [];
  for (const rel of ALL_FILES) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) {
      try {
        execSync(`node --check "${abs}"`, { stdio: 'pipe' });
        if (rel.startsWith('public/')) new Function(txt);
      } catch { badAst.push(rel); }
    }
  }
  const scanFiles = ['public/empezar.html', 'netlify/functions/wa-welcome.js', ...fs.readdirSync('public/js').filter((f) => f.startsWith('empezar') && f.endsWith('.js')).map((f) => `public/js/${f}`), ...fs.readdirSync('public/js/empezar').filter((f) => f.endsWith('.js')).map((f) => `public/js/empezar/${f}`)];
  const gastroHits = scanFiles.filter((f) => /gastronom/i.test(fs.readFileSync(path.resolve(f), 'utf8')));
  ok(badLen.length === 0 && badAst.length === 0, `Todos <200L, header Archivo: y AST node --check OK (len=${badLen.join(',') || '0'}, ast=${badAst.join(',') || '0'})`);
  ok(gastroHits.length === 0, `Cero menciones a gastronomía en /empezar.html y wa-welcome.js (hits=${gastroHits.length})`);
}

async function checkDesktop(cdp) {
  console.log('\n=== 2. DESKTOP 1280x800 (INTRO 2s, LUMI LIBRE, PLANES P8, PAYLOAD) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await cdp.goto('/empezar.html', 1280, 800, false);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  const t0 = await cdp.goto('/empezar.html', 1280, 800, false);
  await wait(300);

  const early = await cdp.evalJs(`(() => {
    const slot = document.getElementById('lumi-intro-media-slot'), act = document.getElementById('tucu-mascot-actor');
    const intro = act?.querySelector('[data-clip-key="intro"]'), idle = act?.querySelector('[data-clip-key="idle"]'), poster = act?.querySelector('[data-clip-key="poster"]');
    const freeIds = ['empezar-step-mount', 'lumi-intro-stage-anchor', 'lumi-intro-media-slot', 'tucu-mascot-actor'];
    const freeOk = freeIds.every(id => {
      const cs = getComputedStyle(document.getElementById(id));
      return cs.borderTopWidth === '0px' && cs.boxShadow === 'none' && cs.backgroundColor === 'rgba(0, 0, 0, 0)';
    });
    const ptrOk = getComputedStyle(slot).pointerEvents === 'none' && getComputedStyle(act).pointerEvents === 'none';
    const scale = getComputedStyle(slot).getPropertyValue('--lumi-idle-scale').trim();
    const ci = intro ? getComputedStyle(intro) : null;
    return {
      ov: document.documentElement.scrollWidth > window.innerWidth,
      introOp: ci?.opacity, introVis: ci?.visibility, paused: intro?.paused, ct: intro?.currentTime,
      idleOp: idle ? getComputedStyle(idle).opacity : '0', posterOp: poster ? getComputedStyle(poster).opacity : '0',
      freeOk, ptrOk, scale
    };
  })()`);
  ok(!early.ov && early.introOp === '1' && early.introVis === 'visible' && early.paused === true && early.ct < 0.2 && early.idleOp === '0' && early.posterOp === '0', `Intro t<1500ms pausado en frame 0 sin flash de idle (paused=${early.paused}, idleOp=${early.idleOp})`);
  ok(early.freeOk && early.ptrOk && early.scale === '1.1956', `Lumi Libre Intro (0 bordes/fondo/box-shadow, pointer-events:none, scale=${early.scale}) OK`);

  await wait(Math.max(0, 2350 - (Date.now() - t0)));
  const playing = await cdp.evalJs(`(() => { const v = document.querySelector('#tucu-mascot-actor [data-clip-key="intro"]'); return { paused: v?.paused, ct: v?.currentTime }; })()`);
  ok(playing.paused === false || playing.ct > 0.05, `Intro tras 2000ms arranca reproducción (paused=${playing.paused}, ct=${playing.ct?.toFixed(2)})`);

  let endSt = null;
  for (let i = 0; i < 32; i++) {
    await wait(220);
    endSt = await cdp.evalJs(`(() => { const v = document.querySelector('#tucu-mascot-actor [data-clip-key="idle"]'); return { clip: window.TucuMascotStage.getCurrentClip(), idleOp: v ? getComputedStyle(v).opacity : '0' }; })()`);
    if (endSt.clip === 'idle' && endSt.idleOp === '1') break;
  }
  ok(endSt?.clip === 'idle' && endSt?.idleOp === '1', `Intro empalma limpio con idle (${JSON.stringify(endSt)})`);

  await cdp.evalJs(`document.getElementById('btn-skip-lumi-intro')?.click()`);
  await wait(220);
  const dock = await cdp.evalJs(`(() => {
    const freeOk = ['lumi-dock-shell', 'tucu-mascot-anchor', 'tucu-mascot-actor'].every(id => {
      const cs = getComputedStyle(document.getElementById(id));
      return cs.borderTopWidth === '0px' && cs.boxShadow === 'none' && cs.backgroundColor === 'rgba(0, 0, 0, 0)';
    });
    const ptrOk = getComputedStyle(document.getElementById('tucu-mascot-anchor')).pointerEvents === 'none' && getComputedStyle(document.getElementById('tucu-mascot-actor')).pointerEvents === 'none';
    const s = window.TucuEmpezarApp.getState();
    Object.assign(s, {
      comercio: 'Brava Test', slug: 'brava-test', rubro: 'peluqueria', rubroSelected: true,
      horarioModalidad: 'partido', horarioDias: 'Lunes a viernes', open1: '09:00', close1: '13:00', open2: '17:00', close2: '21:00',
      servicios: [{ name: 'Corte clásico', duration: 30, price: 8500, noPrice: false, noTime: true }],
      asistenciaCarga: '', step: 8
    });
    window.TucuEmpezarApp.renderAll();
    const l1 = document.querySelector('[data-emp-plan="l1"]')?.innerText || '';
    const l2 = document.querySelector('[data-emp-plan="l2"]')?.innerText || '';
    const l3 = document.querySelector('[data-emp-plan="l3"]')?.innerText || '';
    const p1Ok = /Alias/i.test(l1) && /24 hs y 2 hs/i.test(l1);
    const p2Ok = !/(box|sillones|espacios)/i.test(l2) && /CRM/i.test(l2) && /restringidos/i.test(l2) && /ocupaci[oó]n/i.test(l2);
    const p3Ok = /sillones, gabinetes, consultorios, canchas/i.test(l3) && /liberaci[oó]n autom[aá]tica 2 hs antes/i.test(l3);
    const pay = window.TucuEmpezarSubmit.buildActivationPayload(s);
    const payOk = Array.isArray(pay.services) && pay.services[0]?.noTime === true && pay.sendServicesByWa === false && pay.schedule?.mode === 'partido' && pay.schedule?.open2 === '17:00';
    return { freeOk, ptrOk, p1Ok, p2Ok, p3Ok, payOk };
  })()`);
  ok(dock.freeOk && dock.ptrOk, 'Lumi Libre en dock pasos 1-11 OK');
  ok(dock.p1Ok && dock.p2Ok && dock.p3Ok, 'Paridad Paso 8 (Plan Gestión sin box/espacios, Equipos con multi-espacio + 2hs) OK');
  ok(dock.payOk, 'Payload POST /api/portal/activations incluye services (flags) y schedule completo OK');
}

async function checkMobile(cdp) {
  console.log('\n=== 3. MOBILE 375x667 (INTRO, PASO 1, LUMI LIBRE, 0 OVERFLOW) ===');
  await cdp.goto('/empezar.html', 375, 667, true);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/empezar.html', 375, 667, true);
  await wait(300);
  const m1 = await cdp.evalJs(`(() => {
    const ov = document.documentElement.scrollWidth > window.innerWidth;
    const free = ['empezar-step-mount', 'lumi-intro-stage-anchor', 'lumi-intro-media-slot', 'tucu-mascot-actor'].every(id => {
      const cs = getComputedStyle(document.getElementById(id));
      return cs.borderTopWidth === '0px' && cs.boxShadow === 'none' && cs.backgroundColor === 'rgba(0, 0, 0, 0)';
    });
    return { ov, free };
  })()`);
  await cdp.evalJs(`document.getElementById('btn-skip-lumi-intro')?.click()`);
  await wait(250);
  const m2 = await cdp.evalJs(`(() => {
    const ov = document.documentElement.scrollWidth > window.innerWidth;
    const free = ['lumi-dock-shell', 'tucu-mascot-anchor', 'tucu-mascot-actor'].every(id => {
      const cs = getComputedStyle(document.getElementById(id));
      return cs.borderTopWidth === '0px' && cs.boxShadow === 'none' && cs.backgroundColor === 'rgba(0, 0, 0, 0)';
    });
    return { ov, free };
  })()`);
  ok(!m1.ov && !m2.ov && m1.free && m2.free, 'Mobile 375x667 Intro + Paso 1 Lumi Libre y 0 overflow OK');
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b4a2-'));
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
