// Archivo: scripts/verify_bloque4a3_empezar.js
// Compuerta Bloque 4A-3 (@Argus): Fondo Completo default, Logo verde P4, P5 sin números, P8/P10/P11 Desktop+Mobile (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9288, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDIT_JS = [
  'public/js/empezar/empezar_state.js', 'public/js/empezar/empezar_preview.js',
  'public/js/empezar_preview_styles.js', 'public/js/empezar_micro_steps.js',
  'public/js/empezar_tagline_assist.js', 'public/js/empezar_checkout_ui.js',
  'public/js/empezar_step11.js', 'public/js/empezar/empezar_events.js',
  'public/js/empezar/empezar_submit.js', 'public/js/empezar_lumi_advisor.js'
];
const ALL_FILES = ['public/css/empezar_mascot.css', ...EDIT_JS, 'scripts/verify_bloque4a3_empezar.js'];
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
  async evalJs(expr) { const r = await this.send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.text || 'Eval error'); return r.result?.value; }
  async goto(u, w = 1280, h = 800, mob = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs("Boolean(window.TucuEmpezarApp)").catch(() => false)) break; }
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, SIN ENTER HINT) ===');
  const badLen = [], badAst = [];
  for (const rel of ALL_FILES) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (rel.endsWith('.js')) {
      try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); if (rel.startsWith('public/')) new Function(txt); }
      catch { badAst.push(rel); }
    }
  }
  const enterHits = EDIT_JS.filter((f) => /presionar Enter/i.test(fs.readFileSync(path.resolve(f), 'utf8')));
  ok(badLen.length === 0 && badAst.length === 0, `Todos <200L, header Archivo: y AST OK (len=${badLen.join(',') || '0'}, ast=${badAst.join(',') || '0'})`);
  ok(enterHits.length === 0, `0 apariciones de "presionar Enter" en código (${enterHits.join(',') || '0'})`);
}

