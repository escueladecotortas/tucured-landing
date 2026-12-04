// Archivo: scripts/verify_bloque4a4_empezar.js
// Compuerta Bloque 4A-4 (@Argus): Fondo neutro P1-P2, logoBg oscuro, Espacio P5, Sábados P6, MP return y Reloj 24h (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9289, BASE = `http://127.0.0.1:${PORT_APP}`, ENG = 'http://127.0.0.1:5006';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDIT_JS = [
  'public/js/empezar_image_processor.js', 'public/js/empezar/empezar_media.js', 'public/js/empezar_micro_steps.js',
  'public/js/empezar/empezar_state.js', 'public/js/empezar/empezar_steps.js', 'public/js/empezar_preview_styles.js',
  'public/js/empezar_tagline_assist.js', 'public/js/empezar/empezar_submit.js', 'public/js/empezar_checkout_ui.js',
  'public/js/empezar_mp_brick.js', 'public/js/empezar/empezar_hydrate.js', 'public/js/empezar_step11.js',
  'public/js/empezar/empezar_events.js', 'public/js/empezar/empezar_app.js'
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
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs("Boolean(window.TucuEmpezarApp)").catch(() => false)) break; }
  }
  async typeSpaceText(text) {
    for (const ch of text) {
      const sp = ch === ' ';
      await this.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: sp ? ' ' : ch, code: sp ? 'Space' : undefined, windowsVirtualKeyCode: sp ? 32 : ch.charCodeAt(0) });
      await this.send('Input.dispatchKeyEvent', { type: 'char', text: ch, key: ch });
      await this.send('Input.dispatchKeyEvent', { type: 'keyUp', key: sp ? ' ' : ch, code: sp ? 'Space' : undefined, windowsVirtualKeyCode: sp ? 32 : ch.charCodeAt(0) });
    }
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, MP MISMAS PESTAÑA) ===');
  const badLen = [], badAst = [];
  for (const rel of ['public/empezar.html', ...EDIT_JS, 'scripts/verify_bloque4a4_empezar.js']) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) {
      try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); if (rel.startsWith('public/')) new Function(txt); }
      catch { badAst.push(rel); }
    }
  }
  const mpSrc = fs.readFileSync(path.resolve('public/js/empezar_mp_brick.js'), 'utf8');
  ok(badLen.length === 0 && badAst.length === 0, `Todos <200L, header Archivo: y AST OK (len=${badLen.join(',') || '0'}, ast=${badAst.join(',') || '0'})`);
  ok(!/window\.open/.test(mpSrc) && /returnOrigin/.test(mpSrc), 'empezar_mp_brick.js sin window.open y enviando returnOrigin OK');
}

