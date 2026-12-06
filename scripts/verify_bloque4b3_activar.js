// Archivo: scripts/verify_bloque4b3_activar.js
// Compuerta Bloque 4B-3 (@Argus): Herencia fiel, /activar.html 3 pasos, 0 Baileys UI, T&C v1.3 Desktop+Mobile (< 200L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9292, BASE = `http://127.0.0.1:${PORT_APP}`, ENG = 'http://127.0.0.1:5006';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const CHECK_FILES = [
  'public/js/empezar/empezar_submit.js', 'public/js/empezar/empezar_state.js', 'public/js/empezar_checkout_ui.js',
  'public/js/empezar_mp_brick.js', 'public/js/empezar_terms_modal.js', 'public/terminos.html',
  'public/activar.html', 'public/css/activar_wizard.css', 'public/js/activar/activar_data.js',
  'public/js/activar/activar_markup.js', 'public/js/activar/activar_steps_1_2.js', 'public/js/activar/activar_steps_3_4.js',
  'public/js/activar/activar_submit.js', 'public/js/activar/activar_app.js', 'scripts/verify_bloque4b3_activar.js'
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
  async goto(u, w = 1280, h = 800, mob = false, waitExpr = 'Boolean(window.TucuActivarApp)') {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs(waitExpr).catch(() => false)) break; }
  }
  close() { try { this.ws.close(); } catch {} }
}

function runStatic() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA (<200L, AST, 0 BAILEYS UI, LOGO PRESERVADO) ===');
  const badLen = [], badAst = [], baiUi = [];
  const uiFiles = ['public/activar.html', 'public/js/activar/activar_markup.js', 'public/js/activar/activar_steps_1_2.js', 'public/js/activar/activar_steps_3_4.js'];
  for (const rel of CHECK_FILES) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (uiFiles.includes(rel) && /\bbaileys\b/i.test(txt)) baiUi.push(rel);
    if (rel.endsWith('.js')) {
      try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); if (rel.startsWith('public/')) new Function(txt); }
      catch { badAst.push(rel); }
    }
  }
  const subTxt = fs.readFileSync(path.resolve('public/js/empezar/empezar_submit.js'), 'utf8');
  ok(badLen.length === 0 && badAst.length === 0 && baiUi.length === 0, `Todos <200L, AST OK y 0 Baileys UI (len=${badLen.join(',') || '0'}, ast=${badAst.join(',') || '0'}, b=${baiUi.join(',') || '0'})`);
  ok(!/clearStorage\s*\(/.test(subTxt) && /saveActivationDraft/.test(subTxt), 'empezar_submit.js conserva logo en storage y persiste activations en localhost');
}

async function seedQaSlug() {
  await fetch(`${ENG}/api/portal/activations`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      slug: 'qa-b4b3-limpio', comercio: 'Barbería Limpia QA', titularNombre: 'Lucía', titularApellido: 'Gómez',
      rubro: 'peluqueria', plan: 'l2', localidad: 'Yerba Buena', direccion: 'Av. Aconquija 1200', whatsapp: '+5493815554321',
      schedule: { mode: 'partido', days: 'lun_vie_sab_diff', open1: '09:00', close1: '13:00', open2: '17:00', close2: '21:00', satEnabled: true, satOpen: '09:00', satClose: '13:00', summary: 'Lun a vie 09:00–13:00 y 17:00–21:00 · Sáb 09:00–13:00' },
      services: [{ name: 'Corte Clásico', price: 8500, duration: 30, sena: true }, { name: 'Brushing', price: 6500, duration: 40, sena: false }]
    })
  });
}

