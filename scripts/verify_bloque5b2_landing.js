// Archivo: scripts/verify_bloque5b2_landing.js
// Compuerta Bloque 5B-2B (@Argus): publicación instantánea tenantReady/portalUrl en /activar.html y wa-activation (< 155L)

import fs from 'fs';
import os from 'os';
import path from 'path';
import http from 'http';
import { execSync, spawn } from 'child_process';

const PORT_APP = 5174, PORT_CDP = 9298, BASE = `http://127.0.0.1:${PORT_APP}`;
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDIT_FILES = [
  'public/js/activar/activar_submit.js', 'public/js/activar/activar_app.js',
  'public/js/activar/activar_steps_3_4.js', 'netlify/functions/wa-activation.js', 'scripts/verify_bloque5b2_landing.js'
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
  async goto(u, w = 1280, h = 800, mob = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mob ? 2 : 1, mobile: mob });
    await this.send('Page.navigate', { url: BASE + u });
    for (let i = 0; i < 80; i++) { await wait(50); if (await this.evalJs('Boolean(window.TucuActivarApp)').catch(() => false)) break; }
  }
  close() { try { this.ws.close(); } catch {} }
}

async function runStaticAndUnit() {
  console.log('\n=== 1. AUDITORÍA ESTÁTICA + HELPER WA-ACTIVATION (<200L, 0 BAILEYS) ===');
  const badLen = [], badAst = [], bai = [];
  for (const rel of EDIT_FILES) {
    const abs = path.resolve(rel), txt = fs.readFileSync(abs, 'utf8'), lines = txt.trimEnd().split(/\r?\n/);
    if (lines.length >= 200 || !/Archivo:/i.test(lines[0])) badLen.push(`${rel}:${lines.length}L`);
    if (!rel.startsWith('scripts/') && /\bbaileys\b/i.test(txt)) bai.push(rel);
    try { execSync(`node --check "${abs}"`, { stdio: 'pipe' }); } catch { badAst.push(rel); }
  }
  ok(badLen.length === 0 && badAst.length === 0 && bai.length === 0, `Todos <200L, AST OK y 0 Baileys (len=${badLen.join(',') || '0'}, ast=${badAst.join(',') || '0'}, b=${bai.join(',') || '0'})`);

  const mod = await import(`../netlify/functions/wa-activation.js?t=${Date.now()}`);
  const mOn = mod.buildActivationMessages({ comercio: 'QA Online', slug: 'qa-online', plan: 'l2', tenantReady: true, portalUrl: 'https://qa-online.tucured.com.ar' }, '5493815554321');
  const mWait = mod.buildActivationMessages({ comercio: 'QA Espera', slug: 'qa-espera', plan: 'l2', tenantReady: false }, '5493815554321');
  const mPend = mod.buildActivationMessages({ comercio: 'QA Pend', slug: 'qa-pend', plan: 'l2', tenantReady: false, paymentStatus: 'pending_transfer' }, '5493815554321');
  ok(/ya está \*online\*/.test(mOn.merchantMsg) && /qa-online\.tucured\.com\.ar\/admin/.test(mOn.merchantMsg) && /mi-espacio\.html/.test(mOn.merchantMsg) && /Portal Auto-Publicado Online/.test(mOn.alertMsg) && /central oficial de Tucu Red/i.test(mOn.merchantMsg) && !/baileys/i.test(mOn.merchantMsg), 'wa-activation buildActivationMessages(tenantReady=true) OK');
  ok(/Recibimos la configuración/.test(mWait.merchantMsg) && /Ficha Completa — Listo para Activar Portal/.test(mWait.alertMsg), 'wa-activation buildActivationMessages(tenantReady=false) OK');
  ok(mPend.merchantMsg.includes('Tu configuración y tu PIN ya quedaron guardados. Apenas nos envíes el comprobante de tu transferencia al alias tucured y la acreditemos, publicamos https://qa-pend.tucured.com.ar al instante y te avisamos por acá.'), 'wa-activation buildActivationMessages(pending_transfer) OK');
}