async function checkDesktop(cdp) {
  console.log('\n=== 2. DESKTOP 1280x800 (P1-P11 UX COMPLETO) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await cdp.goto('/empezar.html', 1280, 800, false);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/empezar.html', 1280, 800, false);
  await wait(250);
  await cdp.evalJs(`document.getElementById('btn-skip-lumi-intro')?.click()`);
  await wait(250);

  const p1 = await cdp.evalJs(`(() => {
    window.TUCU_SKIP_MODERATION = true;
    const s = window.TucuEmpezarApp.getState();
    const stage = document.querySelector('#empezar-live-preview [data-cover-style="fullbleed"]');
    const media = stage?.querySelector('video, img');
    const sr = stage?.getBoundingClientRect(), mr = media?.getBoundingClientRect();
    return {
      style: s.coverStyle, hasStage: Boolean(stage), hasMedia: Boolean(media),
      fullCov: Boolean(sr && mr && mr.width >= sr.width * 0.95 && mr.height >= sr.height * 0.95),
      enterTxt: /presionar Enter/i.test(document.body.innerText)
    };
  })()`);
  ok(p1.style === 'fullbleed' && p1.hasStage && p1.fullCov && !p1.enterTxt, `P1 arranca en fullbleed cubriendo el marco y sin "presionar Enter" OK`);

  const p4 = await cdp.evalJs(`(async () => {
    const s = window.TucuEmpezarApp.getState();
    Object.assign(s, { comercio: 'Studio Tucu', slug: 'studio-tucu', rubro: 'peluqueria', rubroSelected: true, step: 4 });
    window.TucuEmpezarApp.renderAll();
    const cv = document.createElement('canvas'); cv.width = 360; cv.height = 360;
    const cx = cv.getContext('2d'); cx.fillStyle = '#0F766E'; cx.fillRect(0, 0, 360, 360);
    cx.fillStyle = '#FFFFFF'; cx.fillRect(90, 140, 180, 80);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    const dt = new DataTransfer(); dt.items.add(new File([blob], 'logo.png', { type: 'image/png' }));
    const inp = document.getElementById('emp-logo-input'); inp.files = dt.files;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
    for (let i = 0; i < 40; i++) { if (document.getElementById('emp-logo-confirmed')) break; await new Promise(r => setTimeout(r, 100)); }
    const box = document.getElementById('emp-logo-confirmed');
    return { ok: Boolean(box), txt: box?.innerText || '', thumb: Boolean(document.getElementById('emp-logo-thumb')?.src), clear: Boolean(document.getElementById('btn-clear-logo')) };
  })()`);
  ok(p4.ok && /Logo cargado y optimizado/i.test(p4.txt) && /Cambiar/i.test(p4.txt) && p4.thumb && p4.clear, 'P4 Logo cargado muestra confirmación verde esmeralda con miniatura, Cambiar y Quitar OK');

  const p5 = await cdp.evalJs(`(async () => {
    const s = window.TucuEmpezarApp.getState(); s.step = 5; s.bajada = ''; s.noTagline = false; window.TucuEmpezarApp.renderAll();
    const t0 = document.getElementById('empezar-step-mount').innerText;
    const noNum = !/(1\\.|2\\.|3\\.)\\s*(Ideas|Crear|Tu propia)/i.test(t0);
    document.querySelector('[data-emp-tagline-idea]')?.click();
    const v1 = document.getElementById('emp-bajada')?.value || '';
    document.querySelector('[data-emp-tagline-tab="ai"]')?.click();
    const aiTab = Boolean(document.getElementById('emp-tagline-tab-ai'));
    window.TucuEmpezarTaglineAssist.requestAiTagline = async () => ({ ok: true, tagline: 'Estilo real pensado para vos', remaining: 4, source: 'test' });
    document.getElementById('btn-emp-ai-run')?.click();
    await new Promise(r => setTimeout(r, 120));
    const v2 = document.getElementById('emp-bajada')?.value || '';
    return { noNum, v1, aiTab, v2 };
  })()`);
  ok(p5.noNum && p5.v1.length > 3 && p5.aiTab && p5.v2 === 'Estilo real pensado para vos', 'P5 sin 1./2./3., tab Ideas listas y Crear con IA vuelcan directo al input OK');

  const p8_10_11 = await cdp.evalJs(`(async () => {
    const s = window.TucuEmpezarApp.getState();
    s.step = 8; window.TucuEmpezarApp.renderAll();
    const l2Txt = document.querySelector('[data-emp-plan="l2"]')?.innerText || '';
    const p8Ok = /importaci[oó]n de contactos/i.test(l2Txt) && !/agenda m[uú]ltiple/i.test(l2Txt);
    s.step = 10; s.paymentMethod = 'transfer'; s.direccion = 'San Martín 450'; s.titularNombre = 'Ana'; s.titularApellido = 'Pérez'; s.whatsapp = '3815551234';
    window.TucuEmpezarApp.renderAll();
    const chips = [...document.querySelectorAll('#emp-step10-style-selector [data-emp-cover-style]')].map(b => ({ id: b.dataset.empCoverStyle, txt: b.innerText.trim(), pressed: b.getAttribute('aria-pressed') }));
    const trTxt = document.getElementById('emp-transfer-panel')?.innerText || '';
    const trNoCopy = !document.querySelector('#emp-transfer-panel #btn-emp-copy-alias') && !document.querySelector('#emp-transfer-panel #emp-checkout-alias');
    const pay = window.TucuEmpezarSubmit.buildActivationPayload(s), snap = window.TucuEmpezarCheckoutUI.buildWizardSnapshot(s);
    s.step = 11; s.submitted = true; s.paidViaMp = false; s.paymentStatus = 'pending_transfer';
    window.TucuEmpezarApp.renderAll('/activar.html?s=studio-tucu');
    const p11 = document.getElementById('emp-success-view')?.innerText || '';
    const noCopyLink = !document.getElementById('btn-emp-copy-link');
    const aliasCount = document.querySelectorAll('#btn-emp-copy-alias').length;
    document.getElementById('btn-emp-copy-alias')?.click();
    await new Promise(r => setTimeout(r, 80));
    const aliasLbl = document.getElementById('emp-copy-alias-label')?.innerText || '';
    const waTxt = document.getElementById('btn-open-wa-now')?.innerText || '', actTxt = document.getElementById('btn-goto-activar')?.innerText || '';
    s.paidViaMp = true; s.paymentStatus = 'paid'; window.TucuEmpezarApp.renderAll('/activar.html?s=studio-tucu');
    const mpCopyLink = Boolean(document.getElementById('btn-emp-copy-link'));
    return { p8Ok, chips, trTxt, trNoCopy, payStyle: pay.coverStyle, snapStyle: snap.cover_style, p11, noCopyLink, aliasCount, aliasLbl, waTxt, actTxt, mpCopyLink };
  })()`);
  ok(p8_10_11.p8Ok, 'P8 Plan Gestión incluye "importación de contactos" sin solapamiento OK');
  ok(p8_10_11.chips.length === 4 && p8_10_11.chips[0].id === 'fullbleed' && p8_10_11.chips[0].pressed === 'true' && p8_10_11.payStyle === 'fullbleed' && p8_10_11.snapStyle === 'fullbleed', 'P10 selector 4 estilos con Fondo Completo 1°/seleccionado y payload fullbleed OK');
  ok(p8_10_11.trNoCopy && /Reservá tu diseño y link por 24 hs/i.test(p8_10_11.trTxt) && /Confirmar y reservar mi App/i.test(p8_10_11.trTxt), 'P10 Transferencia sin Copiar Alias y con explicación 24hs OK');
  ok(p8_10_11.noCopyLink && p8_10_11.aliasCount === 1 && p8_10_11.aliasLbl === '¡Alias copiado!' && /se activa al confirmar el pago/i.test(p8_10_11.p11) && /no hace falta agendar/i.test(p8_10_11.p11) && /Enviar comprobante por WhatsApp/i.test(p8_10_11.waTxt) && /Completar los datos de mi negocio/i.test(p8_10_11.actTxt) && p8_10_11.mpCopyLink, 'P11 reserva 24hs sin Copiar link, 2 pasos unificados, Copiar Alias único y CTAs claros OK');
}