async function checkDesktop(cdp) {
  console.log('\n=== 2. DESKTOP 1280x800 (AISLAMIENTO SLUG, 3 PASOS, CIERRE LIMPIO, T&C) ===');
  cdp.errors.length = 0; cdp.httpBad.length = 0;
  await seedQaSlug();
  await cdp.goto('/activar.html', 1280, 800, false);
  await cdp.evalJs(`
    localStorage.setItem('local_db_wizard', JSON.stringify({ slug: 'nutri-viejo', rubro: 'salud', comercio: 'Nutri Viejo', services: [{ name: 'Consulta Nutrición', price: 15000, duration: 45 }] }));
    localStorage.setItem('tucu_empezar_media_v1', JSON.stringify({ logo: { dataUrl: 'data:image/png;base64,iVBORw0KGgo=', logoBg: '#111111' } }));
  `);
  await cdp.goto('/activar.html?s=qa-b4b3-limpio', 1280, 800, false);
  await wait(250);

  const s1 = await cdp.evalJs(`(() => {
    const s = window.TucuActivarApp.getState(), pill = document.getElementById('act-header-step-pill')?.innerText || '';
    const noEdit = !document.getElementById('btn-toggle-edit-biz') && !/Editar datos del negocio/i.test(document.body.innerText);
    const isolated = s.servicios.some(x => x.name === 'Corte Clásico') && !s.servicios.some(x => /Nutrición/i.test(x.name)) && !s.logoUrl;
    const free = ['activar-lumi-dock', 'tucu-mascot-anchor', 'tucu-mascot-actor'].every(id => {
      const cs = getComputedStyle(document.getElementById(id));
      return cs.borderTopWidth === '0px' && cs.boxShadow === 'none' && cs.backgroundColor === 'rgba(0, 0, 0, 0)';
    }) && getComputedStyle(document.getElementById('tucu-mascot-anchor')).pointerEvents === 'none';
    const inp = document.getElementById('act-admin-pin'), t0 = inp.type, ph = inp.placeholder;
    inp.value = '4829'; inp.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('btn-toggle-pin').click();
    const t1 = document.getElementById('act-admin-pin').type, v1 = document.getElementById('act-admin-pin').value, f1 = document.activeElement?.id;
    document.getElementById('btn-toggle-pin').click();
    const t2 = document.getElementById('act-admin-pin').type, v2 = document.getElementById('act-admin-pin').value, f2 = document.activeElement?.id;
    document.getElementById('btn-act-next').click();
    return { pill, noEdit, isolated, free, t0, ph, t1, v1, f1, t2, v2, f2, stepAfter: s.step };
  })()`);
  ok(s1.pill === 'Paso 1 de 3' && s1.noEdit && s1.isolated && s1.free, 'Paso 1 de 3, sin Editar negocio, aislamiento de slug y Lumi Libre OK');
  ok(s1.t0 === 'text' && s1.ph !== '••••' && s1.t1 === 'password' && s1.t2 === 'text' && s1.v1 === '4829' && s1.v2 === '4829' && s1.f1 === 'act-admin-pin' && s1.f2 === 'act-admin-pin' && s1.stepAfter === 2, 'PIN visible por defecto, toggle sin perder foco/valor y avanza con Email vacío OK');

  const s2_3 = await cdp.evalJs(`(async () => {
    const waPre = document.querySelector('[data-act-wa-choice="same"]')?.getAttribute('aria-pressed') === 'true';
    document.querySelector('[data-act-wa-choice="other"]')?.click();
    const altInputShown = Boolean(document.getElementById('act-whatsapp'));
    document.querySelector('[data-act-wa-choice="same"]')?.click();
    const termsHref = document.getElementById('act-wa-terms-link')?.getAttribute('href') || '';
    const sel = document.getElementById('act-sena-mode'); sel.value = 'sin_sena'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    const hiddenFields = !document.getElementById('act-alias') && !document.getElementById('act-sena-val');
    document.getElementById('btn-act-next').click();
    const noSched = document.querySelectorAll('.act-day-item, #act-schedule-box').length === 0;
    const noSenaChecks = document.querySelectorAll('[data-act-srv-sena]').length === 0;
    const payNoSena = window.TucuActivarSubmit.buildPayloads(window.TucuActivarApp.getState());
    const reqDepFalse = payNoSena.enginePayload.services.length === 2 && payNoSena.enginePayload.services.every(x => x.sena === false && x.requireDeposit === false) && Boolean(payNoSena.enginePayload.schedule?.summary);
    document.querySelector('[data-act-jump-step="2"]')?.click();
    const jumpedTo2 = window.TucuActivarApp.getState().step === 2;
    const sel2 = document.getElementById('act-sena-mode'); sel2.value = 'porcentaje'; sel2.dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('act-alias').value = 'pelu.mp'; document.getElementById('act-alias').dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('btn-act-next').click();
    const senaChecks = document.querySelectorAll('[data-act-srv-sena]').length;
    const honestTxt = document.getElementById('act-lumi-honest-note')?.innerText || '';
    const s = window.TucuActivarApp.getState(); s.plan = 'l3'; window.TucuActivarApp.render();
    const l3Ok = Boolean(document.getElementById('act-staff-list')) && Boolean(document.getElementById('act-res-list'));
    s.plan = 'l2'; window.TucuActivarApp.render();
    window.__forceRemoteWaActivation = true;
    const origFetch = window.fetch.bind(window);
    window.fetch = async (u, o) => {
      if (String(u).includes('/api/wa-activation')) return new Response(JSON.stringify({ ok: false, sent: false, fallback: true }), { status: 503, headers: { 'Content-Type': 'application/json' } });
      if (String(u).includes('/api/portal/activations') && o?.method === 'POST') return new Response(JSON.stringify({ ok: true, slug: 'qa-b4b3-limpio' }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      return origFetch(u, o);
    };
    document.getElementById('btn-activar-submit').click();
    for (let i = 0; i < 30; i++) { if (document.getElementById('act-success-view')) break; await new Promise(r => setTimeout(r, 80)); }
    window.fetch = origFetch;
    const bodyTxt = document.body.innerText, okTitle = /¡Listo! Ya recibimos toda la configuración de Barbería Limpia QA/.test(bodyTxt);
    const noBaileys = !/baileys/i.test(bodyTxt), noFallbackBox = !document.getElementById('act-wa-fallback-box') && !document.getElementById('btn-activar-wa-fallback');
    const supportOk = Boolean(document.getElementById('act-support-wa-link'));
    return { waPre, altInputShown, termsHref, hiddenFields, noSched, noSenaChecks, reqDepFalse, jumpedTo2, senaChecks, honestTxt, l3Ok, okTitle, noBaileys, noFallbackBox, supportOk };
  })()`);
  ok(s2_3.waPre && s2_3.altInputShown && s2_3.termsHref.includes('/terminos.html#whatsapp') && s2_3.hiddenFields, 'Paso 2 WA heredado toggle, enlace T&C #whatsapp y Sin seña oculta alias/valor OK');
  ok(s2_3.noSched && s2_3.noSenaChecks && s2_3.reqDepFalse && s2_3.jumpedTo2 && s2_3.senaChecks === 2 && !/quedaron listos/i.test(s2_3.honestTxt) && s2_3.l3Ok, 'Paso 3 sin horarios, coherencia seña/sin_sena, Modificar y copy honesto Lumi OK');
  ok(s2_3.okTitle && s2_3.noBaileys && s2_3.noFallbackBox && s2_3.supportOk, 'Éxito profesional sin Baileys ni caja amarilla de aviso manual incluso ante 503 OK');

  await cdp.goto('/terminos.html#whatsapp', 1280, 800, false, 'Boolean(document.getElementById("whatsapp"))');
  const tcHtml = await cdp.evalJs(`document.body.innerText`);
  await cdp.goto('/empezar.html', 1280, 800, false, 'Boolean(window.TucuEmpezarTermsModal)');
  const tcModal = await cdp.evalJs(`(() => { window.TucuEmpezarTermsModal.open(); return document.getElementById('emp-terms-modal')?.innerText || ''; })()`);
  ok(/WhatsApp LLC \/ Meta Platforms/.test(tcHtml) && /central oficial de WhatsApp de Tucu Red/i.test(tcHtml) && /sin vincular el celular/i.test(tcHtml) && /envío manual/i.test(tcHtml) && /v1\.3/i.test(tcHtml), 'terminos.html#whatsapp v1.3 completo OK');
  ok(/WhatsApp LLC \/ Meta Platforms/.test(tcModal) && /central oficial de WhatsApp de Tucu Red/i.test(tcModal) && /sin vincular el celular/i.test(tcModal) && /envío manual/i.test(tcModal) && /v1\.3/.test(tcModal), 'Modal T&C empezar.html v1.3 completo OK');
}