async function runFlowCheck(cdp, label, w, h, mob) {
  console.log(`\n=== 2. ${label} ${w}x${h} (TENANTREADY TRUE VS FALSE) ===`);
  await cdp.goto('/activar.html?s=qa-online', w, h, mob);
  await wait(200);
  const res = await cdp.evalJs(`(async () => {
    const s = window.TucuActivarApp.getState();
    s.comercio = 'QA Online'; s.slug = 'qa-online'; s.adminPin = '4829'; s.senaMode = 'sin_sena'; s.whatsapp = '3815554321'; s.altWhatsapp = '3815554321'; s.useOtherWhatsapp = false; s.step = 3;
    window.TucuActivarApp.render();
    window.__forceRemoteWaActivation = true;
    const orig = window.fetch.bind(window);
    let mode = 'online', waBody = null;
    window.fetch = async (u, o) => {
      if (String(u).includes('/api/portal/activations') && o?.method === 'POST') {
        const pay = mode === 'online' ? { ok: true, provisioned: true, tenantReady: true, portalUrl: 'https://qa-online.tucured.com.ar' } : { ok: true, provisioned: false, tenantReady: false };
        return new Response(JSON.stringify(pay), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (String(u).includes('/api/wa-activation')) {
        waBody = JSON.parse(o?.body || '{}');
        return new Response(JSON.stringify({ ok: true, sent: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      return orig(u, o);
    };
    document.getElementById('btn-activar-submit').click();
    for (let i = 0; i < 30; i++) { if (document.getElementById('act-success-view')) break; await new Promise(r => setTimeout(r, 70)); }
    const onTxt = document.getElementById('act-success-view')?.innerText || '';
    const onBtns = Boolean(document.getElementById('btn-activar-open-turnero') && document.getElementById('btn-activar-open-admin') && document.getElementById('btn-activar-goto-miespacio'));
    const onPin = Boolean(document.getElementById('act-online-pin-note')), ovOn = document.documentElement.scrollWidth > window.innerWidth;
    const swOn = document.documentElement.scrollWidth, iwOn = window.innerWidth, waReadyOn = waBody?.tenantReady;
    const wide = [...document.querySelectorAll('*')].filter(e => e.getBoundingClientRect().right > window.innerWidth).map(e => e.tagName + '#' + e.id + ':' + Math.round(e.getBoundingClientRect().right)).slice(0, 5);

    mode = 'wait'; s.submitted = false; s.step = 3; window.TucuActivarApp.render();
    document.getElementById('btn-activar-submit').click();
    for (let i = 0; i < 30; i++) { if (document.getElementById('act-success-view')) break; await new Promise(r => setTimeout(r, 70)); }
    const waitTxt = document.getElementById('act-success-view')?.innerText || '';
    const waitNoPortal = !document.getElementById('btn-activar-open-turnero') && !document.getElementById('btn-activar-open-admin');
    const ovWait = document.documentElement.scrollWidth > window.innerWidth;
    const errTxt = document.getElementById('activar-error')?.innerText || '';
    window.fetch = orig;
    return { onTxt, onBtns, onPin, ovOn, swOn, iwOn, wide, waReadyOn, waitTxt, waitNoPortal, ovWait, errTxt };
  })()`);
  ok(/ya está online/.test(res.onTxt) && res.onBtns && res.onPin && !/baileys/i.test(res.onTxt) && res.waReadyOn === true && !res.ovOn, `${label} tenantReady=true (btns=${res.onBtns}, pin=${res.onPin}, wa=${res.waReadyOn}, ov=${res.ovOn} ${res.swOn}/${res.iwOn} wide=${res.wide.join(',')}, err=${res.errTxt})`);
  ok(/Ya recibimos toda la configuración/.test(res.waitTxt) && res.waitNoPortal && !res.ovWait, `${label} tenantReady=false (noPortal=${res.waitNoPortal}, ov=${res.ovWait}, err=${res.errTxt})`);
}

async function main() {
  await runStaticAndUnit();
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'tucured-5b2-'));
  let chr, cdp;
  try {
    chr = spawn(CHROME, [`--remote-debugging-port=${PORT_CDP}`, `--user-data-dir=${prof}`, '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: 'ignore' });
    let wsUrl = '';
    for (let i = 0; i < 30; i++) { await wait(200); try { const list = await reqJson(`http://127.0.0.1:${PORT_CDP}/json/list`); const t = list.find((x) => x.type === 'page'); if (t?.webSocketDebuggerUrl) { wsUrl = t.webSocketDebuggerUrl; break; } } catch {} }
    cdp = new Cdp(wsUrl); await cdp.connect();
    await runFlowCheck(cdp, 'DESKTOP', 1280, 800, false);
    await runFlowCheck(cdp, 'MOBILE', 375, 667, true);
    ok(cdp.errors.length === 0 && cdp.httpBad.length === 0, `0 errores consola y 0 HTTP >=400 (err=${cdp.errors.length}, http=${cdp.httpBad.length})`);
  } finally {
    cdp?.close();
    try { if (chr?.pid) execSync(`taskkill /PID ${chr.pid} /T /F`, { stdio: 'ignore' }); } catch {}
    try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
  }
  console.log(`\nRESUMEN: ${pass} PASS / ${fail} FAIL`);
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error(e); process.exit(1); });