async function checkMobile(cdp) {
  console.log('\n=== 3. MOBILE 375x667 (0 OVERFLOW Y CHECKS CLAVE) ===');
  await cdp.goto('/empezar.html', 375, 667, true);
  await cdp.evalJs('localStorage.clear(); sessionStorage.clear();');
  await cdp.goto('/empezar.html', 375, 667, true);
  await wait(250);
  await cdp.evalJs(`document.getElementById('btn-skip-lumi-intro')?.click()`);
  await wait(250);

  const m = await cdp.evalJs(`(() => {
    const s = window.TucuEmpezarApp.getState(), ov = () => document.documentElement.scrollWidth > window.innerWidth;
    const ov1 = ov(); const enter = /presionar Enter/i.test(document.body.innerText);
    Object.assign(s, { comercio: 'Studio Tucu', slug: 'studio-tucu', rubro: 'peluqueria', rubroSelected: true, direccion: 'San Martín 450', titularNombre: 'Ana', titularApellido: 'Pérez', whatsapp: '3815551234', step: 10, paymentMethod: 'transfer' });
    window.TucuEmpezarApp.renderAll();
    const ov10 = ov(), chips10 = document.querySelectorAll('#emp-step10-style-selector [data-emp-cover-style]').length, noAlias10 = !document.querySelector('#emp-transfer-panel #btn-emp-copy-alias');
    s.step = 11; s.submitted = true; s.paidViaMp = false; s.paymentStatus = 'pending_transfer';
    window.TucuEmpezarApp.renderAll('/activar.html?s=studio-tucu');
    const ov11 = ov(), noCopy11 = !document.getElementById('btn-emp-copy-link'), hasWa11 = /Enviar comprobante por WhatsApp/i.test(document.getElementById('btn-open-wa-now')?.innerText || '');
    return { ov1, ov10, ov11, enter, chips10, noAlias10, noCopy11, hasWa11 };
  })()`);
  ok(!m.ov1 && !m.ov10 && !m.ov11 && !m.enter && m.chips10 === 4 && m.noAlias10 && m.noCopy11 && m.hasWa11, `Mobile 375x667 P1/P10/P11 0 overflow y checks UX OK (${JSON.stringify(m)})`);
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 locales (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b4a3-'));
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