async function checkMobile(cdp) {
  console.log('\n=== 3. MOBILE 375x667 (3 PASOS, L2/L3, ÉXITO, 0 OVERFLOW) ===');
  await cdp.goto('/activar.html?s=qa-b4b3-limpio', 375, 667, true);
  await wait(250);
  const m = await cdp.evalJs(`(() => {
    const ov = () => document.documentElement.scrollWidth > window.innerWidth, s = window.TucuActivarApp.getState();
    const ov1 = ov(); s.step = 2; window.TucuActivarApp.render(); const ov2 = ov();
    s.step = 3; window.TucuActivarApp.render(); const ov3 = ov();
    s.plan = 'l3'; window.TucuActivarApp.render(); const ov3L3 = ov();
    s.submitted = true; window.TucuActivarApp.render(); const ovDone = ov();
    return { ov1, ov2, ov3, ov3L3, ovDone };
  })()`);
  ok(!m.ov1 && !m.ov2 && !m.ov3 && !m.ov3L3 && !m.ovDone, 'Mobile 375x667 pasos 1-3 (L2/L3) y Éxito con 0 overflow OK');
  ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length}:${cdp.httpBad.join('|')})`);
}

async function main() {
  runStatic();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-b4b3-'));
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
    try { await fetch(`${ENG}/api/portal/activations/qa-b4b3-limpio`, { method: 'DELETE' }); } catch {}
    try { if (chr?.pid) execSync(`taskkill /PID ${chr.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  console.log(`\nRESUMEN: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