async function checkDesktop(cdp) {
  console.log('\n=== 2. DESKTOP 1280x800 (8 CORRECCIONES 4A-4) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await cdp.goto('/empezar.html', 1280, 800, false);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/empezar.html', 1280, 800, false);
  await wait(250);
  await cdp.evalJs(`document.getElementById('btn-skip-lumi-intro')?.click()`);
  await wait(250);

  const p1 = await cdp.evalJs(`(() => {
    window.TUCU_SKIP_MODERATION = true;
    const s = window.TucuEmpezarApp.getState(), img = document.querySelector('#empezar-live-preview [data-cover-style="fullbleed"] img');
    return { rubro: s.rubro, coverId: s.coverId, neutral: img?.dataset?.neutralBackdrop, src: img?.getAttribute('src') || '' };
  })()`);
  ok(p1.rubro === '' && p1.coverId === '' && p1.neutral === '1' && !p1.src.includes('peluqueria'), 'P1 sin rubro/portada muestra fondo Warm Glass neutro sin foto de barbería OK');

  const p4 = await cdp.evalJs(`(async () => {
    const s = window.TucuEmpezarApp.getState();
    Object.assign(s, { comercio: 'Norte Studio', slug: 'norte-b4a4-test', rubro: 'estetica', rubroSelected: true, step: 4 });
    window.TucuEmpezarApp.renderAll();
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 360;
    const cx = cv.getContext('2d'); cx.fillStyle = '#000000'; cx.fillRect(0, 0, 360, 360);
    cx.fillStyle = '#FFFFFF'; cx.fillRect(90, 140, 180, 80);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const dt = new DataTransfer(); dt.items.add(new File([blob], 'black-logo.png', { type: 'image/png' }));
    const inp = document.getElementById('emp-logo-input'); inp.files = dt.files;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 40; i++) { if (document.getElementById('emp-logo-thumb')?.dataset?.logoBg === '#000000') break; await new Promise(r => setTimeout(r, 100)); }
    return { bgState: s.logoBg, thumbBg: document.getElementById('emp-logo-thumb')?.dataset?.logoBg, turnBg: document.getElementById('preview-turnero-logo')?.dataset?.logoBg };
  })()`);
  ok(p4.bgState === '#000000' && p4.thumbBg === '#000000' && p4.turnBg === '#000000', `P4 curación automática logo fondo negro (#000000) aplicada en ficha y Turnero OK`);

  await cdp.evalJs(`(() => { const s = window.TucuEmpezarApp.getState(); s.step = 5; s.bajada = ''; s.noTagline = false; window.TucuEmpezarApp.renderAll(); const el = document.getElementById('emp-bajada'); el.value = ''; el.focus(); })()`);
  await cdp.typeSpaceText('Corte moderno y prolijo');
  const p5Val = await cdp.evalJs(`document.getElementById('emp-bajada')?.value || ''`);
  ok(p5Val === 'Corte moderno y prolijo', `P5 barra espaciadora real conserva espacios intactos ("${p5Val}") OK`);

  const p6 = await cdp.evalJs(`(() => {
    const s = window.TucuEmpezarApp.getState(); s.step = 6; s.previewMode = 'cover'; s.direccion = '25 de Mayo 480'; s.coverStyle = 'fullbleed';
    window.TucuEmpezarApp.renderAll();
    const sel = document.getElementById('emp-sched-days'); sel.value = 'lun_vie_sab_diff'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    const satEnd = document.getElementById('emp-sat-close'); satEnd.value = '14:00'; satEnd.dispatchEvent(new Event('change', { bubbles: true }));
    const scrim = document.getElementById('preview-fullbleed-bottom-scrim')?.style?.background || '';
    const addrShadow = getComputedStyle(document.getElementById('preview-address')).textShadow;
    const sum = window.TucuEmpezarState.buildScheduleSummary(s), pay = window.TucuEmpezarSubmit.buildActivationPayload(s);
    return { satRow: Boolean(document.getElementById('emp-sat-schedule-row')), sum, satEn: pay.schedule?.satEnabled, satC: pay.schedule?.satClose, scrim, addrShadow };
  })()`);
  ok(p6.satRow && /Sáb 09:00–14:00/.test(p6.sum) && p6.satEn === true && p6.satC === '14:00', 'P6 "Lunes a viernes + Sábados (otro horario)" editable, resumen y payload OK');
  ok(p6.scrim.includes('0.82') && p6.addrShadow && p6.addrShadow !== 'none', `fullbleed scrim inferior reforzado y text-shadow activo (${p6.addrShadow}) OK`);

  const p11tr = await cdp.evalJs(`(async () => {
    const s = window.TucuEmpezarApp.getState();
    Object.assign(s, { step: 10, paymentMethod: 'transfer', termsAccepted: true, titularNombre: 'Leo', titularApellido: 'Test', whatsapp: '3815554321' });
    window.TucuEmpezarApp.renderAll();
    document.getElementById('btn-empezar-submit').click();
    for (let i = 0; i < 30; i++) { if (document.getElementById('emp-transfer-countdown')) break; await new Promise(r => setTimeout(r, 100)); }
    const c1 = document.getElementById('emp-transfer-countdown')?.innerText || '', cv = Boolean(document.getElementById('emp-confetti-canvas'));
    await new Promise(r => setTimeout(r, 1400));
    const c2 = document.getElementById('emp-transfer-countdown')?.innerText || '';
    return { cv, c1, c2 };
  })()`);
  ok(p11tr.cv && /^⏱ \d{2}:\d{2}:\d{2}$/.test(p11tr.c1) && p11tr.c1 !== p11tr.c2, `P11 Transferencia confetti + reloj 24h descontando en vivo (${p11tr.c1} -> ${p11tr.c2}) OK`);

  const seeded = await fetch(`${ENG}/api/portal/activations`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: 'norte-b4a4-test', comercio: 'Estudio Norte Test', rubro: 'estetica', plan: 'l2', coverId: 'estetica-01', coverStyle: 'fullbleed', bajada: 'Cuidado facial real', paymentStatus: 'paid' })
  });
  const mpSlug = seeded.ok ? 'norte-b4a4-test' : 'norte-b4a4-test';
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto(`/empezar.html?mp_return=1&slug=${mpSlug}`, 1280, 800, false);
  for (let i = 0; i < 40; i++) { if (await cdp.evalJs("Boolean(document.getElementById('emp-success-view'))").catch(() => false)) break; await wait(100); }
  const mpRet = await cdp.evalJs(`(() => ({ txt: document.getElementById('emp-success-view')?.innerText || '', stage: document.querySelector('#empezar-live-preview [data-cover-style="fullbleed"]')?.dataset?.coverStyle }))()`);
  ok(seeded.ok && /Estudio Norte Test/.test(mpRet.txt) && !/para\s+qued[oó]\s+activo/i.test(mpRet.txt) && mpRet.stage === 'fullbleed', 'Retorno ?mp_return=1 con localStorage limpio hidrata nombre y portada desde Engine 5006 OK');
}

async function checkMobile(cdp) {
  console.log('\n=== 3. MOBILE 375x667 (0 OVERFLOW, SÁBADO Y RELOJ P11) ===');
  await cdp.goto('/empezar.html', 375, 667, true);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/empezar.html', 375, 667, true);
  await wait(250);
  await cdp.evalJs(`document.getElementById('btn-skip-lumi-intro')?.click()`);
  await wait(250);
  const m = await cdp.evalJs(`(async () => {
    const ov = () => document.documentElement.scrollWidth > window.innerWidth, ov1 = ov();
    const s = window.TucuEmpezarApp.getState(); Object.assign(s, { comercio: 'Mobile Test', slug: 'mob-b4a4', rubro: 'deportes', rubroSelected: true, horarioDias: 'lun_vie_sab_diff', step: 6 });
    window.TucuEmpezarApp.renderAll(); const ov6 = ov(), sat = Boolean(document.getElementById('emp-sat-schedule-row'));
    s.step = 11; s.submitted = true; s.paidViaMp = false; s.paymentStatus = 'pending_transfer'; window.TucuEmpezarApp.renderAll('/activar.html?s=mob-b4a4');
    const ov11 = ov(), cd = document.getElementById('emp-transfer-countdown')?.innerText || '';
    return { ov1, ov6, ov11, sat, cd };
  })()`);
  ok(!m.ov1 && !m.ov6 && !m.ov11 && m.sat && /^⏱ \d{2}:\d{2}:\d{2}$/.test(m.cd), `Mobile 375x667 P1/P6/P11 0 overflow, Sábado visible y reloj ${m.cd} OK`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 locales/engine (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b4a4-'));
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
